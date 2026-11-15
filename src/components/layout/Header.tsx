'use client';

import React from 'react';
import { Search, ShieldAlert, ShieldCheck, Database } from 'lucide-react';
import { User, ViewType } from '@/types';
import { Security } from '@/lib/security';
import { SupabaseDB } from '@/lib/supabase';

interface HeaderProps {
  activeView: ViewType;
  currentUser: User | null;
  onOpenCommandPalette: () => void;
  onOpenSupabaseModal: () => void;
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
  internships: { title: 'Internship Pipeline', desc: 'CMU Africa & ALU candidate evaluation & tracking' },
  credentials: { title: 'Credentials Vault', desc: 'Cryptographically secured KMS, production & API secrets' },
  users: { title: 'Users & Roles', desc: 'Domari Labs corporate directory & authorized board governance' },
};

export const Header: React.FC<HeaderProps> = ({
  activeView,
  currentUser,
  onOpenCommandPalette,
  onOpenSupabaseModal,
  onOpenSecurityModal,
  onLockVault,
}) => {
  const isVaultUnlocked = Security.isUnlocked();
  const isSupabaseConfigured = SupabaseDB.isConfigured();
  const viewInfo = VIEW_TITLES[activeView] || VIEW_TITLES.dashboard;

  return (
    <header className="h-20 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white tracking-tight">{viewInfo.title}</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              DOMARI LABS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{viewInfo.desc}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Spotlight / Command Palette Button (Ctrl + K) */}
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

        {/* Real Supabase Cloud Database Status & Configuration */}
        <button
          onClick={onOpenSupabaseModal}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-slate-300 hover:text-white transition-all shadow-sm"
          title="Configure Real Supabase Database"
        >
          <span className={`status-dot ${isSupabaseConfigured ? 'status-dot-emerald' : 'status-dot-amber'}`} />
          <span>{isSupabaseConfigured ? 'Supabase Live' : 'Database Cloud'}</span>
        </button>

        {/* Header Security Indicator / Quick Lock */}
        {isVaultUnlocked ? (
          <button
            onClick={onLockVault}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all cursor-pointer"
            title="Vault Unlocked. Click to Lock immediately."
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Vault Cleared</span>
          </button>
        ) : (
          <button
            onClick={onOpenSecurityModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 hover:bg-purple-500/20 transition-all cursor-pointer"
            title="Sensitive Secrets Encrypted. Click to Unlock."
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Vault Locked</span>
          </button>
        )}
      </div>
    </header>
  );
};

