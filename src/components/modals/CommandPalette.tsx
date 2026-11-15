'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  LayoutDashboard,
  FolderKanban,
  Building2,
  Users,
  FileText,
  FileCode2,
  GraduationCap,
  KeyRound,
  ShieldCheck,
  Plus,
  Database,
  LogOut,
  X,
  Sliders,
} from 'lucide-react';
import { ViewType } from '@/types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: ViewType) => void;
  onAction: (actionName: string) => void;
}

interface PaletteItem {
  id: string;
  title: string;
  category: 'Navigation' | 'Actions';
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onAction,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const items: PaletteItem[] = [
    // Navigation
    {
      id: 'nav-dashboard',
      title: 'Executive Telemetry & Dashboard',
      category: 'Navigation',
      icon: <LayoutDashboard className="w-4 h-4 text-indigo-400" />,
      action: () => {
        onNavigate('dashboard');
        onClose();
      },
    },
    {
      id: 'nav-projects',
      title: 'Strategic Project Initiatives & Pipelines',
      category: 'Navigation',
      icon: <FolderKanban className="w-4 h-4 text-indigo-400" />,
      action: () => {
        onNavigate('projects');
        onClose();
      },
    },
    {
      id: 'nav-clients',
      title: 'Enterprise Clients & Institutional Accounts',
      category: 'Navigation',
      icon: <Building2 className="w-4 h-4 text-emerald-400" />,
      action: () => {
        onNavigate('clients');
        onClose();
      },
    },
    {
      id: 'nav-employees',
      title: 'Unified Workforce, Alumni & Tenure Roster',
      category: 'Navigation',
      icon: <Users className="w-4 h-4 text-blue-400" />,
      action: () => {
        onNavigate('employees');
        onClose();
      },
    },
    {
      id: 'nav-documents',
      title: 'Enterprise Documents & Governance Repository',
      category: 'Navigation',
      icon: <FileText className="w-4 h-4 text-purple-400" />,
      action: () => {
        onNavigate('documents');
        onClose();
      },
    },
    {
      id: 'nav-templates',
      title: 'Operational Contracts & Governance Templates',
      category: 'Navigation',
      icon: <FileCode2 className="w-4 h-4 text-amber-400" />,
      action: () => {
        onNavigate('templates');
        onClose();
      },
    },
    {
      id: 'nav-internships',
      title: 'University Internship & Talent Pipeline',
      category: 'Navigation',
      icon: <GraduationCap className="w-4 h-4 text-cyan-400" />,
      action: () => {
        onNavigate('internships');
        onClose();
      },
    },
    {
      id: 'nav-credentials',
      title: 'KMS Vault & Cryptographic Secrets Enclave',
      category: 'Navigation',
      icon: <KeyRound className="w-4 h-4 text-amber-400" />,
      action: () => {
        onNavigate('credentials');
        onClose();
      },
    },
    {
      id: 'nav-users',
      title: 'Board of Directors & Authorized Accounts',
      category: 'Navigation',
      icon: <ShieldCheck className="w-4 h-4 text-indigo-400" />,
      action: () => {
        onNavigate('users');
        onClose();
      },
    },

    // Actions
    {
      id: 'act-new-project',
      title: 'Create New Project Initiative',
      category: 'Actions',
      icon: <Plus className="w-4 h-4 text-indigo-400" />,
      action: () => {
        onAction('openAddProject');
        onClose();
      },
    },
    {
      id: 'act-add-client',
      title: 'Add Institutional Client Partner',
      category: 'Actions',
      icon: <Plus className="w-4 h-4 text-emerald-400" />,
      action: () => {
        onAction('openAddClient');
        onClose();
      },
    },
    {
      id: 'act-add-employee',
      title: 'Add Colleague or Past Collaborator',
      category: 'Actions',
      icon: <Plus className="w-4 h-4 text-blue-400" />,
      action: () => {
        onAction('openAddEmployee');
        onClose();
      },
    },
    {
      id: 'act-supabase',
      title: 'Configure Supabase Cloud Database & Schema',
      category: 'Actions',
      icon: <Database className="w-4 h-4 text-emerald-400" />,
      action: () => {
        onAction('openSupabase');
        onClose();
      },
    },
    {
      id: 'act-unlock-kms',
      title: 'Enter Hardware KMS Vault Security PIN (7799)',
      category: 'Actions',
      icon: <KeyRound className="w-4 h-4 text-amber-400" />,
      action: () => {
        onAction('openPinModal');
        onClose();
      },
    },
    {
      id: 'act-logout',
      title: 'Securely Sign Out of ZEUS OS',
      category: 'Actions',
      icon: <LogOut className="w-4 h-4 text-rose-400" />,
      action: () => {
        onAction('signOut');
        onClose();
      },
    },
  ];

  const filteredItems = items.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-3xl card-premium border border-slate-700/70 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="relative px-5 py-4 border-b border-slate-800 flex items-center gap-3 bg-slate-900/80">
          <Search className="w-5 h-5 text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command or search sections..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 text-slate-500 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-slate-800/40">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No matching views or actions found.
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={item.action}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`px-4 py-3 rounded-2xl cursor-pointer flex items-center justify-between transition-colors ${
                    isSelected
                      ? 'bg-indigo-600/20 text-white border border-indigo-500/30'
                      : 'text-slate-300 hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                      {item.icon}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{item.title}</div>
                      <div className="text-[10px] text-slate-500">{item.category}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    Jump ↵
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-5 py-3 bg-slate-950/70 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-[10px]">↑</kbd>{' '}
              <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-[10px]">↓</kbd> Navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-[10px]">↵</kbd> Select
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-[10px]">Esc</kbd> Close
            </span>
          </div>
          <span className="text-indigo-400 font-bold">ZEUS Quick Find</span>
        </div>
      </div>
    </div>
  );
};

