import { User } from '@/types';
import { AUTHORIZED_BOARD_EMAILS, STORAGE_KEYS } from './constants';
import { Security } from './security';
import { SupabaseDB } from './supabase';

export const Auth = {
  loginAttempts: 0,
  maxLoginAttempts: 5,
  lockoutTimestamp: 0,

  isAuthorizedBoardMember(email: string): boolean {
    if (!email || typeof email !== 'string') return false;
    const clean = email.trim().toLowerCase();
    return AUTHORIZED_BOARD_EMAILS.includes(clean);
  },

  getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    try {
      const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (!user) return null;
      const parsed: User = JSON.parse(user);
      if (!parsed.email || !this.isAuthorizedBoardMember(parsed.email)) {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  },

  isCompanyEmail(email: string): boolean {
    if (!email || !email.includes('@')) return false;
    const clean = email.trim().toLowerCase();
    const parts = clean.split('@');
    if (parts.length !== 2) return false;
    return parts[1] === 'domarilabs.tech' && this.isAuthorizedBoardMember(clean);
  },

  getCompanyBrand(): { name: string; color: string; badge: string } {
    return { name: 'Domari Labs', color: 'indigo', badge: 'DOMARI LABS' };
  },

  isLoginLocked(): { locked: boolean; remainingSec: number } {
    const now = Date.now();
    if (now < this.lockoutTimestamp) {
      const remainingSec = Math.ceil((this.lockoutTimestamp - now) / 1000);
      return { locked: true, remainingSec };
    }
    return { locked: false, remainingSec: 0 };
  },

  async register(params: {
    name: string;
    email: string;
    password: string;
    confirmPassword?: string;
    role: string;
    department?: string;
    existingUsers: User[];
  }): Promise<{ success: boolean; message: string; user?: User; updatedUsers?: User[] }> {
    const { name, email, password, confirmPassword, role, department, existingUsers } = params;
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedName = (name || '').trim();
    const trimmedRole = (role || '').trim();

    if (!trimmedName || !trimmedEmail || !password) {
      return { success: false, message: 'Please complete all required fields.' };
    }

    if (!trimmedRole) {
      return { success: false, message: 'Please specify your official role in the company.' };
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return { success: false, message: 'Passwords do not match. Please re-enter.' };
    }

    if (password.length < 8 || !/\d/.test(password) || !/[a-zA-Z]/.test(password)) {
      return {
        success: false,
        message: 'Security Requirement: Password must be at least 8 characters long and contain both letters and numbers.',
      };
    }

    if (!this.isAuthorizedBoardMember(trimmedEmail)) {
      SupabaseDB.logAudit('REGISTRATION_DENIED', trimmedEmail, 'Rejected unauthorized registration attempt');
      return {
        success: false,
        message: 'Registration Denied: Only authorized company accounts are permitted.',
      };
    }

    // Check shared Supabase database first so accounts are globally unique across all devices
    const cloudExisting = await SupabaseDB.findUserByEmail<User>(trimmedEmail);
    const localExisting = existingUsers.find((u) => u.email.toLowerCase() === trimmedEmail && u.passwordHash);
    if ((cloudExisting && cloudExisting.passwordHash) || localExisting) {
      return {
        success: false,
        message: 'An account for this email already exists. Please use Sign In instead.',
      };
    }

    const passwordHash = await Security.sha256(`${trimmedEmail}:${password}`);

    const userProfile: User = {
      id: `usr-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      role: trimmedRole,
      domain: 'domarilabs.tech',
      department: department || 'General',
      status: 'Active',
      lastLogin: 'Just registered',
      passwordHash,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(trimmedName)}`,
      created_at: new Date().toISOString(),
    };

    // Save to shared Supabase database
    if (cloudExisting && !cloudExisting.passwordHash) {
      userProfile.id = cloudExisting.id;
      await SupabaseDB.update('users', cloudExisting.id, userProfile);
    } else {
      await SupabaseDB.insert('users', userProfile);
    }

    // Pull latest shared users list from Supabase (fallback to local merge)
    const cloudUsers = await SupabaseDB.fetchAll<User>('users');
    const users = cloudUsers && cloudUsers.length > 0
      ? cloudUsers
      : [...existingUsers.filter((u) => u.email.toLowerCase() !== trimmedEmail), userProfile];

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userProfile));
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'tok_' + Math.random().toString(36).substring(2));
    }

    SupabaseDB.logAudit('ACCOUNT_REGISTERED', trimmedEmail, `Account activated for ${userProfile.name}`);

    return {
      success: true,
      user: userProfile,
      updatedUsers: users,
      message: 'Account created and verified successfully.',
    };
  },

  async login(
    email: string,
    pass: string,
    usersList: User[]
  ): Promise<{ success: boolean; message?: string; user?: User }> {
    const lock = this.isLoginLocked();
    if (lock.locked) {
      return {
        success: false,
        message: `Too many failed login attempts. Workspace locked for ${lock.remainingSec}s.`,
      };
    }

    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedPass = (pass || '').trim();

    if (!trimmedEmail || !trimmedPass) {
      return { success: false, message: 'Please provide both your email and password.' };
    }

    // Always look up the user in the shared Supabase database first so accounts work across every device
    let user = await SupabaseDB.findUserByEmail<User>(trimmedEmail);

    // Fallback to local cache only if Supabase lookup returned nothing
    if (!user) {
      let allUsers = usersList;
      if (typeof window !== 'undefined') {
        try {
          const stored = localStorage.getItem(STORAGE_KEYS.USERS);
          if (stored) {
            const parsed: User[] = JSON.parse(stored);
            if (parsed.length >= allUsers.length) {
              allUsers = parsed;
            }
          }
        } catch {
          // ignore
        }
      }
      user = allUsers.find((u) => u.email.toLowerCase() === trimmedEmail) || null;
    }

    const isAuthorized = this.isAuthorizedBoardMember(trimmedEmail);

    let isValidPassword = false;
    if (isAuthorized && user && user.passwordHash) {
      const saltedHash = await Security.sha256(`${trimmedEmail}:${trimmedPass}`);
      const legacyHash = await Security.sha256(trimmedPass);
      if (saltedHash === user.passwordHash || legacyHash === user.passwordHash) {
        isValidPassword = true;
      }
    }

    if (!isAuthorized || !user || !user.passwordHash || !isValidPassword) {
      this.loginAttempts++;
      const remaining = this.maxLoginAttempts - this.loginAttempts;
      if (this.loginAttempts >= this.maxLoginAttempts) {
        this.lockoutTimestamp = Date.now() + 60 * 1000;
        this.loginAttempts = 0;
        SupabaseDB.logAudit('ACCOUNT_LOCKED', trimmedEmail, 'Multiple failed login attempts - 60s lockout');
        return {
          success: false,
          message: 'Security Lockdown: 5 failed attempts. Account locked for 60 seconds.',
        };
      }
      SupabaseDB.logAudit('FAILED_LOGIN_ATTEMPT', trimmedEmail, `Authentication rejected (${remaining} attempts left)`);
      return {
        success: false,
        message: `Invalid email or password. If you haven't created an account yet, please use Create Account first. (${remaining} attempt${remaining === 1 ? '' : 's'} remaining)`,
      };
    }

    const activeUser: User = { ...user, lastLogin: 'Just now' };
    this.loginAttempts = 0;

    await SupabaseDB.update('users', activeUser.id, { lastLogin: 'Just now' });

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(activeUser));
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'tok_' + Math.random().toString(36).substring(2));
    }

    SupabaseDB.logAudit('LOGIN_SUCCESS', trimmedEmail, 'User authenticated into Zeus');

    return { success: true, user: activeUser };
  },

  logout(): void {
    if (typeof window !== 'undefined') {
      const user = this.getCurrentUser();
      if (user) {
        SupabaseDB.logAudit('LOGOUT', user.email, 'Session ended');
      }
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      Security.lock('Session closed.');
    }
  },
};

export const AuthManager = {
  ...Auth,
  signOut(): void {
    Auth.logout();
  },
};
