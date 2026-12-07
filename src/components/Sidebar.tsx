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
      badgeColor: 'bg-amber-100 text-amber-900 border border-amber-300',
    },
    { id: 'audit' as NavView, label: 'Audit Logs' },
  ];

  return (
    <aside
      id="app-sidebar"
      className="w-64 border-r border-slate-300 flex flex-col bg-slate-100 text-slate-800 shrink-0 select-none h-full z-30"
    >
      {/* Top Header of Sidebar */}
      <div className="p-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-200">
        <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          Workspace Navigation
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-300 transition-colors cursor-pointer"
            title="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {/* New Session Button */}
        <button
          id="btn-new-session"
          onClick={() => {
            onNewSession();
          }}
          className="w-full flex items-center justify-center px-3 py-2 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded mb-4 transition-colors cursor-pointer border border-slate-950 shadow-xs"
        >
          <span className="mr-2 font-bold text-base leading-none">+</span>
          <span>New Session</span>
        </button>

        {/* Navigation list */}
        <div className="text-xs uppercase font-bold text-slate-500 px-3 py-1.5 tracking-wider">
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
                  ? 'bg-slate-900 text-white font-semibold shadow-xs'
                  : 'text-slate-700 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <span className="truncate">{item.label}</span>
              {item.badge && (
                <span
                  className={`text-xs px-2 py-0.5 rounded font-bold ${
                    item.badgeColor || (isActive ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-700')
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
