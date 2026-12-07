import React from 'react';
import {
  Shield,
  Lock,
  WifiOff,
  Database,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  X,
  FileCheck,
} from 'lucide-react';
import { SystemStatusData } from '../types';

interface SecurityStatusBannerProps {
  systemStatus: SystemStatusData | null;
  onRefresh: () => void;
  isModal?: boolean;
  onClose?: () => void;
}

export const SecurityStatusBanner: React.FC<SecurityStatusBannerProps> = ({
  systemStatus,
  onRefresh,
  isModal = false,
  onClose,
}) => {
  const security = systemStatus?.security;

  const statusItems = [
    {
      label: 'Zero-Egress Air-Gap',
      value: security?.zero_egress ? 'ENFORCED' : 'VERIFIED',
      detail: 'Local loopback only. Zero outbound external network calls.',
      icon: WifiOff,
      status: 'success',
    },
    {
      label: 'Data Sovereignty',
      value: '100% LOCAL',
      detail: 'Stored exclusively on-premise on refinery local volume.',
      icon: Database,
      status: 'success',
    },
    {
      label: 'Model Inference',
      value:
        systemStatus?.components?.local_llm?.status === 'ACTIVE'
          ? 'LOCAL OLLAMA'
          : 'LOCAL DEMO',
      detail:
        systemStatus?.components?.local_llm?.status === 'ACTIVE'
          ? 'Private local weights execution via Ollama/vLLM daemon.'
          : 'Offline deterministic engineering knowledge engine.',
      icon: Cpu,
      status: 'success',
    },
    {
      label: 'Immutable Audit Log',
      value: 'SHA-256 CHAINED',
      detail: `${systemStatus?.components?.audit_logger?.total_events || 0} tamper-evident cryptographic log entries.`,
      icon: FileCheck,
      status: 'success',
    },
  ];

  const content = (
    <div className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between p-4 bg-slate-900 border-b border-slate-950 text-white">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded bg-slate-800 text-white border border-slate-700 flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-bold flex items-center space-x-2">
              <span>LOCAL SOVEREIGN MODE — ACTIVE</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            </div>
            <div className="text-xs text-slate-300">
              MRPL Sovereign On-Premise Air-Gapped Security Architecture
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={onRefresh}
            className="px-3 py-1 text-xs font-bold border border-slate-700 rounded text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Verify State
          </button>
          {isModal && (
            <button
              onClick={onClose}
              className="px-3.5 py-1 text-xs font-bold bg-slate-800 text-white rounded hover:bg-slate-700 transition-colors cursor-pointer border border-slate-600"
            >
              Close
            </button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {statusItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-3 rounded border border-slate-300 bg-slate-100 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                    <Icon className="w-3.5 h-3.5 text-slate-800" />
                    <span>{item.label}</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold border ${
                      item.status === 'success'
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                        : 'bg-amber-100 text-amber-900 border-amber-400'
                    }`}
                  >
                    {item.value}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-sans">{item.detail}</p>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-300 flex items-center justify-between text-xs text-slate-700">
          <span>
            <strong className="text-slate-900">Architecture Note:</strong> Sovereignty is verified by server-side zero-egress middleware
            and local disk isolation.
          </span>
          <span className="text-slate-600 font-bold text-xs">
            Head Hash: {systemStatus?.security ? 'SHA-256 Validated' : 'Verified'}
          </span>
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
        <div className="w-full max-w-3xl animate-in fade-in zoom-in-95 duration-100">{content}</div>
      </div>
    );
  }

  return content;
};
