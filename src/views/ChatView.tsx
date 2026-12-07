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
        return 'bg-[#287D3C]/10 text-[#287D3C] border-[#287D3C]/30 font-bold';
      case 'PARTIALLY_SUPPORTED':
        return 'bg-[#B7791F]/10 text-[#B7791F] border-[#B7791F]/30 font-bold';
      case 'CONTRADICTED':
      case 'INSUFFICIENT':
        return 'bg-[#B42318]/10 text-[#B42318] border-[#B42318]/30 font-bold';
      default:
        return 'bg-[#F4F5F7] text-[#526777] border-[#D9DEE3] font-bold';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F4F5F7] relative overflow-hidden">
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
                  <div className="bg-[#245A7A] text-white px-4 py-3 rounded-xl rounded-tr-none max-w-[85%] text-sm border border-[#1b445c] space-y-1 shadow-xs">
                    <div className="text-xs text-blue-100 flex items-center justify-between gap-4 font-sans font-semibold">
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
                  <div className="w-8 h-8 rounded bg-[#1F2933] border border-[#526777] flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-2xs">
                    MR
                  </div>
                  <div className="bg-[#FFFFFF] border border-[#D9DEE3] rounded-xl rounded-tl-none p-4.5 space-y-3 flex-1 shadow-xs">
                    {/* Header info */}
                    <div className="flex flex-wrap items-center justify-between pb-2 border-b border-[#D9DEE3] text-xs text-[#526777] gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-[#1F2933]">
                          {msg.task_route?.task_type || 'General Query'}
                        </span>
                        {msg.task_route?.selected_model && (
                          <span className="text-xs text-[#526777] font-semibold">
                            • {msg.task_route.selected_model}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="text-[#526777] hover:text-[#1F2933] p-1 rounded hover:bg-[#F4F5F7] transition-colors cursor-pointer"
                          title="Copy response"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-4 h-4 text-[#287D3C]" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <span className="text-xs text-[#526777] font-medium">
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Text Body */}
                    <div className="text-sm leading-relaxed text-[#1F2933] whitespace-pre-wrap">
                      {msg.content}
                    </div>

                    {/* Evidence Citations */}
                    {msg.evidence && msg.evidence.length > 0 && (
                      <div className="pt-2 border-t border-[#D9DEE3] space-y-1.5">
                        <div className="text-xs font-bold text-[#1F2933] uppercase tracking-wide">
                          Source References:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {msg.evidence.map((ev) => (
                            <button
                              key={ev.evidence_id}
                              onClick={() => onOpenEvidence(ev)}
                              className="bg-[#F4F5F7] hover:bg-white border border-[#D9DEE3] hover:border-[#245A7A] text-[#1F2933] hover:text-[#245A7A] px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer inline-flex items-center space-x-1.5 shadow-2xs"
                              title={`View citation from ${ev.document_name}`}
                            >
                              <FileText className="w-3.5 h-3.5 text-[#245A7A]" />
                              <span className="font-bold">{ev.evidence_id}</span>
                              <span className="text-[#526777]">• Page {ev.page}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Footer Actions */}
                    <div className="flex flex-wrap items-center justify-between pt-2 border-t border-[#D9DEE3] gap-2">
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
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-[#245A7A] hover:bg-[#1b445c] text-white border border-[#1b445c] rounded text-xs font-bold transition-colors cursor-pointer"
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
                <div className="w-8 h-8 rounded bg-[#1F2933] border border-[#526777] flex items-center justify-center text-white font-bold text-xs shrink-0">
                  MR
                </div>
                <div className="p-4 bg-[#FFFFFF] rounded-xl rounded-tl-none border border-[#D9DEE3] space-y-1.5 flex-1 shadow-xs">
                  <div className="text-sm font-bold text-[#1F2933] flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#245A7A]"></span>
                    <span>Searching local documents and verifying evidence...</span>
                  </div>
                  <p className="text-xs text-[#526777]">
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
      <div className="p-3 sm:p-5 border-t border-[#D9DEE3] bg-[#FFFFFF] shrink-0">
        <div className="max-w-4xl w-full mx-auto space-y-2">
          <form onSubmit={handleSubmit} className="relative flex items-center w-full">
            <input
              id="chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about refinery operations, inspection reports, or equipment logs..."
              className="w-full pl-4 pr-24 sm:pr-28 py-3 sm:py-3.5 bg-[#F4F5F7] border border-[#D9DEE3] rounded-lg text-sm text-[#1F2933] placeholder:text-[#526777] focus:outline-hidden focus:ring-2 focus:ring-[#245A7A] focus:border-[#245A7A] focus:bg-white transition-all font-medium"
              disabled={loading}
            />
            <div className="absolute right-1.5 sm:right-2 flex items-center space-x-1 sm:space-x-1.5">
              <button
                type="button"
                onClick={onUploadClick}
                className="p-1.5 sm:p-2 text-[#526777] hover:text-[#245A7A] hover:bg-[#F4F5F7] rounded transition-colors cursor-pointer"
                title="Upload document"
              >
                <Upload className="w-4 h-4" />
              </button>
              <button
                id="btn-send-message"
                type="submit"
                disabled={!input.trim() || loading}
                className="bg-[#245A7A] hover:bg-[#1b445c] disabled:bg-[#D9DEE3] disabled:text-[#526777] text-white px-3 sm:px-3.5 py-1.5 rounded text-xs font-bold transition-colors cursor-pointer border border-[#1b445c]"
              >
                Send
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-between text-xs text-[#526777] px-1 font-semibold gap-1">
            <span className="truncate">Local on-premise workspace • All data stored on local drive</span>
            <span className="shrink-0">CDU-II / Hydrocracker / SRU</span>
          </div>
        </div>
      </div>
    </div>
  );
};


