import { TaskRoute } from './types';

export class ModelRouter {
  /**
   * Evaluates incoming user request and determines task type, modalities,
   * required models, tools, and whether human approval is mandated.
   * 
   * V1 Architecture: Routes all requests through LOCAL_REASONING_MODEL + LOCAL_RAG.
   * V2 Extension: Multimodal routing for OCR / Vision models.
   * V3 Extension: Autonomous Agentic tool orchestration.
   * V4 Extension: Automated deliverable staging with human gatekeepers.
   * V5 Extension: Sovereign Policy Enforcement engine.
   */
  public route(userRequest: string, hasAttachedImage: boolean = false): TaskRoute {
    const q = userRequest.toLowerCase();

    // 1. Task Type Identification
    let taskType: TaskRoute['task_type'] = 'TEXT_QA';
    let riskLevel: TaskRoute['risk_level'] = 'LOW';
    let humanApprovalRequired = false;

    if (q.includes('deliverable') || q.includes('generate report') || q.includes('draft report') || q.includes('formal audit')) {
      taskType = 'REPORT_GENERATION';
      riskLevel = 'HIGH';
      humanApprovalRequired = true;
    } else if (q.includes('table') || q.includes('thickness data') || q.includes('readings') || q.includes('telemetry')) {
      taskType = 'TABLE_ANALYSIS';
      riskLevel = 'MEDIUM';
    } else if (hasAttachedImage || q.includes('diagram') || q.includes('p&id') || q.includes('schematic')) {
      taskType = 'VISION_ANALYSIS';
      riskLevel = 'MEDIUM';
    } else if (q.includes('inspect') || q.includes('analyze document') || q.includes('full review')) {
      taskType = 'DOCUMENT_ANALYSIS';
      riskLevel = 'MEDIUM';
    } else if (q.includes('hazard') || q.includes('emergency') || q.includes('shutdown') || q.includes('pressure relief')) {
      taskType = 'COMPLEX_WORKFLOW';
      riskLevel = 'CRITICAL';
      humanApprovalRequired = true;
    }

    // 2. Selected Tools
    const selectedTools: string[] = ['LOCAL_VECTOR_STORE', 'HYBRID_RETRIEVER'];
    if (taskType === 'REPORT_GENERATION') {
      selectedTools.push('DELIVERABLE_COMPOSER', 'APPROVAL_PIPELINE');
    }
    if (taskType === 'VISION_ANALYSIS' || hasAttachedImage) {
      selectedTools.push('LOCAL_OCR_ADAPTER');
    }

    // 3. Modalities
    const requiredModalities: TaskRoute['required_modalities'] = ['TEXT'];
    if (hasAttachedImage || taskType === 'VISION_ANALYSIS') {
      requiredModalities.push('VISION');
    }
    if (taskType === 'TABLE_ANALYSIS') {
      requiredModalities.push('TABLE');
    }

    return {
      task_type: taskType,
      required_modalities: requiredModalities,
      selected_model: hasAttachedImage ? 'VISION_MODEL' : 'LOCAL_REASONING_MODEL',
      selected_tools: selectedTools,
      retrieval_required: true,
      evidence_required: true,
      human_approval_required: humanApprovalRequired,
      risk_level: riskLevel,
    };
  }
}

export const modelRouter = new ModelRouter();
