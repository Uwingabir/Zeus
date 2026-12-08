'use client';

import React, { useState, useMemo } from 'react';
import {
  KeyRound,
  Plus,
  Lock,
  Unlock,
  ShieldCheck,
  ShieldAlert,
  Search,
  Copy,
  Check,
  Eye,
  EyeOff,
  Trash2,
  Edit3,
  Server,
} from 'lucide-react';
import { CredentialItem } from '@/types';

interface CredentialsViewProps {
  credentials: CredentialItem[];
  isUnlocked: boolean;
  onOpenPinModal: () => void;
  onLockVault: () => void;
  onOpenAddModal: () => void;
  onEditCredential: (cred: CredentialItem) => void;
  onDeleteCredential: (credId: string) => void;
  onShowToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const CredentialsView: React.FC<CredentialsViewProps> = ({
  credentials,
  isUnlocked,
  onOpenPinModal,
  onLockVault,
  onOpenAddModal,
  onEditCredential,
  onDeleteCredential,
  onShowToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEnv, setSelectedEnv] = useState<string>('All');
  const [revealedSecrets, setRevealedSecrets] = useState<{ [id: string]: boolean }>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredCredentials = useMemo(() => {
    return credentials.filter((cred) => {
      const matchesSearch =
        cred.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cred.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cred.username.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesEnv = selectedEnv === 'All' || cred.environment === selectedEnv;
      return matchesSearch && matchesEnv;
    });
  }, [credentials, searchTerm, selectedEnv]);

  const toggleReveal = (id: string) => {
    if (!isUnlocked) {
      onOpenPinModal();
      return;
    }
    setRevealedSecrets((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCopySecret = (cred: CredentialItem) => {
    if (!isUnlocked) {
      onOpenPinModal();
      return;
    }
    navigator.clipboard.writeText(cred.encryptedSecret);
    setCopiedId(cred.id);
    onShowToast(`Copied secret for ${cred.title} to clipboard`, 'success');
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <KeyRound className="w-6 h-6 text-amber-400" /> KMS Hardware Security Module & Vault
          </h2>
          <p className="text-xs text-slate-400">
            {credentials.length} production credentials • Encrypted with AES-GCM 256-bit PBKDF2 key derivation
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isUnlocked ? (
            <button
              onClick={onLockVault}
              className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <Lock className="w-4 h-4" /> Lock Vault
            </button>
          ) : (
            <button
              onClick={onOpenPinModal}
              className="px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <Unlock className="w-4 h-4" /> Unlock Vault (PIN)
            </button>
          )}

          <button
            onClick={() => {
              if (!isUnlocked) {
                onOpenPinModal();
              } else {
                onOpenAddModal();
              }
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-black shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all transform hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" /> Store Secret
          </button>
        </div>
      </div>

      {/* Security Status Banner */}
      <div
        className={`p-4 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
          isUnlocked
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            : 'bg-slate-900/90 border-slate-800 text-slate-400'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
              isUnlocked ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-500'
            }`}
          >
            {isUnlocked ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              {isUnlocked ? 'Vault Session Unlocked' : 'Vault Enclave Protected'}
            </h4>
            <p className="text-xs text-slate-400">
              {isUnlocked
                ? 'Session active for 15 minutes. Secrets and tokens are visible.'
                : 'Sensitive secrets and tokens are masked. Enter security PIN to decrypt.'}
            </p>
          </div>
        </div>
        {!isUnlocked && (
          <button
            onClick={onOpenPinModal}
            className="px-4 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-colors"
          >
            Enter Security PIN
          </button>
        )}
      </div>

      {/* Filter and Search */}
      <div className="p-4 rounded-3xl card-premium flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search credentials, services, accounts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {['All', 'Production', 'Staging', 'Development'].map((env) => {
            const isSelected = selectedEnv === env;
            return (
              <button
                key={env}
                onClick={() => setSelectedEnv(env)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-amber-600 text-slate-950 font-bold shadow-md shadow-amber-600/20'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {env}
              </button>
            );
          })}
        </div>
      </div>

      {/* Credentials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCredentials.map((cred) => {
          const isRevealed = Boolean(revealedSecrets[cred.id] && isUnlocked);
          return (
            <div
              key={cred.id}
              className="p-5 rounded-3xl card-premium border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                      <Server className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{cred.title}</h3>
                      <p className="text-[11px] text-slate-400">{cred.service}</p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                      cred.environment === 'Production'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                        : cred.environment === 'Staging'
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    }`}
                  >
                    {cred.environment}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2 mt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Account:</span>
                    <span className="text-slate-200 font-mono font-medium">{cred.username}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-slate-800/60">
                    <span className="text-slate-400">Secret / Token:</span>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-amber-400 font-mono font-bold text-xs truncate max-w-[140px] sm:max-w-[180px]">
                        {isRevealed ? cred.encryptedSecret : '••••••••••••••••••••'}
                      </span>
                      <button
                        onClick={() => toggleReveal(cred.id)}
                        className="text-slate-400 hover:text-white transition-colors"
                        title={isRevealed ? 'Hide secret' : 'Reveal secret'}
                      >
                        {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleCopySecret(cred)}
                        className="text-slate-400 hover:text-amber-400 transition-colors"
                        title="Copy to clipboard"
                      >
                        {copiedId === cred.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 mt-3">{cred.notes}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                <span>Updated: {cred.lastUpdated}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (!isUnlocked) {
                        onOpenPinModal();
                      } else {
                        onEditCredential(cred);
                      }
                    }}
                    className="text-slate-400 hover:text-amber-300 transition-colors p-1"
                    title="Edit credential"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteCredential(cred.id)}
                    className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                    title="Remove credential"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

