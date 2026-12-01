import { BoardMember, Client, CredentialItem, DocumentItem, Employee, InternshipCandidate, Product, Project, TemplateItem, User } from '@/types';

export const STORAGE_KEYS = {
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
  SUPABASE_URL: 'zeus_supabase_url',
  SUPABASE_KEY: 'zeus_supabase_key',
  CLEAN_MIGRATION_V1: 'zeus_clean_start_v1',
};

// Authorized email whitelist (used strictly for silent access validation; never displayed or autofilled)
export const AUTHORIZED_BOARD_EMAILS: string[] = [
  'athanase@domarilabs.tech',
  'elyse@domarilabs.tech',
  'alice@domarilabs.tech',
  'caline@domarilabs.tech',
  'elissa@domarilabs.tech',
];

export const OFFICIAL_BOARD_MEMBERS: BoardMember[] = AUTHORIZED_BOARD_EMAILS.map((email) => ({
  name: '',
  email,
  role: '',
  department: 'Board of Directors',
  defaultPasswords: [],
  avatar: '',
}));

export const DEFAULT_ALLOWED_DOMAINS = [
  'domarilabs.tech',
];

// All collections start empty — every record is added directly from the system UI or Supabase
export const INITIAL_DATA: {
  users: User[];
  projects: Project[];
  products: Product[];
  clients: Client[];
  employees: Employee[];
  documents: DocumentItem[];
  templates: TemplateItem[];
  internships: InternshipCandidate[];
  credentials: CredentialItem[];
} = {
  users: [],
  projects: [],
  products: [],
  clients: [],
  employees: [],
  documents: [],
  templates: [],
  internships: [],
  credentials: [],
};
