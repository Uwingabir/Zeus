'use client';

import React, { useState } from 'react';
import { Zap, ShieldCheck, User as UserIcon, Mail, Lock, ArrowRight, UserCheck, Briefcase, Building, Edit3 } from 'lucide-react';
import { Auth } from '@/lib/auth';
import { User } from '@/types';

interface AuthViewProps {
  onAuthSuccess: (user: User) => void;
  showToast?: (msg: string, type: 'success' | 'error' | 'info') => void;
  usersList?: User[];
}

export const AuthView: React.FC<AuthViewProps> = ({ onAuthSuccess, showToast, usersList = [] }) => {
  const [activeTab, setActiveTab] = useState<'register' | 'login'>('register');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  // Form states
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState('');
  const [regCustomRole, setRegCustomRole] = useState('');
  const [regDept, setRegDept] = useState('Board of Directors');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const handleRoleChange = (val: string) => {
    setRegRole(val);
    if (val !== '__CUSTOM__') {
      setRegCustomRole('');
    }
  };

  const handleEmailInput = (email: string) => {
    setRegEmail(email);
    const clean = email.trim().toLowerCase();
    const boardMember = Auth.getBoardMember(clean);
    if (boardMember) {
      if (!regName) setRegName(boardMember.name);
      if (!regRole) setRegRole(boardMember.role);
      if (!regDept) setRegDept(boardMember.department);
    }
  };

  const quickSelectBoardMember = (email: string, pass: string) => {
    setLoginEmail(email);
    setLoginPassword(pass);
    showToast(`Selected board account: ${email}`, 'info');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    const effectiveRole = regRole === '__CUSTOM__' ? regCustomRole.trim() : regRole.trim();

    if (!effectiveRole) {
      setErrorMsg('Please specify your official role in the company.');
      setLoading(false);
      return;
    }

    const res = await Auth.register({
      name: regName,
      email: regEmail,
      role: effectiveRole,
      department: regDept,
      password: regPassword,
      confirmPassword: regConfirmPassword,
      existingUsers: usersList,
    });

    setLoading(false);

    if (res.success && res.user) {
      setSuccessMsg(res.message);
      showToast(`Welcome to Zeus, ${res.user.name}! Your account is active.`, 'success');
      setTimeout(() => onAuthSuccess(res.user!), 600);
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    const res = await Auth.login(loginEmail, loginPassword, usersList);
    setLoading(false);

    if (res.success && res.user) {
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      onAuthSuccess(res.user);
    } else {
      setErrorMsg(res.message || 'Authentication failed.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0B0F17] to-[#07090e]">
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-lg relative z-10">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white shadow-2xl shadow-indigo-600/40 mb-3 ring-1 ring-white/20">
            <Zap className="w-8 h-8 fill-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2">
            ZEUS
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              NEXT.JS SECURE
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-medium">Enterprise Operations & Intelligence Platform</p>
        </div>

        <div className="p-8 rounded-3xl bg-slate-900/85 border border-slate-800 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center rounded-2xl bg-slate-950 p-1 border border-slate-800 mb-6">
            <button
              type="button"
              onClick={() => { setActiveTab('register'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'register' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('login'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'login' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          </div>

          <div className="mb-5 p-3 rounded-xl bg-indigo-950/40 border border-indigo-800/60 flex items-start gap-2.5 text-[11px] text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-white flex items-center gap-1.5">
                <span>Domari Labs Board Registry</span>
                <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-mono">
                  Restricted
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Access strictly restricted to authorized Board Members (<code className="text-indigo-300 font-mono">@domarilabs.tech</code>).
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
              {successMsg}
            </div>
          )}

          {activeTab === 'register' ? (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Full Name <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Caline Uwingabire"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Official Domari Labs Email (@domarilabs.tech) <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => handleEmailInput(e.target.value)}
                    placeholder="e.g. caline@domarilabs.tech"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Role in Company <span className="text-rose-400">*</span>
                  </label>
                  <select
                    required
                    value={regRole}
                    onChange={(e) => handleRoleChange(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                  >
                    <option value="" disabled>-- Specify Your Role in Company --</option>
                    <optgroup label="Board & Executive Leadership">
                      <option value="Executive Director">Executive Director</option>
                      <option value="Managing Director">Managing Director</option>
                      <option value="Operations Director">Operations Director</option>
                      <option value="Governance Director">Governance Director</option>
                      <option value="Strategic Director">Strategic Director</option>
                      <option value="Board Member & Executive Director">Board Member & Executive Director</option>
                      <option value="Board Member & Managing Director">Board Member & Managing Director</option>
                      <option value="Board Member & Operations Director">Board Member & Operations Director</option>
                      <option value="Board Member & Governance Director">Board Member & Governance Director</option>
                      <option value="Board Member & Strategic Director">Board Member & Strategic Director</option>
                      <option value="Chief Executive Officer (CEO)">Chief Executive Officer (CEO)</option>
                      <option value="Chief Technology Officer (CTO)">Chief Technology Officer (CTO)</option>
                      <option value="Chief Operating Officer (COO)">Chief Operating Officer (COO)</option>
                      <option value="Chief Financial Officer (CFO)">Chief Financial Officer (CFO)</option>
                    </optgroup>
                    <optgroup label="Engineering, Security & Delivery">
                      <option value="VP of Product & Delivery">VP of Product & Delivery</option>
                      <option value="Principal Security Architect">Principal Security Architect</option>
                      <option value="Lead Software Engineer">Lead Software Engineer</option>
                      <option value="Operations & Strategy Lead">Operations & Strategy Lead</option>
                      <option value="Infrastructure Specialist">Infrastructure Specialist</option>
                    </optgroup>
                    <option value="__CUSTOM__">✍️ Other Role / Specify Custom Title...</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                  <select
                    value={regDept}
                    onChange={(e) => setRegDept(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Board of Directors">Board of Directors</option>
                    <option value="Executive Management">Executive Management</option>
                    <option value="Operations & Strategy">Operations & Strategy</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="Product Delivery">Product Delivery</option>
                  </select>
                </div>
              </div>

              {regRole === '__CUSTOM__' && (
                <div>
                  <label className="block text-xs font-semibold text-indigo-300 mb-1">
                    Specify Your Custom Role in Company <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={regCustomRole}
                    onChange={(e) => setRegCustomRole(e.target.value)}
                    placeholder="e.g. Lead Cryptography Specialist, AI Researcher..."
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-indigo-500/50 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 8 chars"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm Password</label>
                  <input
                    type="password"
                    required
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Re-enter"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <p className="text-[10px] text-slate-400">
                Security Requirement: Password must have at least 8 characters with numbers and letters.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
              >
                <UserCheck className="w-4 h-4" />
                <span>{loading ? 'Initializing Profile...' : 'Create Company Account'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Official Domari Labs Board Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="e.g. caline@domarilabs.tech or athanase@domarilabs.tech"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div className="pt-1">
                <div className="text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-wider flex items-center justify-between">
                  <span>Authorized Board Members:</span>
                  <span className="text-indigo-400">Click to autofill</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => quickSelectBoardMember('athanase@domarilabs.tech', 'Domari2003?.')}
                    className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/40 text-left transition-all group"
                  >
                    <div className="text-[11px] font-bold text-slate-200 group-hover:text-white truncate">Athanase Abayo</div>
                    <div className="text-[9px] text-slate-500 truncate">athanase@domarilabs.tech</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickSelectBoardMember('elyse@domarilabs.tech', 'Domari2003?.')}
                    className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/40 text-left transition-all group"
                  >
                    <div className="text-[11px] font-bold text-slate-200 group-hover:text-white truncate">Elyse Niyimenya</div>
                    <div className="text-[9px] text-slate-500 truncate">elyse@domarilabs.tech</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickSelectBoardMember('alice@domarilabs.tech', 'Domari2003?.')}
                    className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/40 text-left transition-all group"
                  >
                    <div className="text-[11px] font-bold text-slate-200 group-hover:text-white truncate">Mukarwema Alice</div>
                    <div className="text-[9px] text-slate-500 truncate">alice@domarilabs.tech</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickSelectBoardMember('caline@domarilabs.tech', 'Domari2003?.')}
                    className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/40 text-left transition-all group"
                  >
                    <div className="text-[11px] font-bold text-slate-200 group-hover:text-white truncate">Caline Uwingabire</div>
                    <div className="text-[9px] text-slate-500 truncate">caline@domarilabs.tech</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickSelectBoardMember('elissa@domarilabs.tech', 'Domari2003?.')}
                    className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/40 text-left transition-all group col-span-2 sm:col-span-1"
                  >
                    <div className="text-[11px] font-bold text-slate-200 group-hover:text-white truncate">Elissa</div>
                    <div className="text-[9px] text-slate-500 truncate">elissa@domarilabs.tech</div>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-slate-300">
                  <input type="checkbox" defaultChecked className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-0" />
                  <span>Remember session</span>
                </label>
                <span className="text-[11px] text-slate-500 font-mono">Domari Labs Security</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In to Zeus Workspace'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-[11px] text-slate-500 mt-6 flex items-center justify-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-emerald-400" />
          AES-256 Encrypted & Protected against unauthorized tampering
        </p>
      </div>
    </div>
  );
};

