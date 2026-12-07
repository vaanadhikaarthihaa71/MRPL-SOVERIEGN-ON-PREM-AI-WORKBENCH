import React from 'react';
import { X, FileText, CheckCircle, AlertTriangle, Hash, ExternalLink, Shield } from 'lucide-react';
import { EvidenceRecord } from '../types';

interface EvidenceModalProps {
  evidence: EvidenceRecord | null;
  onClose: () => void;
}

export const EvidenceModal: React.FC<EvidenceModalProps> = ({ evidence, onClose }) => {
  if (!evidence) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-lg border border-slate-300 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-950 flex items-center justify-between text-white">
          <div className="flex items-center space-x-2">
            <Shield className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white">
              Evidence Record Inspection [{evidence.evidence_id}]
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs">
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-100 rounded border border-slate-300">
            <div>
              <span className="text-xs text-slate-700 uppercase font-bold">Source Document</span>
              <div className="font-bold text-slate-900 flex items-center space-x-1 mt-0.5">
                <FileText className="w-3.5 h-3.5 text-blue-700" />
                <span className="truncate">{evidence.document_name}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-700 uppercase font-bold">Page / Section</span>
              <div className="font-bold text-slate-900 mt-0.5">
                Page {evidence.page} • Local Chunk {evidence.chunk_id}
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-700 uppercase font-bold">Retrieval Score (Hybrid Cosine)</span>
              <div className="font-bold text-slate-900 mt-0.5">
                {(evidence.retrieval_score * 100).toFixed(1)}% Match
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-700 uppercase font-bold">Verification Classification</span>
              <div className="mt-0.5">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-xs font-bold border ${
                    evidence.verification_status === 'SUPPORTED'
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                      : evidence.verification_status === 'PARTIALLY_SUPPORTED'
                      ? 'bg-amber-100 text-amber-900 border-amber-400'
                      : 'bg-rose-100 text-rose-900 border-rose-400'
                  }`}
                >
                  {evidence.verification_status}
                </span>
                {evidence.epistemic_category && (
                  <span className="ml-1.5 px-1.5 py-0.5 rounded text-xs font-bold bg-slate-200 text-slate-800 border border-slate-300">
                    {evidence.epistemic_category}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Cryptographic Hash */}
          <div>
            <span className="text-xs text-slate-700 uppercase font-bold block mb-1">
              Document SHA-256 Chunk Hash
            </span>
            <div className="p-2.5 rounded bg-slate-900 text-emerald-400 text-xs font-mono break-all select-all border border-slate-950">
              {evidence.document_hash}
            </div>
          </div>

          {/* Source Text */}
          <div>
            <span className="text-xs text-slate-700 uppercase font-bold block mb-1">
              Ground-Truth Source Text (Extracted On-Premise)
            </span>
            <div className="p-3.5 rounded bg-slate-100 text-slate-900 text-xs leading-relaxed max-h-56 overflow-y-auto whitespace-pre-wrap border border-slate-300 font-medium">
              {evidence.text}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-100 border-t border-slate-300 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-blue-700 text-white rounded text-xs font-bold hover:bg-blue-800 transition-colors cursor-pointer border border-blue-900"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
