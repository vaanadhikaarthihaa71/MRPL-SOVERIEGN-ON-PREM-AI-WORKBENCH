# MRPL Sovereign On-Premise AI Workbench

A confidential industrial document intelligence system and sovereign LLM workbench engineered specifically for **MRPL (Mangalore Refinery and Petrochemicals Limited)**.

The system is designed for **100% on-premise, offline-capable, air-gapped deployment**, with zero external cloud dependencies, local document hashing, and human-in-the-loop deliverable approvals.

---

## 1. Architectural Workflow

```text
USER REQUEST
     ↓
SECURITY GATEWAY (Zero-Egress / Policy Validation)
     ↓
DOCUMENT UPLOAD (PDF, DOCX, TXT, LOG)
     ↓
DOCUMENT PROCESSING (SHA-256 Hashing, Metadata Extraction)
     ↓
OCR / TEXT EXTRACTION (Local CPU OCR Adapter)
     ↓
MODEL ROUTER (Task Classification & Risk Evaluation)
     ↓
LOCAL RAG (Hybrid Dense Vector + BM25 Sparse Search)
     ↓
LOCAL LLM (Ollama / vLLM / Deterministic Demo Engine)
     ↓
EVIDENCE VERIFICATION (FACT vs INFERENCE)
     ↓
ANSWER / DELIVERABLE (Clickable Evidence References)
     ↓
HUMAN APPROVAL (Approve / Reject / Request Revision)
     ↓
IMMUTABLE AUDIT LOG (Cryptographically Chained JSONL Ledger)
```

---

## 2. Technical Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS.
- **Backend:** Node.js / Express with Zero-Egress Security Gateway middleware.
- **Local Storage:** Local filesystem (`data/documents/`, `data/chunks/`, `data/evidence/`, `data/deliverables/`, `logs/`).
- **Local Inference:** Modular adapter compatible with Ollama, vLLM, or a built-in deterministic fallback engine.
- **Vector Store & Embeddings:** Local in-memory indexed vector space with SHA-256 chunk hashes.

---

## 3. How to Run Locally

### Step 1: Clone the Repository

```bash
git clone https://github.com/vaanadhikaarthihaa71/MRPL-SOVERIEGN-ON-PREM-AI-WORKBENCH.git
cd MRPL-SOVERIEGN-ON-PREM-AI-WORKBENCH
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Start the Application

```bash
npm run dev
```

### Step 4: Access the Application

Open your browser and navigate to:

```text
http://127.0.0.1:3000
```

### Optional: Configure Local Ollama Inference

For local LLM inference using Ollama:

```bash
ollama serve
ollama pull llama3:8b-instruct-q4_K_M
```

**Demo Mode:** If Ollama or vLLM is unavailable, the system can use the Local Deterministic Demo Adapter, clearly identifying demo-generated outputs.

---

## 4. Key Security and Sovereignty Features

1. **Zero-Egress Security Gateway:** Designed to prevent unauthorized outbound network requests, external DNS resolution, and cloud proxying.
2. **SHA-256 Document Validation:** Uploaded documents and extracted chunks receive cryptographic hashes.
3. **Traceable Citations:** Generated answers can reference extracted document sections and page-level evidence, such as `[EV-001] Page 4`.
4. **Epistemic Claim Verification:** Classifies claims into `SUPPORTED`, `PARTIALLY_SUPPORTED`, `CONTRADICTED`, or `INSUFFICIENT`, distinguishing `FACT` from `INFERENCE`.
5. **Human-in-the-Loop Deliverables:** AI-generated reports remain in `PENDING_APPROVAL` until an authorized engineer records an approval decision and comments.
6. **Immutable Audit Ledger:** Records uploads, inference, retrieval, and approval activities in a cryptographically chained JSONL audit log.

---

## 5. Synthetic Sample Data

The project includes synthetic industrial sample documents for demonstration and testing:

- **`sample_inspection_report.pdf`** – CDU-II Atmospheric Distillation Column C-101 turnaround inspection report, including tray fouling, ultrasonic wall thickness readings, and corrosion information.
- **`HCU_P201A_Vibration_Diagnostic.txt`** – Hydrocracker charge pump P-201A vibration spectrum and bearing defect diagnostic information.

---

## 6. Development Roadmap (V1–V5)

| Version | Planned Features |
|---|---|
| V1 – Current Implementation | Local document ingestion, RAG, local LLM adapter, evidence verification, deliverable approval, and audit logging |
| V2 – Multimodal Expansion | P&ID engineering schematics, thermal imaging OCR, and local multimodal processing |
| V3 – Autonomous Tool Agents | Plant historian tag resolution and SCADA / SAP PM integration |
| V4 – Advanced Approval Workflow | Multi-signature RB