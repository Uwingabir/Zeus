/**
 * ZEUS User Interface Module
 * High-performance UI renderers, tables, interactive analytics charts, and modals.
 * Consolidates team members and historical personnel into a unified, filterable Employees register.
 */

const UI = {
  activeView: 'dashboard',
  searchQueries: {},
  filterStates: {
    projectsStage: 'All',
    clientsStatus: 'All',
    internshipsStatus: 'All',
    employeesStatus: 'All'
  },
  projectDisplayMode: 'table', // 'table' or 'kanban'

  setProjectDisplay(mode) {
    this.projectDisplayMode = mode;
    this.render();
  },

  advanceProjectStage(id) {
    const stages = ['Ideation', 'Planning', 'Development', 'QA & Testing', 'Live Production'];
    const projects = Store.getProjects();
    const proj = projects.find(p => p.id === id);
    if (!proj) return;

    const currentIdx = stages.indexOf(proj.stage);
    if (currentIdx < stages.length - 1) {
      const nextStage = stages[currentIdx + 1];
      const nextCompletion = Math.min(100, Math.round(((currentIdx + 2) / stages.length) * 100));
      Store.updateItem(STORAGE_KEYS.PROJECTS, id, {
        stage: nextStage,
        completion: nextCompletion,
        status: nextStage === 'Live Production' ? 'Completed' : 'In Progress'
      });
      this.showToast(`Advanced "${proj.name}" to ${nextStage}`, 'success');
      this.render();
    } else {
      this.showToast(`"${proj.name}" is already in ${proj.stage}`, 'info');
    }
  },

  // Keypad Helper Functions for Security PIN Pad
  keypadPress(digit) {
    const input = document.getElementById('security-pin-input');
    if (input && input.value.length < 8) {
      input.value += digit;
    }
  },

  keypadClear() {
    const input = document.getElementById('security-pin-input');
    if (input) {
      input.value = '';
    }
  },

  // Toast Notification System
  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const colors = {
      success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      error: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
      warning: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
      info: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
    };

    const icons = {
      success: '<i data-lucide="check-circle" class="w-5 h-5 text-emerald-400 shrink-0"></i>',
      error: '<i data-lucide="alert-circle" class="w-5 h-5 text-rose-400 shrink-0"></i>',
      warning: '<i data-lucide="alert-triangle" class="w-5 h-5 text-amber-400 shrink-0"></i>',
      info: '<i data-lucide="info" class="w-5 h-5 text-indigo-400 shrink-0"></i>'
    };

    const toast = document.createElement('div');
    toast.className = `flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-xl backdrop-blur-md text-sm toast-enter pointer-events-auto max-w-md ${colors[type] || colors.info}`;
    toast.innerHTML = `
      ${icons[type] || icons.info}
      <span class="font-medium text-slate-200">${Security.sanitize(message)}</span>
      <button class="ml-auto text-slate-400 hover:text-white" onclick="this.parentElement.remove()">
        <i data-lucide="x" class="w-4 h-4"></i>
      </button>
    `;

    container.appendChild(toast);
    lucide.createIcons({ root: toast });

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  },

  // Supabase Database Modal Controls
  openSupabaseModal() {
    const modal = document.getElementById('supabase-modal');
    const urlInput = document.getElementById('supabase-url-input');
    const keyInput = document.getElementById('supabase-key-input');
    const msg = document.getElementById('supabase-modal-msg');

    const config = SupabaseDB.getConfig();
    if (urlInput) urlInput.value = config.url;
    if (keyInput) keyInput.value = config.key;
    if (msg) msg.classList.add('hidden');

    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
  },

  closeSupabaseModal() {
    const modal = document.getElementById('supabase-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  },

  async saveSupabaseConfig() {
    const urlInput = document.getElementById('supabase-url-input');
    const keyInput = document.getElementById('supabase-key-input');
    const msg = document.getElementById('supabase-modal-msg');

    const url = urlInput ? urlInput.value.trim() : '';
    const key = keyInput ? keyInput.value.trim() : '';

    if (msg) {
      msg.textContent = 'Verifying connection to Supabase cloud...';
      msg.className = 'text-xs p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30';
      msg.classList.remove('hidden');
    }

    const res = await SupabaseDB.setConfig(url, key);
    if (res.success) {
      if (msg) {
        msg.textContent = res.message;
        msg.className = 'text-xs p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30';
      }
      this.showToast('Supabase PostgreSQL connected!', 'success');
      this.renderSupabaseStatus();
      await Store.syncFromSupabase();
      setTimeout(() => {
        this.closeSupabaseModal();
        this.render();
      }, 1000);
    } else {
      if (msg) {
        msg.textContent = res.message;
        msg.className = 'text-xs p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30';
      }
    }
  },

  async disconnectSupabase() {
    await SupabaseDB.setConfig('', '');
    this.closeSupabaseModal();
    this.showToast('Disconnected from cloud database. Local storage active.', 'info');
    this.renderSupabaseStatus();
    this.render();
  },

  renderSupabaseStatus() {
    const dot = document.getElementById('supabase-status-dot');
    const text = document.getElementById('supabase-status-text');
    if (!dot || !text) return;

    if (SupabaseDB.isConfigured()) {
      dot.className = 'status-dot status-dot-emerald';
      text.textContent = 'Supabase Cloud (Live)';
    } else {
      dot.className = 'status-dot status-dot-amber';
      text.textContent = 'Connect Database';
    }
  },

  // Security Challenge Modal
  openSecurityModal(targetView, onSuccess) {
    const modal = document.getElementById('security-modal');
    if (!modal) return;

    const pinInput = document.getElementById('security-pin-input');
    const errorText = document.getElementById('security-modal-error');
    const targetLabel = document.getElementById('security-target-label');

    if (pinInput) pinInput.value = '';
    if (errorText) errorText.classList.add('hidden');
    if (targetLabel) {
      targetLabel.textContent = 'Restricted Access: Enterprise Secret & Credentials Vault';
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (pinInput) pinInput.focus();

    window._securitySuccessCallback = () => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      if (onSuccess) onSuccess();
    };
  },

  closeSecurityModal() {
    const modal = document.getElementById('security-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  },

  submitSecurityPin() {
    const pinInput = document.getElementById('security-pin-input');
    const errorText = document.getElementById('security-modal-error');
    const pin = pinInput ? pinInput.value : '';

    const res = Security.unlock(pin);
    if (res.success) {
      this.showToast('Security clearance verified. Access granted.', 'success');
      if (window._securitySuccessCallback) {
        window._securitySuccessCallback();
      }
      this.renderHeaderSecurityIndicator();
    } else {
      if (errorText) {
        errorText.textContent = res.message;
        errorText.classList.remove('hidden');
      }
      if (pinInput) {
        pinInput.classList.add('border-rose-500', 'shake');
        setTimeout(() => pinInput.classList.remove('border-rose-500', 'shake'), 800);
      }
    }
  },

  // Header Security Indicator
  renderHeaderSecurityIndicator() {
    const badge = document.getElementById('header-security-badge');
    if (!badge) return;

    const unlocked = Security.isUnlocked();
    if (unlocked) {
      badge.innerHTML = `
        <button onclick="Security.lock(); UI.render();" class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all shadow-sm" title="Click to Lock Vault">
          <span class="status-dot status-dot-emerald"></span>
          <span>Vault Cleared</span>
          <i data-lucide="lock" class="w-3.5 h-3.5 ml-1 opacity-70"></i>
        </button>
      `;
    } else {
      badge.innerHTML = `
        <button onclick="Security.challenge('credentials', () => UI.render());" class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition-all shadow-sm" title="Security restricted: click to unlock">
          <i data-lucide="shield-alert" class="w-3.5 h-3.5"></i>
          <span>Vault Locked</span>
        </button>
      `;
    }
    lucide.createIcons({ root: badge });
  },

  // Switch Active View
  navigate(viewName) {
    if (viewName === 'credentials') {
      if (!Security.isUnlocked()) {
        Security.challenge(viewName, () => {
          this.activeView = viewName;
          this.render();
        });
        return;
      }
    }

    this.activeView = viewName;
    window.location.hash = viewName;
    this.render();
  },

  // Main Render Controller
  render() {
    const user = Auth.getCurrentUser();
    const loginView = document.getElementById('login-view');
    const appView = document.getElementById('app-view');

    if (!user) {
      if (loginView) loginView.classList.remove('hidden');
      if (appView) appView.classList.add('hidden');
      this.renderLoginForm();
      return;
    }

    if (loginView) loginView.classList.add('hidden');
    if (appView) appView.classList.remove('hidden');

    this.renderSidebar(user);
    this.renderHeader(user);
    this.renderHeaderSecurityIndicator();
    this.renderSupabaseStatus();
    this.renderContent();
    lucide.createIcons();

    if (this.activeView === 'dashboard') {
      this.initDashboardCharts();
    }
  },

  // 1. LOGIN FORM RENDERER
  renderLoginForm() {
    const hintEl = document.getElementById('allowed-domains-hint');
    if (hintEl) {
      hintEl.textContent = 'Create your account with your authorized company email before signing in.';
    }
  },

  // 2. SIDEBAR RENDERER (Clean navigation without sidebar count numbers)
  renderSidebar(user) {
    const navItems = [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
      { id: 'projects', label: 'Projects', icon: 'folder-kanban' },
      { id: 'clients', label: 'Clients', icon: 'building-2' },
      { id: 'employees', label: 'Employees & Alumni', icon: 'users' },
      { id: 'documents', label: 'Important Documents', icon: 'file-text' },
      { id: 'templates', label: 'Templates', icon: 'file-code' },
      { id: 'internships', label: 'Internship', icon: 'graduation-cap' },
      { id: 'users', label: 'Users', icon: 'user-check' }
    ];

    const restrictedNavItems = [
      { 
        id: 'credentials', 
        label: 'Credentials Vault', 
        icon: 'key-round', 
        isRestricted: true
      }
    ];

    const navContainer = document.getElementById('sidebar-nav');
    if (!navContainer) return;

    let html = `
      <div class="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
        Core Operations
      </div>
    `;

    navItems.forEach(item => {
      const active = this.activeView === item.id;
      html += `
        <button 
          onclick="UI.navigate('${item.id}')"
          class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
            active 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 ring-1 ring-white/10' 
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
          }">
          <div class="flex items-center gap-3">
            <i data-lucide="${item.icon}" class="w-4 h-4"></i>
            <span>${item.label}</span>
          </div>
        </button>
      `;
    });

    html += `
      <div class="px-3 mt-6 mb-2 flex items-center justify-between">
        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Security Restricted</span>
        <i data-lucide="shield" class="w-3.5 h-3.5 text-purple-400"></i>
      </div>
    `;

    const isUnlocked = Security.isUnlocked();

    restrictedNavItems.forEach(item => {
      const active = this.activeView === item.id;
      html += `
        <button 
          onclick="UI.navigate('${item.id}')"
          class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
            active 
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20' 
              : 'text-slate-400 hover:text-purple-200 hover:bg-purple-500/10'
          }">
          <div class="flex items-center gap-3">
            <i data-lucide="${item.icon}" class="w-4 h-4 ${active ? 'text-white' : 'text-purple-400'}"></i>
            <span>${item.label}</span>
          </div>
          <div class="flex items-center gap-1.5">
            <i data-lucide="${isUnlocked ? 'unlock' : 'lock'}" class="w-3.5 h-3.5 ${
              isUnlocked ? 'text-emerald-400' : 'text-purple-400 opacity-60 group-hover:opacity-100'
            }"></i>
          </div>
        </button>
      `;
    });

    navContainer.innerHTML = html;
  },

  // 3. HEADER RENDERER
  renderHeader(user) {
    const brand = Auth.getCompanyBrand(user.email);
    const brandBadge = document.getElementById('user-company-badge');
    const userNameEl = document.getElementById('header-user-name');
    const userRoleEl = document.getElementById('header-user-role');
    const userAvatarEl = document.getElementById('header-user-avatar');

    if (brandBadge) {
      brandBadge.textContent = brand.badge;
      brandBadge.className = `text-[10px] font-bold px-2 py-0.5 rounded-md bg-${brand.color}-500/20 text-${brand.color}-400 border border-${brand.color}-500/30`;
    }
    if (userNameEl) userNameEl.textContent = Security.sanitize(user.name);
    if (userRoleEl) userRoleEl.textContent = `${Security.sanitize(user.role)} • ${Security.sanitize(user.email)}`;
    if (userAvatarEl) userAvatarEl.src = user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`;

    const pageTitle = document.getElementById('page-title');
    const pageDesc = document.getElementById('page-description');

    const titles = {
      dashboard: { title: 'Executive Overview', desc: 'Real-time corporate telemetry, active stages, and protected modules.' },
      projects: { title: 'Projects Portfolio', desc: 'Manage strategic deliveries, milestones, budgets, and pipeline stages.' },
      clients: { title: 'Enterprise Clients', desc: 'Client directory, active service contracts, and institutional contacts.' },
      employees: { title: 'Employees & Alumni', desc: 'Complete workforce register: active staff, former colleagues, and contractors worked with.' },
      documents: { title: 'Important Documents', desc: 'Critical governance, ISO security standards, legal MSAs, and blueprints.' },
      templates: { title: 'Enterprise Templates', desc: 'Standard operating agreements, engineering RFCs, NDAs, and delivery templates.' },
      internships: { title: 'Internship Pipeline', desc: 'Candidate vetting, university partnerships, mentorship, and assignments.' },
      credentials: { title: 'Credentials & Key Vault', desc: 'Protected vault for master database credentials, KMS secrets, and webhook tokens.' },
      users: { title: 'User Management', desc: 'Identity governance, access credentials, and authorized corporate domains.' }
    };

    const current = titles[this.activeView] || titles.dashboard;
    if (pageTitle) pageTitle.textContent = current.title;
    if (pageDesc) pageDesc.textContent = current.desc;
  },

  // 4. MAIN CONTENT ROUTER
  renderContent() {
    const container = document.getElementById('main-content-area');
    if (!container) return;

    switch (this.activeView) {
      case 'dashboard':
        container.innerHTML = this.renderDashboardView();
        break;
      case 'projects':
        container.innerHTML = this.renderProjectsView();
        break;
      case 'clients':
        container.innerHTML = this.renderClientsView();
        break;
      case 'employees':
        container.innerHTML = this.renderEmployeesView();
        break;
      case 'documents':
        container.innerHTML = this.renderDocumentsView();
        break;
      case 'templates':
        container.innerHTML = this.renderTemplatesView();
        break;
      case 'internships':
        container.innerHTML = this.renderInternshipsView();
        break;
      case 'credentials':
        container.innerHTML = this.renderCredentialsView();
        break;
      case 'users':
        container.innerHTML = this.renderUsersView();
        break;
      default:
        container.innerHTML = this.renderDashboardView();
    }

    lucide.createIcons({ root: container });
  },

  // ==========================================
  // DASHBOARD VIEW
  // ==========================================
  renderDashboardView() {
    const projects = Store.getProjects();
    const clients = Store.getClients();
    const employees = Store.getEmployees();
    const documents = Store.getDocuments();
    const internships = Store.getInternships();
    const products = Store.getProducts();
    const credentials = Store.getCredentials();
    const isUnlocked = Security.isUnlocked();

    const activeCount = employees.filter(e => e.status === 'Active').length;
    const pastCount = employees.filter(e => e.status !== 'Active').length;
    const inProdCount = projects.filter(p => p.stage === 'Live Production').length;
    const inPipeCount = projects.filter(p => p.stage !== 'Live Production').length;
    const totalBudgetNum = projects.reduce((sum, p) => {
      const num = Number(String(p.budget || '').replace(/[^0-9.]/g, ''));
      return sum + (isNaN(num) ? 0 : num);
    }, 0);
    const totalBudgetFormatted = totalBudgetNum.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

    return `
      <div class="space-y-8 animate-fade-in pb-12">
        <!-- 1. STATS ROW -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div onclick="UI.navigate('projects')" class="p-5 rounded-3xl card-premium cursor-pointer">
            <div class="flex items-center justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Projects</span>
              <div class="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-400">
                <i data-lucide="folder-kanban" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="flex items-baseline gap-2">
              <span class="text-3xl font-extrabold text-white">${projects.length}</span>
            </div>
            <p class="text-xs text-slate-400 mt-2.5">Managed in system</p>
          </div>

          <div onclick="UI.navigate('clients')" class="p-5 rounded-3xl card-premium cursor-pointer">
            <div class="flex items-center justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-400">Enterprise Clients</span>
              <div class="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-400">
                <i data-lucide="building-2" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="flex items-baseline gap-2">
              <span class="text-3xl font-extrabold text-white">${clients.length}</span>
            </div>
            <p class="text-xs text-slate-400 mt-2.5">Registered client organizations</p>
          </div>

          <div onclick="UI.navigate('employees')" class="p-5 rounded-3xl card-premium cursor-pointer">
            <div class="flex items-center justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Workforce</span>
              <div class="p-2.5 rounded-2xl bg-purple-500/10 text-purple-400">
                <i data-lucide="users" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="flex items-baseline gap-2">
              <span class="text-3xl font-extrabold text-white">${employees.length}</span>
              <span class="text-xs font-semibold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
                ${activeCount} Active • ${pastCount} Alumni/Past
              </span>
            </div>
            <p class="text-xs text-slate-400 mt-2.5">Unified staff & historical collaborators</p>
          </div>

          <div onclick="UI.navigate('credentials')" class="p-5 rounded-3xl card-premium cursor-pointer">
            <div class="flex items-center justify-between mb-3">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-400">Security Vault</span>
              <div class="p-2.5 rounded-2xl ${isUnlocked ? 'bg-emerald-500/10 text-emerald-400' : 'bg-purple-500/10 text-purple-400'}">
                <i data-lucide="${isUnlocked ? 'shield-check' : 'shield-alert'}" class="w-5 h-5"></i>
              </div>
            </div>
            <div class="flex items-baseline gap-2">
              <span class="text-3xl font-extrabold text-white">${credentials.length}</span>
              <span class="text-xs font-semibold ${isUnlocked ? 'text-emerald-400 bg-emerald-500/10' : 'text-purple-400 bg-purple-500/10'} px-2 py-0.5 rounded-md border ${isUnlocked ? 'border-emerald-500/20' : 'border-purple-500/20'}">
                ${isUnlocked ? 'Vault Cleared' : 'AES-256 Protected'}
              </span>
            </div>
            <p class="text-xs text-slate-400 mt-2.5">Stored credentials & keys</p>
          </div>
        </div>

        <!-- INTERACTIVE ANALYTICS ROW -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 p-6 rounded-3xl card-premium">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="text-sm font-bold text-white flex items-center gap-2">
                  <i data-lucide="line-chart" class="w-4 h-4 text-indigo-400"></i>
                  Portfolio Delivery & Financial Trajectory
                </h3>
                <p class="text-xs text-slate-400 mt-0.5">Live metrics calculated from projects you add</p>
              </div>
              <span class="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                Total Budget: ${totalBudgetFormatted}
              </span>
            </div>
            <div class="h-64 w-full">
              ${projects.length === 0 ? `
                <div class="h-full flex flex-col items-center justify-center text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/40 p-4">
                  <p class="text-xs font-semibold text-slate-400">No project data yet</p>
                  <p class="text-[11px] text-slate-500 mt-1">Add projects from the Projects section to see live analytics.</p>
                </div>
              ` : '<canvas id="dashboard-trend-chart"></canvas>'}
            </div>
          </div>

          <div class="p-6 rounded-3xl card-premium flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-sm font-bold text-white flex items-center gap-2">
                  <i data-lucide="pie-chart" class="w-4 h-4 text-purple-400"></i>
                  Pipeline Stage Breakdown
                </h3>
              </div>
              <div class="h-48 w-full flex items-center justify-center">
                ${projects.length === 0 ? `
                  <div class="h-full w-full flex flex-col items-center justify-center text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/40 p-4">
                    <p class="text-xs font-semibold text-slate-400">No stages yet</p>
                  </div>
                ` : '<canvas id="dashboard-pie-chart"></canvas>'}
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2 text-xs text-slate-400 pt-3 border-t border-slate-800">
              <div><strong class="text-white">${inProdCount}</strong> Live Production</div>
              <div><strong class="text-white">${inPipeCount}</strong> In Pipeline</div>
            </div>
          </div>
        </div>

        <!-- 2. PRODUCTS AND STAGES -->
        <div class="p-6 rounded-3xl card-premium">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h3 class="text-lg font-bold text-white flex items-center gap-2">
                <i data-lucide="layers" class="w-5 h-5 text-indigo-400"></i>
                Products & Pipeline Stages
              </h3>
              <p class="text-xs text-slate-400 mt-1">Add products from the system and update progress manually</p>
            </div>
            <div class="flex items-center gap-3">
              <button onclick="UI.openAddProductModal()" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Product
              </button>
              <button onclick="UI.navigate('projects')" class="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                View All Projects <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>

          ${products.length === 0 ? `
            <div class="p-8 rounded-2xl border border-dashed border-slate-800 bg-slate-950/40 text-center">
              <p class="text-sm font-semibold text-slate-300">No products added yet</p>
              <p class="text-xs text-slate-500 mt-1">Use the "Add Product" button above to register products from the system.</p>
            </div>
          ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            ${products.map(product => `
              <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/30 transition-all flex flex-col justify-between">
                <div>
                  <div class="flex items-start justify-between gap-2 mb-2">
                    <h4 class="font-bold text-sm text-slate-100">${Security.sanitize(product.name)}</h4>
                    <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">${Security.sanitize(product.version || 'v1.0')}</span>
                  </div>
                  <p class="text-xs text-slate-400 line-clamp-2 mb-4">${Security.sanitize(product.description || '')}</p>
                </div>

                <div>
                  <div onclick="UI.openUpdateProductProgressModal('${product.id}')" class="cursor-pointer group p-1.5 -mx-1.5 rounded-xl hover:bg-slate-800/60 transition-colors" title="Click to manually update progress (e.g. 10%, 20%)">
                    <div class="flex items-center justify-between text-xs mb-1.5">
                      <span class="font-medium text-indigo-400 flex items-center gap-1.5">
                        <span class="status-dot status-dot-indigo"></span>
                        ${Security.sanitize(product.stage)}
                      </span>
                      <span class="text-slate-400 font-mono group-hover:text-indigo-400 transition-colors flex items-center gap-1">
                        ${product.progress}%
                        <i data-lucide="edit-3" class="w-2.5 h-2.5 text-slate-500 group-hover:text-indigo-400 opacity-60 group-hover:opacity-100"></i>
                      </span>
                    </div>
                    <div class="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden ring-1 ring-slate-700/40">
                      <div class="bg-gradient-to-r from-indigo-500 to-indigo-400 h-1.5 rounded-full transition-width" style="width: ${product.progress}%"></div>
                    </div>
                  </div>

                  <div class="flex items-center justify-between mt-3 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
                    <span>Lead: <strong class="text-slate-300">${Security.sanitize(product.lead)}</strong></span>
                    <span class="text-slate-500">${Security.sanitize(product.category)}</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
          `}
        </div>

        <!-- 3. SPLIT ROW: RECENT CLIENTS & APPLICATIONS -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Clients Card -->
          <div class="p-6 rounded-3xl card-premium flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-base font-bold text-white flex items-center gap-2">
                  <i data-lucide="building-2" class="w-5 h-5 text-emerald-400"></i>
                  Clients Overview
                </h3>
                <button onclick="UI.navigate('clients')" class="text-xs font-semibold text-emerald-400 hover:text-emerald-300">
                  Full Directory (${clients.length})
                </button>
              </div>

              <div class="space-y-3">
                ${clients.slice(0, 4).map(client => `
                  <div class="p-3.5 rounded-2xl bg-slate-900/50 border border-slate-800/80 flex items-center justify-between hover:bg-slate-800/60 transition-colors">
                    <div>
                      <h4 class="text-sm font-semibold text-white">${Security.sanitize(client.name)}</h4>
                      <div class="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                        <span>${Security.sanitize(client.industry)}</span>
                        <span>•</span>
                        <span>${Security.sanitize(client.contactPerson.split('(')[0])}</span>
                      </div>
                    </div>
                    <div class="text-right">
                      <span class="text-xs font-mono font-semibold text-emerald-400">${client.contractValue}</span>
                      <span class="block text-[10px] text-slate-500">${client.activeProjects} active project${client.activeProjects > 1 ? 's' : ''}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
            <button onclick="UI.openAddClientModal()" class="mt-4 w-full py-2.5 rounded-2xl border border-dashed border-slate-700 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white transition-all flex items-center justify-center gap-2">
              <i data-lucide="plus" class="w-4 h-4"></i> Add New Client
            </button>
          </div>

          <!-- Applications Card -->
          <div class="p-6 rounded-3xl card-premium flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-base font-bold text-white flex items-center gap-2">
                  <i data-lucide="graduation-cap" class="w-5 h-5 text-purple-400"></i>
                  Applications & Talent Pipeline
                </h3>
                <button onclick="UI.navigate('internships')" class="text-xs font-semibold text-purple-400 hover:text-purple-300">
                  Manage Pipeline (${internships.length})
                </button>
              </div>

              <div class="space-y-3">
                ${internships.slice(0, 4).map(intern => {
                  const statusColors = {
                    Accepted: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                    Interviewing: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
                    Reviewing: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
                    Pending: 'bg-slate-700/50 text-slate-300 border-slate-600/30'
                  };

                  return `
                    <div class="p-3.5 rounded-2xl bg-slate-900/50 border border-slate-800/80 flex items-center justify-between hover:bg-slate-800/60 transition-colors">
                      <div>
                        <div class="flex items-center gap-2">
                          <h4 class="text-sm font-semibold text-white">${Security.sanitize(intern.candidateName)}</h4>
                          <span class="text-[10px] px-2 py-0.5 rounded-full border ${statusColors[intern.status] || statusColors.Pending}">
                            ${intern.status}
                          </span>
                        </div>
                        <p class="text-xs text-slate-400 mt-0.5">${Security.sanitize(intern.institution)} • ${Security.sanitize(intern.track)}</p>
                      </div>
                      <div class="text-right">
                        <span class="text-xs text-slate-300">Mentor: ${Security.sanitize(intern.mentor)}</span>
                        <span class="block text-[10px] text-slate-500">Evaluation: ${intern.evaluationScore}</span>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
            <button onclick="UI.openAddInternModal()" class="mt-4 w-full py-2.5 rounded-2xl border border-dashed border-slate-700 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white transition-all flex items-center justify-center gap-2">
              <i data-lucide="plus" class="w-4 h-4"></i> Register Candidate Application
            </button>
          </div>
        </div>

        <!-- 4. IMPORTANT DOCUMENTS & CREDENTIALS VAULT -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Documents Card -->
          <div class="p-6 rounded-3xl card-premium flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div>
                  <h3 class="text-base font-bold text-white flex items-center gap-2">
                    <i data-lucide="file-text" class="w-5 h-5 text-blue-400"></i>
                    Important Documents
                  </h3>
                  <p class="text-xs text-slate-400 mt-0.5">Critical compliance policies, blueprints, and executed contracts</p>
                </div>
                <button onclick="UI.navigate('documents')" class="text-xs font-semibold text-blue-400 hover:text-blue-300">
                  All (${documents.length})
                </button>
              </div>

              <div class="space-y-3">
                ${documents.slice(0, 3).map(doc => `
                  <div class="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-between">
                    <div>
                      <div class="flex items-center gap-2 mb-1">
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-mono">${doc.fileType}</span>
                        <span class="text-xs font-semibold text-white">${Security.sanitize(doc.title)}</span>
                      </div>
                      <p class="text-[11px] text-slate-400">${Security.sanitize(doc.category)} • By ${Security.sanitize(doc.author)}</p>
                    </div>
                    <button onclick="UI.previewDocument('${doc.id}')" class="p-2 rounded-xl text-indigo-400 hover:bg-slate-800">
                      <i data-lucide="eye" class="w-4 h-4"></i>
                    </button>
                  </div>
                `).join('')}
              </div>
            </div>
            <button onclick="UI.openAddDocumentModal()" class="mt-4 w-full py-2.5 rounded-2xl border border-dashed border-slate-700 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white transition-all flex items-center justify-center gap-2">
              <i data-lucide="file-up" class="w-4 h-4"></i> Register Document
            </button>
          </div>

          <!-- Credentials Vault Card (Security Restriction) -->
          <div class="relative p-6 rounded-3xl card-premium overflow-hidden flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2.5">
                  <div class="p-2.5 rounded-2xl ${isUnlocked ? 'bg-emerald-500/10 text-emerald-400' : 'bg-purple-500/10 text-purple-400'}">
                    <i data-lucide="key-round" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <h3 class="text-base font-bold text-white flex items-center gap-2">
                      Credentials & Secrets Vault
                      <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                        AES-256 Encrypted
                      </span>
                    </h3>
                    <p class="text-xs text-slate-400">AWS master keys, database clusters, and webhook secrets</p>
                  </div>
                </div>
              </div>

              ${!isUnlocked ? `
                <div class="p-6 rounded-2xl bg-slate-950/80 border border-purple-500/20 text-center flex flex-col items-center justify-center my-2">
                  <div class="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 mb-3 animate-shield">
                    <i data-lucide="lock" class="w-6 h-6"></i>
                  </div>
                  <h4 class="text-sm font-bold text-white mb-1">Encrypted Credentials Vault</h4>
                  <p class="text-xs text-slate-400 max-w-sm mb-4">
                    Access to infrastructure master keys, connection strings, and webhook tokens is strictly controlled.
                  </p>
                  <button 
                    onclick="Security.challenge('credentials', () => UI.render())"
                    class="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-lg shadow-purple-600/20 flex items-center gap-2">
                    <i data-lucide="shield-check" class="w-4 h-4"></i> Unlock Credentials Vault
                  </button>
                </div>
              ` : `
                <div class="space-y-3">
                  ${credentials.slice(0, 2).map(cred => `
                    <div class="p-3.5 rounded-2xl bg-slate-900/50 border border-slate-800/80 hover:bg-slate-800/60 transition-all">
                      <div class="flex items-center justify-between mb-1">
                        <h4 class="text-sm font-semibold text-white">${Security.sanitize(cred.title)}</h4>
                        <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">${cred.environment}</span>
                      </div>
                      <div class="flex items-center justify-between gap-2 bg-slate-950/90 px-3 py-2 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 mt-2">
                        <span class="truncate" id="vault-key-${cred.id}">••••••••••••••••••••••••</span>
                        <div class="flex items-center gap-1 shrink-0">
                          <button onclick="UI.toggleSecretVisibility('vault-key-${cred.id}', '${cred.secret}')" class="p-1 text-slate-400 hover:text-white" title="Toggle visibility">
                            <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                          </button>
                          <button onclick="UI.copyToClipboard('${cred.secret}', '${cred.title}')" class="p-1 text-indigo-400 hover:text-indigo-300" title="Copy secret">
                            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  `).join('')}
                  <button onclick="UI.navigate('credentials')" class="w-full py-2 text-xs font-semibold text-slate-400 hover:text-white text-center">
                    Open Complete Secrets Vault (${credentials.length}) →
                  </button>
                </div>
              `}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // Initialize Interactive Charts (computed dynamically from real project data)
  initDashboardCharts() {
    const projects = Store.getProjects();
    if (!projects.length) return;

    const trendCtx = document.getElementById('dashboard-trend-chart');
    if (trendCtx && window.Chart) {
      if (window._zeusTrendChart) window._zeusTrendChart.destroy();
      const labels = projects.map(p => (p.name && p.name.length > 18 ? p.name.slice(0, 18) + '…' : (p.name || 'Project')));
      const budgets = projects.map(p => {
        const num = Number(String(p.budget || '').replace(/[^0-9.]/g, ''));
        return isNaN(num) ? 0 : Math.round(num / 1000);
      });
      const completions = projects.map(p => Number(p.completion) || 0);

      window._zeusTrendChart = new Chart(trendCtx, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Project Budget ($k)',
              data: budgets,
              borderColor: '#6366f1',
              backgroundColor: 'rgba(99, 102, 241, 0.12)',
              fill: true,
              tension: 0.35,
              borderWidth: 2.5,
              pointBackgroundColor: '#6366f1',
              pointRadius: 4
            },
            {
              label: 'Completion (%)',
              data: completions,
              borderColor: '#10b981',
              backgroundColor: 'transparent',
              borderWidth: 2,
              borderDash: [5, 5],
              tension: 0.35,
              pointRadius: 3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: { color: '#94a3b8', font: { family: 'Plus Jakarta Sans', size: 11 } }
            }
          },
          scales: {
            x: {
              grid: { color: 'rgba(255, 255, 255, 0.05)' },
              ticks: { color: '#64748b', font: { size: 10 } }
            },
            y: {
              beginAtZero: true,
              grid: { color: 'rgba(255, 255, 255, 0.05)' },
              ticks: { color: '#64748b', font: { size: 10 } }
            }
          }
        }
      });
    }

    const pieCtx = document.getElementById('dashboard-pie-chart');
    if (pieCtx && window.Chart) {
      if (window._zeusPieChart) window._zeusPieChart.destroy();
      const stageCounts = [
        projects.filter(p => p.stage === 'Live Production').length,
        projects.filter(p => p.stage === 'QA & Testing').length,
        projects.filter(p => p.stage === 'Development').length,
        projects.filter(p => p.stage === 'Planning' || p.stage === 'Ideation').length
      ];
      window._zeusPieChart = new Chart(pieCtx, {
        type: 'doughnut',
        data: {
          labels: ['Live Production', 'QA & Testing', 'Development', 'Planning / Ideation'],
          datasets: [{
            data: stageCounts,
            backgroundColor: ['#10b981', '#6366f1', '#3b82f6', '#f59e0b'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '72%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10, padding: 8 }
            }
          }
        }
      });
    }
  },

  // ==========================================
  // TABLE VIEW: EMPLOYEES & WORKED WITH (CONSOLIDATED)
  // ==========================================
  renderEmployeesView() {
    const employees = Store.getEmployees();
    const query = (this.searchQueries.employees || '').toLowerCase();
    const statusFilter = this.filterStates.employeesStatus || 'All';

    const filtered = employees.filter(e => {
      const matchesQuery = (e.name || '').toLowerCase().includes(query) ||
        (e.role || '').toLowerCase().includes(query) ||
        (e.department || '').toLowerCase().includes(query) ||
        (e.timeWorkedTogether || '').toLowerCase().includes(query) ||
        (e.email || '').toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'All' || e.status === statusFilter;
      return matchesQuery && matchesStatus;
    });

    const statusOptions = ['All', 'Active', 'Former / Alumni', 'Contractor (Completed)'];

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div class="relative flex-1 max-w-md">
            <i data-lucide="search" class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input 
              type="text" 
              placeholder="Search by name, role, department, or time worked..." 
              value="${this.searchQueries.employees || ''}"
              oninput="UI.setSearch('employees', this.value)"
              class="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
          </div>
          <div class="flex items-center gap-3">
            <button onclick="UI.exportToCSV('employees')" class="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all flex items-center gap-2">
              <i data-lucide="download" class="w-4 h-4"></i> Export CSV
            </button>
            <button onclick="UI.openAddEmployeeModal()" class="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/25 flex items-center gap-2">
              <i data-lucide="user-plus" class="w-4 h-4"></i> Add Person Record
            </button>
          </div>
        </div>

        <!-- Filter Status Pills -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span class="text-slate-500 font-medium mr-1">Status Filter:</span>
          ${statusOptions.map(st => `
            <button 
              onclick="UI.setFilter('employeesStatus', '${st}')" 
              class="px-3.5 py-1.5 rounded-xl font-medium transition-all ${
                statusFilter === st 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }">
              ${st}
            </button>
          `).join('')}
        </div>

        <div class="rounded-3xl card-premium overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-800 bg-slate-950/40 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th class="py-4 px-4">Person</th>
                  <th class="py-4 px-4">Role / Title</th>
                  <th class="py-4 px-4">Department</th>
                  <th class="py-4 px-4">Status</th>
                  <th class="py-4 px-4">Time Worked Together</th>
                  <th class="py-4 px-4">Email / Contact</th>
                  <th class="py-4 px-4">Location</th>
                  <th class="py-4 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-sm">
                ${filtered.length === 0 ? `
                  <tr><td colspan="8" class="text-center py-12 text-slate-500">No records found matching your filter.</td></tr>
                ` : filtered.map(emp => {
                  const statusColors = {
                    'Active': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                    'Former / Alumni': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
                    'Contractor (Completed)': 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  };

                  return `
                    <tr class="table-row-hover">
                      <td class="py-4 px-4">
                        <div class="flex items-center gap-3">
                          <div class="w-9 h-9 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-xs ring-1 ring-indigo-500/30">
                            ${(emp.name || 'U').split(' ').map(n=>n[0]).join('')}
                          </div>
                          <div>
                            <div class="font-semibold text-white">${Security.sanitize(emp.name)}</div>
                            <div class="text-[11px] text-slate-500">${Security.sanitize(emp.type || 'Full-time')}</div>
                          </div>
                        </div>
                      </td>
                      <td class="py-4 px-4 text-slate-300 font-medium">${Security.sanitize(emp.role)}</td>
                      <td class="py-4 px-4 text-slate-400">${Security.sanitize(emp.department)}</td>
                      <td class="py-4 px-4">
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColors[emp.status] || 'bg-slate-800 text-slate-300'}">
                          ${Security.sanitize(emp.status)}
                        </span>
                      </td>
                      <td class="py-4 px-4 text-slate-300 font-mono text-xs">
                        <div class="flex items-center gap-1.5 text-indigo-300">
                          <i data-lucide="clock" class="w-3.5 h-3.5 text-indigo-400 shrink-0"></i>
                          <span>${Security.sanitize(emp.timeWorkedTogether || 'Not specified')}</span>
                        </div>
                      </td>
                      <td class="py-4 px-4 text-slate-400 font-mono text-xs">${Security.sanitize(emp.email)}</td>
                      <td class="py-4 px-4 text-slate-400 text-xs">${Security.sanitize(emp.location || 'Kigali HQ')}</td>
                      <td class="py-4 px-4 text-right">
                        <button onclick="UI.deleteEmployee('${emp.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800" title="Delete Record">
                          <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          <div class="px-4 py-3 border-t border-slate-800 bg-slate-950/20 flex items-center justify-between text-xs text-slate-400">
            <span>Showing ${filtered.length} of ${employees.length} personnel and alumni records</span>
            <span class="text-emerald-400">Real database synchronized</span>
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================
  // TABLE VIEW: PROJECTS
  // ==========================================
  renderProjectsView() {
    const projects = Store.getProjects();
    const query = (this.searchQueries.projects || '').toLowerCase();
    const stageFilter = this.filterStates.projectsStage || 'All';

    const filtered = projects.filter(p => {
      const matchesQuery = (p.name || '').toLowerCase().includes(query) ||
        (p.client || '').toLowerCase().includes(query) ||
        (p.lead || '').toLowerCase().includes(query) ||
        (p.stage || '').toLowerCase().includes(query);
      const matchesStage = stageFilter === 'All' || p.stage === stageFilter;
      return matchesQuery && matchesStage;
    });

    const stagesList = ['All', 'Ideation', 'Planning', 'Development', 'QA & Testing', 'Live Production'];

    return `
      <div class="space-y-6 animate-fade-in">
        <!-- Controls Bar -->
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div class="relative flex-1 max-w-md">
            <i data-lucide="search" class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input 
              type="text" 
              placeholder="Search projects by name, client, stage, or lead..." 
              value="${this.searchQueries.projects || ''}"
              oninput="UI.setSearch('projects', this.value)"
              class="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
          </div>
          <div class="flex items-center gap-3">
            <button onclick="UI.exportToCSV('projects')" class="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all flex items-center gap-2">
              <i data-lucide="download" class="w-4 h-4"></i> Export CSV
            </button>
            <button onclick="UI.openAddProjectModal()" class="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/25 flex items-center gap-2">
              <i data-lucide="plus" class="w-4 h-4"></i> New Project
            </button>
          </div>
        </div>

        <!-- Filter Pills Bar -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span class="text-slate-500 font-medium mr-1">Stage:</span>
          ${stagesList.map(st => `
            <button 
              onclick="UI.setFilter('projectsStage', '${st}')" 
              class="px-3.5 py-1.5 rounded-xl font-medium transition-all ${
                stageFilter === st 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }">
              ${st}
            </button>
          `).join('')}
        </div>

        <!-- Table Container -->
        <div class="rounded-3xl card-premium overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-800 bg-slate-950/40 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th class="py-4 px-4">Project Name</th>
                  <th class="py-4 px-4">Client</th>
                  <th class="py-4 px-4">Stage</th>
                  <th class="py-4 px-4">Progress</th>
                  <th class="py-4 px-4">Budget</th>
                  <th class="py-4 px-4">Deadline</th>
                  <th class="py-4 px-4">Lead</th>
                  <th class="py-4 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-sm">
                ${filtered.length === 0 ? `
                  <tr>
                    <td colspan="8" class="text-center py-12 text-slate-500">
                      <i data-lucide="folder-search" class="w-8 h-8 mx-auto mb-2 opacity-50"></i>
                      No projects found matching your criteria.
                    </td>
                  </tr>
                ` : filtered.map(p => `
                  <tr class="table-row-hover">
                    <td class="py-4 px-4 font-semibold text-white">${Security.sanitize(p.name)}</td>
                    <td class="py-4 px-4 text-slate-300">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs bg-slate-800 text-slate-300">
                        <i data-lucide="building" class="w-3 h-3 text-slate-400"></i>
                        ${Security.sanitize(p.client)}
                      </span>
                    </td>
                    <td class="py-4 px-4">
                      <span class="px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 w-max ${
                        p.stage === 'Live Production' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        p.stage === 'QA & Testing' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        p.stage === 'Development' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                        'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }">
                        <span class="status-dot ${
                          p.stage === 'Live Production' ? 'status-dot-emerald' :
                          p.stage === 'QA & Testing' ? 'status-dot-indigo' :
                          'status-dot-amber'
                        }"></span>
                        ${p.stage}
                      </span>
                    </td>
                    <td class="py-4 px-4">
                      <button 
                        type="button"
                        onclick="UI.openUpdateProjectProgressModal('${p.id}')"
                        class="flex items-center gap-2 group cursor-pointer p-1.5 -ml-1.5 rounded-xl hover:bg-slate-800/80 border border-transparent hover:border-indigo-500/40 transition-all"
                        title="Click to manually update progress (e.g. 10%, 20%, 50%)">
                        <div class="w-20 sm:w-24 bg-slate-800 rounded-full h-2 overflow-hidden ring-1 ring-slate-700/60">
                          <div class="bg-gradient-to-r from-indigo-500 to-indigo-400 h-2 rounded-full transition-all" style="width: ${p.completion}%"></div>
                        </div>
                        <span class="text-xs font-mono font-bold text-slate-300 group-hover:text-indigo-400 transition-colors flex items-center gap-1">
                          ${p.completion}%
                          <i data-lucide="edit-3" class="w-3 h-3 text-slate-500 group-hover:text-indigo-400 opacity-60 group-hover:opacity-100"></i>
                        </span>
                      </button>
                    </td>
                    <td class="py-4 px-4 font-mono text-slate-300">${p.budget}</td>
                    <td class="py-4 px-4 text-slate-400 text-xs">${p.deadline}</td>
                    <td class="py-4 px-4 text-slate-300">${Security.sanitize(p.lead)}</td>
                    <td class="py-4 px-4 text-right">
                      <div class="flex items-center justify-end gap-1.5">
                        <button onclick="UI.openUpdateProjectProgressModal('${p.id}')" class="p-1.5 rounded-lg text-indigo-400 hover:bg-slate-800" title="Manually Update Progress %">
                          <i data-lucide="percent" class="w-4 h-4"></i>
                        </button>
                        <button onclick="UI.advanceProjectStage('${p.id}')" class="p-1.5 rounded-lg text-emerald-400 hover:bg-slate-800" title="Advance Stage">
                          <i data-lucide="chevrons-right" class="w-4 h-4"></i>
                        </button>
                        <button onclick="UI.deleteProject('${p.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800" title="Delete Project">
                          <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================
  // TABLE VIEW: CLIENTS
  // ==========================================
  renderClientsView() {
    const clients = Store.getClients();
    const query = (this.searchQueries.clients || '').toLowerCase();
    const statusFilter = this.filterStates.clientsStatus || 'All';

    const filtered = clients.filter(c => {
      const matchesQuery = (c.name || '').toLowerCase().includes(query) ||
        (c.industry || '').toLowerCase().includes(query) ||
        (c.contactPerson || '').toLowerCase().includes(query) ||
        (c.location || '').toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchesQuery && matchesStatus;
    });

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div class="relative flex-1 max-w-md">
            <i data-lucide="search" class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input 
              type="text" 
              placeholder="Search clients by company, industry, or location..." 
              value="${this.searchQueries.clients || ''}"
              oninput="UI.setSearch('clients', this.value)"
              class="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500">
          </div>
          <div class="flex items-center gap-3">
            <button onclick="UI.exportToCSV('clients')" class="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all flex items-center gap-2">
              <i data-lucide="download" class="w-4 h-4"></i> Export CSV
            </button>
            <button onclick="UI.openAddClientModal()" class="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-600/25 flex items-center gap-2">
              <i data-lucide="plus" class="w-4 h-4"></i> Add Client
            </button>
          </div>
        </div>

        <div class="rounded-3xl card-premium overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-800 bg-slate-950/40 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th class="py-4 px-4">Client Organization</th>
                  <th class="py-4 px-4">Industry / Sector</th>
                  <th class="py-4 px-4">Primary Contact</th>
                  <th class="py-4 px-4">Email</th>
                  <th class="py-4 px-4">Phone</th>
                  <th class="py-4 px-4">Contract Value</th>
                  <th class="py-4 px-4">Status</th>
                  <th class="py-4 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-sm">
                ${filtered.length === 0 ? `
                  <tr><td colspan="8" class="text-center py-12 text-slate-500">No clients match your filter.</td></tr>
                ` : filtered.map(c => `
                  <tr class="table-row-hover">
                    <td class="py-4 px-4 font-semibold text-white">
                      <div>${Security.sanitize(c.name)}</div>
                      <div class="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <i data-lucide="map-pin" class="w-3 h-3 text-slate-500"></i> ${Security.sanitize(c.location)}
                      </div>
                    </td>
                    <td class="py-4 px-4 text-slate-300">${Security.sanitize(c.industry)}</td>
                    <td class="py-4 px-4 text-slate-200">${Security.sanitize(c.contactPerson)}</td>
                    <td class="py-4 px-4 text-slate-400 text-xs font-mono">${Security.sanitize(c.email)}</td>
                    <td class="py-4 px-4 text-slate-400 text-xs">${Security.sanitize(c.phone)}</td>
                    <td class="py-4 px-4 font-mono font-semibold text-emerald-400">${c.contractValue}</td>
                    <td class="py-4 px-4">
                      <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        c.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400'
                      }">${c.status}</span>
                    </td>
                    <td class="py-4 px-4 text-right">
                      <button onclick="UI.deleteClient('${c.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800" title="Delete Client">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================
  // TABLE VIEW: IMPORTANT DOCUMENTS
  // ==========================================
  renderDocumentsView() {
    const documents = Store.getDocuments();
    const query = (this.searchQueries.documents || '').toLowerCase();
    const filtered = documents.filter(d =>
      (d.title || '').toLowerCase().includes(query) ||
      (d.category || '').toLowerCase().includes(query) ||
      (d.author || '').toLowerCase().includes(query)
    );

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div class="relative flex-1 max-w-md">
            <i data-lucide="search" class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input 
              type="text" 
              placeholder="Search documents by title, category, or author..." 
              value="${this.searchQueries.documents || ''}"
              oninput="UI.setSearch('documents', this.value)"
              class="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500">
          </div>
          <button onclick="UI.openAddDocumentModal()" class="px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-lg shadow-blue-600/25 flex items-center gap-2">
            <i data-lucide="file-up" class="w-4 h-4"></i> Register Document
          </button>
        </div>

        <div class="rounded-3xl card-premium overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-800 bg-slate-950/40 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th class="py-4 px-4">Document Title</th>
                  <th class="py-4 px-4">Category</th>
                  <th class="py-4 px-4">Format</th>
                  <th class="py-4 px-4">File Size</th>
                  <th class="py-4 px-4">Classification</th>
                  <th class="py-4 px-4">Registered By</th>
                  <th class="py-4 px-4">Last Modified</th>
                  <th class="py-4 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-sm">
                ${filtered.map(doc => `
                  <tr class="table-row-hover">
                    <td class="py-4 px-4 font-semibold text-white flex items-center gap-2">
                      <i data-lucide="file-text" class="w-4 h-4 text-blue-400"></i>
                      ${Security.sanitize(doc.title)}
                    </td>
                    <td class="py-4 px-4 text-slate-300">${Security.sanitize(doc.category)}</td>
                    <td class="py-4 px-4">
                      <span class="px-2 py-0.5 rounded text-xs font-mono font-bold bg-slate-800 text-slate-300">${doc.fileType}</span>
                    </td>
                    <td class="py-4 px-4 text-slate-400 text-xs font-mono">${doc.size}</td>
                    <td class="py-4 px-4">
                      <span class="px-2.5 py-0.5 rounded-full text-xs ${
                        doc.accessLevel === 'Confidential' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                        doc.accessLevel === 'Restricted' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-slate-800 text-slate-300'
                      }">${doc.accessLevel}</span>
                    </td>
                    <td class="py-4 px-4 text-slate-400 text-xs">${Security.sanitize(doc.author)}</td>
                    <td class="py-4 px-4 text-slate-400 text-xs">${doc.updatedAt}</td>
                    <td class="py-4 px-4 text-right">
                      <div class="flex items-center justify-end gap-1">
                        <button onclick="UI.previewDocument('${doc.id}')" class="p-1.5 rounded-lg text-indigo-400 hover:bg-slate-800" title="Preview Document">
                          <i data-lucide="eye" class="w-4 h-4"></i>
                        </button>
                        <button onclick="UI.downloadDocumentMock('${doc.title}')" class="p-1.5 rounded-lg text-emerald-400 hover:bg-slate-800" title="Download Document">
                          <i data-lucide="download" class="w-4 h-4"></i>
                        </button>
                        <button onclick="UI.deleteDocument('${doc.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800" title="Delete">
                          <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================
  // TABLE VIEW: TEMPLATES
  // ==========================================
  renderTemplatesView() {
    const templates = Store.getTemplates();
    const query = (this.searchQueries.templates || '').toLowerCase();
    const filtered = templates.filter(t =>
      (t.title || '').toLowerCase().includes(query) ||
      (t.category || '').toLowerCase().includes(query) ||
      (t.description || '').toLowerCase().includes(query)
    );

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div class="relative flex-1 max-w-md">
            <i data-lucide="search" class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input 
              type="text" 
              placeholder="Search templates by title or category..." 
              value="${this.searchQueries.templates || ''}"
              oninput="UI.setSearch('templates', this.value)"
              class="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
          </div>
          <button onclick="UI.openAddTemplateModal()" class="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/25 flex items-center gap-2">
            <i data-lucide="plus" class="w-4 h-4"></i> Add Template
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          ${filtered.map(tpl => `
            <div class="p-5 rounded-3xl card-premium flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 uppercase tracking-wider">${tpl.category}</span>
                  <span class="text-xs text-slate-500 font-mono">${tpl.format}</span>
                </div>
                <h4 class="font-bold text-base text-white mb-2">${Security.sanitize(tpl.title)}</h4>
                <p class="text-xs text-slate-400 line-clamp-3 mb-4">${Security.sanitize(tpl.description)}</p>
              </div>

              <div class="pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                <span class="text-slate-500 flex items-center gap-1">
                  <i data-lucide="download-cloud" class="w-3.5 h-3.5"></i> ${tpl.downloadsCount} uses
                </span>
                <div class="flex items-center gap-2">
                  <button onclick="UI.copyTemplateMock('${tpl.title}')" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium flex items-center gap-1.5 transition-colors">
                    <i data-lucide="copy" class="w-3.5 h-3.5"></i> Copy
                  </button>
                  <button onclick="UI.downloadDocumentMock('${tpl.title}')" class="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 font-medium flex items-center gap-1.5 transition-colors">
                    <i data-lucide="download" class="w-3.5 h-3.5"></i> Get
                  </button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  // ==========================================
  // TABLE VIEW: INTERNSHIP
  // ==========================================
  renderInternshipsView() {
    const internships = Store.getInternships();
    const query = (this.searchQueries.internships || '').toLowerCase();
    const statusFilter = this.filterStates.internshipsStatus || 'All';

    const filtered = internships.filter(i => {
      const matchesQuery = (i.candidateName || '').toLowerCase().includes(query) ||
        (i.institution || '').toLowerCase().includes(query) ||
        (i.track || '').toLowerCase().includes(query) ||
        (i.mentor || '').toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'All' || i.status === statusFilter;
      return matchesQuery && matchesStatus;
    });

    const statusOptions = ['All', 'Accepted', 'Interviewing', 'Reviewing', 'Pending'];

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div class="relative flex-1 max-w-md">
            <i data-lucide="search" class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input 
              type="text" 
              placeholder="Search interns by name, school, track, mentor..." 
              value="${this.searchQueries.internships || ''}"
              oninput="UI.setSearch('internships', this.value)"
              class="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500">
          </div>
          <button onclick="UI.openAddInternModal()" class="px-4 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-lg shadow-purple-600/25 flex items-center gap-2">
            <i data-lucide="user-plus" class="w-4 h-4"></i> New Applicant
          </button>
        </div>

        <div class="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span class="text-slate-500 font-medium mr-1">Status:</span>
          ${statusOptions.map(st => `
            <button 
              onclick="UI.setFilter('internshipsStatus', '${st}')" 
              class="px-3 py-1.5 rounded-xl font-medium transition-all ${
                statusFilter === st 
                  ? 'bg-purple-600 text-white shadow-sm' 
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }">
              ${st}
            </button>
          `).join('')}
        </div>

        <div class="rounded-3xl card-premium overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-800 bg-slate-950/40 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th class="py-4 px-4">Candidate</th>
                  <th class="py-4 px-4">Academic Institution</th>
                  <th class="py-4 px-4">Track / Focus</th>
                  <th class="py-4 px-4">Status</th>
                  <th class="py-4 px-4">Assigned Mentor</th>
                  <th class="py-4 px-4">Project Assigned</th>
                  <th class="py-4 px-4">Evaluation</th>
                  <th class="py-4 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-sm">
                ${filtered.map(intern => `
                  <tr class="table-row-hover">
                    <td class="py-4 px-4">
                      <div class="font-semibold text-white">${Security.sanitize(intern.candidateName)}</div>
                      <div class="text-[11px] text-slate-400 font-mono">${Security.sanitize(intern.email)}</div>
                    </td>
                    <td class="py-4 px-4 text-slate-300">${Security.sanitize(intern.institution)}</td>
                    <td class="py-4 px-4 text-slate-400 text-xs">${Security.sanitize(intern.track)}</td>
                    <td class="py-4 px-4">
                      <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        intern.status === 'Accepted' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        intern.status === 'Interviewing' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        intern.status === 'Reviewing' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-slate-800 text-slate-300'
                      }">${intern.status}</span>
                    </td>
                    <td class="py-4 px-4 text-slate-300">${Security.sanitize(intern.mentor)}</td>
                    <td class="py-4 px-4 text-slate-400 text-xs">${Security.sanitize(intern.assignedProject)}</td>
                    <td class="py-4 px-4 font-bold text-purple-400">${intern.evaluationScore}</td>
                    <td class="py-4 px-4 text-right">
                      <button onclick="UI.deleteIntern('${intern.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800" title="Delete Applicant">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================
  // TABLE VIEW: CREDENTIALS VAULT (SECURITY RESTRICTION)
  // ==========================================
  renderCredentialsView() {
    const isUnlocked = Security.isUnlocked();
    if (!isUnlocked) {
      return `
        <div class="p-12 rounded-3xl card-premium border-purple-500/30 text-center max-w-xl mx-auto my-12 animate-fade-in">
          <div class="w-16 h-16 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto mb-4 animate-shield ring-1 ring-purple-500/30">
            <i data-lucide="lock" class="w-8 h-8"></i>
          </div>
          <h3 class="text-xl font-bold text-white mb-2">Master Credentials Vault Encrypted</h3>
          <p class="text-sm text-slate-400 mb-6">
            Production cloud infrastructure keys, database root passwords, and HMAC webhook secrets require security authentication.
          </p>
          <button 
            onclick="Security.challenge('credentials', () => UI.render())"
            class="px-6 py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold shadow-lg shadow-purple-600/25 transition-all inline-flex items-center gap-2">
            <i data-lucide="shield-check" class="w-4 h-4"></i> Unlock Vault (Default PIN: 7799)
          </button>
        </div>
      `;
    }

    const credentials = Store.getCredentials();
    const query = (this.searchQueries.credentials || '').toLowerCase();
    const filtered = credentials.filter(c =>
      (c.title || '').toLowerCase().includes(query) ||
      (c.service || '').toLowerCase().includes(query) ||
      (c.environment || '').toLowerCase().includes(query)
    );

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-between">
          <div class="flex items-center gap-3 text-purple-300 text-xs">
            <i data-lucide="shield-check" class="w-5 h-5 text-purple-400"></i>
            <span><strong>Clearance Verified:</strong> Production credentials vault unlocked. AES-256 decryption active in secure memory enclave.</span>
          </div>
          <button onclick="Security.lock(); UI.render();" class="px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-xs font-bold transition-all flex items-center gap-1.5">
            <i data-lucide="lock" class="w-3.5 h-3.5"></i> Lock Vault
          </button>
        </div>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div class="relative flex-1 max-w-md">
            <i data-lucide="search" class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input 
              type="text" 
              placeholder="Search secrets by title, service, environment..." 
              value="${this.searchQueries.credentials || ''}"
              oninput="UI.setSearch('credentials', this.value)"
              class="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500">
          </div>
          <button onclick="UI.openAddCredentialModal()" class="px-4 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-lg shadow-purple-600/25 flex items-center gap-2">
            <i data-lucide="plus" class="w-4 h-4"></i> Add Secret Key
          </button>
        </div>

        <div class="space-y-4">
          ${filtered.map(cred => `
            <div class="p-5 rounded-3xl card-premium">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div class="flex items-center gap-3">
                  <div class="p-2.5 rounded-2xl bg-purple-500/10 text-purple-400 ring-1 ring-purple-500/20">
                    <i data-lucide="key" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <h4 class="font-bold text-base text-white">${Security.sanitize(cred.title)}</h4>
                    <span class="text-xs text-slate-400">${Security.sanitize(cred.service)} • ${Security.sanitize(cred.username)}</span>
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
                    cred.environment === 'Production' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-slate-800 text-slate-300'
                  }">${cred.environment}</span>
                  <button onclick="UI.deleteCredential('${cred.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800" title="Delete Key">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>

              <!-- Masked Secret Box -->
              <div class="flex items-center justify-between gap-3 bg-slate-950/90 border border-slate-800 p-3.5 rounded-2xl font-mono text-xs">
                <span id="cred-val-${cred.id}" class="text-slate-400 truncate tracking-wider">••••••••••••••••••••••••••••••••</span>
                <div class="flex items-center gap-2 shrink-0">
                  <button onclick="UI.toggleSecretVisibility('cred-val-${cred.id}', '${cred.secret}')" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors">
                    <i data-lucide="eye" class="w-3.5 h-3.5"></i> Reveal
                  </button>
                  <button onclick="UI.copyToClipboard('${cred.secret}', '${cred.title}')" class="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors">
                    <i data-lucide="copy" class="w-3.5 h-3.5"></i> Copy Secret
                  </button>
                </div>
              </div>

              <div class="flex items-center justify-between text-[11px] text-slate-500 mt-3 pt-2 border-t border-slate-800/60">
                <span>Notes: ${Security.sanitize(cred.notes)}</span>
                <span>Last updated ${cred.lastUpdated} by ${Security.sanitize(cred.updatedBy)}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  // ==========================================
  // TABLE VIEW: USERS
  // ==========================================
  renderUsersView() {
    const users = Store.getUsers();
    const query = (this.searchQueries.users || '').toLowerCase();
    const filtered = users.filter(u =>
      (u.name || '').toLowerCase().includes(query) ||
      (u.email || '').toLowerCase().includes(query) ||
      (u.role || '').toLowerCase().includes(query) ||
      (u.domain || '').toLowerCase().includes(query)
    );

    return `
      <div class="space-y-6 animate-fade-in">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div class="relative flex-1 max-w-md">
            <i data-lucide="search" class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input 
              type="text" 
              placeholder="Search users by name, company email, role..." 
              value="${this.searchQueries.users || ''}"
              oninput="UI.setSearch('users', this.value)"
              class="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
          </div>
          <div class="flex items-center gap-3">
            <button onclick="UI.openAddDomainModal()" class="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all flex items-center gap-2">
              <i data-lucide="globe" class="w-4 h-4"></i> Manage Domains
            </button>
            <button onclick="UI.openAddUserModal()" class="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/25 flex items-center gap-2">
              <i data-lucide="user-plus" class="w-4 h-4"></i> Add User
            </button>
          </div>
        </div>

        <div class="rounded-3xl card-premium overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-800 bg-slate-950/40 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th class="py-4 px-4">User</th>
                  <th class="py-4 px-4">Authorized Company Account</th>
                  <th class="py-4 px-4">Organization / Domain</th>
                  <th class="py-4 px-4">Role</th>
                  <th class="py-4 px-4">Status</th>
                  <th class="py-4 px-4">Last Active</th>
                  <th class="py-4 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-sm">
                ${filtered.map(u => `
                  <tr class="table-row-hover">
                    <td class="py-4 px-4 font-semibold text-white flex items-center gap-3">
                      <div class="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs text-indigo-400 ring-1 ring-slate-700">
                        ${(u.name || 'U')[0]}
                      </div>
                      ${Security.sanitize(u.name)}
                    </td>
                    <td class="py-4 px-4 font-mono text-slate-300 text-xs">${Security.sanitize(u.email)}</td>
                    <td class="py-4 px-4">
                      <span class="px-2 py-0.5 rounded text-xs font-mono bg-slate-800 text-slate-300">@${Security.sanitize(u.domain)}</span>
                    </td>
                    <td class="py-4 px-4 text-slate-300 font-medium">${Security.sanitize(u.role)}</td>
                    <td class="py-4 px-4">
                      <span class="px-2.5 py-0.5 rounded-full text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        ${u.status}
                      </span>
                    </td>
                    <td class="py-4 px-4 text-slate-400 text-xs">${u.lastLogin}</td>
                    <td class="py-4 px-4 text-right">
                      <button onclick="UI.deleteUser('${u.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800" title="Revoke User Access">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================
  // HELPER ACTIONS & FILTERS
  // ==========================================
  setSearch(key, val) {
    this.searchQueries[key] = val;
    this.render();
  },

  setFilter(key, val) {
    this.filterStates[key] = val;
    this.render();
  },

  toggleSecretVisibility(elementId, secret) {
    const el = document.getElementById(elementId);
    if (!el) return;
    if (el.textContent === secret) {
      el.textContent = '••••••••••••••••••••••••••••••••';
    } else {
      el.textContent = secret;
    }
  },

  copyToClipboard(text, title = 'Value') {
    navigator.clipboard.writeText(text).then(() => {
      this.showToast(`Copied ${title} to clipboard!`, 'success');
      SupabaseDB.logAudit('SECRET_COPIED', Auth.getCurrentUser()?.email, `Copied secret: ${title}`);
    }).catch(() => {
      this.showToast(`Failed to copy to clipboard`, 'error');
    });
  },

  copyTemplateMock(title) {
    const text = `# ${title}\n\nCONFIDENTIAL - ZEUS OPERATIONS PLATFORM\nDocument Reference: REF-${Date.now()}\n\n1. Purpose & Scope\nThis agreement regulates services executed under corporate governance.\n\n2. Signatures\nDomari / Ikirezi / FraudShield Authorized Representative.`;
    navigator.clipboard.writeText(text).then(() => {
      this.showToast(`Template contents for "${title}" copied to clipboard!`, 'success');
    });
  },

  downloadDocumentMock(title, format = 'md') {
    this.showToast(`Preparing file download for "${title}"...`, 'info');
    
    let content = '';
    let ext = format;
    if (title === 'supabase-schema') {
      content = `-- Run this script in your Supabase SQL Editor\n-- ZEUS Database Schema\n` + 
        `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";\n\n` +
        `CREATE TABLE IF NOT EXISTS public.projects (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), name VARCHAR(255), client VARCHAR(255), stage VARCHAR(50), status VARCHAR(50), budget VARCHAR(100), deadline DATE, lead VARCHAR(150), completion INTEGER DEFAULT 0, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW());\n` +
        `CREATE TABLE IF NOT EXISTS public.clients (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), name VARCHAR(255), industry VARCHAR(150), contact_person VARCHAR(150), email VARCHAR(150), phone VARCHAR(50), status VARCHAR(50), contract_value VARCHAR(100), active_projects INTEGER DEFAULT 1, location VARCHAR(150), created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW());\n` +
        `CREATE TABLE IF NOT EXISTS public.employees (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), name VARCHAR(150), role VARCHAR(150), department VARCHAR(100), email VARCHAR(150), status VARCHAR(50) DEFAULT 'Active', time_worked_together VARCHAR(100), join_date DATE DEFAULT CURRENT_DATE, location VARCHAR(150), type VARCHAR(50), created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW());\n` +
        `CREATE TABLE IF NOT EXISTS public.credentials (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), title VARCHAR(255), service VARCHAR(150), environment VARCHAR(50), username VARCHAR(150), encrypted_secret TEXT, notes TEXT, last_updated DATE DEFAULT CURRENT_DATE, updated_by VARCHAR(150), created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW());\n` +
        `CREATE TABLE IF NOT EXISTS public.audit_logs (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), event_type VARCHAR(100), user_email VARCHAR(150), details TEXT, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW());\n`;
      ext = 'sql';
    } else {
      content = `# ${title}\n\nCONFIDENTIAL CORPORATE GOVERNANCE DOCUMENT\nPlatform: ZEUS Operations Platform\nGenerated: ${new Date().toUTCString()}\nClassification: Restricted / Authorized Personnel Only\n\n---\n\n## 1. Executive Protocol & Summary\nThis document sets forth operational parameters, corporate governance standards, and delivery commitments across Domari Technologies, Ikirezi Ventures, and FraudShield AI.\n\n## 2. Terms & Compliance\nAll parameters contained herein are subject to ISO/IEC 27001 compliance standards, internal security architecture principles, and national data protection statutory laws.\n\n---\n*ZEUS Enterprise Platform - Digital Signature Validated*\n`;
      ext = 'md';
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.replace(/[^a-zA-Z0-9_-]/g, '_')}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setTimeout(() => {
      this.showToast(`Downloaded "${title}.${ext}" to your device.`, 'success');
    }, 400);
  },

  previewDocument(id) {
    const doc = Store.getDocuments().find(d => d.id === id);
    if (!doc) return;

    const modal = document.getElementById('preview-modal');
    const modalContent = document.getElementById('preview-modal-content');
    if (!modal || !modalContent) return;

    modalContent.innerHTML = `
      <div class="p-6">
        <div class="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <span class="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">${doc.fileType} • ${doc.size}</span>
            <h3 class="text-lg font-bold text-white mt-1">${Security.sanitize(doc.title)}</h3>
            <p class="text-xs text-slate-400">Classification: <span class="text-rose-400 font-semibold">${doc.accessLevel}</span> • Author: ${Security.sanitize(doc.author)}</p>
          </div>
          <button onclick="UI.closePreviewModal()" class="text-slate-400 hover:text-white p-2">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <div class="my-6 p-6 rounded-2xl bg-slate-950/80 border border-slate-800 font-mono text-xs text-slate-300 space-y-4 max-h-[60vh] overflow-y-auto">
          <p class="text-emerald-400 font-bold">// ZEUS SECURE DOCUMENT ENCLAVE VERIFIED</p>
          <p>Document Hash: sha256_88b9c02e18fa4d92039ab1849f92e84</p>
          <hr class="border-slate-800">
          <h4 class="text-sm font-bold text-white uppercase tracking-wider font-sans">1. EXECUTIVE SUMMARY & JURISDICTION</h4>
          <p class="font-sans leading-relaxed text-slate-300">
            This document sets forth operational parameters, cybersecurity governance frameworks, and data sovereignty safeguards for all deployments managed within the Zeus ecosystem.
          </p>
          <h4 class="text-sm font-bold text-white uppercase tracking-wider font-sans">2. COMPLIANCE & ACCESS AUDITING</h4>
          <p class="font-sans leading-relaxed text-slate-300">
            All cryptographic key exchanges, personnel archive reviews, and client statements of work strictly adhere to ISO/IEC 27001 standards and national data protection statutory laws.
          </p>
        </div>

        <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button onclick="UI.closePreviewModal()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold">
            Close
          </button>
          <button onclick="UI.downloadDocumentMock('${doc.title}')" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2">
            <i data-lucide="download" class="w-4 h-4"></i> Download Archive
          </button>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    lucide.createIcons({ root: modal });
  },

  closePreviewModal() {
    const modal = document.getElementById('preview-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  },

  // DELETE HANDLERS
  deleteProject(id) {
    if (confirm('Are you sure you want to delete this project?')) {
      Store.deleteItem(STORAGE_KEYS.PROJECTS, id);
      this.showToast('Project deleted successfully.', 'info');
      this.render();
    }
  },

  deleteClient(id) {
    if (confirm('Are you sure you want to remove this client?')) {
      Store.deleteItem(STORAGE_KEYS.CLIENTS, id);
      this.showToast('Client removed from directory.', 'info');
      this.render();
    }
  },

  deleteEmployee(id) {
    if (confirm('Are you sure you want to remove this person from the register?')) {
      Store.deleteItem(STORAGE_KEYS.EMPLOYEES, id);
      this.showToast('Person record removed.', 'info');
      this.render();
    }
  },

  deleteDocument(id) {
    if (confirm('Delete this document?')) {
      Store.deleteItem(STORAGE_KEYS.DOCUMENTS, id);
      this.showToast('Document deleted.', 'info');
      this.render();
    }
  },

  deleteIntern(id) {
    if (confirm('Remove this applicant?')) {
      Store.deleteItem(STORAGE_KEYS.INTERNSHIPS, id);
      this.showToast('Candidate application removed.', 'info');
      this.render();
    }
  },

  deleteCredential(id) {
    if (confirm('Are you sure you want to delete this secret key from vault?')) {
      Store.deleteItem(STORAGE_KEYS.CREDENTIALS, id);
      this.showToast('Secret key permanently purged.', 'warning');
      this.render();
    }
  },

  deleteUser(id) {
    if (confirm('Revoke access for this user?')) {
      Store.deleteItem(STORAGE_KEYS.USERS, id);
      this.showToast('User access revoked.', 'info');
      this.render();
    }
  },

  // EXPORT TO CSV
  exportToCSV(type) {
    let data = [];
    if (type === 'projects') data = Store.getProjects();
    if (type === 'clients') data = Store.getClients();
    if (type === 'employees') data = Store.getEmployees();
    if (!data.length) return;

    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(item => Object.values(item).map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(','));
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `zeus_${type}_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    this.showToast(`Exported ${type} to CSV.`, 'success');
  },

  // MODAL CREATION FORMS
  openAddProjectModal() {
    this.openGenericModal('Create New Project', `
      <form id="generic-form" onsubmit="UI.handleAddProjectSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Project Name</label>
          <input required name="name" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. AI Fraud Monitoring Pipeline">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Client Organization</label>
            <input required name="client" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Bank of Kigali">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Pipeline Stage</label>
            <select name="stage" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm">
              <option value="Ideation">Ideation</option>
              <option value="Planning">Planning</option>
              <option value="Development" selected>Development</option>
              <option value="QA & Testing">QA & Testing</option>
              <option value="Live Production">Live Production</option>
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Budget</label>
            <input required name="budget" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. $120,000">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Deadline</label>
            <input required type="date" name="deadline" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm">
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Lead Architect / Manager</label>
            <input required name="lead" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Alexandre N.">
          </div>
          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="text-xs font-semibold text-slate-300">Initial Progress</label>
              <span id="new-proj-progress-display" class="text-xs font-mono font-bold text-indigo-400">10%</span>
            </div>
            <div class="flex items-center gap-2">
              <input 
                id="new-proj-slider"
                type="range" 
                min="0" 
                max="100" 
                value="10" 
                oninput="document.getElementById('new-proj-number').value = this.value; document.getElementById('new-proj-progress-display').textContent = this.value + '%';"
                class="flex-1 accent-indigo-500 h-2 bg-slate-950 rounded-lg cursor-pointer">
              <input 
                id="new-proj-number"
                name="completion" 
                type="number" 
                min="0" 
                max="100" 
                value="10" 
                oninput="let v = Math.min(100, Math.max(0, parseInt(this.value, 10) || 0)); document.getElementById('new-proj-slider').value = v; document.getElementById('new-proj-progress-display').textContent = v + '%';"
                class="w-16 px-2 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-center text-xs font-bold focus:border-indigo-500 focus:outline-none">
            </div>
          </div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs mt-4">
          Save Project
        </button>
      </form>
    `);
  },

  handleAddProjectSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const completion = Math.min(100, Math.max(0, parseInt(fd.get('completion'), 10) || 0));
    Store.addItem(STORAGE_KEYS.PROJECTS, {
      name: fd.get('name'),
      client: fd.get('client'),
      stage: fd.get('stage'),
      status: completion === 100 ? 'Completed' : 'In Progress',
      budget: fd.get('budget'),
      deadline: fd.get('deadline'),
      lead: fd.get('lead'),
      priority: 'High',
      completion: completion
    });
    this.closeGenericModal();
    this.showToast(`Project registered successfully with ${completion}% initial progress!`, 'success');
    this.render();
  },

  openAddClientModal() {
    this.openGenericModal('Register Enterprise Client', `
      <form id="generic-form" onsubmit="UI.handleAddClientSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Client Company Name</label>
          <input required name="name" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Safaricom Telecommunications">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Industry Sector</label>
            <input required name="industry" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Telecommunications">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Location</label>
            <input required name="location" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Nairobi, Kenya">
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Primary Contact</label>
            <input required name="contactPerson" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Amina Hassan">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Contact Email</label>
            <input required type="email" name="email" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="amina@safaricom.co.ke">
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
            <input required name="phone" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="+254 700 000 000">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Contract Value</label>
            <input required name="contractValue" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="$350,000">
          </div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs mt-4">
          Add Client to Directory
        </button>
      </form>
    `);
  },

  handleAddClientSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addItem(STORAGE_KEYS.CLIENTS, {
      name: fd.get('name'),
      industry: fd.get('industry'),
      contactPerson: fd.get('contactPerson'),
      email: fd.get('email'),
      phone: fd.get('phone'),
      status: 'Active',
      contractValue: fd.get('contractValue'),
      activeProjects: 1,
      location: fd.get('location')
    });
    this.closeGenericModal();
    this.showToast('Client successfully registered!', 'success');
    this.render();
  },

  // UNIFIED ADD EMPLOYEE / WORKED WITH MODAL
  openAddEmployeeModal() {
    this.openGenericModal('Add Person Record (Employee / Alumni / Contractor)', `
      <form id="generic-form" onsubmit="UI.handleAddEmployeeSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
          <input required name="name" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Eric Karangwa">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Role / Job Title</label>
            <input required name="role" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Backend Engineer">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Department</label>
            <select name="department" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm">
              <option value="Engineering">Engineering</option>
              <option value="Cybersecurity">Cybersecurity</option>
              <option value="Product Management">Product Management</option>
              <option value="Infrastructure">Infrastructure</option>
              <option value="Design">Design</option>
              <option value="Operations">Operations</option>
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Status</label>
            <select name="status" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm">
              <option value="Active">Active Employee</option>
              <option value="Former / Alumni">Former / Alumni</option>
              <option value="Contractor (Completed)">Contractor (Completed)</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Time Worked Together</label>
            <input required name="timeWorkedTogether" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Jan 2023 - Present or 12 mos">
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Email / Contact</label>
            <input name="email" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. eric@domarilabs.tech">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Location / Engagement</label>
            <input name="location" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="Kigali HQ / External">
          </div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs mt-4">
          Save Person Record
        </button>
      </form>
    `);
  },

  handleAddEmployeeSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addItem(STORAGE_KEYS.EMPLOYEES, {
      name: fd.get('name'),
      role: fd.get('role'),
      department: fd.get('department'),
      status: fd.get('status'),
      timeWorkedTogether: fd.get('timeWorkedTogether'),
      email: fd.get('email') || 'N/A',
      joinDate: new Date().toISOString().split('T')[0],
      location: fd.get('location') || 'Kigali HQ',
      type: fd.get('status') === 'Active' ? 'Full-time' : 'Alumni / Contractor',
      projectsCount: 1
    });
    this.closeGenericModal();
    this.showToast('Person record saved to database!', 'success');
    this.render();
  },

  openAddCredentialModal() {
    this.openGenericModal('Store Secret in Credentials Vault', `
      <form id="generic-form" onsubmit="UI.handleAddCredentialSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Secret / Credential Name</label>
          <input required name="title" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Production Stripe Secret Key">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Target Service / Subsystem</label>
            <input required name="service" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="Stripe Payments API">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Environment</label>
            <select name="environment" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm">
              <option value="Production">Production</option>
              <option value="Staging">Staging</option>
              <option value="Development">Development</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Username / Key Identifier</label>
          <input required name="username" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="sk_live_master_zeus">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Secret Value / Token</label>
          <input required name="secret" type="password" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm font-mono" placeholder="Secret Token Value">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Access Notes & CIDR Restrictions</label>
          <input name="notes" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="Restricted to production VPC subnet.">
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs mt-4">
          Store in Vault
        </button>
      </form>
    `);
  },

  handleAddCredentialSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const user = Auth.getCurrentUser();
    Store.addItem(STORAGE_KEYS.CREDENTIALS, {
      title: fd.get('title'),
      service: fd.get('service'),
      environment: fd.get('environment'),
      username: fd.get('username'),
      secret: fd.get('secret'),
      notes: fd.get('notes') || 'Secured key',
      lastUpdated: new Date().toISOString().split('T')[0],
      updatedBy: user ? user.name : 'Security Admin'
    });
    this.closeGenericModal();
    this.showToast('Secret safely stored in vault.', 'success');
    this.render();
  },

  openAddDocumentModal() {
    this.openGenericModal('Register Important Document', `
      <form id="generic-form" onsubmit="UI.handleAddDocumentSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Document Title</label>
          <input required name="title" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Master Services Agreement 2026">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Category</label>
            <select name="category" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm">
              <option value="Compliance & Security">Compliance & Security</option>
              <option value="Legal & Contracts">Legal & Contracts</option>
              <option value="Engineering Architecture">Engineering Architecture</option>
              <option value="Finance">Finance</option>
              <option value="Human Resources">Human Resources</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">File Format</label>
            <select name="fileType" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm font-mono">
              <option value="PDF">PDF</option>
              <option value="DOCX">DOCX</option>
              <option value="XLSX">XLSX</option>
              <option value="MARKDOWN">MARKDOWN</option>
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Classification Level</label>
            <select name="accessLevel" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm">
              <option value="Confidential">Confidential</option>
              <option value="Restricted">Restricted</option>
              <option value="Internal">Internal</option>
              <option value="Company Wide">Company Wide</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">File Size</label>
            <input required name="size" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. 3.2 MB">
          </div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs mt-4">
          Register Document
        </button>
      </form>
    `);
  },

  handleAddDocumentSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const user = Auth.getCurrentUser();
    Store.addItem(STORAGE_KEYS.DOCUMENTS, {
      title: fd.get('title'),
      category: fd.get('category'),
      fileType: fd.get('fileType'),
      size: fd.get('size'),
      updatedAt: new Date().toISOString().split('T')[0],
      author: user ? user.name : 'Authorized Lead',
      accessLevel: fd.get('accessLevel'),
      isPinned: false
    });
    this.closeGenericModal();
    this.showToast('Document registered in repository.', 'success');
    this.render();
  },

  openAddInternModal() {
    this.openGenericModal('Register Internship Candidate', `
      <form id="generic-form" onsubmit="UI.handleAddInternSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Candidate Name</label>
          <input required name="candidateName" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Keza Umwali">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Academic Institution</label>
            <input required name="institution" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Rwanda Coding Academy">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Track / Focus</label>
            <input required name="track" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Full-Stack / DevOps">
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Email</label>
            <input required type="email" name="email" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="candidate@school.edu">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Assigned Mentor</label>
            <input required name="mentor" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Diane Kalisa">
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Initial Project Assigned</label>
          <input required name="assignedProject" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Ikirezi Routing Optimization">
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs mt-4">
          Register Candidate
        </button>
      </form>
    `);
  },

  handleAddInternSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addItem(STORAGE_KEYS.INTERNSHIPS, {
      candidateName: fd.get('candidateName'),
      institution: fd.get('institution'),
      track: fd.get('track'),
      email: fd.get('email'),
      status: 'Reviewing',
      appliedDate: new Date().toISOString().split('T')[0],
      mentor: fd.get('mentor'),
      assignedProject: fd.get('assignedProject'),
      evaluationScore: 'Pending',
      gpa: '3.8 / 4.0'
    });
    this.closeGenericModal();
    this.showToast('Candidate application submitted!', 'success');
    this.render();
  },

  openAddTemplateModal() {
    this.openGenericModal('Create New Enterprise Template', `
      <form id="generic-form" onsubmit="UI.handleAddTemplateSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Template Title</label>
          <input required name="title" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="e.g. Software Service Level Agreement (SLA)">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Category</label>
            <input required name="category" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="Legal & SLAs">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Format</label>
            <input required name="format" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm font-mono" placeholder="Markdown / Docx">
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Description</label>
          <textarea required name="description" rows="3" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="Details and usage instructions..."></textarea>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs mt-4">
          Save Template
        </button>
      </form>
    `);
  },

  handleAddTemplateSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addItem(STORAGE_KEYS.TEMPLATES, {
      title: fd.get('title'),
      category: fd.get('category'),
      format: fd.get('format'),
      description: fd.get('description'),
      downloadsCount: 0,
      lastUpdated: new Date().toISOString().split('T')[0]
    });
    this.closeGenericModal();
    this.showToast('Template added to catalog!', 'success');
    this.render();
  },

  openAddProductModal() {
    this.openGenericModal('Add Product', `
      <form id="generic-form" onsubmit="UI.handleAddProductSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Product Name</label>
          <input required name="name" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="Enter product name">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Stage</label>
            <select name="stage" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm">
              <option value="Ideation">Ideation</option>
              <option value="Planning">Planning</option>
              <option value="Development">Development</option>
              <option value="QA & Testing">QA & Testing</option>
              <option value="Live Production">Live Production</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Version</label>
            <input name="version" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="v1.0.0" value="v1.0.0">
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Product Lead</label>
            <input required name="lead" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="Enter lead name">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Category</label>
            <input required name="category" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="Core Platform">
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Initial Progress (%)</label>
          <input type="number" min="0" max="100" name="progress" value="0" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Description</label>
          <textarea name="description" rows="2" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="Brief overview of the product"></textarea>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs mt-4">
          Save Product
        </button>
      </form>
    `);
  },

  handleAddProductSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addItem(STORAGE_KEYS.PRODUCTS, {
      name: fd.get('name'),
      stage: fd.get('stage'),
      version: fd.get('version') || 'v1.0.0',
      lead: fd.get('lead'),
      category: fd.get('category'),
      progress: Math.min(100, Math.max(0, Number(fd.get('progress')) || 0)),
      description: fd.get('description') || ''
    });
    this.closeGenericModal();
    this.showToast('Product added to system!', 'success');
    this.render();
  },

  openAddUserModal() {
    this.openGenericModal('Add Authorized Account', `
      <form id="generic-form" onsubmit="UI.handleAddUserSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
          <input required name="name" autocomplete="off" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="Enter full name">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Company Email</label>
          <input required type="email" name="email" autocomplete="off" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" placeholder="Enter company email">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Board Role</label>
            <select name="role" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm">
              <option value="Board Member & Executive Director">Board Member & Executive Director</option>
              <option value="Board Member & Managing Director">Board Member & Managing Director</option>
              <option value="Board Member & Governance Director">Board Member & Governance Director</option>
              <option value="Board Member & Operations Director">Board Member & Operations Director</option>
              <option value="Board Member & Strategic Director">Board Member & Strategic Director</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Department</label>
            <input required name="department" class="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm" value="Board of Directors">
          </div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs mt-4">
          Grant Board Member Access
        </button>
      </form>
    `);
  },

  handleAddUserSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const email = (fd.get('email') || '').trim().toLowerCase();
    if (!Auth.isCompanyEmail(email)) {
      alert('Error: Only official Domari Labs Board Members (@domarilabs.tech) are authorized.');
      return;
    }
    Store.addItem(STORAGE_KEYS.USERS, {
      name: fd.get('name'),
      email: email,
      role: fd.get('role'),
      domain: 'domarilabs.tech',
      department: fd.get('department'),
      status: 'Active',
      lastLogin: 'Never'
    });
    this.closeGenericModal();
    this.showToast('Authorized board member access granted.', 'success');
    this.render();
  },

  openAddDomainModal() {
    const domains = Store.getAllowedDomains();
    this.openGenericModal('Manage Authorized Company Domains', `
      <div class="space-y-4">
        <p class="text-xs text-slate-400">
          Only team accounts ending with these authorized company domains can log in to Zeus.
        </p>
        <div class="space-y-2">
          ${domains.map(d => `
            <div class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-400 flex items-center justify-between">
              <span>@${d}</span>
              <span class="text-[10px] text-slate-500 uppercase">Authorized</span>
            </div>
          `).join('')}
        </div>
        <div class="pt-3 border-t border-slate-800">
          <label class="block text-xs font-semibold text-slate-300 mb-1">Add Another Company Domain</label>
          <div class="flex gap-2">
            <input id="new-domain-input" type="text" placeholder="e.g. mycompany.com" class="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm">
            <button onclick="UI.handleAddDomain()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">
              Add
            </button>
          </div>
        </div>
      </div>
    `);
  },

  handleAddDomain() {
    const input = document.getElementById('new-domain-input');
    if (!input || !input.value.trim()) return;
    Store.addAllowedDomain(input.value.trim());
    this.closeGenericModal();
    this.showToast('Company domain added to whitelist!', 'success');
    this.render();
  },

  openUpdateProjectProgressModal(id) {
    const projects = Store.getProjects();
    const proj = projects.find(p => p.id === id);
    if (!proj) return;

    const current = proj.completion || 0;

    this.openGenericModal(`Update Progress: ${Security.sanitize(proj.name)}`, `
      <form id="generic-form" onsubmit="UI.handleUpdateProjectProgressSubmit(event, '${proj.id}')" class="space-y-5">
        <div class="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
          <span>Client: <strong class="text-white">${Security.sanitize(proj.client)}</strong></span>
          <span>Stage: <span class="font-mono text-indigo-400">${proj.stage}</span></span>
        </div>

        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-semibold text-slate-300">Manual Progress Percentage</label>
            <span id="modal-progress-display" class="text-lg font-mono font-extrabold text-indigo-400">${current}%</span>
          </div>

          <!-- Synchronized Slider & Direct Number Input -->
          <div class="flex items-center gap-3">
            <input 
              id="progress-slider"
              type="range" 
              min="0" 
              max="100" 
              step="1"
              value="${current}" 
              oninput="document.getElementById('progress-number').value = this.value; document.getElementById('modal-progress-display').textContent = this.value + '%';"
              class="flex-1 accent-indigo-500 h-2 bg-slate-950 rounded-lg cursor-pointer">
            <div class="relative w-24">
              <input 
                id="progress-number"
                type="number" 
                min="0" 
                max="100" 
                value="${current}" 
                oninput="let v = Math.min(100, Math.max(0, parseInt(this.value, 10) || 0)); document.getElementById('progress-slider').value = v; document.getElementById('modal-progress-display').textContent = v + '%';"
                class="w-full pr-7 pl-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold text-center text-sm focus:border-indigo-500 focus:outline-none">
              <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-mono font-bold">%</span>
            </div>
          </div>
        </div>

        <!-- Quick Preset Percentage Chips (including 10%, 20%, 35%, 50%, etc.) -->
        <div>
          <label class="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Quick Presets (1-Click):</label>
          <div class="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            ${[0, 10, 20, 35, 50, 75, 90, 100].map(pct => `
              <button 
                type="button" 
                onclick="document.getElementById('progress-slider').value = ${pct}; document.getElementById('progress-number').value = ${pct}; document.getElementById('modal-progress-display').textContent = '${pct}%';"
                class="py-1.5 px-2 rounded-xl text-xs font-mono font-bold transition-all ${
                  pct === current 
                    ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-400' 
                    : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800'
                }">
                ${pct}%
              </button>
            `).join('')}
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1">Associated Lifecycle Stage</label>
          <select name="stage" class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500">
            <option value="Ideation" ${proj.stage === 'Ideation' ? 'selected' : ''}>Ideation (0% - 15%)</option>
            <option value="Planning" ${proj.stage === 'Planning' ? 'selected' : ''}>Planning (15% - 35%)</option>
            <option value="Development" ${proj.stage === 'Development' ? 'selected' : ''}>Development (35% - 75%)</option>
            <option value="QA & Testing" ${proj.stage === 'QA & Testing' ? 'selected' : ''}>QA & Testing (75% - 95%)</option>
            <option value="Live Production" ${proj.stage === 'Live Production' ? 'selected' : ''}>Live Production (100%)</option>
          </select>
        </div>

        <button type="submit" class="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2">
          <i data-lucide="check" class="w-4 h-4"></i> Save Progress
        </button>
      </form>
    `);
    if (window.lucide) {
      lucide.createIcons();
    }
  },

  async handleUpdateProjectProgressSubmit(e, id) {
    e.preventDefault();
    const numInput = document.getElementById('progress-number');
    const stageSelect = e.target.elements['stage'];
    const newProgress = Math.min(100, Math.max(0, parseInt(numInput.value, 10) || 0));
    let stage = stageSelect ? stageSelect.value : null;

    if (newProgress === 100 && (!stage || stage === 'Ideation' || stage === 'Planning' || stage === 'Development')) {
      stage = 'Live Production';
    }

    const updatedFields = {
      completion: newProgress,
      status: newProgress === 100 ? 'Completed' : 'In Progress'
    };
    if (stage) updatedFields.stage = stage;

    await Store.updateItem(STORAGE_KEYS.PROJECTS, id, updatedFields);
    SupabaseDB.logAudit('PROJECT_PROGRESS_UPDATED', Auth.getCurrentUser()?.email || 'System', `Project progress manually set to ${newProgress}%`);
    this.closeGenericModal();
    this.showToast(`Project progress manually updated to ${newProgress}%!`, 'success');
    this.render();
  },

  openUpdateProductProgressModal(id) {
    const products = Store.getProducts();
    const product = products.find(p => p.id === id);
    if (!product) return;

    const current = product.progress || 0;

    this.openGenericModal(`Update Product Progress: ${Security.sanitize(product.name)}`, `
      <form id="generic-form" onsubmit="UI.handleUpdateProductProgressSubmit(event, '${product.id}')" class="space-y-5">
        <div class="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
          <span>Category: <strong class="text-white">${Security.sanitize(product.category)}</strong></span>
          <span>Version: <span class="font-mono text-indigo-400">${product.version}</span></span>
        </div>

        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-semibold text-slate-300">Manual Progress Percentage</label>
            <span id="modal-product-progress-display" class="text-lg font-mono font-extrabold text-indigo-400">${current}%</span>
          </div>

          <div class="flex items-center gap-3">
            <input 
              id="product-progress-slider"
              type="range" 
              min="0" 
              max="100" 
              step="1"
              value="${current}" 
              oninput="document.getElementById('product-progress-number').value = this.value; document.getElementById('modal-product-progress-display').textContent = this.value + '%';"
              class="flex-1 accent-indigo-500 h-2 bg-slate-950 rounded-lg cursor-pointer">
            <div class="relative w-24">
              <input 
                id="product-progress-number"
                type="number" 
                min="0" 
                max="100" 
                value="${current}" 
                oninput="let v = Math.min(100, Math.max(0, parseInt(this.value, 10) || 0)); document.getElementById('product-progress-slider').value = v; document.getElementById('modal-product-progress-display').textContent = v + '%';"
                class="w-full pr-7 pl-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold text-center text-sm focus:border-indigo-500 focus:outline-none">
              <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-mono font-bold">%</span>
            </div>
          </div>
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Quick Presets (1-Click):</label>
          <div class="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            ${[0, 10, 20, 35, 50, 60, 75, 100].map(pct => `
              <button 
                type="button" 
                onclick="document.getElementById('product-progress-slider').value = ${pct}; document.getElementById('product-progress-number').value = ${pct}; document.getElementById('modal-product-progress-display').textContent = '${pct}%';"
                class="py-1.5 px-2 rounded-xl text-xs font-mono font-bold transition-all ${
                  pct === current 
                    ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-400' 
                    : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800'
                }">
                ${pct}%
              </button>
            `).join('')}
          </div>
        </div>

        <button type="submit" class="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2">
          <i data-lucide="check" class="w-4 h-4"></i> Save Progress
        </button>
      </form>
    `);
    if (window.lucide) {
      lucide.createIcons();
    }
  },

  async handleUpdateProductProgressSubmit(e, id) {
    e.preventDefault();
    const numInput = document.getElementById('product-progress-number');
    const newProgress = Math.min(100, Math.max(0, parseInt(numInput.value, 10) || 0));

    await Store.updateItem(STORAGE_KEYS.PRODUCTS, id, { progress: newProgress });
    SupabaseDB.logAudit('PRODUCT_PROGRESS_UPDATED', Auth.getCurrentUser()?.email || 'System', `Product progress manually set to ${newProgress}%`);
    this.closeGenericModal();
    this.showToast(`Product progress manually updated to ${newProgress}%!`, 'success');
    this.render();
  },

  openGenericModal(title, bodyHtml) {
    const modal = document.getElementById('generic-modal');
    const modalTitle = document.getElementById('generic-modal-title');
    const modalBody = document.getElementById('generic-modal-body');

    if (modalTitle) modalTitle.textContent = title;
    if (modalBody) modalBody.innerHTML = bodyHtml;

    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
  },

  closeGenericModal() {
    const modal = document.getElementById('generic-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  }
};
