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
  X,
} from 'lucide-react';
import { User, ViewType } from '@/types';
import { Security } from '@/lib/security';

interface SidebarProps {
  activeView: ViewType;
  onNavigate: (view: ViewType) => void;
  currentUser: User | null;
  onLogout: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onNavigate,
  currentUser,
  onLogout,
  isMobileOpen,
  onCloseMobile,
}) => {
  const isVaultUnlocked = Security.isUnlocked();

  const navItems: { id: ViewType; label: string; icon: any }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'clients', label: 'Clients', icon: Building2 },
    { id: 'employees', label: 'Employees & Alumni', icon: Users },
    { id: 'documents', label: 'Important Documents', icon: FileText },
    { id: 'templates', label: 'Templates', icon: FileCode },
    { id: 'internships', label: 'Internships', icon: GraduationCap },
    { id: 'users', label: 'Users & Roles', icon: UserCheck },
  ];

  const handleSelect = (view: ViewType) => {
    onNavigate(view);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-slate-950 border-r border-slate-800/80 flex flex-col justify-between shrink-0 h-screen transform transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand Header */}
          <div className="p-5 sm:p-6 flex items-center justify-between border-b border-slate-800/80 shrink-0">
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
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Navigation Menu */}
          <div className="px-4 py-5 space-y-6 overflow-y-auto flex-1">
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
                      onClick={() => handleSelect(item.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 ring-1 ring-white/10'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </div>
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
                  onClick={() => handleSelect('credentials')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                    activeView === 'credentials'
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/25 ring-1 ring-white/10'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <KeyRound className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Credentials Vault</span>
                  </div>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isVaultUnlocked ? 'bg-emerald-400 animate-pulse' : 'bg-purple-400'
                    }`}
                  />
                </button>
              </nav>
            </div>
          </div>
        </div>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 shrink-0">
          <div className="flex items-center justify-between p-2 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={
                  currentUser?.avatar ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser?.name || 'User')}`
                }
                alt={currentUser?.name || 'User'}
                className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-700 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">
                  {currentUser?.name || 'User'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {currentUser?.role || 'Member'}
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
    </>
  );
};
