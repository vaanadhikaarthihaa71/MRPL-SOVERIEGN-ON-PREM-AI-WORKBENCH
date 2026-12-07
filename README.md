# MRPL Sovereign On-Premise AI Workbench

A confidential industrial document intelligence system and sovereign LLM workbench engineered specifically for **MRPL (Mangalore Refinery and Petrochemicals Limited)**.

This system is architected for **100% on-premise, offline-capable, air-gapped deployment** with zero external cloud dependencies, zero telemetry, local document hashing, and human-in-the-loop deliverable approvals.

---

## 1. Architectural Workflow

```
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
LOCAL RAG (Hybrid 64-Dim Dense Vector + BM25 Sparse Search)
    ↓
LOCAL LLM (Ollama / vLLM / Deterministic Demo Engine)
    ↓
EVIDENCE VERIFICATION (Epistemic Categorization: FACT vs INFERENCE)
    ↓
ANSWER / DELIVERABLE (Clickable Evidence References)
    ↓
HUMAN APPROVAL (Approve / Reject / Request Revision)
    ↓
IMMUTABLE AUDIT LOG (Cryptographically Chained JSONL Ledger)
```

---

## 2. Technical Stack

* **Frontend:** React 19, TypeScript, Vite, Tailwind CSS (Clean white enterprise aesthetic, no gradients).
* **Backend:** Node.js / Express with Zero-Egress Security Gateway middleware.
* **Local Storage:** Local filesystem boundaries (`data/documents/`, `data/chunks/`, `data/evidence/`, `data/deliverables/`, `logs/`).
* **Local Inference:** Modular adapter compatible with **Ollama** (`http://127.0.0.1:11434`), **vLLM** (`http://127.0.0.1:8000`), or built-in deterministic fallback engine.
* **Vector Store & Embeddings:** Local in-memory indexed vector space with SHA-256 chunk hashes.

---

## 3. How to Run Locally (Air-Gapped Setup)

### Step 1: Clone or Copy Repository
Copy the repository files onto the on-premise server or air-gapped workstation.

### Step 2: (Optional) Launch Local Ollama Model Server
If deploying with real local LLM inference:
```bash
# Start Ollama service on host
ollama serve

# Pull approved industrial model
ollama pull llama3:8b-instruct-q4_K_M
```

### Step 3: Install Dependencies and Start Workbench
```bash
# Install local dependencies
npm install

# Run the local server & UI
npm run dev
```

### Step 4: Access the UI
Open your browser at `http://127.0.0.1:3000`.

*Note on Demo Mode:* If Ollama or vLLM is not active, the system automatically uses the **Local Deterministic Demo Adapter**, clearly labeled with `DEMO ADAPTER` badges so no output is falsely attributed to an actual neural model.

---

## 4. Key Security & Sovereignty Features

1. **Zero-Egress Security Gateway:** Rejects any outbound network requests, external DNS resolution, or cloud proxying.
2. **SHA-256 Document Validation:** Every uploaded technical document and chunk receives a cryptographic hash.
3. **Traceable Citations:** All generated answers link directly to extracted page chunks (`[EV-001] Page 4`).
4. **Epistemic Claim Verification:** Classifies generated claims into `SUPPORTED`, `PARTIALLY_SUPPORTED`, `CONTRADICTED`, or `INSUFFICIENT` and distinguishes `FACT` from `INFERENCE`.
5. **Human-in-the-Loop Deliverables:** AI-generated reports are strictly staged as `PENDING_APPROVAL` until an authorized engineer explicitly records an approval decision and comments.
6. **Immutable Audit Ledger:** Logs every upload, inference, retrieval, and approval into a cryptographically chained JSONL log at `logs/audit_trail.jsonl`.

---

## 5. Synthetic Sample Data Included

* **`sample_inspection_report.pdf`**: CDU-II Atmospheric Distillation Column C-101 Turnaround Inspection Report (Trays 14-18 coke fouling, ultrasonic wall thickness readings, corrosion rates).
* **`HCU_P201A_Vibration_Diagnostic.txt`**: Hydrocracker charge pump P-201A vibration spectrum and bearing defect diagnostic log.

---

## 6. V1 → V5 Extension Roadmap

* **V1 (Current Implementation):** Local PDF/Doc Ingestion → Local Vector & BM25 RAG → Local LLM Adapter → Evidence Verification → Deliverables Approval → Audit Logging.
* **V2 (Multimodal Expansion):** P&ID Engineering schematics & thermal imaging OCR via local TrOCR / PaddleOCR / LLaVA-vLLM.
* **V3 (Autonomous Tool Agents):** Multi-step plant historian tag resolution (SCADA / SAP PM integration tools).
* **V4 (Human-in-the-Loop Deliverables):** Multi-signature RBAC review workflow with PKI digital signatures.
* **V5 (Hardware Sovereignty Engine):** TPM 2.0 / Intel SGX hardware enclave attestation and runtime security policy compilation.
