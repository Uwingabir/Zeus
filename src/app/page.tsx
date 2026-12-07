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

  // Modals
  const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isAddClientOpen, setIsAddClientOpen] = useState(false);
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);
  const [isAddDocumentOpen, setIsAddDocumentOpen] = useState(false);
  const [isAddTemplateOpen, setIsAddTemplateOpen] = useState(false);
  const [isAddInternOpen, setIsAddInternOpen] = useState(false);
  const [isAddCredentialOpen, setIsAddCredentialOpen] = useState(false);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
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

    // 1. Periodic silent refresh every 6 seconds
    const intervalId = setInterval(() => {
      syncFromCloud();
    }, 6000);

    // 2. Refresh immediately when returning to the browser tab
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncFromCloud();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    // 3. Supabase Realtime subscription (instant push updates if enabled in Supabase)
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

  // Projects Handlers
  const handleAddProject = async (newProject: Project) => {
    const updated = [newProject, ...projects];
    setProjects(updated);
    Store.saveProjects(updated);
    const saved = await SupabaseClientManager.insertRecord('projects', newProject);
    SupabaseClientManager.logAudit('PROJECT_CREATE', currentUser?.email || 'admin', `Created project ${newProject.name}`);
    if (saved) {
      showToast(`Project "${newProject.name}" saved to shared workspace`, 'success');
      syncFromCloud();
    } else {
      showToast(`Project saved locally (cloud sync failed — please retry)`, 'error');
    }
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

    const updatedProject: Project = {
      ...proj,
      stage: nextStage,
      completion: newCompletion,
      status: nextStage === 'Live Production' ? 'Completed' : 'In Progress',
    };

    handleSaveProjectProgress(updatedProject);
  };

  const handleDeleteProject = async (projectId: string) => {
    const proj = projects.find((p) => p.id === projectId);
    const updated = projects.filter((p) => p.id !== projectId);
    setProjects(updated);
    Store.saveProjects(updated);
    await SupabaseClientManager.deleteRecord('projects', projectId);
    SupabaseClientManager.logAudit('PROJECT_DELETE', currentUser?.email || 'admin', `Deleted project ${proj?.name || projectId}`);
    showToast('Project deleted', 'info');
    syncFromCloud();
  };

  // Products Handlers
  const handleAddProduct = async (newProduct: Product) => {
    const updated = [newProduct, ...products];
    setProducts(updated);
    Store.saveProducts(updated);
    await SupabaseClientManager.insertRecord('products', newProduct);
    showToast(`Product "${newProduct.name}" added`, 'success');
    syncFromCloud();
  };

  const handleDeleteProduct = async (productId: string) => {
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

  // Clients Handlers
  const handleAddClient = async (newClient: Client) => {
    const updated = [newClient, ...clients];
    setClients(updated);
    Store.saveClients(updated);
    await SupabaseClientManager.insertRecord('clients', newClient);
    SupabaseClientManager.logAudit('CLIENT_ADD', currentUser?.email || 'admin', `Added client ${newClient.name}`);
    showToast(`Client "${newClient.name}" saved`, 'success');
    syncFromCloud();
  };

  const handleDeleteClient = async (clientId: string) => {
    const updated = clients.filter((c) => c.id !== clientId);
    setClients(updated);
    Store.saveClients(updated);
    await SupabaseClientManager.deleteRecord('clients', clientId);
    showToast('Client removed', 'info');
    syncFromCloud();
  };

  // Employees Handlers
  const handleAddEmployee = async (newEmp: Employee) => {
    const updated = [newEmp, ...employees];
    setEmployees(updated);
    Store.saveEmployees(updated);
    await SupabaseClientManager.insertRecord('employees', newEmp);
    SupabaseClientManager.logAudit('EMPLOYEE_ADD', currentUser?.email || 'admin', `Added workforce member ${newEmp.name}`);
    showToast(`Added ${newEmp.name} to workforce roster`, 'success');
    syncFromCloud();
  };

  const handleDeleteEmployee = async (empId: string) => {
    const updated = employees.filter((e) => e.id !== empId);
    setEmployees(updated);
    Store.saveEmployees(updated);
    await SupabaseClientManager.deleteRecord('employees', empId);
    showToast('Person removed from roster', 'info');
    syncFromCloud();
  };

  // Documents Handlers
  const handleAddDocument = async (newDoc: DocumentItem) => {
    const updated = [newDoc, ...documents];
    setDocuments(updated);
    Store.saveDocuments(updated);
    await SupabaseClientManager.insertRecord('documents', newDoc);
    showToast(`Document "${newDoc.title}" added`, 'success');
    syncFromCloud();
  };

  const handleDeleteDocument = async (docId: string) => {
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

  // Templates Handlers
  const handleAddTemplate = async (newTpl: TemplateItem) => {
    const updated = [newTpl, ...templates];
    setTemplates(updated);
    Store.saveTemplates(updated);
    await SupabaseClientManager.insertRecord('templates', newTpl);
    showToast(`Template "${newTpl.title}" added`, 'success');
    syncFromCloud();
  };

  const handleDeleteTemplate = async (tplId: string) => {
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

  // Internships Handlers
  const handleAddCandidate = async (newCand: InternshipCandidate) => {
    const updated = [newCand, ...internships];
    setInternships(updated);
    Store.saveInternships(updated);
    await SupabaseClientManager.insertRecord('internships', newCand);
    showToast(`Candidate ${newCand.candidateName} enrolled`, 'success');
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
    const updated = internships.filter((c) => c.id !== candidateId);
    setInternships(updated);
    Store.saveInternships(updated);
    await SupabaseClientManager.deleteRecord('internships', candidateId);
    showToast('Candidate removed', 'info');
    syncFromCloud();
  };

  // Credentials Handlers
  const handleAddCredential = async (newCred: CredentialItem) => {
    const enriched: CredentialItem = {
      ...newCred,
      updatedBy: currentUser?.name || newCred.updatedBy,
    };
    const updated = [enriched, ...credentials];
    setCredentials(updated);
    Store.saveCredentials(updated);
    await SupabaseClientManager.insertRecord('credentials', enriched);
    SupabaseClientManager.logAudit('KMS_SECRET_STORE', currentUser?.email || 'admin', `Stored secret for ${enriched.title}`);
    showToast(`Stored credential for ${enriched.title}`, 'success');
    syncFromCloud();
  };

  const handleDeleteCredential = async (credId: string) => {
    const updated = credentials.filter((c) => c.id !== credId);
    setCredentials(updated);
    Store.saveCredentials(updated);
    await SupabaseClientManager.deleteRecord('credentials', credId);
    SupabaseClientManager.logAudit('KMS_SECRET_DELETE', currentUser?.email || 'admin', `Deleted secret ${credId}`);
    showToast('Credential removed from vault', 'info');
    syncFromCloud();
  };

  // Users Handlers
  const handleAddUser = async (newUser: User) => {
    const updated = [newUser, ...users];
    setUsers(updated);
    Store.saveUsers(updated);
    await SupabaseClientManager.insertRecord('users', newUser);
    showToast(`Authorized ${newUser.name} as ${newUser.role}`, 'success');
    syncFromCloud();
  };

  const handleDeleteUser = async (userId: string) => {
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
        setIsAddProjectOpen(true);
        break;
      case 'openAddClient':
        setIsAddClientOpen(true);
        break;
      case 'openAddEmployee':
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

  // Logged In -> Render Full App Shell
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Toast Alert */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Left Sidebar */}
      <Sidebar
        activeView={activeView}
        onNavigate={handleNavigate}
        currentUser={currentUser}
        onLogout={handleSignOut}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header */}
        <Header
          activeView={activeView}
          currentUser={currentUser}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenSecurityModal={() => setIsPinModalOpen(true)}
          onLockVault={handleVaultLocked}
        />

        {/* Scrollable View Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {activeView === 'dashboard' && (
              <DashboardView
                projects={projects}
                clients={clients}
                employees={employees}
                products={products}
                credentials={credentials}
                onNavigate={handleNavigate}
                onOpenAddProduct={() => setIsAddProductOpen(true)}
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
                onOpenAddModal={() => setIsAddProjectOpen(true)}
                onOpenUpdateProgress={(proj) => setProgressTarget({ type: 'project', item: proj })}
                onAdvanceStage={handleAdvanceProjectStage}
                onDeleteProject={handleDeleteProject}
              />
            )}

            {activeView === 'clients' && (
              <ClientsView
                clients={clients}
                onOpenAddModal={() => setIsAddClientOpen(true)}
                onDeleteClient={handleDeleteClient}
              />
            )}

            {activeView === 'employees' && (
              <EmployeesView
                employees={employees}
                onOpenAddModal={() => setIsAddEmployeeOpen(true)}
                onDeleteEmployee={handleDeleteEmployee}
              />
            )}

            {activeView === 'documents' && (
              <DocumentsView
                documents={documents}
                onOpenAddModal={() => setIsAddDocumentOpen(true)}
                onTogglePin={handleToggleDocPin}
                onDeleteDocument={handleDeleteDocument}
              />
            )}

            {activeView === 'templates' && (
              <TemplatesView
                templates={templates}
                onOpenAddModal={() => setIsAddTemplateOpen(true)}
                onDownloadTemplate={handleDownloadTemplate}
                onDeleteTemplate={handleDeleteTemplate}
              />
            )}

            {activeView === 'internships' && (
              <InternshipsView
                candidates={internships}
                onOpenAddModal={() => setIsAddInternOpen(true)}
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
                onOpenAddModal={() => setIsAddCredentialOpen(true)}
                onDeleteCredential={handleDeleteCredential}
                onShowToast={showToast}
              />
            )}

            {activeView === 'users' && (
              <UsersView
                users={users}
                onOpenAddModal={() => setIsAddUserOpen(true)}
                onDeleteUser={handleDeleteUser}
              />
            )}
          </div>
        </main>
      </div>

      {/* Global Modals */}
      <UpdateProgressModal
        isOpen={Boolean(progressTarget)}
        onClose={() => setProgressTarget(null)}
        target={progressTarget}
        onSaveProject={handleSaveProjectProgress}
        onSaveProduct={handleSaveProductProgress}
      />

      <AddProductModal
        isOpen={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        onAddProduct={handleAddProduct}
      />

      <AddProjectModal
        isOpen={isAddProjectOpen}
        onClose={() => setIsAddProjectOpen(false)}
        clients={clients}
        onAddProject={handleAddProject}
      />

      <AddClientModal
        isOpen={isAddClientOpen}
        onClose={() => setIsAddClientOpen(false)}
        onAddClient={handleAddClient}
      />

      <AddEmployeeModal
        isOpen={isAddEmployeeOpen}
        onClose={() => setIsAddEmployeeOpen(false)}
        onAddEmployee={handleAddEmployee}
      />

      <AddDocumentModal
        isOpen={isAddDocumentOpen}
        onClose={() => setIsAddDocumentOpen(false)}
        defaultAuthor={currentUser?.name || ''}
        onAddDocument={handleAddDocument}
      />

      <AddTemplateModal
        isOpen={isAddTemplateOpen}
        onClose={() => setIsAddTemplateOpen(false)}
        onAddTemplate={handleAddTemplate}
      />

      <AddCandidateModal
        isOpen={isAddInternOpen}
        onClose={() => setIsAddInternOpen(false)}
        onAddCandidate={handleAddCandidate}
      />

      <AddCredentialModal
        isOpen={isAddCredentialOpen}
        onClose={() => setIsAddCredentialOpen(false)}
        onAddCredential={handleAddCredential}
      />

      <AddUserModal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        onAddUser={handleAddUser}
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
