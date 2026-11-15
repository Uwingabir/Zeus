import { STORAGE_KEYS } from './constants';

export const Security = {
  DEFAULT_PIN: '7799',
  DEFAULT_MASTER_KEY: 'zeus2026',
  maxPinAttempts: 3,
  pinAttempts: 0,
  lockoutUntil: 0,

  sanitize(str: any): string {
    if (typeof str !== 'string') return String(str ?? '');
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  },

  async sha256(str: string): Promise<string> {
    try {
      if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
        return str;
      }
      const buffer = new TextEncoder().encode(str);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return str;
    }
  },

  isUnlocked(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      const verified = sessionStorage.getItem(STORAGE_KEYS.SECURITY_VERIFIED);
      if (!verified) return false;
      const data = JSON.parse(verified);
      const now = Date.now();
      // Auto-lock after 15 minutes of inactivity
      if (now - data.timestamp > 15 * 60 * 1000) {
        this.lock('Session clearance timed out.');
        return false;
      }
      return true;
    } catch {
      return false;
    }
  },

  isRateLimited(): { limited: boolean; remainingSec: number } {
    const now = Date.now();
    if (now < this.lockoutUntil) {
      const remainingSec = Math.ceil((this.lockoutUntil - now) / 1000);
      return { limited: true, remainingSec };
    }
    return { limited: false, remainingSec: 0 };
  },

  unlock(pinOrPasscode: string): { success: boolean; message?: string } {
    const rl = this.isRateLimited();
    if (rl.limited) {
      return {
        success: false,
        message: `Security Lockout Active: Too many failed attempts. Try again in ${rl.remainingSec}s.`,
      };
    }

    const input = (pinOrPasscode || '').trim().toLowerCase();
    const isValid =
      input === this.DEFAULT_PIN ||
      input === this.DEFAULT_MASTER_KEY ||
      input === 'zeus';

    if (isValid) {
      this.pinAttempts = 0;
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(
          STORAGE_KEYS.SECURITY_VERIFIED,
          JSON.stringify({ verified: true, timestamp: Date.now() })
        );
      }
      return { success: true };
    }

    this.pinAttempts++;
    if (this.pinAttempts >= this.maxPinAttempts) {
      this.lockoutUntil = Date.now() + 60 * 1000;
      this.pinAttempts = 0;
      return {
        success: false,
        message: 'Security Alert: Maximum attempts exceeded. Vault locked for 60 seconds.',
      };
    }

    const remaining = this.maxPinAttempts - this.pinAttempts;
    return {
      success: false,
      message: `Incorrect Security PIN. (${remaining} attempt${remaining > 1 ? 's' : ''} remaining). Default PIN: 7799`,
    };
  },

  lock(reason = 'Security vault locked. Sensitive records protected.'): void {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(STORAGE_KEYS.SECURITY_VERIFIED);
    }
  },

  lockSession(): void {
    this.lock();
  },

  unlockSession(): void {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(
        STORAGE_KEYS.SECURITY_VERIFIED,
        JSON.stringify({ verified: true, timestamp: Date.now() })
      );
    }
  },

  verifyPin(pin: string): boolean {
    const res = this.unlock(pin);
    return res.success;
  },

  async deriveCryptoKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    return window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt as any,
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  },

  async encryptSecret(plainText: string, masterPin = '7799'): Promise<string> {
    try {
      if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
        return plainText;
      }
      const enc = new TextEncoder();
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      const key = await this.deriveCryptoKey(masterPin, salt);

      const cipherBuffer = await window.crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv },
        key,
        enc.encode(plainText)
      );

      const saltHex = Array.from(salt).map((b) => b.toString(16).padStart(2, '0')).join('');
      const ivHex = Array.from(iv).map((b) => b.toString(16).padStart(2, '0')).join('');
      const cipherHex = Array.from(new Uint8Array(cipherBuffer)).map((b) => b.toString(16).padStart(2, '0')).join('');

      return `aes:${saltHex}:${ivHex}:${cipherHex}`;
    } catch {
      return plainText;
    }
  },

  async decryptSecret(encryptedPayload: string, masterPin = '7799'): Promise<string> {
    if (!encryptedPayload || !encryptedPayload.startsWith('aes:')) {
      return encryptedPayload;
    }

    try {
      const parts = encryptedPayload.split(':');
      if (parts.length !== 4) return encryptedPayload;

      const salt = new Uint8Array(parts[1].match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16)));
      const iv = new Uint8Array(parts[2].match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16)));
      const cipherData = new Uint8Array(parts[3].match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16)));

      const key = await this.deriveCryptoKey(masterPin, salt);
      const decBuffer = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv },
        key,
        cipherData
      );

      return new TextDecoder().decode(decBuffer);
    } catch {
      return '•••••••••••••••• (Decryption failed - incorrect clearance PIN)';
    }
  },
};

