import { Client, CredentialItem, DocumentItem, Employee, InternshipCandidate, Product, Project, TemplateItem, User, ViewType } from '@/types';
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

    let users = load<User[]>(STORAGE_KEYS.USERS, INITIAL_DATA.users);
    // Ensure Domari Labs board members exist
    const hasDomariLabs = users.some((u) => u.email && u.email.endsWith('@domarilabs.tech'));
    if (!users.length || !hasDomariLabs) {
      users = INITIAL_DATA.users;
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }

    return {
      users,
      projects: load<Project[]>(STORAGE_KEYS.PROJECTS, INITIAL_DATA.projects),
      products: load<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_DATA.products),
      clients: load<Client[]>(STORAGE_KEYS.CLIENTS, INITIAL_DATA.clients),
      employees: load<Employee[]>(STORAGE_KEYS.EMPLOYEES, INITIAL_DATA.employees),
      documents: load<DocumentItem[]>(STORAGE_KEYS.DOCUMENTS, INITIAL_DATA.documents),
      templates: load<TemplateItem[]>(STORAGE_KEYS.TEMPLATES, INITIAL_DATA.templates),
      internships: load<InternshipCandidate[]>(STORAGE_KEYS.INTERNSHIPS, INITIAL_DATA.internships),
      credentials: load<CredentialItem[]>(STORAGE_KEYS.CREDENTIALS, INITIAL_DATA.credentials),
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

        // Cache synced data locally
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

