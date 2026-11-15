'use client';

import React, { useState } from 'react';
import { X, KeyRound, ShieldAlert, CheckCircle2, Lock } from 'lucide-react';
import { Security } from '@/lib/security';

interface SecurityPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlockSuccess: () => void;
}

export const SecurityPinModal: React.FC<SecurityPinModalProps> = ({
  isOpen,
  onClose,
  onUnlockSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  if (!isOpen) return null;

  const handleDigit = (digit: string) => {
    if (pin.length < 8) {
      setPin((prev) => prev + digit);
      setError('');
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError('');
  };

  const handleClear = () => {
    setPin('');
    setError('');
  };

  const handleVerify = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pin) {
      setError('Enter security PIN');
      return;
    }

    const isValid = Security.verifyPin(pin);
    if (isValid) {
      Security.unlockSession();
      setPin('');
      setError('');
      onUnlockSuccess();
      onClose();
    } else {
      setShake(true);
      setError('Invalid security challenge PIN');
      setTimeout(() => setShake(false), 500);
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div
        className={`w-full max-w-sm rounded-3xl card-premium border border-slate-700/70 shadow-2xl overflow-hidden transition-transform ${
          shake ? 'animate-bounce' : ''
        }`}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Vault Security Challenge</h3>
              <p className="text-xs text-slate-400">PIN verification required for KMS access</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="text-center">
            <div className="flex justify-center gap-2 mb-3">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-3.5 h-3.5 rounded-full border transition-all ${
                    idx < pin.length
                      ? 'bg-amber-400 border-amber-400 scale-110 shadow-lg shadow-amber-400/40'
                      : 'bg-slate-900 border-slate-700'
                  }`}
                />
              ))}
            </div>
            <input
              type="password"
              maxLength={8}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleVerify();
              }}
              placeholder="••••"
              className="w-full text-center text-2xl font-bold tracking-widest bg-slate-950/80 border border-slate-700 rounded-2xl py-2 px-4 text-amber-400 focus:outline-none focus:border-amber-400"
            />
            {error && (
              <p className="text-xs font-semibold text-rose-400 mt-2 flex items-center justify-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> {error}
              </p>
            )}
            <p className="text-[11px] text-slate-500 mt-2">
              Authorized PIN: <code className="text-slate-400">7799</code> or <code className="text-slate-400">zeus2026</code>
            </p>
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((btn) => (
              <button
                key={btn}
                type="button"
                onClick={() => {
                  if (btn === 'C') handleClear();
                  else if (btn === '⌫') handleBackspace();
                  else handleDigit(btn);
                }}
                className="py-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-sm font-bold text-white hover:text-amber-300 transition-colors active:scale-95"
              >
                {btn}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleVerify()}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all transform active:scale-95"
          >
            <KeyRound className="w-4 h-4" /> Authenticate & Unlock KMS
          </button>
        </div>
      </div>
    </div>
  );
};

