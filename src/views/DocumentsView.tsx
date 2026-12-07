import React, { useState, useRef } from 'react';
import {
  Upload,
  FileText,
  FileCheck,
  RefreshCw,
  Hash,
  Eye,
  Layers,
  CheckCircle2,
  AlertCircle,
  File,
  Shield,
  Plus,
} from 'lucide-react';
import { DocumentRecord, DocumentChunk } from '../types';
import { apiClient } from '../api/client';

interface DocumentsViewProps {
  documents: DocumentRecord[];
  onRefresh: () => void;
  onSelectDocForChat?: (docId: string) => void;
}

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  documents,
  onRefresh,
  onSelectDocForChat,
}) => {
  const [selectedDoc, setSelectedDoc] = useState<DocumentRecord | null>(null);
  const [chunks, setChunks] = useState<DocumentChunk[]>([]);
  const [loadingChunks, setLoadingChunks] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setUploadSuccess(null);
      setUploadError(null);

      // Read as text or base64
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const content = reader.result as string;
          const isBase64 = content.startsWith('data:');
          
          const res = await apiClient.uploadDocument({
            filename: file.name,
            content: !isBase64 ? content : undefined,
            base64Content: isBase64 ? content : undefined,
          });

          setUploadSuccess(
            `Successfully processed "${file.name}" locally (${res.chunks_created} chunks indexed with SHA-256 validation).`
          );
          onRefresh();
        } catch (err: any) {
          setUploadError(err.message || 'Processing failed');
        } finally {
          setUploading(false);
        }
      };

      if (file.name.endsWith('.txt') || file.name.endsWith('.log')) {
        reader.readAsText(file);
      } else {
        reader.readAsDataURL(file);
      }
    } catch (err: any) {
      setUploadError(err.message || 'File reading error');
      setUploading(false);
    }
  };

  const handleViewChunks = async (doc: DocumentRecord) => {
    setSelectedDoc(doc);
    try {
      setLoadingChunks(true);
      const data = await apiClient.getDocumentDetails(doc.document_id);
      setChunks(data.chunks || []);
    } catch (err) {
      console.error('Failed to load chunks:', err);
    } finally {
      setLoadingChunks(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white overflow-hidden p-6">
      {/* View Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-300 shrink-0">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <FileText className="w-4 h-4 text-slate-800" />
            <span>Refinery Inspection Reports & Documents</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Uploaded plant manuals, turnaround logs, and inspection sheets stored locally.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onRefresh}
            className="px-3 py-1.5 border border-slate-300 rounded text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer flex items-center space-x-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".pdf,.docx,.txt,.log"
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold transition-colors cursor-pointer flex items-center space-x-1.5 border border-slate-950 shadow-xs disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Processing File...' : 'Upload Document'}</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {uploadSuccess && (
        <div className="mt-4 p-3 bg-emerald-100 border border-emerald-400 text-emerald-900 rounded text-xs flex items-center space-x-2 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
          <span>{uploadSuccess}</span>
        </div>
      )}

      {uploadError && (
        <div className="mt-4 p-3 bg-rose-100 border border-rose-400 text-rose-900 rounded text-xs flex items-center space-x-2 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-700" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Main Table / Grid Area */}
      <div className="flex-1 overflow-y-auto mt-4 space-y-4">
        <div className="border border-slate-300 rounded overflow-hidden bg-white">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-200 text-slate-800 border-b border-slate-300 font-bold">
                <th className="p-3 font-bold">Document Filename</th>
                <th className="p-3 font-bold">Type</th>
                <th className="p-3 font-bold">Status</th>
                <th className="p-3 font-bold">SHA-256 Hash</th>
                <th className="p-3 font-bold">Pages</th>
                <th className="p-3 font-bold">OCR Adapter</th>
                <th className="p-3 font-bold">Uploaded</th>
                <th className="p-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {documents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500 font-semibold">
                    No documents uploaded. Click "Upload Document" to ingest local PDFs or logs.
                  </td>
                </tr>
              ) : (
                documents.map((doc) => (
                  <tr key={doc.document_id} className="hover:bg-slate-100 transition-colors">
                    <td className="p-3 font-bold text-slate-900 flex items-center space-x-2">
                      <File className="w-4 h-4 text-slate-700 shrink-0" />
                      <span className="truncate max-w-xs">{doc.filename}</span>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-slate-200 border border-slate-300 text-xs font-bold text-slate-800">
                        {doc.file_type}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-400 text-xs font-bold">
                        {doc.processing_status}
                      </span>
                    </td>
                    <td className="p-3 text-slate-700 text-xs font-mono">
                      <span title={doc.sha256_hash} className="cursor-help font-semibold">
                        {doc.sha256_hash.substring(0, 16)}...
                      </span>
                    </td>
                    <td className="p-3 text-slate-900 font-semibold">{doc.page_count}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-bold border ${
                          doc.ocr_used
                            ? 'bg-slate-200 text-slate-900 border-slate-400'
                            : 'bg-slate-200 text-slate-800 border-slate-300'
                        }`}
                      >
                        {doc.ocr_used ? 'YES' : 'NO'}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600 text-xs font-medium">
                      {new Date(doc.upload_timestamp).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleViewChunks(doc)}
                        className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white border border-slate-950 text-xs font-bold transition-colors cursor-pointer inline-flex items-center space-x-1"
                      >
                        <Layers className="w-3.5 h-3.5 text-white" />
                        <span>Inspect Chunks</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Chunk Inspector Panel */}
        {selectedDoc && (
          <div className="border border-slate-300 rounded p-4 bg-white space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-300">
              <div className="flex items-center space-x-2">
                <Layers className="w-4 h-4 text-slate-800" />
                <h3 className="text-xs font-bold text-slate-900">
                  Indexed Vector Chunks for: <span className="text-slate-900 underline">{selectedDoc.filename}</span> ({chunks.length} chunks)
                </h3>
              </div>
              <button
                onClick={() => setSelectedDoc(null)}
                className="text-xs font-bold text-slate-700 hover:text-black cursor-pointer bg-slate-200 hover:bg-slate-300 px-2 py-1 rounded border border-slate-400"
              >
                Close Chunks ✕
              </button>
            </div>

            {loadingChunks ? (
              <div className="p-4 text-center text-slate-600 text-xs font-bold">
                Loading chunk embeddings...
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {chunks.map((chunk) => (
                  <div
                    key={chunk.chunk_id}
                    className="p-3 bg-slate-100 rounded border border-slate-300 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-600 font-mono">
                      <span className="font-bold text-slate-900">
                        {chunk.chunk_id} • Page {chunk.page} ({chunk.section || 'General'})
                      </span>
                      <span className="font-semibold">{chunk.token_count || 45} tokens</span>
                    </div>
                    <p className="text-slate-900 text-xs leading-relaxed whitespace-pre-wrap">
                      {chunk.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
