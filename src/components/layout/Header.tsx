'use client';

import React from 'react';
import { Menu, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { User, ViewType } from '@/types';
import { Security } from '@/lib/security';

interface HeaderProps {
  activeView: ViewType;
  currentUser: User | null;
  onOpenMobileMenu: () => void;
  onOpenCommandPalette: () => void;
  onOpenSecurityModal: () => void;
  onLockVault: () => void;
}

const VIEW_TITLES: Record<ViewType, { title: string; desc: string }> = {
  dashboard: { title: 'Executive Overview', desc: 'Real-time enterprise operations & telemetry' },
  projects: { title: 'Projects Portfolio', desc: 'Active client deliverables & engineering roadmaps' },
  clients: { title: 'Enterprise Clients', desc: 'Corporate relationships & contracted institutional accounts' },
  employees: { title: 'Employees & Alumni', desc: 'Unified active workforce & historical project collaborators' },
  documents: { title: 'Important Documents', desc: 'Master governance repository & compliance charters' },
  templates: { title: 'Enterprise Templates', desc: 'Operational blueprints, technical specs & legal boilerplate' },
  internships: { title: 'Internship Pipeline', desc: 'Candidate evaluation & tracking' },
  credentials: { title: 'Credentials Vault', desc: 'Cryptographically secured KMS, production & API secrets' },
  users: { title: 'Users & Roles', desc: 'Corporate directory & authorized accounts' },
};

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onOpenMobileMenu,
  onOpenCommandPalette,
  onOpenSecurityModal,
  onLockVault,
}) => {
  const isVaultUnlocked = Security.isUnlocked();
  const viewInfo = VIEW_TITLES[activeView] || VIEW_TITLES.dashboard;

  return (
    <header className="min-h-[4.5rem] sm:h-20 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 sticky top-0 z-20 shrink-0">
      <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
        {/* Mobile Drawer Toggle */}
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-base sm:text-xl font-extrabold text-white tracking-tight truncate">
              {viewInfo.title}
            </h2>
            <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shrink-0">
              DOMARI LABS
            </span>
          </div>
          <p className="hidden sm:block text-xs text-slate-400 mt-0.5 truncate">{viewInfo.desc}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Mobile Quick Find Button */}
        <button
          onClick={onOpenCommandPalette}
          className="md:hidden p-2 rounded-xl text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all"
          title="Quick Find"
          aria-label="Quick Find"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Desktop Spotlight / Command Palette Button (Ctrl + K) */}
        <button
          onClick={onOpenCommandPalette}
          className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all shadow-sm"
        >
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <span>Quick Find...</span>
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
            Ctrl K
          </kbd>
        </button>

        {/* Header Security Indicator / Quick Lock */}
        {isVaultUnlocked ? (
          <button
            onClick={onLockVault}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all cursor-pointer"
            title="Vault Unlocked. Click to Lock immediately."
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xs:inline sm:inline">Vault Cleared</span>
          </button>
        ) : (
          <button
            onClick={onOpenSecurityModal}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 hover:bg-purple-500/20 transition-all cursor-pointer"
            title="Sensitive Secrets Encrypted. Click to Unlock."
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xs:inline sm:inline">Vault Locked</span>
          </button>
        )}
      </div>
    </header>
  );
};
