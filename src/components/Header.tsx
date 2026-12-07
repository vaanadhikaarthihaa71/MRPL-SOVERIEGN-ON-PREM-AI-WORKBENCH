import React from 'react';
import { MoreVertical } from 'lucide-react';
import { SystemStatusData } from '../types';

interface HeaderProps {
  systemStatus: SystemStatusData | null;
  onOpenSecurityModal: () => void;
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  systemStatus,
  onOpenSecurityModal,
  onToggleSidebar,
  isSidebarOpen,
}) => {
  return (
    <header
      id="app-header"
      className="h-14 border-b border-slate-800 flex items-center justify-between px-4 sm:px-6 bg-slate-900 text-white shrink-0 select-none"
    >
      {/* Left branding & 3-Dots Menu Trigger */}
      <div className="flex items-center space-x-3">
        {/* Three dots menu toggle */}
        <button
          id="btn-toggle-menu"
          onClick={onToggleSidebar}
          aria-label="Toggle main modules menu"
          title="Toggle Main Modules & New Session"
          className={`p-2 rounded-md border transition-colors cursor-pointer flex items-center justify-center ${
            isSidebarOpen
              ? 'bg-slate-800 text-white border-slate-600'
              : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
          }`}
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-2">
          <h1 className="font-bold text-sm tracking-tight text-white">
            MRPL Sovereign On-Premise AI Workbench
          </h1>
        </div>
      </div>
    </header>
  );
};
