export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  domain: string;
  department: string;
  status: 'Active' | 'Inactive';
  lastLogin?: string;
  passwordHash?: string;
  customPassword?: string;
  avatar?: string;
  created_at?: string;
}

export interface BoardMember {
  name: string;
  email: string;
  role: string;
  department: string;
  defaultPasswords: string[];
  avatar: string;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  stage: 'Ideation' | 'Planning' | 'Development' | 'QA & Testing' | 'Live Production';
  status: 'In Progress' | 'Completed' | 'On Hold';
  budget: string;
  deadline: string;
  lead: string;
  priority: 'Low' | 'Medium' | 'High';
  completion: number;
  created_at?: string;
}

export interface Product {
  id: string;
  name: string;
  stage: string;
  progress: number;
  lead: string;
  category: string;
  version: string;
  description: string;
  created_at?: string;
}

export interface Client {
  id: string;
  name: string;
  industry: string;
  contactPerson: string;
  email: string;
  phone: string;
  status: 'Active' | 'Prospect' | 'Partner';
  contractValue: string;
  activeProjects: number;
  location: string;
  created_at?: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  status: 'Active' | 'Former / Alumni' | 'Contractor (Completed)';
  timeWorkedTogether: string;
  joinDate: string;
  location: string;
  type: string;
  projectsCount: number;
  performanceScore?: string;
  notes?: string;
  created_at?: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: string;
  fileType: string;
  size: string;
  accessLevel: 'Internal' | 'Confidential' | 'Board Restricted' | 'Restricted / Audit Ready';
  author: string;
  isPinned: boolean;
  updatedAt: string;
  created_at?: string;
}

export interface TemplateItem {
  id: string;
  title: string;
  category: string;
  format: string;
  downloadsCount: number;
  description: string;
  created_at?: string;
}

export interface InternshipCandidate {
  id: string;
  candidateName: string;
  email: string;
  institution: string;
  track: string;
  appliedDate: string;
  status: 'Pending' | 'Reviewing' | 'Interviewing' | 'Accepted' | 'Rejected';
  mentor: string;
  assignedProject: string;
  evaluationScore: string;
  gpa: string;
  created_at?: string;
}

export interface CredentialItem {
  id: string;
  title: string;
  service: string;
  environment: 'Production' | 'Staging' | 'Development';
  username: string;
  encryptedSecret: string;
  notes: string;
  lastUpdated: string;
  updatedBy: string;
  created_at?: string;
}

export interface AuditLog {
  id: string;
  event_type: string;
  user_email: string;
  details: string;
  created_at: string;
}

export type ViewType = 
  | 'dashboard'
  | 'projects'
  | 'clients'
  | 'employees'
  | 'documents'
  | 'templates'
  | 'internships'
  | 'credentials'
  | 'users';

