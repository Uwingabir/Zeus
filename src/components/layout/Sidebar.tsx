'use client';

import React from 'react';
import {
  Zap,
  LayoutDashboard,
  FolderKanban,
  Building2,
  Users,
  FileText,
  FileCode,
  GraduationCap,
  KeyRound,
  UserCheck,
  LogOut,
  Lock,
} from 'lucide-react';
import { User, ViewType } from '@/types';
import { Security } from '@/lib/security';

interface SidebarProps {
  activeView: ViewType;
  onNavigate: (view: ViewType) => void;
  currentUser: User | null;
  onLogout: () => void;
  counts: {
    projects: number;
    clients: number;
    employees: number;
    documents: number;
    templates: number;
    internships: number;
    credentials: number;
    users: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onNavigate,
  currentUser,
  onLogout,
  counts,
}) => {
  const isVaultUnlocked = Security.isUnlocked();

  const navItems: { id: ViewType; label: string; icon: any; count?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderKanban, count: counts.projects },
    { id: 'clients', label: 'Clients', icon: Building2, count: counts.clients },
    { id: 'employees', label: 'Employees & Alumni', icon: Users, count: counts.employees },
    { id: 'documents', label: 'Important Documents', icon: FileText, count: counts.documents },
    { id: 'templates', label: 'Templates', icon: FileCode, count: counts.templates },
    { id: 'internships', label: 'Internships', icon: GraduationCap, count: counts.internships },
    { id: 'users', label: 'Users & Roles', icon: UserCheck, count: counts.users },
  ];

  return (
    <aside className="w-full lg:w-72 bg-slate-950 border-r border-slate-800/80 flex flex-col justify-between shrink-0 min-h-screen">
      <div>
        {/* Brand Header */}
        <div className="p-6 flex items-center justify-between border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <Zap className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-white">ZEUS</span>
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400">
                  v3.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Operations Control</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="px-4 py-5 space-y-6">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3 mb-2">
              Management
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 ring-1 ring-white/10'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.count !== undefined && (
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Restricted Security Nav */}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3 mb-2 flex items-center justify-between">
              <span>Security Clearance</span>
              <Lock className="w-3 h-3 text-purple-400" />
            </div>
            <nav className="space-y-1">
              <button
                onClick={() => onNavigate('credentials')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                  activeView === 'credentials'
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/25 ring-1 ring-white/10'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <KeyRound className="w-4 h-4 text-purple-400" />
                  <span>Credentials Vault</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isVaultUnlocked ? 'bg-emerald-400 animate-pulse' : 'bg-purple-400'
                    }`}
                  />
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-900 text-slate-400 border border-slate-800">
                    {counts.credentials}
                  </span>
                </div>
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* User Profile Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center justify-between p-2 rounded-2xl bg-slate-900/60 border border-slate-800/80">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={currentUser?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser?.name || 'User')}`}
              alt={currentUser?.name || 'User'}
              className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-700 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {currentUser?.name || 'Board Member'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {currentUser?.role || 'Executive'}
              </p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors shrink-0"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

