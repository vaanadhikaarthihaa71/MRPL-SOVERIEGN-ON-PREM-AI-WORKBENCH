import React, { useState } from 'react';
import { Search, Shield, FileText, ArrowRight } from 'lucide-react';
import { EvidenceRecord, EvidenceVerificationResult } from '../types';
import { apiClient } from '../api/client';

interface EvidenceViewProps {
  evidenceList: EvidenceRecord[];
  onSelectEvidence: (evidence: EvidenceRecord) => void;
  onRefresh: () => void;
}

export const EvidenceView: React.FC<EvidenceViewProps> = ({
  evidenceList,
  onSelectEvidence,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [claimInput, setClaimInput] = useState('');
  const [verificationResult, setVerificationResult] = useState<EvidenceVerificationResult | null>(null);
  const [verifying, setVerifying] = useState(false);

  const filteredEvidence = evidenceList.filter(
    (ev) =>
      ev.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.document_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.evidence_id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleVerifyClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimInput.trim()) return;

    try {
      setVerifying(true);
      const res = await apiClient.verifyEvidence(claimInput.trim(), evidenceList);
      setVerificationResult(res);
    } catch (err) {
      console.error('Claim verification failed:', err);
    } finally {
      setVerifying(false);
    }
  };

  const getBadgeClass = (status: EvidenceRecord['verification_status']) => {
    switch (status) {
      case 'SUPPORTED':
        return 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold';
      case 'PARTIALLY_SUPPORTED':
        return 'bg-amber-100 text-amber-900 border-amber-400 font-bold';
      default:
        return 'bg-rose-100 text-rose-900 border-rose-400 font-bold';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white overflow-hidden p-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-300 shrink-0">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <Search className="w-4 h-4 text-blue-700" />
            <span>Document Citations & Source Evidence</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Indexed citations extracted directly from confidential refinery logs and reports.
          </p>
        </div>
      </div>

      {/* Claim Verification Sandbox */}
      <div className="mt-4 p-4 rounded-lg border border-slate-300 bg-slate-100 space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
            <Shield className="w-3.5 h-3.5 text-blue-700" />
            <span>Verify Technical Claim Against Source Documents</span>
          </span>
          <span className="text-xs text-slate-600 font-semibold">
            Checks evidence alignment and certainty
          </span>
        </div>

        <form onSubmit={handleVerifyClaim} className="flex items-center space-x-2">
          <input
            type="text"
            value={claimInput}
            onChange={(e) => setClaimInput(e.target.value)}
            placeholder="Type any engineering statement (e.g. 'Tray 14 in CDU-II exhibited coke fouling')..."
            className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900 placeholder:text-slate-500 focus:outline-hidden focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
          />
          <button
            type="submit"
            disabled={!claimInput.trim() || verifying}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white rounded text-xs font-bold transition-colors cursor-pointer border border-blue-900"
          >
            {verifying ? 'Verifying...' : 'Check Claim'}
          </button>
        </form>

        {verificationResult && (
          <div className="p-3 bg-white rounded border border-slate-300 text-xs space-y-1.5 animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">
                Classification:
                <span
                  className={`ml-2 px-2 py-0.5 rounded border ${getBadgeClass(
                    verificationResult.classification
                  )}`}
                >
                  {verificationResult.classification === 'SUPPORTED'
                    ? 'Verified by Source'
                    : verificationResult.classification === 'PARTIALLY_SUPPORTED'
                    ? 'Partially Verified'
                    : 'Not Found in Source'}
                </span>
                <span className="ml-2 px-2 py-0.5 rounded bg-slate-200 text-slate-800 font-bold border border-slate-300">
                  {verificationResult.epistemic_category}
                </span>
              </span>
              <span className="text-slate-700 font-medium">
                Confidence: <strong className="text-slate-900">{(verificationResult.confidence * 100).toFixed(0)}%</strong>
              </span>
            </div>
            <p className="text-slate-800 text-xs leading-relaxed">
              <strong className="text-slate-900">Analysis:</strong> {verificationResult.reasoning}
            </p>
          </div>
        )}
      </div>

      {/* Search Input for Evidence List */}
      <div className="mt-4 flex items-center justify-between shrink-0">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter citations by keyword or document title..."
          className="w-80 px-3 py-1.5 bg-slate-100 border border-slate-300 rounded text-xs text-slate-900 placeholder:text-slate-500 focus:outline-hidden focus:bg-white focus:border-blue-700"
        />
        <span className="text-xs text-slate-600 font-semibold">
          Showing {filteredEvidence.length} source citations
        </span>
      </div>

      {/* Evidence Cards Grid */}
      <div className="flex-1 overflow-y-auto mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 pr-1">
        {filteredEvidence.map((ev) => (
          <div
            key={ev.evidence_id}
            onClick={() => onSelectEvidence(ev)}
            className="p-3.5 bg-white border border-slate-300 hover:border-blue-600 hover:bg-slate-50 rounded-lg cursor-pointer transition-all flex flex-col justify-between text-xs group"
          >
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2">
                <span className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors flex items-center space-x-1">
                  <FileText className="w-3.5 h-3.5 text-blue-700" />
                  <span>[{ev.evidence_id}]</span>
                </span>
                <div className="flex items-center space-x-1.5">
                  <span
                    className={`px-1.5 py-0.5 rounded text-xs font-bold border ${getBadgeClass(
                      ev.verification_status
                    )}`}
                  >
                    {ev.verification_status === 'SUPPORTED' ? 'Verified' : 'Review'}
                  </span>
                  <span className="text-xs text-slate-600 font-medium">Page {ev.page}</span>
                </div>
              </div>

              <div className="text-xs font-bold text-slate-700 mb-1.5 truncate">{ev.document_name}</div>
              <p className="text-slate-900 text-xs leading-relaxed line-clamp-3 italic bg-slate-100 p-2 rounded border border-slate-200">
                "{ev.text}"
              </p>
            </div>

            <div className="mt-2.5 pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <span className="font-medium">Section {ev.section || 'General'}</span>
              <span className="text-blue-700 font-bold flex items-center space-x-1 group-hover:underline">
                <span>View Full Context</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

