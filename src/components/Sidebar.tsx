import React from 'react';
import { X } from 'lucide-react';
import { NavView } from '../types';

interface SidebarProps {
  currentView: NavView;
  onSelectView: (view: NavView) => void;
  onNewSession: () => void;
  onClose?: () => void;
  pendingDeliverablesCount?: number;
  documentsCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  onNewSession,
  onClose,
  pendingDeliverablesCount = 0,
  documentsCount = 0,
}) => {
  const navItems = [
    { id: 'chat' as NavView, label: 'Chat Session' },
    {
      id: 'documents' as NavView,
      label: 'Documents',
      badge: documentsCount > 0 ? documentsCount : undefined,
    },
    { id: 'evidence' as NavView, label: 'Evidence' },
    {
      id: 'deliverables' as NavView,
      label: 'Deliverables',
      badge: pendingDeliverablesCount > 0 ? `${pendingDeliverablesCount} pending` : undefined,
      badgeColor: 'bg-[#B7791F]/20 text-amber-200 border border-[#B7791F]/40',
    },
    { id: 'audit' as NavView, label: 'Audit Logs' },
  ];

  return (
    <aside
      id="app-sidebar"
      className="w-64 border-r border-[#D9DEE3]/20 flex flex-col bg-[#1F2933] text-white shrink-0 select-none h-full z-30"
    >
      {/* Top Header of Sidebar */}
      <div className="p-3.5 border-b border-white/10 flex items-center justify-between bg-[#1F2933]">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Workspace Navigation
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#245A7A] transition-colors cursor-pointer"
            title="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto bg-[#1F2933]">
        {/* New Session Button */}
        <button
          id="btn-new-session"
          onClick={() => {
            onNewSession();
          }}
          className="w-full flex items-center justify-center px-3 py-2 text-sm font-bold text-white bg-[#245A7A] hover:bg-[#1b445c] rounded mb-4 transition-colors cursor-pointer border border-[#526777]"
        >
          <span className="mr-2 font-bold text-base leading-none">+</span>
          <span>New Session</span>
        </button>

        {/* Navigation list */}
        <div className="text-xs uppercase font-bold text-[#526777] px-3 py-1.5 tracking-wider">
          Main Modules
        </div>
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => {
                onSelectView(item.id);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#245A7A] text-white font-semibold shadow-xs'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="truncate">{item.label}</span>
              {item.badge && (
                <span
                  className={`text-xs px-2 py-0.5 rounded font-bold ${
                    item.badgeColor || (isActive ? 'bg-[#1b445c] text-white' : 'bg-[#526777]/30 text-slate-300')
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};


