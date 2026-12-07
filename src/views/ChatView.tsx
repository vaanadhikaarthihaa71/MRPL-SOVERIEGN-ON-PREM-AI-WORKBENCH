import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Upload,
  FileText,
  FileCheck,
  Copy,
  Check,
  RotateCcw,
} from 'lucide-react';
import { ChatMessage, EvidenceRecord, VerificationClassification } from '../types';

interface ChatViewProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  loading: boolean;
  onOpenEvidence: (evidence: EvidenceRecord) => void;
  onUploadClick: () => void;
  onCreateDeliverableFromAnswer: (content: string, evidenceIds: string[]) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  onSendMessage,
  loading,
  onOpenEvidence,
  onUploadClick,
  onCreateDeliverableFromAnswer,
}) => {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const msg = input.trim();
    setInput('');
    onSendMessage(msg);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getVerificationBadge = (status?: VerificationClassification) => {
    switch (status) {
      case 'SUPPORTED':
        return 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold';
      case 'PARTIALLY_SUPPORTED':
        return 'bg-amber-100 text-amber-900 border-amber-400 font-bold';
      case 'CONTRADICTED':
      case 'INSUFFICIENT':
        return 'bg-rose-100 text-rose-900 border-rose-400 font-bold';
      default:
        return 'bg-slate-200 text-slate-800 border-slate-400 font-bold';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 relative overflow-hidden">
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8 flex flex-col space-y-6">
        {messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center" />
        ) : (
          <div className="max-w-4xl w-full mx-auto space-y-6">
            {messages.map((msg) =>
              msg.role === 'user' ? (
                /* User Message */
                <div key={msg.id} className="flex justify-end">
                  <div className="bg-slate-900 text-white px-4 py-3 rounded-xl rounded-tr-none max-w-[85%] text-sm border border-slate-950 space-y-1 shadow-xs">
                    <div className="text-xs text-slate-300 flex items-center justify-between gap-4 font-sans font-semibold">
                      <span>You (Plant Engineer)</span>
                      <span>
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="whitespace-pre-wrap leading-relaxed text-sm font-normal">
                      {msg.content}
                    </div>
                  </div>
                </div>
              ) : (
                /* Assistant Message */
                <div key={msg.id} className="flex space-x-3 max-w-[92%]">
                  <div className="w-8 h-8 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-2xs">
                    MR
                  </div>
                  <div className="bg-white border border-slate-300 rounded-xl rounded-tl-none p-4.5 space-y-3 flex-1 shadow-xs">
                    {/* Header info */}
                    <div className="flex flex-wrap items-center justify-between pb-2 border-b border-slate-200 text-xs text-slate-600 gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900">
                          {msg.task_route?.task_type || 'General Query'}
                        </span>
                        {msg.task_route?.selected_model && (
                          <span className="text-xs text-slate-600 font-semibold">
                            • {msg.task_route.selected_model}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="text-slate-600 hover:text-slate-900 p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Copy response"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-4 h-4 text-emerald-700" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <span className="text-xs text-slate-600 font-medium">
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Text Body */}
                    <div className="text-sm leading-relaxed text-slate-900 whitespace-pre-wrap">
                      {msg.content}
                    </div>

                    {/* Evidence Citations */}
                    {msg.evidence && msg.evidence.length > 0 && (
                      <div className="pt-2 border-t border-slate-200 space-y-1.5">
                        <div className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                          Source References:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {msg.evidence.map((ev) => (
                            <button
                              key={ev.evidence_id}
                              onClick={() => onOpenEvidence(ev)}
                              className="bg-slate-100 hover:bg-slate-200 border border-slate-300 hover:border-slate-800 text-slate-900 hover:text-slate-950 px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer inline-flex items-center space-x-1.5 shadow-2xs"
                              title={`View citation from ${ev.document_name}`}
                            >
                              <FileText className="w-3.5 h-3.5 text-slate-700" />
                              <span className="font-bold">{ev.evidence_id}</span>
                              <span className="text-slate-600">• Page {ev.page}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Footer Actions */}
                    <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-200 gap-2">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`px-2.5 py-0.5 rounded text-xs font-bold border ${getVerificationBadge(
                            msg.overall_verification
                          )}`}
                        >
                          {msg.overall_verification === 'SUPPORTED'
                            ? 'Verified with Evidence'
                            : msg.overall_verification === 'PARTIALLY_SUPPORTED'
                            ? 'Partially Verified'
                            : 'Unverified Claim'}
                        </span>
                      </div>

                      <button
                        onClick={() =>
                          onCreateDeliverableFromAnswer(
                            msg.content,
                            msg.evidence?.map((e) => e.evidence_id) || []
                          )
                        }
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white border border-slate-950 rounded text-xs font-bold transition-colors cursor-pointer shadow-xs"
                      >
                        <FileCheck className="w-3.5 h-3.5 text-white" />
                        <span>Create Deliverable Draft</span>
                      </button>
                    </div>
                  </div>
                </div>
              )
            )}

            {/* Loading / Searching indicator */}
            {loading && (
              <div className="flex space-x-3 max-w-[85%]">
                <div className="w-8 h-8 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-white font-bold text-xs shrink-0">
                  MR
                </div>
                <div className="p-4 bg-white rounded-xl rounded-tl-none border border-slate-300 space-y-1.5 flex-1 shadow-xs">
                  <div className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-900 animate-pulse"></span>
                    <span>Searching local documents and verifying evidence...</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Scanning indexed inspection logs and equipment records.
                  </p>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-3 sm:p-5 border-t border-slate-300 bg-white shrink-0">
        <div className="max-w-4xl w-full mx-auto space-y-2">
          <form onSubmit={handleSubmit} className="relative flex items-center w-full">
            <input
              id="chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about refinery operations, inspection reports, or equipment logs..."
              className="w-full pl-4 pr-24 sm:pr-28 py-3 sm:py-3.5 bg-slate-100 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-slate-900 focus:border-slate-900 focus:bg-white transition-all font-medium"
              disabled={loading}
            />
            <div className="absolute right-1.5 sm:right-2 flex items-center space-x-1 sm:space-x-1.5">
              <button
                type="button"
                onClick={onUploadClick}
                className="p-1.5 sm:p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded transition-colors cursor-pointer"
                title="Upload document"
              >
                <Upload className="w-4 h-4" />
              </button>
              <button
                id="btn-send-message"
                type="submit"
                disabled={!input.trim() || loading}
                className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:text-slate-500 text-white px-3 sm:px-3.5 py-1.5 rounded text-xs font-bold transition-colors cursor-pointer border border-slate-950 shadow-xs"
              >
                Send
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 px-1 font-semibold gap-1">
            <span className="truncate">Local on-premise workspace • All data stored on local drive</span>
            <span className="shrink-0">CDU-II / Hydrocracker / SRU</span>
          </div>
        </div>
      </div>
    </div>
  );
};
