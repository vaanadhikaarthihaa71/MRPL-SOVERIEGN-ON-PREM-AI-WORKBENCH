import React, { useState, useEffect } from 'react';
import {
  FileSearch,
  RefreshCw,
  X,
} from 'lucide-react';
import { AuditEvent } from '../types';
import { apiClient } from '../api/client';

export const AuditLogsView: React.FC = () => {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null);

  // Filters
  const [actionFilter, setActionFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getAuditLogs({
        action: actionFilter !== 'ALL' ? actionFilter : undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        search: search.trim() || undefined,
      });
      setEvents(data.events || []);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuditLogs();
  }, [actionFilter, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadAuditLogs();
  };

  const getStatusBadge = (status: AuditEvent['status']) => {
    switch (status) {
      case 'SUCCESS':
        return 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold';
      case 'WARNING':
        return 'bg-amber-100 text-amber-900 border-amber-400 font-bold';
      case 'FAILED':
      case 'BLOCKED':
        return 'bg-rose-100 text-rose-900 border-rose-400 font-bold';
      default:
        return 'bg-slate-200 text-slate-800 border-slate-400 font-bold';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white overflow-hidden p-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-300 shrink-0">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <FileSearch className="w-4 h-4 text-blue-700" />
            <span>Activity & Change Log</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Log of document queries, uploads, evidence verifications, and engineer approvals.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={loadAuditLogs}
            disabled={loading}
            className="px-3 py-1.5 border border-slate-300 rounded text-xs text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer flex items-center space-x-1 font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <form onSubmit={handleSearchSubmit} className="flex items-center space-x-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, User, or Action..."
            className="w-72 px-3 py-1.5 bg-slate-100 border border-slate-300 rounded text-xs text-slate-900 placeholder:text-slate-500 focus:outline-hidden focus:bg-white focus:border-blue-700"
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-blue-700 text-white rounded text-xs font-bold hover:bg-blue-800 transition-colors cursor-pointer border border-blue-900"
          >
            Filter
          </button>
        </form>

        <div className="flex items-center space-x-2 text-xs">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-100 border border-slate-300 rounded text-slate-800 font-medium focus:outline-hidden"
          >
            <option value="ALL">All Actions</option>
            <option value="ANSWER_GENERATED">ANSWER_GENERATED</option>
            <option value="MODEL_INFERENCE">MODEL_INFERENCE</option>
            <option value="DOCUMENT_UPLOADED">DOCUMENT_UPLOADED</option>
            <option value="DOCUMENT_PROCESSED">DOCUMENT_PROCESSED</option>
            <option value="OCR_EXECUTED">OCR_EXECUTED</option>
            <option value="RAG_SEARCH">RAG_SEARCH</option>
            <option value="EVIDENCE_VERIFIED">EVIDENCE_VERIFIED</option>
            <option value="DELIVERABLE_CREATED">DELIVERABLE_CREATED</option>
            <option value="DELIVERABLE_APPROVED">DELIVERABLE_APPROVED</option>
            <option value="DELIVERABLE_REJECTED">DELIVERABLE_REJECTED</option>
            <option value="SECURITY_EVENT">SECURITY_EVENT</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-100 border border-slate-300 rounded text-slate-800 font-medium focus:outline-hidden"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="WARNING">WARNING</option>
            <option value="FAILED">FAILED</option>
            <option value="BLOCKED">BLOCKED</option>
          </select>
        </div>
      </div>

      {/* Audit Events Table */}
      <div className="flex-1 overflow-y-auto mt-4 border border-slate-300 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-200 text-slate-800 border-b border-slate-300 font-bold">
              <th className="p-3 font-bold">Event ID</th>
              <th className="p-3 font-bold">Timestamp</th>
              <th className="p-3 font-bold">Action</th>
              <th className="p-3 font-bold">User</th>
              <th className="p-3 font-bold">Subsystem</th>
              <th className="p-3 font-bold">Status</th>
              <th className="p-3 font-bold text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {events.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500 font-semibold">
                  No records match the current filter.
                </td>
              </tr>
            ) : (
              events.map((event) => (
                <tr key={event.event_id} className="hover:bg-slate-100 transition-colors">
                  <td className="p-3 font-bold text-slate-900">{event.event_id}</td>
                  <td className="p-3 text-slate-600 text-xs font-medium">
                    {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </td>
                  <td className="p-3">
                    <span className="font-bold text-slate-900">{event.action}</span>
                  </td>
                  <td className="p-3 text-slate-800 font-medium">{event.user_id}</td>
                  <td className="p-3 text-slate-700 text-xs font-semibold">
                    {event.model || 'Local Search'}
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-bold border ${getStatusBadge(
                        event.status
                      )}`}
                    >
                      {event.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => setSelectedEvent(event)}
                      className="px-2.5 py-1 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-colors cursor-pointer border border-blue-900"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-lg border border-slate-300 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
            <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-950 flex items-center justify-between text-white">
              <div className="flex items-center space-x-2">
                <FileSearch className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-bold text-white">
                  Event Details: {selectedEvent.event_id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="p-1 rounded text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 max-h-96 overflow-y-auto bg-slate-900 text-emerald-400 font-mono text-xs rounded m-4 border border-slate-950">
              <pre>{JSON.stringify(selectedEvent, null, 2)}</pre>
            </div>
            <div className="px-5 py-3 bg-slate-100 border-t border-slate-300 flex justify-end">
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-1.5 bg-blue-700 text-white rounded text-xs font-bold hover:bg-blue-800 cursor-pointer border border-blue-900"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

