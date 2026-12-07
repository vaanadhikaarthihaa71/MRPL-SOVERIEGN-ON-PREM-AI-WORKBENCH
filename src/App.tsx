import React, { useState, useEffect } from 'react';
import { NavView, ChatMessage, DocumentRecord, EvidenceRecord, DeliverableRecord, SystemStatusData } from './types';
import { apiClient } from './api/client';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { SecurityStatusBanner } from './components/SecurityStatusBanner';
import { EvidenceModal } from './components/EvidenceModal';
import { DeliverableModal } from './components/DeliverableModal';
import { CreateDeliverableModal } from './components/CreateDeliverableModal';

import { ChatView } from './views/ChatView';
import { DocumentsView } from './views/DocumentsView';
import { EvidenceView } from './views/EvidenceView';
import { DeliverablesView } from './views/DeliverablesView';
import { AuditLogsView } from './views/AuditLogsView';
import { SystemStatusView } from './views/SystemStatusView';
import { DocsRoadmapView } from './views/DocsRoadmapView';

export default function App() {
  const [currentView, setCurrentView] = useState<NavView>('chat');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [evidenceList, setEvidenceList] = useState<EvidenceRecord[]>([]);
  const [deliverables, setDeliverables] = useState<DeliverableRecord[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatusData | null>(null);

  // Modals
  const [activeEvidence, setActiveEvidence] = useState<EvidenceRecord | null>(null);
  const [activeDeliverable, setActiveDeliverable] = useState<DeliverableRecord | null>(null);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showCreateDeliverableModal, setShowCreateDeliverableModal] = useState(false);
  const [createDelivContent, setCreateDelivContent] = useState('');
  const [createDelivEvIds, setCreateDelivEvIds] = useState<string[]>([]);

  // Initial Data Load
  const loadAllData = async () => {
    try {
      const [docs, ev, dels, status] = await Promise.all([
        apiClient.getDocuments().catch(() => []),
        apiClient.getEvidence().catch(() => []),
        apiClient.getDeliverables().catch(() => []),
        apiClient.getSystemStatus().catch(() => null),
      ]);
      setDocuments(docs);
      setEvidenceList(ev);
      setDeliverables(dels);
      setSystemStatus(status);
    } catch (err) {
      console.error('Data initialization error:', err);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `USR-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoadingChat(true);

    try {
      const res = await apiClient.sendChatMessage({
        message: text,
        userId: 'SEC-ENG-MRPL-04',
      });

      const assistantMsg: ChatMessage = {
        id: `AST-${Date.now()}`,
        role: 'assistant',
        content: res.answer,
        timestamp: new Date().toISOString(),
        model_name: res.model_name,
        model_provider: res.model_provider as any,
        is_demo: res.is_demo,
        task_route: res.task_route,
        evidence: res.evidence,
        verifications: res.verifications,
        overall_verification: res.overall_verification,
        confidence: res.confidence,
        audit_event_id: res.audit_event_id,
        processing_steps: res.processing_steps,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      
      // Update evidence list with newly retrieved citations
      if (res.evidence && res.evidence.length > 0) {
        setEvidenceList((prev) => {
          const combined = [...res.evidence, ...prev];
          const unique = Array.from(new Map(combined.map((item) => [item.evidence_id, item])).values());
          return unique;
        });
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `ERR-${Date.now()}`,
        role: 'assistant',
        content: `Error in sovereign execution pipeline: ${err.message || 'Local connection error'}`,
        timestamp: new Date().toISOString(),
        confidence: 'Insufficient',
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleNewSession = () => {
    setMessages([]);
    setCurrentView('chat');
    setIsSidebarOpen(false);
  };

  const handleSelectView = (view: NavView) => {
    setCurrentView(view);
    setIsSidebarOpen(false);
  };

  const handlePromoteToDeliverable = (content: string, evidenceIds: string[]) => {
    setCreateDelivContent(content);
    setCreateDelivEvIds(evidenceIds);
    setShowCreateDeliverableModal(true);
  };

  const handleApprove = async (id: string, reviewerId: string, comments: string) => {
    const updated = await apiClient.approveDeliverable(id, reviewerId, comments);
    setDeliverables((prev) => prev.map((d) => (d.deliverable_id === id ? updated : d)));
  };

  const handleReject = async (id: string, reviewerId: string, comments: string) => {
    const updated = await apiClient.rejectDeliverable(id, reviewerId, comments);
    setDeliverables((prev) => prev.map((d) => (d.deliverable_id === id ? updated : d)));
  };

  const handleRequestRevision = async (id: string, reviewerId: string, comments: string) => {
    const updated = await apiClient.requestDeliverableRevision(id, reviewerId, comments);
    setDeliverables((prev) => prev.map((d) => (d.deliverable_id === id ? updated : d)));
  };

  const pendingCount = deliverables.filter((d) => d.status === 'PENDING_APPROVAL').length;

  return (
    <div className="flex flex-col h-screen w-screen bg-[#F4F5F7] font-sans text-[#1F2933] select-text overflow-hidden">
      {/* Top Navigation */}
      <Header
        systemStatus={systemStatus}
        onOpenSecurityModal={() => setShowSecurityModal(true)}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        isSidebarOpen={isSidebarOpen}
      />

      {/* Main Workspace Frame */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Drawer / Sidebar (Toggled via 3-dots in header) */}
        {isSidebarOpen && (
          <>
            {/* Backdrop overlay */}
            <div
              className="fixed inset-0 bg-[#1F2933]/40 z-20 transition-opacity backdrop-blur-2xs"
              onClick={() => setIsSidebarOpen(false)}
            />
            {/* Sidebar drawer container */}
            <div className="absolute top-0 left-0 bottom-0 z-30 h-full animate-in slide-in-from-left duration-200 shadow-2xl">
              <Sidebar
                currentView={currentView}
                onSelectView={handleSelectView}
                onNewSession={handleNewSession}
                onClose={() => setIsSidebarOpen(false)}
                pendingDeliverablesCount={pendingCount}
                documentsCount={documents.length}
              />
            </div>
          </>
        )}

        {/* View Switcher Container (Front page / Chat view displays first) */}
        <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#F4F5F7]">
          {currentView === 'chat' && (
            <ChatView
              messages={messages}
              onSendMessage={handleSendMessage}
              loading={loadingChat}
              onOpenEvidence={(ev) => setActiveEvidence(ev)}
              onUploadClick={() => setCurrentView('documents')}
              onCreateDeliverableFromAnswer={handlePromoteToDeliverable}
            />
          )}

          {currentView === 'documents' && (
            <DocumentsView
              documents={documents}
              onRefresh={loadAllData}
              onSelectDocForChat={() => setCurrentView('chat')}
            />
          )}

          {currentView === 'evidence' && (
            <EvidenceView
              evidenceList={evidenceList}
              onSelectEvidence={(ev) => setActiveEvidence(ev)}
              onRefresh={loadAllData}
            />
          )}

          {currentView === 'deliverables' && (
            <DeliverablesView
              deliverables={deliverables}
              onRefresh={loadAllData}
              onOpenDeliverable={(del) => setActiveDeliverable(del)}
              onCreateNew={() => {
                setCreateDelivContent('');
                setCreateDelivEvIds([]);
                setShowCreateDeliverableModal(true);
              }}
            />
          )}

          {currentView === 'audit' && <AuditLogsView />}

          {currentView === 'status' && (
            <SystemStatusView systemStatus={systemStatus} onRefresh={loadAllData} />
          )}

          {currentView === 'docs' && <DocsRoadmapView />}
        </main>
      </div>

      {/* Modals & Dialogs */}
      <EvidenceModal
        evidence={activeEvidence}
        onClose={() => setActiveEvidence(null)}
      />

      <DeliverableModal
        deliverable={activeDeliverable}
        onClose={() => setActiveDeliverable(null)}
        onApprove={handleApprove}
        onReject={handleReject}
        onRequestRevision={handleRequestRevision}
      />

      <CreateDeliverableModal
        isOpen={showCreateDeliverableModal}
        onClose={() => setShowCreateDeliverableModal(false)}
        initialContent={createDelivContent}
        initialEvidenceIds={createDelivEvIds}
        onCreated={(newDel) => {
          setDeliverables((prev) => [newDel, ...prev]);
          setCurrentView('deliverables');
        }}
      />

      {showSecurityModal && (
        <SecurityStatusBanner
          systemStatus={systemStatus}
          onRefresh={loadAllData}
          onClose={() => setShowSecurityModal(false)}
          isModal={true}
        />
      )}
    </div>
  );
}
