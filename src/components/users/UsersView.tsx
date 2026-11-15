'use client';

import React, { useState, useMemo } from 'react';
import {
  Users,
  ShieldCheck,
  Plus,
  Mail,
  Building,
  KeyRound,
  Trash2,
  CheckCircle2,
  Search,
  Lock,
} from 'lucide-react';
import { User } from '@/types';
import { OFFICIAL_BOARD_MEMBERS } from '@/lib/constants';

interface UsersViewProps {
  users: User[];
  onOpenAddModal: () => void;
  onDeleteUser: (userId: string) => void;
}

export const UsersView: React.FC<UsersViewProps> = ({
  users,
  onOpenAddModal,
  onDeleteUser,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      return (
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.department.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [users, searchTerm]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-400" /> Executive Board & Authorized Users
          </h2>
          <p className="text-xs text-slate-400">
            Strict institutional enclave • Only verified @domarilabs.tech board members and executives
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all transform hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" /> Authorize User
        </button>
      </div>

      {/* Board of Directors Showcase Card */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" /> Official Board of Directors (Whitelist)
          </h3>
          <span className="text-xs font-semibold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
            5 Whitelisted Seats
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {OFFICIAL_BOARD_MEMBERS.map((member) => (
            <div
              key={member.email}
              className="p-4 rounded-3xl card-premium border border-slate-800 hover:border-indigo-500/50 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-purple-500/30 border border-indigo-500/40 flex items-center justify-center font-bold text-sm text-indigo-300">
                    {member.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="text-sm font-bold text-white truncate group-hover:text-indigo-400 transition-colors">
                      {member.name}
                    </h4>
                    <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      Board Member
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <p className="text-slate-300 font-medium text-[11px] truncate">{member.role}</p>
                  <p className="text-slate-500 text-[11px] truncate flex items-center gap-1">
                    <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="truncate">{member.email}</span>
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[10px] text-slate-500 flex items-center justify-between">
                <span>Domain:</span>
                <span className="text-indigo-400 font-mono font-semibold">@domarilabs.tech</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security Credentials Banner */}
      <div className="p-4 rounded-3xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
            <KeyRound className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <span className="font-bold text-white">Universal Board Password: </span>
            <code className="text-indigo-300 font-bold bg-slate-950 px-2 py-0.5 rounded border border-indigo-500/30">
              Domari2003?.
            </code>
            <span className="text-slate-400 ml-2">
              (Athanase fallback: <code className="text-slate-300 bg-slate-950 px-1.5 py-0.5 rounded">Bushe1957?.</code>)
            </span>
          </div>
        </div>
        <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 shrink-0">
          AES-256 Protected
        </span>
      </div>

      {/* Registered Users Roster Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Authorized Account Directory ({filteredUsers.length})
          </h3>
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search user, role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="rounded-3xl card-premium border border-slate-800/80 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-900/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-4 px-5">User</th>
                  <th className="py-4 px-4">Role in Company</th>
                  <th className="py-4 px-4">Department</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4">Domain</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-xs">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-500">
                      No accounts found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 px-5">
                        <div className="font-bold text-white text-sm">{user.name}</div>
                        <div className="text-slate-400 text-xs">{user.email}</div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-bold text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20">
                          {user.role}
                        </span>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap text-slate-300">
                        {user.department}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          {user.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap font-mono text-slate-400">
                        @{user.domain}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <button
                          onClick={() => onDeleteUser(user.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 border border-slate-700/60 hover:border-rose-500/50 text-slate-400 hover:text-rose-400 transition-all"
                          title="Revoke access"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

