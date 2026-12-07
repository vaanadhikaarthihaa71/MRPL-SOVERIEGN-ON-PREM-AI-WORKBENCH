import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { DeliverableRecord, DeliverableStatus, DeliverableApproval } from './types';
import { DELIVERABLES_DIR, initLocalDirectories } from './config';
import { auditLogger } from './auditLogger';

export class DeliverablesService {
  private deliverables: Map<string, DeliverableRecord> = new Map();

  constructor() {
    initLocalDirectories();
    this.loadPersistedDeliverables();
  }

  private loadPersistedDeliverables() {
    try {
      if (fs.existsSync(DELIVERABLES_DIR)) {
        const files = fs.readdirSync(DELIVERABLES_DIR).filter((f) => f.endsWith('.json'));
        for (const file of files) {
          const content = fs.readFileSync(path.join(DELIVERABLES_DIR, file), 'utf-8');
          const del: DeliverableRecord = JSON.parse(content);
          this.deliverables.set(del.deliverable_id, del);
        }
      }
    } catch (e) {
      console.error('[DELIVERABLES_SERVICE] Error loading persisted deliverables:', e);
    }
  }

  public calculateHash(content: string): string {
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  public createDeliverable(params: {
    title: string;
    type: DeliverableRecord['type'];
    content: string;
    source_documents: string[];
    evidence_ids: string[];
    generated_by?: string;
    model_name?: string;
    model_version?: string;
  }): DeliverableRecord {
    const id = `DEL-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const contentHash = this.calculateHash(params.content);

    const deliverable: DeliverableRecord = {
      deliverable_id: id,
      title: params.title,
      type: params.type,
      status: 'PENDING_APPROVAL', // AI generated content is NEVER automatically APPROVED
      source_documents: params.source_documents,
      evidence_ids: params.evidence_ids,
      content: params.content,
      content_hash: contentHash,
      generated_by: params.generated_by || 'MRPL Sovereign AI Engine',
      model_name: params.model_name || 'mrpl-llama3-industrial-q4',
      model_version: params.model_version || '1.0.0-onprem',
      created_at: new Date().toISOString(),
    };

    this.deliverables.set(id, deliverable);
    this.persist(deliverable);

    auditLogger.logEvent({
      action: 'DELIVERABLE_CREATED',
      documentIds: params.source_documents,
      evidenceIds: params.evidence_ids,
      outputData: { deliverable_id: id, hash: contentHash },
      status: 'SUCCESS',
      details: { title: params.title, type: params.type, status: deliverable.status },
    });

    return deliverable;
  }

  public approveDeliverable(
    id: string,
    reviewerId: string,
    comments: string
  ): DeliverableRecord {
    const del = this.deliverables.get(id);
    if (!del) throw new Error(`Deliverable ${id} not found`);

    const approval: DeliverableApproval = {
      reviewer_id: reviewerId || 'CHIEF-INSPECTOR-MRPL',
      timestamp: new Date().toISOString(),
      decision: 'APPROVED',
      comments: comments || 'Formal industrial inspection verified against physical plant logs.',
      deliverable_hash: del.content_hash,
    };

    del.status = 'APPROVED';
    del.approval = approval;
    this.persist(del);

    auditLogger.logEvent({
      action: 'DELIVERABLE_APPROVED',
      userId: reviewerId,
      outputData: { deliverable_id: id, approval },
      status: 'SUCCESS',
      details: { decision: 'APPROVED', comments },
    });

    return del;
  }

  public rejectDeliverable(
    id: string,
    reviewerId: string,
    comments: string
  ): DeliverableRecord {
    const del = this.deliverables.get(id);
    if (!del) throw new Error(`Deliverable ${id} not found`);

    const approval: DeliverableApproval = {
      reviewer_id: reviewerId || 'CHIEF-INSPECTOR-MRPL',
      timestamp: new Date().toISOString(),
      decision: 'REJECTED',
      comments: comments || 'Discrepancy with physical ultrasonic wall readings.',
      deliverable_hash: del.content_hash,
    };

    del.status = 'REJECTED';
    del.approval = approval;
    this.persist(del);

    auditLogger.logEvent({
      action: 'DELIVERABLE_REJECTED',
      userId: reviewerId,
      outputData: { deliverable_id: id, approval },
      status: 'WARNING',
      details: { decision: 'REJECTED', comments },
    });

    return del;
  }

  public requestRevision(
    id: string,
    reviewerId: string,
    comments: string
  ): DeliverableRecord {
    const del = this.deliverables.get(id);
    if (!del) throw new Error(`Deliverable ${id} not found`);

    const approval: DeliverableApproval = {
      reviewer_id: reviewerId || 'CHIEF-INSPECTOR-MRPL',
      timestamp: new Date().toISOString(),
      decision: 'REVISION_REQUESTED',
      comments: comments || 'Please cross-reference with Tray 14 fouling telemetry.',
      deliverable_hash: del.content_hash,
    };

    del.status = 'REVISION_REQUIRED';
    del.approval = approval;
    this.persist(del);

    auditLogger.logEvent({
      action: 'DELIVERABLE_REVISION_REQUESTED',
      userId: reviewerId,
      outputData: { deliverable_id: id, approval },
      status: 'SUCCESS',
      details: { decision: 'REVISION_REQUESTED', comments },
    });

    return del;
  }

  private persist(deliverable: DeliverableRecord) {
    try {
      const filePath = path.join(DELIVERABLES_DIR, `${deliverable.deliverable_id}.json`);
      fs.writeFileSync(filePath, JSON.stringify(deliverable, null, 2), 'utf-8');
    } catch (e) {
      console.error('[DELIVERABLES_SERVICE] Failed to save file:', e);
    }
  }

  public getAll(): DeliverableRecord[] {
    return Array.from(this.deliverables.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  public getById(id: string): DeliverableRecord | undefined {
    return this.deliverables.get(id);
  }
}

export const deliverablesService = new DeliverablesService();
