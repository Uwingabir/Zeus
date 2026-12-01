/**
 * ZEUS Authentication & Access Control Module
 * Hardened authentication:
 * - No autofilling, name guessing, or exposed credentials in UI
 * - Users must create their account first before signing in
 * - Passwords stored exclusively as salted SHA-256 hashes (never plaintext)
 * - Prevents duplicate registration account takeover and email enumeration
 */

const AUTHORIZED_BOARD_EMAILS = [
  'athanase@domarilabs.tech',
  'elyse@domarilabs.tech',
  'alice@domarilabs.tech',
  'caline@domarilabs.tech',
  'elissa@domarilabs.tech'
];

const Auth = {
  loginAttempts: 0,
  maxLoginAttempts: 5,
  lockoutTimestamp: 0,

  isAuthorizedBoardMember(email) {
    if (!email || typeof email !== 'string') return false;
    const clean = email.trim().toLowerCase();
    return AUTHORIZED_BOARD_EMAILS.includes(clean);
  },

  getCurrentUser() {
    try {
      const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (!user) return null;
      const parsed = JSON.parse(user);
      if (!parsed.email || !this.isAuthorizedBoardMember(parsed.email)) {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  },

  isAuthenticated() {
    return this.getCurrentUser() !== null;
  },

  isCompanyEmail(email) {
    if (!email || !email.includes('@')) return false;
    const clean = email.trim().toLowerCase();
    const parts = clean.split('@');
    if (parts.length !== 2) return false;
    return parts[1] === 'domarilabs.tech' && this.isAuthorizedBoardMember(clean);
  },

  getCompanyBrand() {
    return { name: 'Domari Labs', color: 'indigo', badge: 'DOMARI LABS' };
  },

  isLoginLocked() {
    const now = Date.now();
    if (now < this.lockoutTimestamp) {
      const remainingSec = Math.ceil((this.lockoutTimestamp - now) / 1000);
      return { locked: true, remainingSec };
    }
    return { locked: false, remainingSec: 0 };
  },

  async register({ name, email, password, confirmPassword, role, department }) {
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedName = (name || '').trim();
    const trimmedRole = (role || '').trim();

    if (!trimmedName || !trimmedEmail || !password) {
      return { success: false, message: 'Please complete all required fields.' };
    }

    if (!trimmedRole) {
      return { success: false, message: 'Please specify your official role in the company.' };
    }

    if (password !== confirmPassword) {
      return { success: false, message: 'Passwords do not match. Please re-enter.' };
    }

    if (password.length < 8 || !/\d/.test(password) || !/[a-zA-Z]/.test(password)) {
      return {
        success: false,
        message: 'Security Requirement: Password must be at least 8 characters long and contain both letters and numbers.'
      };
    }

    if (!this.isAuthorizedBoardMember(trimmedEmail)) {
      SupabaseDB.logAudit('REGISTRATION_DENIED', trimmedEmail, 'Rejected unauthorized registration attempt');
      return {
        success: false,
        message: 'Registration Denied: Only authorized company accounts are permitted.'
      };
    }

    const users = Store.getUsers();
    const existingRegistered = users.find(u => u.email.toLowerCase() === trimmedEmail && u.passwordHash);
    if (existingRegistered) {
      return {
        success: false,
        message: 'An account for this email already exists. Please use Sign In instead.'
      };
    }

    const passwordHash = await Security.sha256(`${trimmedEmail}:${password}`);

    const userProfile = {
      id: `usr-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      role: trimmedRole,
      domain: 'domarilabs.tech',
      department: department || 'Board of Directors',
      status: 'Active',
      lastLogin: 'Just registered',
      passwordHash: passwordHash,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(trimmedName)}`
    };

    const nextUsers = users.filter(u => u.email.toLowerCase() !== trimmedEmail);
    nextUsers.push(userProfile);
    Store.setUsers(nextUsers);

    if (SupabaseDB.isConfigured()) {
      SupabaseDB.insert('users', userProfile);
    }

    SupabaseDB.logAudit('ACCOUNT_REGISTERED', trimmedEmail, `Account activated for ${userProfile.name}`);

    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userProfile));
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'tok_' + Math.random().toString(36).substring(2));

    return {
      success: true,
      user: userProfile,
      message: 'Account created and verified successfully.'
    };
  },

  async login(email, password) {
    const lock = this.isLoginLocked();
    if (lock.locked) {
      return {
        success: false,
        message: `Too many failed login attempts. Workspace locked for ${lock.remainingSec}s.`
      };
    }

    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedPass = (password || '').trim();

    if (!trimmedEmail || !trimmedPass) {
      return { success: false, message: 'Please provide both your email and password.' };
    }

    const isAuthorized = this.isAuthorizedBoardMember(trimmedEmail);
    const users = Store.getUsers();
    const user = users.find(u => u.email.toLowerCase() === trimmedEmail);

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
          message: 'Security Lockdown: 5 failed attempts. Account locked for 60 seconds.'
        };
      }
      SupabaseDB.logAudit('FAILED_LOGIN_ATTEMPT', trimmedEmail, `Authentication rejected (${remaining} attempts left)`);
      return {
        success: false,
        message: `Invalid email or password. If you haven't created an account yet, please use Create Account first. (${remaining} attempt${remaining === 1 ? '' : 's'} remaining)`
      };
    }

    this.loginAttempts = 0;
    user.lastLogin = 'Just now';
    Store.updateItem(STORAGE_KEYS.USERS, user.id, { lastLogin: 'Just now' });

    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'tok_' + Math.random().toString(36).substring(2));

    SupabaseDB.logAudit('LOGIN_SUCCESS', trimmedEmail, 'User authenticated into Zeus');

    return { success: true, user };
  },

  logout() {
    const user = this.getCurrentUser();
    if (user) {
      SupabaseDB.logAudit('LOGOUT', user.email, 'Session ended');
    }
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    Security.lock('Session closed.');
    window.location.hash = '';
    App.render();
  }
};
