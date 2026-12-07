import React, { useState } from 'react';
import { X, FilePlus, Shield, CheckCircle } from 'lucide-react';
import { DeliverableRecord } from '../types';
import { apiClient } from '../api/client';

interface CreateDeliverableModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialContent?: string;
  initialEvidenceIds?: string[];
  onCreated: (del: DeliverableRecord) => void;
}

export const CreateDeliverableModal: React.FC<CreateDeliverableModalProps> = ({
  isOpen,
  onClose,
  initialContent = '',
  initialEvidenceIds = [],
  onCreated,
}) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<DeliverableRecord['type']>('INSPECTION_SUMMARY');
  const [content, setContent] = useState(initialContent);
  const [sourceDocs, setSourceDocs] = useState('DOC-MRPL-001 (sample_inspection_report.pdf)');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialContent) setContent(initialContent);
    if (!title && initialContent) {
      setTitle('Operational Inspection Assessment Deliverable');
    }
  }, [initialContent]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Title and content are required.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await apiClient.createDeliverable({
        title: title.trim(),
        type,
        content: content.trim(),
        source_documents: [sourceDocs.split(' ')[0]],
        evidence_ids: initialEvidenceIds,
      });
      onCreated(res);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create deliverable');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-lg border border-slate-300 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
        <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-950 flex items-center justify-between text-white">
          <div className="flex items-center space-x-2">
            <FilePlus className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white">
              Draft New Sovereign Deliverable (Requires Human Sign-Off)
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
            <div className="p-3 bg-rose-100 border border-rose-400 text-rose-900 font-bold rounded">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs text-slate-700 uppercase block mb-1 font-bold">
              Deliverable Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. CDU-II Turnaround Column C-101 Integrity Assessment"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900 font-medium focus:outline-hidden focus:border-blue-700"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-700 uppercase block mb-1 font-bold">
                Deliverable Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as DeliverableRecord['type'])}
                className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900 font-medium focus:outline-hidden"
              >
                <option value="INSPECTION_SUMMARY">INSPECTION_SUMMARY</option>
                <option value="SAFETY_AUDIT">SAFETY_AUDIT</option>
                <option value="MAINTENANCE_SCHEDULE">MAINTENANCE_SCHEDULE</option>
                <option value="EQUIPMENT_ASSESSMENT">EQUIPMENT_ASSESSMENT</option>
                <option value="INCIDENT_ROOT_CAUSE">INCIDENT_ROOT_CAUSE</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-700 uppercase block mb-1 font-bold">
                Source Document Reference
              </label>
              <input
                type="text"
                value={sourceDocs}
                onChange={(e) => setSourceDocs(e.target.value)}
                className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900 font-medium focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-700 uppercase block mb-1 font-bold">
              Technical Content & Findings
            </label>
            <textarea
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter technical summary, ultrasonic readings, fouling assessments, and recommended work orders..."
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900 leading-relaxed font-medium focus:outline-hidden focus:border-blue-700"
            />
          </div>

          <div className="p-3 bg-slate-100 rounded border border-slate-300 text-xs text-slate-700">
            Initial Status will be set to <strong className="text-slate-900">PENDING_APPROVAL</strong>. Human review is strictly enforced by policy.
          </div>

          <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 border border-slate-300 rounded text-xs text-slate-800 font-semibold hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded text-xs font-bold cursor-pointer border border-blue-900"
            >
              {loading ? 'Creating...' : 'Submit to Approval Pipeline'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
