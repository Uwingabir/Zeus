import { BoardMember, User } from '@/types';
import { OFFICIAL_BOARD_MEMBERS, STORAGE_KEYS } from './constants';
import { Security } from './security';
import { SupabaseDB } from './supabase';

export const Auth = {
  loginAttempts: 0,
  maxLoginAttempts: 5,
  lockoutTimestamp: 0,

  getBoardMembers(): BoardMember[] {
    return OFFICIAL_BOARD_MEMBERS;
  },

  isAuthorizedBoardMember(email: string): boolean {
    if (!email || typeof email !== 'string') return false;
    const clean = email.trim().toLowerCase();
    return OFFICIAL_BOARD_MEMBERS.some((m) => m.email.toLowerCase() === clean);
  },

  getBoardMember(email: string): BoardMember | null {
    if (!email || typeof email !== 'string') return null;
    const clean = email.trim().toLowerCase();
    return OFFICIAL_BOARD_MEMBERS.find((m) => m.email.toLowerCase() === clean) || null;
  },

  getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    try {
      const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (!user) return null;
      const parsed: User = JSON.parse(user);
      // Ensure only authorized Domari Labs board members hold valid active sessions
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

  getCompanyBrand(email: string): { name: string; color: string; badge: string } {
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
  }): Promise<{ success: boolean; message: string; user?: User }> {
    const { name, email, password, confirmPassword, role, department, existingUsers } = params;
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedName = (name || '').trim();
    const trimmedRole = (role || '').trim();

    if (!trimmedEmail || !password) {
      return { success: false, message: 'Please complete all required fields.' };
    }

    if (!trimmedRole) {
      return { success: false, message: 'Please specify your official role in the company.' };
    }

    if (confirmPassword && password !== confirmPassword) {
      return { success: false, message: 'Passwords do not match. Please re-enter.' };
    }

    if (password.length < 8 || !/\d/.test(password) || !/[a-zA-Z]/.test(password)) {
      return {
        success: false,
        message: 'Security Requirement: Password must be at least 8 characters long and contain both letters and numbers.',
      };
    }

    if (!this.isAuthorizedBoardMember(trimmedEmail)) {
      SupabaseDB.logAudit('REGISTRATION_DENIED', trimmedEmail, 'Rejected registration: not a Domari Labs board member');
      return {
        success: false,
        message: 'Registration Denied: Only authorized Domari Labs Board Members (@domarilabs.tech) are permitted. We do not have other board members.',
      };
    }

    const boardMeta = this.getBoardMember(trimmedEmail)!;
    const passwordHash = await Security.sha256(password);

    const userProfile: User = {
      id: `usr-board-${Date.now()}`,
      name: trimmedName || boardMeta.name,
      email: trimmedEmail,
      role: trimmedRole,
      domain: 'domarilabs.tech',
      department: department || boardMeta.department,
      status: 'Active',
      lastLogin: 'Just registered',
      passwordHash,
      customPassword: password,
      avatar: boardMeta.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(trimmedName || boardMeta.name)}`,
    };

    const users = [...existingUsers];
    const existingIndex = users.findIndex((u) => u.email.toLowerCase() === trimmedEmail);
    if (existingIndex !== -1) {
      userProfile.id = users[existingIndex].id;
      users[existingIndex] = { ...users[existingIndex], ...userProfile };
    } else {
      users.push(userProfile);
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userProfile));
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'tok_' + Math.random().toString(36).substring(2));
    }

    SupabaseDB.insert('users', userProfile);
    SupabaseDB.logAudit('BOARD_MEMBER_ACTIVATED', trimmedEmail, `Domari Labs board account activated for ${userProfile.name}`);

    return {
      success: true,
      user: userProfile,
      message: `Domari Labs Board Member account successfully activated for ${userProfile.name}!`,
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
      return { success: false, message: 'Please provide both your official board email and password.' };
    }

    if (!this.isAuthorizedBoardMember(trimmedEmail)) {
      this.loginAttempts++;
      if (this.loginAttempts >= this.maxLoginAttempts) {
        this.lockoutTimestamp = Date.now() + 60 * 1000;
        this.loginAttempts = 0;
      }
      SupabaseDB.logAudit('UNAUTHORIZED_LOGIN_ATTEMPT', trimmedEmail, 'Rejected login: not in board member whitelist');
      return {
        success: false,
        message: 'Access Denied: Only authorized Domari Labs Board Members (@domarilabs.tech) are permitted. We do not have other board members.',
      };
    }

    const boardMeta = this.getBoardMember(trimmedEmail)!;
    let user = usersList.find((u) => u.email.toLowerCase() === trimmedEmail);

    let isValidPassword = false;
    if (boardMeta.defaultPasswords && boardMeta.defaultPasswords.includes(trimmedPass)) {
      isValidPassword = true;
    } else if (user && user.customPassword && user.customPassword === trimmedPass) {
      isValidPassword = true;
    } else if (user && user.passwordHash) {
      const hash = await Security.sha256(trimmedPass);
      if (hash === user.passwordHash) {
        isValidPassword = true;
      }
    }

    if (!isValidPassword) {
      this.loginAttempts++;
      const remaining = this.maxLoginAttempts - this.loginAttempts;
      if (this.loginAttempts >= this.maxLoginAttempts) {
        this.lockoutTimestamp = Date.now() + 60 * 1000;
        this.loginAttempts = 0;
        SupabaseDB.logAudit('ACCOUNT_LOCKED', trimmedEmail, 'Multiple failed board login attempts - 60s lockout');
        return {
          success: false,
          message: 'Security Lockdown: 5 failed attempts. Account locked for 60 seconds.',
        };
      }
      SupabaseDB.logAudit('FAILED_LOGIN_ATTEMPT', trimmedEmail, `Invalid password (${remaining} attempts left)`);
      return {
        success: false,
        message: `Invalid password. Please check your official board credentials (${remaining} attempt${remaining === 1 ? '' : 's'} remaining).`,
      };
    }

    if (!user) {
      user = {
        id: `usr-board-${Date.now()}`,
        name: boardMeta.name,
        email: boardMeta.email,
        role: boardMeta.role,
        domain: 'domarilabs.tech',
        department: boardMeta.department,
        status: 'Active',
        lastLogin: 'Just now',
        avatar: boardMeta.avatar,
      };
    } else {
      user = { ...user, lastLogin: 'Just now' };
    }

    this.loginAttempts = 0;
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'tok_' + Math.random().toString(36).substring(2));
    }

    SupabaseDB.logAudit('BOARD_LOGIN_SUCCESS', trimmedEmail, `Board member ${user.name} authenticated into Zeus`);

    return { success: true, user };
  },

  logout(): void {
    if (typeof window !== 'undefined') {
      const user = this.getCurrentUser();
      if (user) {
        SupabaseDB.logAudit('LOGOUT', user.email, 'Board member session ended');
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


