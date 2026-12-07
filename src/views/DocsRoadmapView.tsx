import React from 'react';
import { BookOpen, Shield, Terminal, Server, Layers } from 'lucide-react';

export const DocsRoadmapView: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col h-full bg-white overflow-hidden p-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-300 shrink-0">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <BookOpen className="w-4 h-4 text-blue-700" />
            <span>Architecture & System Documentation</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Technical overview of the on-premise local search pipeline and API endpoints.
          </p>
        </div>
      </div>

      {/* Main Documentation Content */}
      <div className="flex-1 overflow-y-auto mt-4 space-y-6 text-xs pr-2">
        {/* Section 1: Local Setup */}
        <div className="p-4 rounded-lg border border-slate-300 bg-slate-100 space-y-3">
          <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm">
            <Terminal className="w-4 h-4 text-blue-700" />
            <span>1. Local System Execution</span>
          </div>
          <p className="text-slate-800 leading-relaxed text-xs">
            The application operates entirely on local hardware, processing documents, running local semantic retrieval, and preserving data privacy without sending information to external cloud providers.
          </p>
          <div className="p-3 bg-slate-900 text-slate-100 rounded text-xs font-mono space-y-1 overflow-x-auto border border-slate-950">
            <div className="text-slate-400 font-semibold"># Start local server</div>
            <div className="text-white font-bold">npm run dev</div>
            <div className="text-slate-400 font-semibold pt-1"># Open local application</div>
            <div className="text-white font-bold">http://localhost:3000</div>
          </div>
        </div>

        {/* Section 2: Security & Privacy */}
        <div className="p-4 rounded-lg border border-slate-300 bg-white space-y-3">
          <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm">
            <Shield className="w-4 h-4 text-blue-700" />
            <span>2. Security & Data Protection</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-100 rounded border border-slate-300 space-y-1">
              <span className="font-bold text-slate-900 text-xs">Application Level</span>
              <ul className="list-disc list-inside text-slate-700 space-y-1 text-xs font-medium">
                <li>Local document indexing and search</li>
                <li>Audit logging for all queries and actions</li>
                <li>Human engineer sign-off on deliverables</li>
              </ul>
            </div>
            <div className="p-3 bg-slate-100 rounded border border-slate-300 space-y-1">
              <span className="font-bold text-slate-900 text-xs">Storage Level</span>
              <ul className="list-disc list-inside text-slate-700 space-y-1 text-xs font-medium">
                <li>Local disk storage for document files</li>
                <li>Encrypted data directories</li>
                <li>Full audit activity trail</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Section 3: REST API Documentation */}
        <div className="p-4 rounded-lg border border-slate-300 bg-white space-y-3">
          <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm">
            <Server className="w-4 h-4 text-blue-700" />
            <span>3. Local REST API Endpoints</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded bg-slate-100 border border-slate-300">
              <code className="font-bold text-blue-800">GET /api/health</code>
              <p className="text-slate-700 text-xs mt-0.5 font-medium">System status & health check</p>
            </div>
            <div className="p-2.5 rounded bg-slate-100 border border-slate-300">
              <code className="font-bold text-blue-800">POST /api/documents/upload</code>
              <p className="text-slate-700 text-xs mt-0.5 font-medium">Ingest PDF, DOCX, or text log files</p>
            </div>
            <div className="p-2.5 rounded bg-slate-100 border border-slate-300">
              <code className="font-bold text-blue-800">POST /api/chat</code>
              <p className="text-slate-700 text-xs mt-0.5 font-medium">Document search and inquiry assistant</p>
            </div>
            <div className="p-2.5 rounded bg-slate-100 border border-slate-300">
              <code className="font-bold text-blue-800">POST /api/deliverables/:id/approve</code>
              <p className="text-slate-700 text-xs mt-0.5 font-medium">Engineer review and sign-off</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

