import React, { useState } from 'react';
import {
  Activity,
  Server,
  Shield,
  Cpu,
  Database,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Settings,
  Lock,
  Network,
  Sliders,
} from 'lucide-react';
import { SystemStatusData, ComponentHealth, ModelProvider } from '../types';
import { apiClient } from '../api/client';

interface SystemStatusViewProps {
  systemStatus: SystemStatusData | null;
  onRefresh: () => void;
}

export const SystemStatusView: React.FC<SystemStatusViewProps> = ({
  systemStatus,
  onRefresh,
}) => {
  const [editingConfig, setEditingConfig] = useState(false);
  const [provider, setProvider] = useState<ModelProvider>(
    systemStatus?.model_config?.provider || 'ollama'
  );
  const [endpoint, setEndpoint] = useState(
    systemStatus?.model_config?.endpoint || 'http://127.0.0.1:11434'
  );
  const [modelName, setModelName] = useState(
    systemStatus?.model_config?.model_name || 'mrpl-llama3-industrial-q4'
  );
  const [saving, setSaving] = useState(false);
  const [configMessage, setConfigMessage] = useState<string | null>(null);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setConfigMessage(null);
      const res = await apiClient.updateSystemConfig({
        provider,
        endpoint,
        model_name: modelName,
      });
      setConfigMessage(`Configuration updated: ${res.health_check.message}`);
      onRefresh();
    } catch (err: any) {
      setConfigMessage(`Config update failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status?: ComponentHealth) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold';
      case 'DEMO':
        return 'bg-amber-100 text-amber-900 border-amber-400 font-bold';
      case 'ERROR':
        return 'bg-rose-100 text-rose-900 border-rose-400 font-bold';
      default:
        return 'bg-slate-200 text-slate-800 border-slate-400 font-bold';
    }
  };

  const components = systemStatus?.components;

  const componentList = [
    {
      name: 'Frontend Engine',
      status: components?.frontend?.status || 'ACTIVE',
      details: components?.frontend?.details || 'React 19 + Vite Offline Enterprise UI',
      icon: Activity,
    },
    {
      name: 'Backend API Service',
      status: components?.backend?.status || 'ACTIVE',
      details: components?.backend?.details || 'Node/Express Local Sovereign API Engine',
      icon: Server,
    },
    {
      name: 'Local LLM Inference Engine',
      status: components?.local_llm?.status || 'DEMO',
      details:
        components?.local_llm?.details ||
        'Ollama / vLLM local adapter (Operating in deterministic Demo Mode)',
      extra: `Model: ${components?.local_llm?.model || 'mrpl-llama3'} • Endpoint: ${
        components?.local_llm?.endpoint || '127.0.0.1:11434'
      }`,
      icon: Cpu,
    },
    {
      name: 'Dense Embedding Model',
      status: components?.embedding_model?.status || 'ACTIVE',
      details:
        components?.embedding_model?.details ||
        'Deterministic 64-Dim Industrial Dense Semantic Vector Engine',
      icon: Database,
    },
    {
      name: 'Local OCR Pipeline',
      status: components?.ocr_adapter?.status || 'ACTIVE',
      details: components?.ocr_adapter?.details || 'Local CPU text-density & scan adapter',
      icon: Activity,
    },
    {
      name: 'Local RAG Service',
      status: components?.rag_service?.status || 'ACTIVE',
      details:
        components?.rag_service?.details ||
        'Hybrid Dense Vector (Cosine) + Sparse (BM25) Industrial Retriever',
      extra: `${components?.rag_service?.indexed_chunks || 0} indexed knowledge chunks`,
      icon: Database,
    },
    {
      name: 'Vector Knowledge Store',
      status: components?.vector_store?.status || 'ACTIVE',
      details: components?.vector_store?.details || 'In-Memory Indexed Store with JSON File Persistence',
      icon: Database,
    },
    {
      name: 'Cryptographic Audit Logger',
      status: components?.audit_logger?.status || 'ACTIVE',
      details: components?.audit_logger?.details || 'Cryptographically Chained Local JSONL Ledger',
      extra: `${components?.audit_logger?.total_events || 0} total immutable audit events`,
      icon: Shield,
    },
    {
      name: 'Zero-Egress Network Policy',
      status: components?.network_policy?.status || 'ACTIVE',
      details: components?.network_policy?.details || 'BLOCK_ALL outbound internet traffic',
      icon: Network,
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-white overflow-hidden p-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-300 shrink-0">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <Activity className="w-4 h-4 text-blue-700" />
            <span>On-Premise Infrastructure & Component Health</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Real-time diagnostics of sovereign modular subsystems, local model endpoints, and network policies.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onRefresh}
            className="px-3 py-1.5 border border-slate-300 rounded text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer flex items-center space-x-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Health Check</span>
          </button>
          <button
            onClick={() => setEditingConfig(!editingConfig)}
            className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded text-xs font-bold transition-colors cursor-pointer flex items-center space-x-1 border border-blue-900"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{editingConfig ? 'Hide Adapter Config' : 'Configure Local LLM'}</span>
          </button>
        </div>
      </div>

      {/* Local LLM Configuration Sandbox */}
      {editingConfig && (
        <div className="mt-4 p-4 rounded border border-slate-300 bg-slate-100 space-y-3 shrink-0 animate-in fade-in">
          <div className="flex items-center justify-between pb-2 border-b border-slate-300">
            <span className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
              <Settings className="w-3.5 h-3.5 text-blue-700" />
              <span>Local Model Provider Adapter (Ollama / vLLM / Demo)</span>
            </span>
            <span className="text-xs text-slate-600 font-medium">
              Changes take effect immediately on-premise
            </span>
          </div>

          <form onSubmit={handleSaveConfig} className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-slate-700 uppercase block mb-1 font-bold">
                Model Provider
              </label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value as ModelProvider)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-800 font-medium focus:outline-hidden"
              >
                <option value="ollama">Ollama (Default: port 11434)</option>
                <option value="vllm">vLLM OpenAI-Compatible (port 8000)</option>
                <option value="demo">Demo Mode (Synthetic Deterministic)</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-700 uppercase block mb-1 font-bold">
                Local Endpoint URL
              </label>
              <input
                type="text"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                placeholder="http://127.0.0.1:11434"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-800 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="text-xs text-slate-700 uppercase block mb-1 font-bold">
                Approved Local Model Name
              </label>
              <input
                type="text"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                placeholder="e.g. llama3:8b or mrpl-q4"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-800 focus:outline-hidden"
              />
            </div>

            <div className="md:col-span-3 flex items-center justify-between pt-2 border-t border-slate-300">
              <span className="text-xs text-slate-600 font-medium">
                {configMessage || 'If Ollama is not installed locally, Demo Mode is automatically engaged with clear badges.'}
              </span>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-1.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white rounded text-xs font-bold transition-colors cursor-pointer border border-blue-900"
              >
                {saving ? 'Testing & Saving...' : 'Save & Test Connection'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Component Grid */}
      <div className="flex-1 overflow-y-auto mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pr-1">
        {componentList.map((comp, idx) => {
          const Icon = comp.icon;
          return (
            <div
              key={idx}
              className="p-4 bg-white border border-slate-300 rounded flex flex-col justify-between text-xs hover:border-blue-500 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2">
                  <span className="font-bold text-slate-900 flex items-center space-x-1.5">
                    <Icon className="w-4 h-4 text-blue-700" />
                    <span>{comp.name}</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold border ${getStatusBadge(
                      comp.status as ComponentHealth
                    )}`}
                  >
                    {comp.status}
                  </span>
                </div>
                <p className="text-slate-700 text-xs leading-relaxed">{comp.details}</p>
              </div>

              {comp.extra && (
                <div className="mt-3 pt-2 border-t border-slate-200 text-xs text-slate-600 font-semibold">
                  {comp.extra}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
