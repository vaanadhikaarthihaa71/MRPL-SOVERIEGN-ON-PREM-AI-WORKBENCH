import fs from 'fs';
import crypto from 'crypto';
import { AuditEvent } from './types';
import { AUDIT_LOG_FILE, currentNetworkConfig, initLocalDirectories } from './config';

class AuditLoggerService {
  private events: AuditEvent[] = [];
  private lastBlockHash: string = '0000000000000000000000000000000000000000000000000000000000000000';

  constructor() {
    initLocalDirectories();
    this.loadPersistedLogs();
  }

  private loadPersistedLogs() {
    try {
      if (fs.existsSync(AUDIT_LOG_FILE)) {
        const fileContent = fs.readFileSync(AUDIT_LOG_FILE, 'utf-8');
        const lines = fileContent.trim().split('\n').filter(Boolean);
        this.events = lines.map((line) => JSON.parse(line));
        if (this.events.length > 0) {
          const lastEvent = this.events[this.events.length - 1];
          this.lastBlockHash = lastEvent.output_hash || this.computeHash(JSON.stringify(lastEvent));
        }
      }
    } catch (e) {
      console.error('[AUDIT_LOGGER] Failed to read existing audit trail:', e);
    }
  }

  public computeHash(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  public logEvent(params: {
    action: AuditEvent['action'];
    userId?: string;
    sessionId?: string;
    documentIds?: string[];
    model?: string;
    tools?: string[];
    evidenceIds?: string[];
    inputData?: string | object;
    outputData?: string | object;
    status?: AuditEvent['status'];
    details?: Record<string, unknown>;
  }): AuditEvent {
    const timestamp = new Date().toISOString();
    const eventId = `AUD-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const inputStr = typeof params.inputData === 'object' ? JSON.stringify(params.inputData) : params.inputData || '';
    const outputStr = typeof params.outputData === 'object' ? JSON.stringify(params.outputData) : params.outputData || '';

    const inputHash = inputStr ? this.computeHash(inputStr) : undefined;
    const outputHash = outputStr ? this.computeHash(outputStr) : this.computeHash(`${eventId}-${this.lastBlockHash}-${timestamp}`);

    const networkStatus = `EGRESS:${currentNetworkConfig.egress}|DNS:${currentNetworkConfig.allowDNS ? 'ALLOWED' : 'BLOCKED'}`;

    const auditEvent: AuditEvent = {
      event_id: eventId,
      timestamp,
      user_id: params.userId || 'SEC-ENG-MRPL-04',
      session_id: params.sessionId || 'SESSION-SOVEREIGN-LOCAL',
      action: params.action,
      document_ids: params.documentIds,
      model: params.model || 'mrpl-llama3-industrial-q4',
      tools: params.tools || ['LOCAL_RAG', 'LOCAL_VECTOR_STORE', 'VERIFIER'],
      evidence_ids: params.evidenceIds,
      input_hash: inputHash,
      output_hash: outputHash,
      network_status: networkStatus,
      status: params.status || 'SUCCESS',
      details: params.details,
    };

    this.events.unshift(auditEvent);
    this.lastBlockHash = outputHash;

    // Append to local audit file
    try {
      fs.appendFileSync(AUDIT_LOG_FILE, JSON.stringify(auditEvent) + '\n', 'utf-8');
    } catch (e) {
      console.error('[AUDIT_LOGGER] File append error:', e);
    }

    return auditEvent;
  }

  public getEvents(filters?: {
    action?: string;
    documentId?: string;
    status?: string;
    userId?: string;
    search?: string;
    limit?: number;
  }): AuditEvent[] {
    let filtered = [...this.events];

    if (filters) {
      if (filters.action && filters.action !== 'ALL') {
        filtered = filtered.filter((e) => e.action === filters.action);
      }
      if (filters.documentId && filters.documentId !== 'ALL') {
        filtered = filtered.filter((e) => e.document_ids?.includes(filters.documentId!));
      }
      if (filters.status && filters.status !== 'ALL') {
        filtered = filtered.filter((e) => e.status === filters.status);
      }
      if (filters.userId && filters.userId !== 'ALL') {
        filtered = filtered.filter((e) => e.user_id.toLowerCase().includes(filters.userId!.toLowerCase()));
      }
      if (filters.search) {
        const q = filters.search.toLowerCase();
        filtered = filtered.filter(
          (e) =>
            e.event_id.toLowerCase().includes(q) ||
            e.action.toLowerCase().includes(q) ||
            e.user_id.toLowerCase().includes(q) ||
            (e.document_ids && e.document_ids.some((d) => d.toLowerCase().includes(q))) ||
            (e.evidence_ids && e.evidence_ids.some((ev) => ev.toLowerCase().includes(q)))
        );
      }
      if (filters.limit) {
        filtered = filtered.slice(0, filters.limit);
      }
    }

    return filtered;
  }

  public getStats() {
    return {
      total_events: this.events.length,
      last_event_time: this.events[0]?.timestamp || 'N/A',
      integrity_chain_head: this.lastBlockHash.substring(0, 16) + '...',
    };
  }
}

export const auditLogger = new AuditLoggerService();
