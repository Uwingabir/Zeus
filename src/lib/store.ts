import { Client, CredentialItem, DocumentItem, Employee, InternshipCandidate, Product, Project, TemplateItem, User } from '@/types';
import { DEFAULT_ALLOWED_DOMAINS, INITIAL_DATA, STORAGE_KEYS } from './constants';
import { SupabaseDB } from './supabase';

export interface AppState {
  users: User[];
  projects: Project[];
  products: Product[];
  clients: Client[];
  employees: Employee[];
  documents: DocumentItem[];
  templates: TemplateItem[];
  internships: InternshipCandidate[];
  credentials: CredentialItem[];
  allowedDomains: string[];
}

const LEGACY_SEED_IDS = new Set([
  'prj-101', 'prj-102', 'prj-103', 'prj-104', 'prj-105',
  'prd-1', 'prd-2', 'prd-3', 'prd-4', 'prod-1', 'prod-2', 'prod-3', 'prod-4',
  'clt-1', 'clt-2', 'clt-3', 'clt-4', 'cli-1', 'cli-2', 'cli-3', 'cli-4',
  'emp-1', 'emp-2', 'emp-3', 'emp-4', 'emp-5', 'emp-6', 'emp-7', 'emp-8',
  'doc-1', 'doc-2', 'doc-3', 'doc-4',
  'tpl-1', 'tpl-2', 'tpl-3', 'tpl-4',
  'int-1', 'int-2', 'int-3',
  'crd-1', 'crd-2', 'crd-3', 'crd-4', 'cred-1', 'cred-2', 'cred-3', 'cred-4',
  'usr-board-1', 'usr-board-2', 'usr-board-3', 'usr-board-4', 'usr-board-5',
]);

function stripLegacySeeds<T extends { id?: string; passwordHash?: string }>(items: T[], isUsers = false): T[] {
  return items.filter((item) => {
    if (!item?.id) return true;
    if (isUsers) {
      // Keep any user that actually registered with a passwordHash
      if (LEGACY_SEED_IDS.has(item.id) && !item.passwordHash) return false;
      return true;
    }
    return !LEGACY_SEED_IDS.has(item.id);
  });
}

export const Store = {
  getInitialState(): AppState {
    if (typeof window === 'undefined') {
      return {
        ...INITIAL_DATA,
        allowedDomains: DEFAULT_ALLOWED_DOMAINS,
      };
    }

    const load = <T>(key: string, defaultVal: T): T => {
      try {
        const val = localStorage.getItem(key);
        return val ? JSON.parse(val) : defaultVal;
      } catch {
        return defaultVal;
      }
    };

    // One-time cleanup of old hardcoded demo seed records so the system starts clean
    if (!localStorage.getItem(STORAGE_KEYS.CLEAN_MIGRATION_V1)) {
      const cleanKey = (key: string, isUsers = false) => {
        const existing = load<any[]>(key, []);
        if (Array.isArray(existing) && existing.length > 0) {
          const cleaned = stripLegacySeeds(existing, isUsers);
          localStorage.setItem(key, JSON.stringify(cleaned));
        }
      };
      cleanKey(STORAGE_KEYS.USERS, true);
      cleanKey(STORAGE_KEYS.PROJECTS);
      cleanKey(STORAGE_KEYS.PRODUCTS);
      cleanKey(STORAGE_KEYS.CLIENTS);
      cleanKey(STORAGE_KEYS.EMPLOYEES);
      cleanKey(STORAGE_KEYS.DOCUMENTS);
      cleanKey(STORAGE_KEYS.TEMPLATES);
      cleanKey(STORAGE_KEYS.INTERNSHIPS);
      cleanKey(STORAGE_KEYS.CREDENTIALS);
      localStorage.setItem(STORAGE_KEYS.CLEAN_MIGRATION_V1, 'true');
    }

    return {
      users: load<User[]>(STORAGE_KEYS.USERS, []),
      projects: load<Project[]>(STORAGE_KEYS.PROJECTS, []),
      products: load<Product[]>(STORAGE_KEYS.PRODUCTS, []),
      clients: load<Client[]>(STORAGE_KEYS.CLIENTS, []),
      employees: load<Employee[]>(STORAGE_KEYS.EMPLOYEES, []),
      documents: load<DocumentItem[]>(STORAGE_KEYS.DOCUMENTS, []),
      templates: load<TemplateItem[]>(STORAGE_KEYS.TEMPLATES, []),
      internships: load<InternshipCandidate[]>(STORAGE_KEYS.INTERNSHIPS, []),
      credentials: load<CredentialItem[]>(STORAGE_KEYS.CREDENTIALS, []),
      allowedDomains: load<string[]>(STORAGE_KEYS.ALLOWED_DOMAINS, DEFAULT_ALLOWED_DOMAINS),
    };
  },

  save<T>(key: string, data: T): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch (e) {
        console.warn('LocalStorage save error:', e);
      }
    }
  },

  saveProjects(projects: Project[]): void {
    this.save(STORAGE_KEYS.PROJECTS, projects);
  },

  saveProducts(products: Product[]): void {
    this.save(STORAGE_KEYS.PRODUCTS, products);
  },

  saveClients(clients: Client[]): void {
    this.save(STORAGE_KEYS.CLIENTS, clients);
  },

  saveEmployees(employees: Employee[]): void {
    this.save(STORAGE_KEYS.EMPLOYEES, employees);
  },

  saveDocuments(documents: DocumentItem[]): void {
    this.save(STORAGE_KEYS.DOCUMENTS, documents);
  },

  saveTemplates(templates: TemplateItem[]): void {
    this.save(STORAGE_KEYS.TEMPLATES, templates);
  },

  saveInternships(internships: InternshipCandidate[]): void {
    this.save(STORAGE_KEYS.INTERNSHIPS, internships);
  },

  saveCredentials(credentials: CredentialItem[]): void {
    this.save(STORAGE_KEYS.CREDENTIALS, credentials);
  },

  saveUsers(users: User[]): void {
    this.save(STORAGE_KEYS.USERS, users);
  },

  async syncFromSupabase(
    current: AppState,
    updateState: (updater: (prev: AppState) => AppState) => void
  ): Promise<void> {
    if (!SupabaseDB.isConfigured()) return;

    try {
      const [projects, clients, employees, documents, templates, internships, credentials] =
        await Promise.all([
          SupabaseDB.fetchAll<Project>('projects'),
          SupabaseDB.fetchAll<Client>('clients'),
          SupabaseDB.fetchAll<Employee>('employees'),
          SupabaseDB.fetchAll<DocumentItem>('documents'),
          SupabaseDB.fetchAll<TemplateItem>('templates'),
          SupabaseDB.fetchAll<InternshipCandidate>('internships'),
          SupabaseDB.fetchAll<CredentialItem>('credentials'),
        ]);

      updateState((prev) => {
        const next = { ...prev };
        if (projects && projects.length) next.projects = projects;
        if (clients && clients.length) next.clients = clients;
        if (employees && employees.length) next.employees = employees;
        if (documents && documents.length) next.documents = documents;
        if (templates && templates.length) next.templates = templates;
        if (internships && internships.length) next.internships = internships;
        if (credentials && credentials.length) next.credentials = credentials;

        if (typeof window !== 'undefined') {
          if (projects && projects.length) localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
          if (clients && clients.length) localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
          if (employees && employees.length) localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
          if (documents && documents.length) localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(documents));
          if (templates && templates.length) localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
          if (internships && internships.length) localStorage.setItem(STORAGE_KEYS.INTERNSHIPS, JSON.stringify(internships));
          if (credentials && credentials.length) localStorage.setItem(STORAGE_KEYS.CREDENTIALS, JSON.stringify(credentials));
        }

        return next;
      });
    } catch (e) {
      console.warn('Supabase sync skipped:', e);
    }
  },
};
