/**
 * MRPL Sovereign On-Premise AI Workbench - Core Types
 * Confidential Industrial Deployment Specification
 */

export type ProcessingStatus = 'PENDING' | 'PROCESSING' | 'PROCESSED' | 'FAILED';
export type VerificationClassification = 'SUPPORTED' | 'PARTIALLY_SUPPORTED' | 'CONTRADICTED' | 'INSUFFICIENT';
export type EpistemicCategory = 'FACT' | 'INFERENCE' | 'UNCERTAIN';
export type DeliverableStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'REVISION_REQUIRED';
export type ComponentHealth = 'ACTIVE' | 'INACTIVE' | 'ERROR' | 'DEMO';
export type ModelProvider = 'ollama' | 'vllm' | 'demo';

export interface NetworkConfig {
  allowExternal: boolean;
  allowDNS: boolean;
  egress: 'BLOCK_ALL' | 'ALLOW_LOCAL_SUBNET';
  localSubnet: string;
}

export interface DocumentRecord {
  document_id: string;
  filename: string;
  file_type: 'PDF' | 'DOCX' | 'TXT' | 'LOG';
  file_size: number;
  sha256_hash: string;
  upload_timestamp: string;
  processing_status: ProcessingStatus;
  page_count: number;
  ocr_used: boolean;
  summary?: string;
  raw_text?: string;
}

export interface DocumentChunk {
  chunk_id: string;
  document_id: string;
  document_name: string;
  page: number;
  section?: string;
  text: string;
  metadata: Record<string, unknown>;
  embedding?: number[];
  token_count?: number;
}

export interface EvidenceRecord {
  evidence_id: string;
  document_id: string;
  document_name: string;
  document_hash: string;
  page: number;
  chunk_id: string;
  text: string;
  retrieval_score: number;
  verification_status: VerificationClassification;
  epistemic_category?: EpistemicCategory;
}

export interface EvidenceVerificationResult {
  claim: string;
  classification: VerificationClassification;
  epistemic_category: EpistemicCategory;
  evidence_ids: string[];
  confidence: number;
  reasoning: string;
}

export interface TaskRoute {
  task_type: 'TEXT_QA' | 'DOCUMENT_ANALYSIS' | 'VISION_ANALYSIS' | 'TABLE_ANALYSIS' | 'REPORT_GENERATION' | 'COMPLEX_WORKFLOW';
  required_modalities: ('TEXT' | 'VISION' | 'TABLE')[];
  selected_model: 'LOCAL_REASONING_MODEL' | 'VISION_MODEL' | 'EMBEDDING_MODEL' | 'OCR_MODEL';
  selected_tools: string[];
  retrieval_required: boolean;
  evidence_required: boolean;
  human_approval_required: boolean;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  model_name?: string;
  model_provider?: ModelProvider;
  is_demo?: boolean;
  task_route?: TaskRoute;
  evidence?: EvidenceRecord[];
  verifications?: EvidenceVerificationResult[];
  overall_verification?: VerificationClassification;
  confidence?: 'High' | 'Medium' | 'Low' | 'Insufficient';
  processing_steps?: {
    step: string;
    status: 'pending' | 'completed' | 'failed';
    duration_ms?: number;
  }[];
}

export interface DeliverableApproval {
  reviewer_id: string;
  timestamp: string;
  decision: 'APPROVED' | 'REJECTED' | 'REVISION_REQUESTED';
  comments: string;
  deliverable_hash: string;
}

export interface DeliverableRecord {
  deliverable_id: string;
  title: string;
  type: 'INSPECTION_SUMMARY' | 'SAFETY_AUDIT' | 'MAINTENANCE_SCHEDULE' | 'EQUIPMENT_ASSESSMENT' | 'INCIDENT_ROOT_CAUSE';
  status: DeliverableStatus;
  source_documents: string[];
  evidence_ids: string[];
  content: string;
  content_hash: string;
  generated_by: string;
  model_name: string;
  model_version: string;
  created_at: string;
  approval?: DeliverableApproval;
}

export interface AuditEvent {
  event_id: string;
  timestamp: string;
  user_id: string;
  session_id: string;
  action:
    | 'DOCUMENT_UPLOADED'
    | 'DOCUMENT_PROCESSED'
    | 'OCR_EXECUTED'
    | 'RAG_SEARCH'
    | 'MODEL_INFERENCE'
    | 'EVIDENCE_VERIFIED'
    | 'ANSWER_GENERATED'
    | 'DELIVERABLE_CREATED'
    | 'APPROVAL_REQUESTED'
    | 'DELIVERABLE_APPROVED'
    | 'DELIVERABLE_REJECTED'
    | 'DELIVERABLE_REVISION_REQUESTED'
    | 'SECURITY_EVENT'
    | 'CONFIG_UPDATED';
  document_ids?: string[];
  model?: string;
  tools?: string[];
  evidence_ids?: string[];
  input_hash?: string;
  output_hash?: string;
  network_status: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILED' | 'BLOCKED';
  details?: Record<string, unknown>;
}

export interface SystemStatusResponse {
  components: {
    frontend: { status: ComponentHealth; details: string };
    backend: { status: ComponentHealth; details: string };
    local_llm: { status: ComponentHealth; details: string; model: string; endpoint: string; last_health_check: string };
    embedding_model: { status: ComponentHealth; details: string; model: string };
    ocr_adapter: { status: ComponentHealth; details: string; engine: string };
    rag_service: { status: ComponentHealth; details: string; indexed_chunks: number };
    vector_store: { status: ComponentHealth; details: string; dimension: number };
    audit_logger: { status: ComponentHealth; details: string; total_events: number };
    network_policy: { status: ComponentHealth; details: string; egress: string };
  };
  security: {
    local_mode: boolean;
    network_state: 'BLOCKED' | 'RESTRICTED';
    external_api_state: 'DISABLED';
    data_storage_state: 'LOCAL_FILESYSTEM';
    audit_logging_state: 'ACTIVE';
  };
  model_config: {
    provider: ModelProvider;
    endpoint: string;
    model_name: string;
    is_demo: boolean;
  };
}
