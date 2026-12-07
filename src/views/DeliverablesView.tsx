import React, { useState } from 'react';
import {
  CheckSquare,
  Plus,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { DeliverableRecord } from '../types';

interface DeliverablesViewProps {
  deliverables: DeliverableRecord[];
  onRefresh: () => void;
  onOpenDeliverable: (deliverable: DeliverableRecord) => void;
  onCreateNew: () => void;
}

export const DeliverablesView: React.FC<DeliverablesViewProps> = ({
  deliverables,
  onRefresh,
  onOpenDeliverable,
  onCreateNew,
}) => {
  const [filter, setFilter] = useState<string>('ALL');

  const filtered = deliverables.filter((d) => {
    if (filter === 'ALL') return true;
    return d.status === filter;
  });

  const getStatusBadge = (status: DeliverableRecord['status']) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold';
      case 'REJECTED':
        return 'bg-rose-100 text-rose-900 border-rose-400 font-bold';
      case 'REVISION_REQUIRED':
        return 'bg-amber-100 text-amber-900 border-amber-400 font-bold';
      default:
        return 'bg-blue-100 text-blue-900 border-blue-400 font-bold';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white overflow-hidden p-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-300 shrink-0">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <CheckSquare className="w-4 h-4 text-blue-700" />
            <span>Turnaround & Maintenance Deliverables</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Technical summaries and action plans with human engineer review and sign-off.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onRefresh}
            className="px-3 py-1.5 border border-slate-300 rounded text-xs text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer flex items-center space-x-1 font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <button
            onClick={onCreateNew}
            className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded text-xs font-bold tracking-wide transition-colors cursor-pointer flex items-center space-x-1.5 border border-blue-900"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Draft Deliverable</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mt-4 flex items-center space-x-2 shrink-0">
        {['ALL', 'PENDING_APPROVAL', 'APPROVED', 'REVISION_REQUIRED', 'REJECTED'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-3 py-1.5 rounded text-xs transition-colors cursor-pointer border ${
              filter === status
                ? 'bg-blue-700 text-white font-bold border-blue-900'
                : 'bg-slate-200 text-slate-800 hover:bg-slate-300 border-slate-300 font-semibold'
            }`}
          >
            {status === 'ALL'
              ? 'All'
              : status === 'PENDING_APPROVAL'
              ? 'Pending Review'
              : status === 'APPROVED'
              ? 'Approved'
              : status === 'REVISION_REQUIRED'
              ? 'Revisions Requested'
              : 'Rejected'}
          </button>
        ))}
      </div>

      {/* Deliverables List */}
      <div className="flex-1 overflow-y-auto mt-4 space-y-3">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs border border-slate-300 rounded font-semibold bg-slate-50">
            No deliverables found in this category. Click "Draft Deliverable" or create one from a Chat answer.
          </div>
        ) : (
          filtered.map((del) => (
            <div
              key={del.deliverable_id}
              onClick={() => onOpenDeliverable(del)}
              className="p-4 bg-white border border-slate-300 hover:border-blue-600 hover:bg-slate-50 rounded-lg cursor-pointer transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs group"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-900 text-sm group-hover:text-blue-700 transition-colors">
                    {del.title}
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-200 border border-slate-300 text-slate-800">
                    {del.type}
                  </span>
                </div>
                <p className="text-slate-700 text-xs leading-relaxed line-clamp-2">{del.content}</p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 font-sans font-medium">
                  <span className="font-bold text-slate-800">ID: {del.deliverable_id}</span>
                  <span>•</span>
                  <span>Created: {new Date(del.created_at).toLocaleDateString()}</span>
                  {del.approval && (
                    <>
                      <span>•</span>
                      <span className="text-slate-900 font-bold flex items-center space-x-1">
                        <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Signed by: {del.approval.reviewer_id}</span>
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-3 shrink-0 self-end md:self-center">
                <span
                  className={`px-2.5 py-1 rounded text-xs font-bold border ${getStatusBadge(
                    del.status
                  )}`}
                >
                  {del.status === 'PENDING_APPROVAL'
                    ? 'Pending Review'
                    : del.status === 'APPROVED'
                    ? 'Approved'
                    : del.status === 'REVISION_REQUIRED'
                    ? 'Revision Required'
                    : 'Rejected'}
                </span>
                <span className="text-xs font-bold text-blue-700 group-hover:underline">
                  Review & Sign →
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

