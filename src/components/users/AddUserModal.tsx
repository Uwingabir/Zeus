'use client';

import React, { useState } from 'react';
import { X, Plus, ShieldCheck, AlertCircle } from 'lucide-react';
import { User } from '@/types';
import { AuthManager } from '@/lib/auth';

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddUser: (user: User) => void;
}

export const AddUserModal: React.FC<AddUserModalProps> = ({
  isOpen,
  onClose,
  onAddUser,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Director of Product');
  const [customRole, setCustomRole] = useState('');
  const [department, setDepartment] = useState('Executive Directorate');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const finalRole = role === 'Other' ? customRole.trim() : role;
    if (!finalRole) {
      setError('Please specify the user role in company.');
      return;
    }

    const emailTrimmed = email.trim().toLowerCase();
    if (!emailTrimmed.endsWith('@domarilabs.tech')) {
      setError('Only official @domarilabs.tech institutional emails are permitted.');
      return;
    }

    const newUser: User = {
      id: `usr_${Date.now()}`,
      name: name.trim(),
      email: emailTrimmed,
      role: finalRole,
      department,
      domain: 'domarilabs.tech',
      status: 'Active',
      lastLogin: 'Never',
      created_at: new Date().toISOString(),
    };

    onAddUser(newUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg rounded-3xl card-premium border border-slate-700/60 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Authorize Executive User</h3>
              <p className="text-xs text-slate-400">Strict @domarilabs.tech whitelist verification</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-xs font-semibold text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Full Legal Name *
            </label>
            <input
              type="text"
              required
              autoComplete="off"
              placeholder="Enter full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Official Company Email *
            </label>
            <input
              type="email"
              required
              autoComplete="off"
              placeholder="Enter company email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Role in Company *
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Executive Chairman">Executive Chairman</option>
                <option value="Chief Executive Officer (CEO)">Chief Executive Officer (CEO)</option>
                <option value="Chief Technology Officer (CTO)">Chief Technology Officer (CTO)</option>
                <option value="Chief Operating Officer (COO)">Chief Operating Officer (COO)</option>
                <option value="Chief Information Security Officer (CISO)">CISO</option>
                <option value="Board Member & Strategic Advisor">Board Member & Strategic Advisor</option>
                <option value="Director of Engineering">Director of Engineering</option>
                <option value="Director of Product">Director of Product</option>
                <option value="Head of Infrastructure & Cloud">Head of Infrastructure</option>
                <option value="Other">Other (Specify Below)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Executive Directorate">Executive Directorate</option>
                <option value="Board of Directors">Board of Directors</option>
                <option value="Engineering & Cloud Architecture">Engineering & Cloud Architecture</option>
                <option value="Cybersecurity Enclave">Cybersecurity Enclave</option>
                <option value="Operations & Finance">Operations & Finance</option>
              </select>
            </div>
          </div>

          {role === 'Other' && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Specify Custom Role *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Principal Cryptographer"
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all transform hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" /> Authorize Account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

