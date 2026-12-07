import React, { useState } from 'react';
import { X, FileCheck, Shield, AlertCircle } from 'lucide-react';
import { apiClient } from '../api/client';

interface CreateDeliverableModalProps {
  initialContent?: string;
  initialEvidenceIds?: string[];
  onClose: () => void;
  onCreated: () => void;
}

export const CreateDeliverableModal: React.FC<CreateDeliverableModalProps> = ({
  initialContent = '',
  initialEvidenceIds = [],
  onClose,
  onCreated,
}) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('EQUIPMENT_HEALTH_SUMMARY');
  const [content, setContent] = useState(initialContent);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Title and Content are mandatory.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await apiClient.createDeliverable({
        title: title.trim(),
        type,
        content: content.trim(),
        evidence_ids: initialEvidenceIds,
        source_documents: ['DOC-MRPL-001', 'DOC-MRPL-002'],
      });
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Creation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-lg border border-slate-300 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
        <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-950 flex items-center justify-between text-white">
          <div className="flex items-center space-x-2">
            <FileCheck className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white">
              Draft Plant Turnaround & Inspection Deliverable
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-100 border border-rose-400 text-rose-900 rounded flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-700" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-700 uppercase font-bold block mb-1">
                Deliverable Title
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. CDU-II Turnaround Inspection Summary"
                className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded text-xs text-slate-900 focus:outline-hidden focus:bg-white focus:border-slate-900"
                required
              />
            </div>

            <div>
              <label className="text-xs text-slate-700 uppercase font-bold block mb-1">
                Deliverable Category
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded text-xs text-slate-900 focus:outline-hidden focus:bg-white focus:border-slate-900 font-medium"
              >
                <option value="EQUIPMENT_HEALTH_SUMMARY">EQUIPMENT_HEALTH_SUMMARY</option>
                <option value="TURNAROUND_ACTION_PLAN">TURNAROUND_ACTION_PLAN</option>
                <option value="CORROSION_RISK_AUDIT">CORROSION_RISK_AUDIT</option>
                <option value="SAFETY_CHECKLIST">SAFETY_CHECKLIST</option>
                <option value="TECHNICAL_EXPLANATION">TECHNICAL_EXPLANATION</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-700 uppercase font-bold block mb-1">
              Deliverable Body Content
            </label>
            <textarea
              rows={8}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste generated summary or draft inspection findings..."
              className="w-full p-3 bg-slate-100 border border-slate-300 rounded text-xs text-slate-900 leading-relaxed focus:outline-hidden focus:bg-white focus:border-slate-900 font-sans"
              required
            />
          </div>

          {initialEvidenceIds.length > 0 && (
            <div className="p-2.5 bg-slate-100 rounded border border-slate-300 text-xs text-slate-600 font-medium">
              Attaching {initialEvidenceIds.length} verified source citation(s) to this deliverable record.
            </div>
          )}

          <div className="pt-2 border-t border-slate-300 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 border border-slate-300 rounded text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-1.5 bg-slate-900 text-white rounded text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer border border-slate-950"
            >
              {loading ? 'Creating Draft...' : 'Create Deliverable Draft'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
