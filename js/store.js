/**
 * ZEUS Data Store & State Management
 * Supports both Cloud Supabase Database and Local Storage.
 * Starts clean with zero hardcoded demo data — all records are added from the system UI.
 */

const STORAGE_KEYS = {
  CURRENT_USER: 'zeus_current_user',
  AUTH_TOKEN: 'zeus_auth_token',
  PROJECTS: 'zeus_projects',
  PRODUCTS: 'zeus_products',
  CLIENTS: 'zeus_clients',
  EMPLOYEES: 'zeus_employees',
  DOCUMENTS: 'zeus_documents',
  TEMPLATES: 'zeus_templates',
  INTERNSHIPS: 'zeus_internships',
  CREDENTIALS: 'zeus_credentials',
  USERS: 'zeus_users',
  SECURITY_VERIFIED: 'zeus_sec_verified',
  ALLOWED_DOMAINS: 'zeus_allowed_domains',
  CLEAN_MIGRATION_V1: 'zeus_clean_start_v2'
};

const DEFAULT_ALLOWED_DOMAINS = [
  'domarilabs.tech'
];

const INITIAL_DATA = {
  users: [],
  employees: [],
  projects: [],
  products: [],
  clients: [],
  credentials: [],
  documents: [],
  templates: [],
  internships: []
};

const LEGACY_SEED_IDS = new Set([
  'prj-101', 'prj-102', 'prj-103', 'prj-104', 'prj-105',
  'prd-1', 'prd-2', 'prd-3', 'prd-4', 'prod-1', 'prod-2', 'prod-3', 'prod-4',
  'clt-1', 'clt-2', 'clt-3', 'clt-4', 'cli-1', 'cli-2', 'cli-3', 'cli-4',
  'emp-1', 'emp-2', 'emp-3', 'emp-4', 'emp-5', 'emp-6', 'emp-7', 'emp-8',
  'doc-1', 'doc-2', 'doc-3', 'doc-4',
  'tpl-1', 'tpl-2', 'tpl-3', 'tpl-4',
  'int-1', 'int-2', 'int-3',
  'crd-1', 'crd-2', 'crd-3', 'crd-4', 'cred-1', 'cred-2', 'cred-3', 'cred-4',
  'usr-board-1', 'usr-board-2', 'usr-board-3', 'usr-board-4', 'usr-board-5'
]);

const Store = {
  init() {
    // One-time cleanup of old hardcoded demo seed records so everything is entered via the system
    if (!localStorage.getItem(STORAGE_KEYS.CLEAN_MIGRATION_V1)) {
      const stripSeeds = (key, isUsers = false) => {
        const list = this.get(key);
        if (Array.isArray(list) && list.length > 0) {
          const cleaned = list.filter(item => {
            if (!item || !item.id) return true;
            if (isUsers) {
              if (LEGACY_SEED_IDS.has(item.id) && !item.passwordHash) return false;
              return true;
            }
            return !LEGACY_SEED_IDS.has(item.id);
          });
          this.set(key, cleaned);
        }
      };
      stripSeeds(STORAGE_KEYS.USERS, true);
      stripSeeds(STORAGE_KEYS.PROJECTS);
      stripSeeds(STORAGE_KEYS.PRODUCTS);
      stripSeeds(STORAGE_KEYS.CLIENTS);
      stripSeeds(STORAGE_KEYS.EMPLOYEES);
      stripSeeds(STORAGE_KEYS.DOCUMENTS);
      stripSeeds(STORAGE_KEYS.TEMPLATES);
      stripSeeds(STORAGE_KEYS.INTERNSHIPS);
      stripSeeds(STORAGE_KEYS.CREDENTIALS);
      localStorage.setItem(STORAGE_KEYS.CLEAN_MIGRATION_V1, 'true');
    }

    if (!localStorage.getItem(STORAGE_KEYS.ALLOWED_DOMAINS)) {
      localStorage.setItem(STORAGE_KEYS.ALLOWED_DOMAINS, JSON.stringify(DEFAULT_ALLOWED_DOMAINS));
    }

    this.syncFromSupabase();
  },

  async syncFromSupabase() {
    if (!SupabaseDB.isConfigured()) return;

    try {
      const [projects, clients, employees, documents, templates, internships, credentials] = await Promise.all([
        SupabaseDB.fetchAll('projects'),
        SupabaseDB.fetchAll('clients'),
        SupabaseDB.fetchAll('employees'),
        SupabaseDB.fetchAll('documents'),
        SupabaseDB.fetchAll('templates'),
        SupabaseDB.fetchAll('internships'),
        SupabaseDB.fetchAll('credentials')
      ]);

      if (projects && projects.length) this.setProjects(projects);
      if (clients && clients.length) this.setClients(clients);
      if (employees && employees.length) this.setEmployees(employees);
      if (documents && documents.length) this.setDocuments(documents);
      if (templates && templates.length) this.setTemplates(templates);
      if (internships && internships.length) this.setInternships(internships);
      if (credentials && credentials.length) this.setCredentials(credentials);
    } catch (e) {
      console.warn('Supabase sync skipped, using local storage:', e);
    }
  },

  get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  set(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  },

  getUsers() { return this.get(STORAGE_KEYS.USERS); },
  setUsers(data) { this.set(STORAGE_KEYS.USERS, data); },

  getProducts() { return this.get(STORAGE_KEYS.PRODUCTS); },
  setProducts(data) { this.set(STORAGE_KEYS.PRODUCTS, data); },

  getProjects() { return this.get(STORAGE_KEYS.PROJECTS); },
  setProjects(data) { this.set(STORAGE_KEYS.PROJECTS, data); },

  getClients() { return this.get(STORAGE_KEYS.CLIENTS); },
  setClients(data) { this.set(STORAGE_KEYS.CLIENTS, data); },

  getEmployees() { return this.get(STORAGE_KEYS.EMPLOYEES); },
  setEmployees(data) { this.set(STORAGE_KEYS.EMPLOYEES, data); },

  getDocuments() { return this.get(STORAGE_KEYS.DOCUMENTS); },
  setDocuments(data) { this.set(STORAGE_KEYS.DOCUMENTS, data); },

  getTemplates() { return this.get(STORAGE_KEYS.TEMPLATES); },
  setTemplates(data) { this.set(STORAGE_KEYS.TEMPLATES, data); },

  getInternships() { return this.get(STORAGE_KEYS.INTERNSHIPS); },
  setInternships(data) { this.set(STORAGE_KEYS.INTERNSHIPS, data); },

  getCredentials() { return this.get(STORAGE_KEYS.CREDENTIALS); },
  setCredentials(data) { this.set(STORAGE_KEYS.CREDENTIALS, data); },

  getAllowedDomains() {
    const domains = this.get(STORAGE_KEYS.ALLOWED_DOMAINS);
    return (domains && domains.length > 0) ? domains : DEFAULT_ALLOWED_DOMAINS;
  },

  addAllowedDomain(domain) {
    const clean = domain.trim().toLowerCase().replace(/^@/, '');
    const current = this.getAllowedDomains();
    if (!current.includes(clean)) {
      current.push(clean);
      this.set(STORAGE_KEYS.ALLOWED_DOMAINS, current);
      if (SupabaseDB.isConfigured()) {
        SupabaseDB.insert('company_domains', { domain: clean, company_name: clean.split('.')[0] });
      }
    }
  },

  async addItem(collectionKey, item) {
    const list = this.get(collectionKey);
    item.id = item.id || `item-${Date.now()}`;
    item.created_at = new Date().toISOString();
    list.unshift(item);
    this.set(collectionKey, list);

    const tableMap = {
      [STORAGE_KEYS.PROJECTS]: 'projects',
      [STORAGE_KEYS.PRODUCTS]: 'products',
      [STORAGE_KEYS.CLIENTS]: 'clients',
      [STORAGE_KEYS.EMPLOYEES]: 'employees',
      [STORAGE_KEYS.DOCUMENTS]: 'documents',
      [STORAGE_KEYS.TEMPLATES]: 'templates',
      [STORAGE_KEYS.INTERNSHIPS]: 'internships',
      [STORAGE_KEYS.CREDENTIALS]: 'credentials',
      [STORAGE_KEYS.USERS]: 'users'
    };

    const tableName = tableMap[collectionKey];
    if (tableName && SupabaseDB.isConfigured()) {
      SupabaseDB.insert(tableName, item);
    }

    return item;
  },

  async updateItem(collectionKey, id, updatedFields) {
    const list = this.get(collectionKey);
    const index = list.findIndex(i => i.id === id);
    if (index !== -1) {
      list[index] = { ...list[index], ...updatedFields };
      this.set(collectionKey, list);

      const tableMap = {
        [STORAGE_KEYS.PROJECTS]: 'projects',
        [STORAGE_KEYS.PRODUCTS]: 'products',
        [STORAGE_KEYS.CLIENTS]: 'clients',
        [STORAGE_KEYS.EMPLOYEES]: 'employees',
        [STORAGE_KEYS.DOCUMENTS]: 'documents',
        [STORAGE_KEYS.TEMPLATES]: 'templates',
        [STORAGE_KEYS.INTERNSHIPS]: 'internships',
        [STORAGE_KEYS.CREDENTIALS]: 'credentials',
        [STORAGE_KEYS.USERS]: 'users'
      };
      const tableName = tableMap[collectionKey];
      if (tableName && SupabaseDB.isConfigured()) {
        SupabaseDB.update(tableName, id, updatedFields);
      }

      return list[index];
    }
    return null;
  },

  async deleteItem(collectionKey, id) {
    const list = this.get(collectionKey);
    const filtered = list.filter(i => i.id !== id);
    this.set(collectionKey, filtered);

    const tableMap = {
      [STORAGE_KEYS.PROJECTS]: 'projects',
      [STORAGE_KEYS.PRODUCTS]: 'products',
      [STORAGE_KEYS.CLIENTS]: 'clients',
      [STORAGE_KEYS.EMPLOYEES]: 'employees',
      [STORAGE_KEYS.DOCUMENTS]: 'documents',
      [STORAGE_KEYS.TEMPLATES]: 'templates',
      [STORAGE_KEYS.INTERNSHIPS]: 'internships',
      [STORAGE_KEYS.CREDENTIALS]: 'credentials',
      [STORAGE_KEYS.USERS]: 'users'
    };
    const tableName = tableMap[collectionKey];
    if (tableName && SupabaseDB.isConfigured()) {
      SupabaseDB.delete(tableName, id);
    }

    return filtered;
  }
};

Store.init();
