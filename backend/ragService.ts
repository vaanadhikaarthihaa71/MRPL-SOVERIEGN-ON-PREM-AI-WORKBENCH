import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { DocumentChunk, EvidenceRecord } from './types';
import { CHUNKS_DIR, EVIDENCE_DIR, initLocalDirectories } from './config';
import { auditLogger } from './auditLogger';

export interface ChunkWithScore extends DocumentChunk {
  score: number;
}

export class RAGService {
  private chunks: Map<string, DocumentChunk> = new Map();
  private vectorIndex: Map<string, number[]> = new Map();
  private docIdIndex: Map<string, string[]> = new Map();

  constructor() {
    initLocalDirectories();
    this.loadPersistedChunks();
  }

  private loadPersistedChunks() {
    try {
      if (fs.existsSync(CHUNKS_DIR)) {
        const files = fs.readdirSync(CHUNKS_DIR).filter((f) => f.endsWith('_chunks.json'));
        for (const file of files) {
          const content = fs.readFileSync(path.join(CHUNKS_DIR, file), 'utf-8');
          const docChunks: DocumentChunk[] = JSON.parse(content);
          for (const chunk of docChunks) {
            this.chunks.set(chunk.chunk_id, chunk);
            this.vectorIndex.set(chunk.chunk_id, this.generateLocalEmbedding(chunk.text));
            
            const list = this.docIdIndex.get(chunk.document_id) || [];
            list.push(chunk.chunk_id);
            this.docIdIndex.set(chunk.document_id, list);
          }
        }
      }
    } catch (e) {
      console.error('[RAG_SERVICE] Error loading persisted chunks:', e);
    }
  }

  /**
   * Local Embedding Adapter (Deterministic Offline 64-dimensional semantic projection)
   * Future V2: plug in local GGUF/ONNX all-MiniLM-L6-v2 or bge-small on-premise
   */
  public generateLocalEmbedding(text: string): number[] {
    const dim = 64;
    const vector = new Array(dim).fill(0);
    const words = text.toLowerCase().replace(/[^a-z0-9_\-\s]/g, ' ').split(/\s+/).filter(Boolean);

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      // Generate hash of word
      const hash = crypto.createHash('sha256').update(word).digest();
      for (let d = 0; d < dim; d++) {
        // Map hash bytes into float weights with frequency boost
        const val = (hash[d % hash.length] - 128) / 128.0;
        vector[d] += val * (1 / Math.sqrt(i + 1));
      }
    }

    // Normalize vector (L2 norm)
    let norm = 0;
    for (let d = 0; d < dim; d++) {
      norm += vector[d] * vector[d];
    }
    norm = Math.sqrt(norm) || 1;
    for (let d = 0; d < dim; d++) {
      vector[d] = vector[d] / norm;
    }

    return vector;
  }

  /**
   * Cosine similarity between two normalized vectors
   */
  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    let dot = 0;
    for (let i = 0; i < vecA.length; i++) {
      dot += (vecA[i] || 0) * (vecB[i] || 0);
    }
    return Math.max(0, Math.min(1, (dot + 1) / 2));
  }

  /**
   * BM25 / Industrial Keyword Relevance score
   */
  private keywordRelevance(query: string, text: string): number {
    const qTokens = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    if (qTokens.length === 0) return 0;

    const lowerText = text.toLowerCase();
    let hits = 0;
    let exactPhraseBonus = lowerText.includes(query.toLowerCase()) ? 0.35 : 0;

    for (const token of qTokens) {
      if (lowerText.includes(token)) {
        hits++;
      }
    }

    const keywordRatio = hits / qTokens.length;
    return Math.min(1, keywordRatio * 0.65 + exactPhraseBonus);
  }

  public async ingestDocument(documentId: string, chunks: DocumentChunk[]): Promise<void> {
    const chunkIds: string[] = [];
    for (const chunk of chunks) {
      const embedding = this.generateLocalEmbedding(chunk.text);
      chunk.embedding = embedding;
      this.chunks.set(chunk.chunk_id, chunk);
      this.vectorIndex.set(chunk.chunk_id, embedding);
      chunkIds.push(chunk.chunk_id);
    }
    this.docIdIndex.set(documentId, chunkIds);
  }

  public async createEmbeddings(text: string): Promise<number[]> {
    return this.generateLocalEmbedding(text);
  }

  /**
   * Search local knowledge store using Hybrid Dense (Vector) + Sparse (Keyword) ranking
   */
  public async search(query: string, topK: number = 5, filterDocIds?: string[]): Promise<ChunkWithScore[]> {
    if (this.chunks.size === 0) {
      return [];
    }

    const queryEmbedding = this.generateLocalEmbedding(query);
    const scoredChunks: ChunkWithScore[] = [];

    for (const [chunkId, chunk] of this.chunks.entries()) {
      if (filterDocIds && filterDocIds.length > 0 && !filterDocIds.includes(chunk.document_id)) {
        continue;
      }

      const chunkVector = this.vectorIndex.get(chunkId) || this.generateLocalEmbedding(chunk.text);
      const vectorScore = this.cosineSimilarity(queryEmbedding, chunkVector);
      const keywordScore = this.keywordRelevance(query, chunk.text);

      // Hybrid combination (60% keyword + 40% dense vector)
      const hybridScore = Number((keywordScore * 0.6 + vectorScore * 0.4).toFixed(4));

      if (hybridScore > 0.08 || keywordScore > 0.15) {
        scoredChunks.push({
          ...chunk,
          score: hybridScore,
        });
      }
    }

    // Sort descending by score
    scoredChunks.sort((a, b) => b.score - a.score);
    const results = scoredChunks.slice(0, topK);

    auditLogger.logEvent({
      action: 'RAG_SEARCH',
      inputData: query,
      outputData: { total_retrieved: results.length, top_score: results[0]?.score || 0 },
      details: {
        topK,
        filteredDocs: filterDocIds,
        results_count: results.length,
      },
    });

    return results;
  }

  /**
   * Converts top retrieved chunks into structured Evidence Records with cryptographic hashes
   */
  public async retrieveEvidence(query: string, topK: number = 4): Promise<EvidenceRecord[]> {
    const scoredChunks = await this.search(query, topK);
    const evidenceList: EvidenceRecord[] = [];

    for (let i = 0; i < scoredChunks.length; i++) {
      const chunk = scoredChunks[i];
      const evId = `EV-${chunk.document_id.substring(0, 4)}-${chunk.page}-${(i + 1).toString().padStart(3, '0')}`;
      
      const evRecord: EvidenceRecord = {
        evidence_id: evId,
        document_id: chunk.document_id,
        document_name: chunk.document_name,
        document_hash: crypto.createHash('sha256').update(chunk.text).digest('hex'),
        page: chunk.page,
        chunk_id: chunk.chunk_id,
        text: chunk.text,
        retrieval_score: chunk.score,
        verification_status: chunk.score > 0.5 ? 'SUPPORTED' : chunk.score > 0.2 ? 'PARTIALLY_SUPPORTED' : 'INSUFFICIENT',
        epistemic_category: chunk.score > 0.4 ? 'FACT' : 'INFERENCE',
      };

      evidenceList.push(evRecord);
    }

    // Persist evidence record
    if (evidenceList.length > 0) {
      const evFile = path.join(EVIDENCE_DIR, `evidence_session_${Date.now()}.json`);
      fs.writeFileSync(evFile, JSON.stringify(evidenceList, null, 2), 'utf-8');
    }

    return evidenceList;
  }

  public getStats() {
    return {
      indexed_chunks: this.chunks.size,
      indexed_documents: this.docIdIndex.size,
      vector_dimension: 64,
    };
  }

  public getAllChunks(): DocumentChunk[] {
    return Array.from(this.chunks.values());
  }

  public getChunksForDoc(docId: string): DocumentChunk[] {
    const ids = this.docIdIndex.get(docId) || [];
    return ids.map((id) => this.chunks.get(id)!).filter(Boolean);
  }
}

export const ragService = new RAGService();
