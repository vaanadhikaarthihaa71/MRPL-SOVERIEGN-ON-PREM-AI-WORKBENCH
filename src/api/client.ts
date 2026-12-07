import {
  DocumentRecord,
  EvidenceRecord,
  DeliverableRecord,
  AuditEvent,
  SystemStatusData,
  ChatMessage,
} from '../types';

export const apiClient = {
  async getHealth() {
    const res = await fetch('/api/health');
    return res.json();
  },

  async getSecurityStatus() {
    const res = await fetch('/api/security/status');
    return res.json();
  },

  async getDocuments(): Promise<DocumentRecord[]> {
    const res = await fetch('/api/documents');
    if (!res.ok) throw new Error('Failed to load documents');
    return res.json();
  },

  async getDocumentDetails(id: string) {
    const res = await fetch(`/api/documents/${id}`);
    if (!res.ok) throw new Error('Failed to load document chunks');
    return res.json();
  },

  async uploadDocument(data: {
    filename: string;
    content?: string;
    base64Content?: string;
    fileType?: string;
  }): Promise<{ message: string; document: DocumentRecord; chunks_created: number }> {
    const res = await fetch('/api/documents/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Upload failed');
    }
    return res.json();
  },

  async reprocessDocument(id: string) {
    const res = await fetch(`/api/documents/${id}/process`, { method: 'POST' });
    return res.json();
  },

  async sendChatMessage(payload: {
    message: string;
    sessionId?: string;
    userId?: string;
  }): Promise<{
    answer: string;
    model_name: string;
    model_provider: string;
    is_demo: boolean;
    task_route: any;
    evidence: EvidenceRecord[];
    verifications: any[];
    overall_verification: any;
    confidence: any;
    audit_event_id: string;
    processing_steps: any[];
  }> {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Chat inference failed');
    }
    return res.json();
  },

  async getEvidence(): Promise<EvidenceRecord[]> {
    const res = await fetch('/api/evidence');
    if (!res.ok) throw new Error('Failed to load evidence');
    return res.json();
  },

  async verifyEvidence(claim: string, evidence: EvidenceRecord[]) {
    const res = await fetch('/api/evidence/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ claim, evidence }),
    });
    return res.json();
  },

  async getDeliverables(): Promise<DeliverableRecord[]> {
    const res = await fetch('/api/deliverables');
    if (!res.ok) throw new Error('Failed to load deliverables');
    return res.json();
  },

  async createDeliverable(payload: {
    title: string;
    type: DeliverableRecord['type'];
    content: string;
    source_documents: string[];
    evidence_ids: string[];
    model_name?: string;
  }): Promise<DeliverableRecord> {
    const res = await fetch('/api/deliverables', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to create deliverable');
    return res.json();
  },

  async approveDeliverable(id: string, reviewerId: string, comments: string): Promise<DeliverableRecord> {
    const res = await fetch(`/api/deliverables/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewer_id: reviewerId, comments }),
    });
    if (!res.ok) throw new Error('Approval failed');
    return res.json();
  },

  async rejectDeliverable(id: string, reviewerId: string, comments: string): Promise<DeliverableRecord> {
    const res = await fetch(`/api/deliverables/${id}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewer_id: reviewerId, comments }),
    });
    if (!res.ok) throw new Error('Rejection failed');
    return res.json();
  },

  async requestDeliverableRevision(id: string, reviewerId: string, comments: string): Promise<DeliverableRecord> {
    const res = await fetch(`/api/deliverables/${id}/request-revision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewer_id: reviewerId, comments }),
    });
    if (!res.ok) throw new Error('Revision request failed');
    return res.json();
  },

  async getAuditLogs(filters?: {
    action?: string;
    documentId?: string;
    status?: string;
    userId?: string;
    search?: string;
  }): Promise<{ total_records: number; integrity_chain_head: string; events: AuditEvent[] }> {
    const query = new URLSearchParams();
    if (filters?.action) query.set('action', filters.action);
    if (filters?.documentId) query.set('documentId', filters.documentId);
    if (filters?.status) query.set('status', filters.status);
    if (filters?.userId) query.set('userId', filters.userId);
    if (filters?.search) query.set('search', filters.search);

    const res = await fetch(`/api/audit?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to load audit logs');
    return res.json();
  },

  async getSystemStatus(): Promise<SystemStatusData> {
    const res = await fetch('/api/system/status');
    if (!res.ok) throw new Error('Failed to load system status');
    return res.json();
  },

  async updateSystemConfig(config: {
    provider?: string;
    endpoint?: string;
    model_name?: string;
    egress?: string;
    allowDNS?: boolean;
  }) {
    const res = await fetch('/api/system/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    if (!res.ok) throw new Error('Failed to update config');
    return res.json();
  },

  async seedData() {
    const res = await fetch('/api/seed', { method: 'POST' });
    return res.json();
  },
};
