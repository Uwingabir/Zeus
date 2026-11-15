/**
 * ZEUS Authentication & Access Control Module
 * Official Domari Labs Board of Directors Governance Subsystem.
 * 
 * Strict Whitelist: Only the 5 authorized Domari Labs Board Members (@domarilabs.tech)
 * are permitted to authenticate or register. No outside accounts are permitted.
 */

const OFFICIAL_BOARD_MEMBERS = [
  {
    name: 'Athanase Abayo',
    email: 'athanase@domarilabs.tech',
    role: 'Board Member & Executive Director',
    department: 'Board of Directors',
    defaultPasswords: ['Domari2003?.', 'Bushe1957?.'],
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80'
  },
  {
    name: 'Elyse Niyimenya',
    email: 'elyse@domarilabs.tech',
    role: 'Board Member & Managing Director',
    department: 'Board of Directors',
    defaultPasswords: ['Domari2003?.'],
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80'
  },
  {
    name: 'Mukarwema Alice',
    email: 'alice@domarilabs.tech',
    role: 'Board Member & Governance Director',
    department: 'Board of Directors',
    defaultPasswords: ['Domari2003?.'],
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80'
  },
  {
    name: 'Caline Uwingabire',
    email: 'caline@domarilabs.tech',
    role: 'Board Member & Operations Director',
    department: 'Board of Directors',
    defaultPasswords: ['Domari2003?.'],
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'
  },
  {
    name: 'Elissa',
    email: 'elissa@domarilabs.tech',
    role: 'Board Member & Strategic Director',
    department: 'Board of Directors',
    defaultPasswords: ['Domari2003?.'],
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&auto=format&fit=crop&q=80'
  }
];

const Auth = {
  loginAttempts: 0,
  maxLoginAttempts: 5,
  lockoutTimestamp: 0,

  getBoardMembers() {
    return OFFICIAL_BOARD_MEMBERS;
  },

  isAuthorizedBoardMember(email) {
    if (!email || typeof email !== 'string') return false;
    const clean = email.trim().toLowerCase();
    return OFFICIAL_BOARD_MEMBERS.some(m => m.email.toLowerCase() === clean);
  },

  getBoardMember(email) {
    if (!email || typeof email !== 'string') return null;
    const clean = email.trim().toLowerCase();
    return OFFICIAL_BOARD_MEMBERS.find(m => m.email.toLowerCase() === clean) || null;
  },

  getCurrentUser() {
    try {
      const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (!user) return null;
      const parsed = JSON.parse(user);
      // Strictly enforce that current active user belongs to the official board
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

    // Must be @domarilabs.tech and registered board member
    const domainPart = parts[1];
    return domainPart === 'domarilabs.tech' && this.isAuthorizedBoardMember(clean);
  },

  getCompanyBrand(email) {
    const domain = (email.split('@')[1] || '').toLowerCase();
    if (domain.includes('domarilabs') || domain.includes('domari')) {
      return { name: 'Domari Labs', color: 'indigo', badge: 'DOMARI LABS' };
    }
    return { name: 'Domari Labs', color: 'indigo', badge: 'DOMARI LABS' };
  },

  // Check login rate limiting
  isLoginLocked() {
    const now = Date.now();
    if (now < this.lockoutTimestamp) {
      const remainingSec = Math.ceil((this.lockoutTimestamp - now) / 1000);
      return { locked: true, remainingSec };
    }
    return { locked: false, remainingSec: 0 };
  },

  /**
   * CREATE ACCOUNT / REGISTRATION
   * Only authorized Domari Labs Board Members are permitted to activate accounts.
   */
  async register({ name, email, password, confirmPassword, role, department }) {
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedName = (name || '').trim();
    const trimmedRole = (role || '').trim();

    // 1. Basic validation
    if (!trimmedEmail || !password) {
      return { success: false, message: 'Please complete all required fields.' };
    }

    if (!trimmedRole) {
      return { success: false, message: 'Please specify your official role in the company.' };
    }

    if (password !== confirmPassword) {
      return { success: false, message: 'Passwords do not match. Please re-enter.' };
    }

    // 2. Strong Password Requirements (Security Hardening)
    if (password.length < 8 || !/\d/.test(password) || !/[a-zA-Z]/.test(password)) {
      return {
        success: false,
        message: 'Security Requirement: Password must be at least 8 characters long and contain both letters and numbers.'
      };
    }

    // 3. Strict Board Member Whitelist Check
    if (!this.isAuthorizedBoardMember(trimmedEmail)) {
      SupabaseDB.logAudit('REGISTRATION_DENIED', trimmedEmail, 'Rejected registration: not a Domari Labs board member');
      return {
        success: false,
        message: 'Registration Denied: Only authorized Domari Labs Board Members (@domarilabs.tech) are permitted. We do not have other board members.'
      };
    }

    const boardMeta = this.getBoardMember(trimmedEmail);
    const passwordHash = await Security.sha256(password);

    // 4. Update or Create profile in store
    const users = Store.getUsers();
    let existingIndex = users.findIndex(u => u.email.toLowerCase() === trimmedEmail);

    const userProfile = {
      id: existingIndex !== -1 ? users[existingIndex].id : `usr-board-${Date.now()}`,
      name: trimmedName || boardMeta.name,
      email: trimmedEmail,
      role: trimmedRole,
      domain: 'domarilabs.tech',
      department: department || boardMeta.department,
      status: 'Active',
      lastLogin: 'Just registered',
      passwordHash: passwordHash,
      customPassword: password,
      avatar: boardMeta.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(trimmedName || boardMeta.name)}`
    };

    if (existingIndex !== -1) {
      users[existingIndex] = { ...users[existingIndex], ...userProfile };
    } else {
      users.push(userProfile);
    }

    Store.setUsers(users);

    if (SupabaseDB.isConfigured()) {
      SupabaseDB.insert('users', userProfile);
    }

    SupabaseDB.logAudit('BOARD_MEMBER_ACTIVATED', trimmedEmail, `Domari Labs board account activated for ${userProfile.name}`);

    // Automatically set active session
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userProfile));
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'tok_' + Math.random().toString(36).substring(2));

    return {
      success: true,
      user: userProfile,
      message: `Domari Labs Board Member account successfully activated for ${userProfile.name}!`
    };
  },

  /**
   * SIGN IN TO WORKSPACE
   * Authenticates official Domari Labs board members.
   */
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
      return { success: false, message: 'Please provide both your official board email and password.' };
    }

    // 1. Strict Whitelist Check
    if (!this.isAuthorizedBoardMember(trimmedEmail)) {
      this.loginAttempts++;
      if (this.loginAttempts >= this.maxLoginAttempts) {
        this.lockoutTimestamp = Date.now() + 60 * 1000;
        this.loginAttempts = 0;
      }
      SupabaseDB.logAudit('UNAUTHORIZED_LOGIN_ATTEMPT', trimmedEmail, 'Rejected login: not in board member whitelist');
      return {
        success: false,
        message: 'Access Denied: Only authorized Domari Labs Board Members (@domarilabs.tech) are permitted. We do not have other board members.'
      };
    }

    const boardMeta = this.getBoardMember(trimmedEmail);
    const users = Store.getUsers();
    let user = users.find(u => u.email.toLowerCase() === trimmedEmail);

    // 2. Password Verification
    // Supports:
    // a) Default official board password(s): 'Domari2003?.' (and 'Bushe1957?.' for Athanase Abayo)
    // b) Custom password or passwordHash set during registration / password change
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
          message: 'Security Lockdown: 5 failed attempts. Account locked for 60 seconds.'
        };
      }
      SupabaseDB.logAudit('FAILED_LOGIN_ATTEMPT', trimmedEmail, `Invalid password (${remaining} attempts left)`);
      return {
        success: false,
        message: `Invalid password. Please check your official board credentials (${remaining} attempt${remaining === 1 ? '' : 's'} remaining).`
      };
    }

    // If user profile is not yet in stored users, initialize it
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
        avatar: boardMeta.avatar
      };
      users.push(user);
      Store.setUsers(users);
    }

    // Success: reset attempts counter and establish session
    this.loginAttempts = 0;
    user.lastLogin = 'Just now';
    Store.updateItem(STORAGE_KEYS.USERS, user.id, { lastLogin: 'Just now' });

    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'tok_' + Math.random().toString(36).substring(2));

    SupabaseDB.logAudit('BOARD_LOGIN_SUCCESS', trimmedEmail, `Board member ${user.name} authenticated into Zeus`);

    return { success: true, user };
  },

  logout() {
    const user = this.getCurrentUser();
    if (user) {
      SupabaseDB.logAudit('LOGOUT', user.email, 'Board member session ended');
    }
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    Security.lock('Session closed.');
    window.location.hash = '';
    App.render();
  }
};
