'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Client,
  CredentialItem,
  DocumentItem,
  Employee,
  InternshipCandidate,
  Product,
  Project,
  TemplateItem,
  User,
  ViewType,
} from '@/types';
import { AuthManager } from '@/lib/auth';
import { Store } from '@/lib/store';
import { Security } from '@/lib/security';
import { SupabaseClientManager, SupabaseDB } from '@/lib/supabase';
import { Toast } from '@/components/ui/Toast';
import { AuthView } from '@/components/auth/AuthView';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { DashboardView } from '@/components/dashboard/DashboardView';
import { AddProductModal } from '@/components/dashboard/AddProductModal';
import { ProjectsView } from '@/components/projects/ProjectsView';
import { AddProjectModal } from '@/components/projects/AddProjectModal';
import { UpdateProgressModal } from '@/components/modals/UpdateProgressModal';
import { ClientsView } from '@/components/clients/ClientsView';
import { AddClientModal } from '@/components/clients/AddClientModal';
import { EmployeesView } from '@/components/employees/EmployeesView';
import { AddEmployeeModal } from '@/components/employees/AddEmployeeModal';
import { DocumentsView } from '@/components/documents/DocumentsView';
import { AddDocumentModal } from '@/components/documents/AddDocumentModal';
import { TemplatesView } from '@/components/templates/TemplatesView';
import { AddTemplateModal } from '@/components/templates/AddTemplateModal';
import { InternshipsView } from '@/components/internships/InternshipsView';
import { AddCandidateModal } from '@/components/internships/AddCandidateModal';
import { CredentialsView } from '@/components/credentials/CredentialsView';
import { SecurityPinModal } from '@/components/credentials/SecurityPinModal';
import { AddCredentialModal } from '@/components/credentials/AddCredentialModal';
import { UsersView } from '@/components/users/UsersView';
import { AddUserModal } from '@/components/users/AddUserModal';
import { CommandPalette } from '@/components/modals/CommandPalette';

export default function ZeusApp() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Core Shared Data Collections (backed by shared Supabase PostgreSQL database)
  const [projects, setProjects] = useState<Project[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [internships, setInternships] = useState<InternshipCandidate[]>([]);
  const [credentials, setCredentials] = useState<CredentialItem[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // Security & Vault State
  const [isVaultUnlocked, setIsVaultUnlocked] = useState(false);

  // Modals & Editing State
  const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isAddClientOpen, setIsAddClientOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const [isAddDocumentOpen, setIsAddDocumentOpen] = useState(false);
  const [editingDocument, setEditingDocument] = useState<DocumentItem | null>(null);

  const [isAddTemplateOpen, setIsAddTemplateOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TemplateItem | null>(null);

  const [isAddInternOpen, setIsAddInternOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<InternshipCandidate | null>(null);

  const [isAddCredentialOpen, setIsAddCredentialOpen] = useState(false);
  const [editingCredential, setEditingCredential] = useState<CredentialItem | null>(null);

  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [progressTarget, setProgressTarget] = useState<
    { type: 'project'; item: Project } | { type: 'product'; item: Product } | null
  >(null);

  // Toast Notification
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
  }, []);

  // Pull authoritative shared workspace state from Supabase
  const syncFromCloud = useCallback(async () => {
    if (!SupabaseDB.isConfigured()) return;
    try {
      const [
        cloudUsers,
        cloudProjects,
        cloudProducts,
        cloudClients,
        cloudEmployees,
        cloudDocuments,
        cloudTemplates,
        cloudInternships,
        cloudCredentials,
      ] = await Promise.all([
        SupabaseDB.fetchAll<User>('users'),
        SupabaseDB.fetchAll<Project>('projects'),
        SupabaseDB.fetchAll<Product>('products'),
        SupabaseDB.fetchAll<Client>('clients'),
        SupabaseDB.fetchAll<Employee>('employees'),
        SupabaseDB.fetchAll<DocumentItem>('documents'),
        SupabaseDB.fetchAll<TemplateItem>('templates'),
        SupabaseDB.fetchAll<InternshipCandidate>('internships'),
        SupabaseDB.fetchAll<CredentialItem>('credentials'),
      ]);

      if (cloudUsers !== null) { setUsers(cloudUsers); Store.saveUsers(cloudUsers); }
      if (cloudProjects !== null) { setProjects(cloudProjects); Store.saveProjects(cloudProjects); }
      if (cloudProducts !== null) { setProducts(cloudProducts); Store.saveProducts(cloudProducts); }
      if (cloudClients !== null) { setClients(cloudClients); Store.saveClients(cloudClients); }
      if (cloudEmployees !== null) { setEmployees(cloudEmployees); Store.saveEmployees(cloudEmployees); }
      if (cloudDocuments !== null) { setDocuments(cloudDocuments); Store.saveDocuments(cloudDocuments); }
      if (cloudTemplates !== null) { setTemplates(cloudTemplates); Store.saveTemplates(cloudTemplates); }
      if (cloudInternships !== null) { setInternships(cloudInternships); Store.saveInternships(cloudInternships); }
      if (cloudCredentials !== null) { setCredentials(cloudCredentials); Store.saveCredentials(cloudCredentials); }
    } catch (e) {
      console.warn('Shared database sync warning:', e);
    }
  }, []);

  // Initialize Data from local cache first, then immediately hydrate from shared Supabase DB
  useEffect(() => {
    let active = true;
    const init = async () => {
      const initial = Store.getInitialState();
      if (!active) return;
      setProjects(initial.projects);
      setProducts(initial.products);
      setClients(initial.clients);
      setEmployees(initial.employees);
      setDocuments(initial.documents);
      setTemplates(initial.templates);
      setInternships(initial.internships);
      setCredentials(initial.credentials);
      setUsers(initial.users);

      const user = AuthManager.getCurrentUser();
      setCurrentUser(user);
      setIsVaultUnlocked(Security.isUnlocked());

      await syncFromCloud();
      if (active) setIsLoading(false);
    };
    init();
    return () => {
      active = false;
    };
  }, [syncFromCloud]);

  // Real-time & automatic background sync so every user always sees everyone else's changes
  useEffect(() => {
    if (!currentUser) return;

    const intervalId = setInterval(() => {
      syncFromCloud();
    }, 6000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncFromCloud();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    const client = SupabaseDB.getClient();
    const channel = client
      ? client
          .channel('zeus-shared-workspace')
          .on('postgres_changes', { event: '*', schema: 'public' }, () => {
            syncFromCloud();
          })
          .subscribe()
      : null;

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      if (client && channel) {
        client.removeChannel(channel);
      }
    };
  }, [currentUser, syncFromCloud]);

  // Refresh shared data whenever navigating between sections
  const handleNavigate = useCallback(
    (view: ViewType) => {
      setActiveView(view);
      setIsMobileMenuOpen(false);
      syncFromCloud();
    },
    [syncFromCloud]
  );

  // Global Keyboard Shortcuts (Ctrl+K / Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Auth Callbacks
  const handleAuthSuccess = async (user: User, updatedUsers?: User[]) => {
    setCurrentUser(user);
    if (updatedUsers) {
      setUsers(updatedUsers);
    }
    await syncFromCloud();
    showToast(`Welcome, ${user.name} (${user.role})`, 'success');
  };

  const handleSignOut = () => {
    AuthManager.signOut();
    setCurrentUser(null);
    Security.lockSession();
    setIsVaultUnlocked(false);
    setIsMobileMenuOpen(false);
    showToast('Signed out of ZEUS platform', 'info');
  };

  // Vault Unlock
  const handleVaultUnlocked = () => {
    setIsVaultUnlocked(true);
    showToast('Vault enclave unlocked for 15 minutes', 'success');
  };

  const handleVaultLocked = () => {
    Security.lockSession();
    setIsVaultUnlocked(false);
    showToast('Vault enclave locked', 'info');
  };

  // ==========================================
  // PROJECTS: CREATE, EDIT, PROGRESS, DELETE
  // ==========================================
  const handleSaveProject = async (project: Project, isEdit: boolean) => {
    if (isEdit) {
      const updated = projects.map((p) => (p.id === project.id ? project : p));
      setProjects(updated);
      Store.saveProjects(updated);
      const ok = await SupabaseClientManager.updateRecord('projects', project.id, project);
      SupabaseClientManager.logAudit('PROJECT_UPDATE', currentUser?.email || 'admin', `Updated project ${project.name}`);
      showToast(ok ? `Project "${project.name}" updated` : 'Updated locally (cloud sync failed)', ok ? 'success' : 'error');
    } else {
      const updated = [project, ...projects];
      setProjects(updated);
      Store.saveProjects(updated);
      const ok = await SupabaseClientManager.insertRecord('projects', project);
      SupabaseClientManager.logAudit('PROJECT_CREATE', currentUser?.email || 'admin', `Created project ${project.name}`);
      showToast(ok ? `Project "${project.name}" saved to shared workspace` : 'Saved locally (cloud sync failed)', ok ? 'success' : 'error');
    }
    syncFromCloud();
  };

  const handleSaveProjectProgress = async (updatedProject: Project) => {
    const updated = projects.map((p) => (p.id === updatedProject.id ? updatedProject : p));
    setProjects(updated);
    Store.saveProjects(updated);
    await SupabaseClientManager.updateRecord('projects', updatedProject.id, updatedProject);
    SupabaseClientManager.logAudit(
      'PROJECT_PROGRESS_UPDATE',
      currentUser?.email || 'admin',
      `Updated ${updatedProject.name} to ${updatedProject.completion}% (${updatedProject.stage})`
    );
    showToast(`Updated "${updatedProject.name}" to ${updatedProject.completion}%`, 'success');
    syncFromCloud();
  };

  const handleAdvanceProjectStage = (projectId: string) => {
    const stages: Project['stage'][] = ['Ideation', 'Planning', 'Development', 'QA & Testing', 'Live Production'];
    const proj = projects.find((p) => p.id === projectId);
    if (!proj) return;

    const currentIdx = stages.indexOf(proj.stage);
    const nextIdx = Math.min(stages.length - 1, currentIdx + 1);
    const nextStage = stages[nextIdx];
    const newCompletion = nextIdx === stages.length - 1 ? 100 : Math.max(proj.completion, (nextIdx + 1) * 20);

    handleSaveProjectProgress({
      ...proj,
      stage: nextStage,
      completion: newCompletion,
      status: nextStage === 'Live Production' ? 'Completed' : 'In Progress',
    });
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    const proj = projects.find((p) => p.id === projectId);
    const updated = projects.filter((p) => p.id !== projectId);
    setProjects(updated);
    Store.saveProjects(updated);
    await SupabaseClientManager.deleteRecord('projects', projectId);
    SupabaseClientManager.logAudit('PROJECT_DELETE', currentUser?.email || 'admin', `Deleted project ${proj?.name || projectId}`);
    showToast('Project deleted', 'info');
    syncFromCloud();
  };

  // ==========================================
  // PRODUCTS: CREATE, EDIT, PROGRESS, DELETE
  // ==========================================
  const handleSaveProduct = async (product: Product, isEdit: boolean) => {
    if (isEdit) {
      const updated = products.map((p) => (p.id === product.id ? product : p));
      setProducts(updated);
      Store.saveProducts(updated);
      await SupabaseClientManager.updateRecord('products', product.id, product);
      showToast(`Product "${product.name}" updated`, 'success');
    } else {
      const updated = [product, ...products];
      setProducts(updated);
      Store.saveProducts(updated);
      await SupabaseClientManager.insertRecord('products', product);
      showToast(`Product "${product.name}" added`, 'success');
    }
    syncFromCloud();
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    const updated = products.filter((p) => p.id !== productId);
    setProducts(updated);
    Store.saveProducts(updated);
    await SupabaseClientManager.deleteRecord('products', productId);
    showToast('Product removed', 'info');
    syncFromCloud();
  };

  const handleSaveProductProgress = async (updatedProduct: Product) => {
    const updated = products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
    setProducts(updated);
    Store.saveProducts(updated);
    await SupabaseClientManager.updateRecord('products', updatedProduct.id, updatedProduct);
    SupabaseClientManager.logAudit(
      'PRODUCT_PROGRESS_UPDATE',
      currentUser?.email || 'admin',
      `Updated product ${updatedProduct.name} to ${updatedProduct.progress}%`
    );
    showToast(`Updated product "${updatedProduct.name}" to ${updatedProduct.progress}%`, 'success');
    syncFromCloud();
  };

  // ==========================================
  // CLIENTS: CREATE, EDIT, DELETE
  // ==========================================
  const handleSaveClient = async (client: Client, isEdit: boolean) => {
    if (isEdit) {
      const updated = clients.map((c) => (c.id === client.id ? client : c));
      setClients(updated);
      Store.saveClients(updated);
      await SupabaseClientManager.updateRecord('clients', client.id, client);
      showToast(`Client "${client.name}" updated`, 'success');
    } else {
      const updated = [client, ...clients];
      setClients(updated);
      Store.saveClients(updated);
      await SupabaseClientManager.insertRecord('clients', client);
      SupabaseClientManager.logAudit('CLIENT_ADD', currentUser?.email || 'admin', `Added client ${client.name}`);
      showToast(`Client "${client.name}" saved`, 'success');
    }
    syncFromCloud();
  };

  const handleDeleteClient = async (clientId: string) => {
    if (!window.confirm('Are you sure you want to delete this client?')) return;
    const updated = clients.filter((c) => c.id !== clientId);
    setClients(updated);
    Store.saveClients(updated);
    await SupabaseClientManager.deleteRecord('clients', clientId);
    showToast('Client removed', 'info');
    syncFromCloud();
  };

  // ==========================================
  // EMPLOYEES: CREATE, EDIT, DELETE
  // ==========================================
  const handleSaveEmployee = async (emp: Employee, isEdit: boolean) => {
    if (isEdit) {
      const updated = employees.map((e) => (e.id === emp.id ? emp : e));
      setEmployees(updated);
      Store.saveEmployees(updated);
      await SupabaseClientManager.updateRecord('employees', emp.id, emp);
      showToast(`Updated ${emp.name}`, 'success');
    } else {
      const updated = [emp, ...employees];
      setEmployees(updated);
      Store.saveEmployees(updated);
      await SupabaseClientManager.insertRecord('employees', emp);
      SupabaseClientManager.logAudit('EMPLOYEE_ADD', currentUser?.email || 'admin', `Added workforce member ${emp.name}`);
      showToast(`Added ${emp.name} to workforce roster`, 'success');
    }
    syncFromCloud();
  };

  const handleDeleteEmployee = async (empId: string) => {
    if (!window.confirm('Are you sure you want to remove this person?')) return;
    const updated = employees.filter((e) => e.id !== empId);
    setEmployees(updated);
    Store.saveEmployees(updated);
    await SupabaseClientManager.deleteRecord('employees', empId);
    showToast('Person removed from roster', 'info');
    syncFromCloud();
  };

  // ==========================================
  // DOCUMENTS: CREATE, EDIT, PIN, DELETE
  // ==========================================
  const handleSaveDocument = async (doc: DocumentItem, isEdit: boolean) => {
    if (isEdit) {
      const updated = documents.map((d) => (d.id === doc.id ? doc : d));
      setDocuments(updated);
      Store.saveDocuments(updated);
      await SupabaseClientManager.updateRecord('documents', doc.id, doc);
      showToast(`Document "${doc.title}" updated`, 'success');
    } else {
      const updated = [doc, ...documents];
      setDocuments(updated);
      Store.saveDocuments(updated);
      await SupabaseClientManager.insertRecord('documents', doc);
      showToast(`Document "${doc.title}" added`, 'success');
    }
    syncFromCloud();
  };

  const handleDeleteDocument = async (docId: string) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    const updated = documents.filter((d) => d.id !== docId);
    setDocuments(updated);
    Store.saveDocuments(updated);
    await SupabaseClientManager.deleteRecord('documents', docId);
    showToast('Document removed', 'info');
    syncFromCloud();
  };

  const handleToggleDocPin = async (docId: string) => {
    const target = documents.find((d) => d.id === docId);
    const nextPinned = target ? !target.isPinned : true;
    const updated = documents.map((doc) => (doc.id === docId ? { ...doc, isPinned: nextPinned } : doc));
    setDocuments(updated);
    Store.saveDocuments(updated);
    await SupabaseClientManager.updateRecord('documents', docId, { isPinned: nextPinned });
    showToast('Document pin updated', 'info');
  };

  // ==========================================
  // TEMPLATES: CREATE, EDIT, DOWNLOAD, DELETE
  // ==========================================
  const handleSaveTemplate = async (tpl: TemplateItem, isEdit: boolean) => {
    if (isEdit) {
      const updated = templates.map((t) => (t.id === tpl.id ? tpl : t));
      setTemplates(updated);
      Store.saveTemplates(updated);
      await SupabaseClientManager.updateRecord('templates', tpl.id, tpl);
      showToast(`Template "${tpl.title}" updated`, 'success');
    } else {
      const updated = [tpl, ...templates];
      setTemplates(updated);
      Store.saveTemplates(updated);
      await SupabaseClientManager.insertRecord('templates', tpl);
      showToast(`Template "${tpl.title}" added`, 'success');
    }
    syncFromCloud();
  };

  const handleDeleteTemplate = async (tplId: string) => {
    if (!window.confirm('Are you sure you want to delete this template?')) return;
    const updated = templates.filter((t) => t.id !== tplId);
    setTemplates(updated);
    Store.saveTemplates(updated);
    await SupabaseClientManager.deleteRecord('templates', tplId);
    showToast('Template removed', 'info');
    syncFromCloud();
  };

  const handleDownloadTemplate = async (templateId: string) => {
    const target = templates.find((t) => t.id === templateId);
    const nextCount = (target?.downloadsCount || 0) + 1;
    const updated = templates.map((tpl) =>
      tpl.id === templateId ? { ...tpl, downloadsCount: nextCount } : tpl
    );
    setTemplates(updated);
    Store.saveTemplates(updated);
    await SupabaseClientManager.updateRecord('templates', templateId, { downloadsCount: nextCount });
    showToast('Template downloaded', 'success');
  };

  // ==========================================
  // INTERNSHIPS: CREATE, EDIT, STATUS, DELETE
  // ==========================================
  const handleSaveCandidate = async (cand: InternshipCandidate, isEdit: boolean) => {
    if (isEdit) {
      const updated = internships.map((c) => (c.id === cand.id ? cand : c));
      setInternships(updated);
      Store.saveInternships(updated);
      await SupabaseClientManager.updateRecord('internships', cand.id, cand);
      showToast(`Updated candidate ${cand.candidateName}`, 'success');
    } else {
      const updated = [cand, ...internships];
      setInternships(updated);
      Store.saveInternships(updated);
      await SupabaseClientManager.insertRecord('internships', cand);
      showToast(`Candidate ${cand.candidateName} enrolled`, 'success');
    }
    syncFromCloud();
  };

  const handleUpdateCandidateStatus = async (candidateId: string, status: InternshipCandidate['status']) => {
    const updated = internships.map((c) => (c.id === candidateId ? { ...c, status } : c));
    setInternships(updated);
    Store.saveInternships(updated);
    await SupabaseClientManager.updateRecord('internships', candidateId, { status });
    showToast(`Candidate status updated to ${status}`, 'success');
    syncFromCloud();
  };

  const handleDeleteCandidate = async (candidateId: string) => {
    if (!window.confirm('Are you sure you want to remove this candidate?')) return;
    const updated = internships.filter((c) => c.id !== candidateId);
    setInternships(updated);
    Store.saveInternships(updated);
    await SupabaseClientManager.deleteRecord('internships', candidateId);
    showToast('Candidate removed', 'info');
    syncFromCloud();
  };

  // ==========================================
  // CREDENTIALS: CREATE, EDIT, DELETE
  // ==========================================
  const handleSaveCredential = async (cred: CredentialItem, isEdit: boolean) => {
    const enriched: CredentialItem = {
      ...cred,
      updatedBy: currentUser?.name || cred.updatedBy,
    };
    if (isEdit) {
      const updated = credentials.map((c) => (c.id === enriched.id ? enriched : c));
      setCredentials(updated);
      Store.saveCredentials(updated);
      await SupabaseClientManager.updateRecord('credentials', enriched.id, enriched);
      SupabaseClientManager.logAudit('KMS_SECRET_UPDATE', currentUser?.email || 'admin', `Updated secret for ${enriched.title}`);
      showToast(`Updated credential "${enriched.title}"`, 'success');
    } else {
      const updated = [enriched, ...credentials];
      setCredentials(updated);
      Store.saveCredentials(updated);
      await SupabaseClientManager.insertRecord('credentials', enriched);
      SupabaseClientManager.logAudit('KMS_SECRET_STORE', currentUser?.email || 'admin', `Stored secret for ${enriched.title}`);
      showToast(`Stored credential for ${enriched.title}`, 'success');
    }
    syncFromCloud();
  };

  const handleDeleteCredential = async (credId: string) => {
    if (!window.confirm('Are you sure you want to delete this credential from the vault?')) return;
    const updated = credentials.filter((c) => c.id !== credId);
    setCredentials(updated);
    Store.saveCredentials(updated);
    await SupabaseClientManager.deleteRecord('credentials', credId);
    SupabaseClientManager.logAudit('KMS_SECRET_DELETE', currentUser?.email || 'admin', `Deleted secret ${credId}`);
    showToast('Credential removed from vault', 'info');
    syncFromCloud();
  };

  // ==========================================
  // USERS: CREATE, EDIT, DELETE
  // ==========================================
  const handleSaveUser = async (user: User, isEdit: boolean) => {
    if (isEdit) {
      const updated = users.map((u) => (u.id === user.id ? user : u));
      setUsers(updated);
      Store.saveUsers(updated);
      await SupabaseClientManager.updateRecord('users', user.id, user);
      showToast(`Updated user ${user.name}`, 'success');
    } else {
      const updated = [user, ...users];
      setUsers(updated);
      Store.saveUsers(updated);
      await SupabaseClientManager.insertRecord('users', user);
      showToast(`Authorized ${user.name} as ${user.role}`, 'success');
    }
    syncFromCloud();
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to remove this user account?')) return;
    const updated = users.filter((u) => u.id !== userId);
    setUsers(updated);
    Store.saveUsers(updated);
    await SupabaseClientManager.deleteRecord('users', userId);
    showToast('User account revoked', 'info');
    syncFromCloud();
  };

  // Command Palette Action dispatcher
  const handlePaletteAction = (actionName: string) => {
    switch (actionName) {
      case 'openAddProject':
        setEditingProject(null);
        setIsAddProjectOpen(true);
        break;
      case 'openAddClient':
        setEditingClient(null);
        setIsAddClientOpen(true);
        break;
      case 'openAddEmployee':
        setEditingEmployee(null);
        setIsAddEmployeeOpen(true);
        break;
      case 'openPinModal':
        setIsPinModalOpen(true);
        break;
      case 'signOut':
        handleSignOut();
        break;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center font-black text-xl text-white shadow-xl shadow-indigo-600/30 animate-pulse">
            Z
          </div>
          <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Initializing ZEUS OS...
          </span>
        </div>
      </div>
    );
  }

  // Not Logged In -> Show Auth
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center">
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        <AuthView onAuthSuccess={handleAuthSuccess} showToast={showToast} usersList={users} />
      </div>
    );
  }

  // Logged In -> Render Responsive Full App Shell
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex overflow-x-hidden">
      {/* Toast Alert */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Responsive Sidebar (Drawer on Mobile, Fixed on Desktop) */}
      <Sidebar
        activeView={activeView}
        onNavigate={handleNavigate}
        currentUser={currentUser}
        onLogout={handleSignOut}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen lg:h-screen lg:overflow-hidden">
        {/* Top Header */}
        <Header
          activeView={activeView}
          currentUser={currentUser}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenSecurityModal={() => setIsPinModalOpen(true)}
          onLockVault={handleVaultLocked}
        />

        {/* Scrollable View Container */}
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {activeView === 'dashboard' && (
              <DashboardView
                projects={projects}
                clients={clients}
                employees={employees}
                products={products}
                credentials={credentials}
                onNavigate={handleNavigate}
                onOpenAddProduct={() => {
                  setEditingProduct(null);
                  setIsAddProductOpen(true);
                }}
                onEditProduct={(prod) => {
                  setEditingProduct(prod);
                  setIsAddProductOpen(true);
                }}
                onDeleteProduct={handleDeleteProduct}
                onOpenUpdateProductProgress={(productId) => {
                  const prod = products.find((p) => p.id === productId);
                  if (prod) setProgressTarget({ type: 'product', item: prod });
                }}
              />
            )}

            {activeView === 'projects' && (
              <ProjectsView
                projects={projects}
                onOpenAddModal={() => {
                  setEditingProject(null);
                  setIsAddProjectOpen(true);
                }}
                onEditProject={(proj) => {
                  setEditingProject(proj);
                  setIsAddProjectOpen(true);
                }}
                onOpenUpdateProgress={(proj) => setProgressTarget({ type: 'project', item: proj })}
                onAdvanceStage={handleAdvanceProjectStage}
                onDeleteProject={handleDeleteProject}
              />
            )}

            {activeView === 'clients' && (
              <ClientsView
                clients={clients}
                onOpenAddModal={() => {
                  setEditingClient(null);
                  setIsAddClientOpen(true);
                }}
                onEditClient={(cl) => {
                  setEditingClient(cl);
                  setIsAddClientOpen(true);
                }}
                onDeleteClient={handleDeleteClient}
              />
            )}

            {activeView === 'employees' && (
              <EmployeesView
                employees={employees}
                onOpenAddModal={() => {
                  setEditingEmployee(null);
                  setIsAddEmployeeOpen(true);
                }}
                onEditEmployee={(emp) => {
                  setEditingEmployee(emp);
                  setIsAddEmployeeOpen(true);
                }}
                onDeleteEmployee={handleDeleteEmployee}
              />
            )}

            {activeView === 'documents' && (
              <DocumentsView
                documents={documents}
                onOpenAddModal={() => {
                  setEditingDocument(null);
                  setIsAddDocumentOpen(true);
                }}
                onEditDocument={(doc) => {
                  setEditingDocument(doc);
                  setIsAddDocumentOpen(true);
                }}
                onTogglePin={handleToggleDocPin}
                onDeleteDocument={handleDeleteDocument}
              />
            )}

            {activeView === 'templates' && (
              <TemplatesView
                templates={templates}
                onOpenAddModal={() => {
                  setEditingTemplate(null);
                  setIsAddTemplateOpen(true);
                }}
                onEditTemplate={(tpl) => {
                  setEditingTemplate(tpl);
                  setIsAddTemplateOpen(true);
                }}
                onDownloadTemplate={handleDownloadTemplate}
                onDeleteTemplate={handleDeleteTemplate}
              />
            )}

            {activeView === 'internships' && (
              <InternshipsView
                candidates={internships}
                onOpenAddModal={() => {
                  setEditingCandidate(null);
                  setIsAddInternOpen(true);
                }}
                onEditCandidate={(cand) => {
                  setEditingCandidate(cand);
                  setIsAddInternOpen(true);
                }}
                onUpdateCandidateStatus={handleUpdateCandidateStatus}
                onDeleteCandidate={handleDeleteCandidate}
              />
            )}

            {activeView === 'credentials' && (
              <CredentialsView
                credentials={credentials}
                isUnlocked={isVaultUnlocked}
                onOpenPinModal={() => setIsPinModalOpen(true)}
                onLockVault={handleVaultLocked}
                onOpenAddModal={() => {
                  setEditingCredential(null);
                  setIsAddCredentialOpen(true);
                }}
                onEditCredential={(cred) => {
                  setEditingCredential(cred);
                  setIsAddCredentialOpen(true);
                }}
                onDeleteCredential={handleDeleteCredential}
                onShowToast={showToast}
              />
            )}

            {activeView === 'users' && (
              <UsersView
                users={users}
                onOpenAddModal={() => {
                  setEditingUser(null);
                  setIsAddUserOpen(true);
                }}
                onEditUser={(usr) => {
                  setEditingUser(usr);
                  setIsAddUserOpen(true);
                }}
                onDeleteUser={handleDeleteUser}
              />
            )}
          </div>
        </main>
      </div>

      {/* Global Create / Edit Modals */}
      <UpdateProgressModal
        isOpen={Boolean(progressTarget)}
        onClose={() => setProgressTarget(null)}
        target={progressTarget}
        onSaveProject={handleSaveProjectProgress}
        onSaveProduct={handleSaveProductProgress}
      />

      <AddProductModal
        isOpen={isAddProductOpen}
        onClose={() => {
          setIsAddProductOpen(false);
          setEditingProduct(null);
        }}
        initialData={editingProduct}
        onSaveProduct={handleSaveProduct}
      />

      <AddProjectModal
        isOpen={isAddProjectOpen}
        onClose={() => {
          setIsAddProjectOpen(false);
          setEditingProject(null);
        }}
        clients={clients}
        initialData={editingProject}
        onSaveProject={handleSaveProject}
      />

      <AddClientModal
        isOpen={isAddClientOpen}
        onClose={() => {
          setIsAddClientOpen(false);
          setEditingClient(null);
        }}
        initialData={editingClient}
        onSaveClient={handleSaveClient}
      />

      <AddEmployeeModal
        isOpen={isAddEmployeeOpen}
        onClose={() => {
          setIsAddEmployeeOpen(false);
          setEditingEmployee(null);
        }}
        initialData={editingEmployee}
        onSaveEmployee={handleSaveEmployee}
      />

      <AddDocumentModal
        isOpen={isAddDocumentOpen}
        onClose={() => {
          setIsAddDocumentOpen(false);
          setEditingDocument(null);
        }}
        defaultAuthor={currentUser?.name || ''}
        initialData={editingDocument}
        onSaveDocument={handleSaveDocument}
      />

      <AddTemplateModal
        isOpen={isAddTemplateOpen}
        onClose={() => {
          setIsAddTemplateOpen(false);
          setEditingTemplate(null);
        }}
        initialData={editingTemplate}
        onSaveTemplate={handleSaveTemplate}
      />

      <AddCandidateModal
        isOpen={isAddInternOpen}
        onClose={() => {
          setIsAddInternOpen(false);
          setEditingCandidate(null);
        }}
        initialData={editingCandidate}
        onSaveCandidate={handleSaveCandidate}
      />

      <AddCredentialModal
        isOpen={isAddCredentialOpen}
        onClose={() => {
          setIsAddCredentialOpen(false);
          setEditingCredential(null);
        }}
        initialData={editingCredential}
        onSaveCredential={handleSaveCredential}
      />

      <AddUserModal
        isOpen={isAddUserOpen}
        onClose={() => {
          setIsAddUserOpen(false);
          setEditingUser(null);
        }}
        initialData={editingUser}
        onSaveUser={handleSaveUser}
      />

      <SecurityPinModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        onUnlockSuccess={handleVaultUnlocked}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={handleNavigate}
        onAction={handlePaletteAction}
      />
    </div>
  );
}
