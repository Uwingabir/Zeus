# ZEUS — Enterprise Operations & Intelligence Platform

**ZEUS** is an enterprise operations suite built on **Next.js 14 (App Router)**, **Tailwind CSS**, and **Supabase (PostgreSQL)**, designed for centralized management of strategic project initiatives, institutional clients, unified workforce and alumni directories, corporate governance documentation, operational templates, university internship pipelines, and hardware-grade cryptographic security vaults.

---

## 🚀 Modern Technology Architecture

- **Core Framework**: **Next.js 14.2+ (App Router)** with TypeScript for compile-time safety and server/client modularity.
- **Styling & UI Design**: **Tailwind CSS** with custom glassmorphism, responsive data grids, animated badges, and dark telemetry aesthetic.
- **Data Persistence**: **Supabase PostgreSQL** cloud synchronization with resilient offline-first local storage caching and comprehensive audit trails.
- **Data Visualization**: **Chart.js** & **react-chartjs-2** for multi-series pipeline forecasting and stage breakdown charts.
- **Cryptographic Security**: **Web Crypto API AES-GCM 256-bit** encryption with PBKDF2 key derivation for credentials vault and PIN access challenge.
- **Iconography**: **Lucide React** modern icons throughout all modules.

---

## ⚡ Key Enterprise Features

### 1. Official Domari Labs Board Member Governance
- **Strict Board Registry Enforcement**: Restricted exclusively to the 5 official board members: *Athanase Abayo*, *Elyse Niyimenya*, *Mukarwema Alice*, *Caline Uwingabire*, and *Elissa*.
- **Role in Company on Sign Up**: When creating an account, users explicitly specify their designated company role (e.g., Executive Chairman, CEO, CTO, COO, CISO, Strategic Director, or custom executive title).
- **Domain Standard**: Strictly enforced `@domarilabs.tech`. Outside or unauthorized emails are rejected immediately.
- **Dual-Verification Authentication**: Pre-configured with official board passwords (`Domari2003?.`, fallback `Bushe1957?.` for Athanase Abayo) alongside custom password support.
- **Anti-Brute Force Protection**: Automatic 60-second lockout after 5 failed login attempts or 3 failed PIN attempts.

### 2. Real Cloud Database (Supabase PostgreSQL Integration)
- Connects directly to **Supabase** for real-time cloud data storage:
  - Tables for `projects`, `products`, `clients`, `employees`, `documents`, `templates`, `internships`, `credentials`, and `audit_logs`.
  - Automatic synchronization with offline-resilient local cache.
  - Interactive **Supabase Cloud Sync** modal with built-in connection tester and ready-to-run SQL schema generator.

### 3. Unified Employees & Alumni Register
- Tracks active colleagues, alumni, and contractors:
  - **Status**: *Active*, *Former / Alumni*, *Contractor (Completed)*
  - **Time Worked Together**: Exact tenure (e.g. *2 years 4 months*, *1 year 8 months*)
  - Quick filter pills: `[All Statuses] [Active] [Former / Alumni] [Contractor (Completed)]`
  - Collaboration notes and project assignment history.

### 4. Interactive Manual Progress Controls (10%, 20%, Custom %)
- **Manual Progress Adjustments**: Projects and Products progress percentages can be manually adjusted anytime by clicking the progress bar or the `%` button.
- **1-Click Quick Presets**: Instant chips for `0%`, `10%`, `20%`, `35%`, `50%`, `75%`, `90%`, and `100%`.
- **Synchronized Slider & Direct Input**: Drag the slider or type any exact number (e.g. 10%, 20%) with automatic status synchronization.
- **Initial Progress Configuration**: Specify starting progress percentage directly when registering new initiatives.

### 5. Hardware-Grade KMS Credentials Vault
- AES-GCM 256-bit PBKDF2 encryption.
- Interactive numeric challenge keypad: PIN **`7799`** or Master Key **`zeus2026`**.
- Automatic session masking and copy-to-clipboard audit logging.

### 6. Command Palette
- Press <kbd>Ctrl</kbd> + <kbd>K</kbd> (or <kbd>Cmd</kbd> + <kbd>K</kbd>) to instantly jump to any section or trigger quick actions.

---

## 🔑 Authorized Board Members & Official Credentials

Authentication is strictly governed and whitelisted exclusively for **Domari Labs Board Members** (`@domarilabs.tech`):

| Board Member | Official Email | Board Role | Primary Password | Fallback Password |
|---|---|---|---|---|
| **Athanase Abayo** | `athanase@domarilabs.tech` | Executive Chairman | `Domari2003?.` | `Bushe1957?.` |
| **Elyse Niyimenya** | `elyse@domarilabs.tech` | Chief Executive Officer (CEO) | `Domari2003?.` | — |
| **Mukarwema Alice** | `alice@domarilabs.tech` | Chief Operating Officer (COO) | `Domari2003?.` | — |
| **Caline Uwingabire** | `caline@domarilabs.tech` | Chief Information Security Officer (CISO) | `Domari2003?.` | — |
| **Elissa** | `elissa@domarilabs.tech` | Strategic Director | `Domari2003?.` | — |

> [!IMPORTANT]
> **Strict Governance Whitelist**: No outside accounts or unauthorized emails are permitted to register or sign in. All attempts from non-whitelisted addresses are immediately blocked with security audit logging.

- **Security Clearance PIN (for Credentials Vault)**: **`7799`** (or Master Key: `zeus2026`)
- **Command Palette Shortcut**: Press <kbd>Ctrl</kbd> + <kbd>K</kbd> to search and navigate instantly.

---

## 📁 Repository Structure

```
zeus/
├── src/
│   ├── app/
│   │   ├── globals.css         # Tailwind directives, dark theme, and animations
│   │   ├── layout.tsx          # Root HTML layout with Inter typography
│   │   └── page.tsx            # Main application shell, state & active views
│   ├── components/
│   │   ├── auth/
│   │   │   └── AuthView.tsx    # Sign In & Account Creation with role selector
│   │   ├── clients/
│   │   │   ├── AddClientModal.tsx
│   │   │   └── ClientsView.tsx
│   │   ├── credentials/
│   │   │   ├── AddCredentialModal.tsx
│   │   │   ├── CredentialsView.tsx
│   │   │   └── SecurityPinModal.tsx
│   │   ├── dashboard/
│   │   │   ├── DashboardView.tsx
│   │   │   ├── PipelinePieChart.tsx
│   │   │   └── PortfolioChart.tsx
│   │   ├── documents/
│   │   │   └── DocumentsView.tsx
│   │   ├── employees/
│   │   │   ├── AddEmployeeModal.tsx
│   │   │   └── EmployeesView.tsx
│   │   ├── internships/
│   │   │   ├── AddCandidateModal.tsx
│   │   │   └── InternshipsView.tsx
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── modals/
│   │   │   ├── CommandPalette.tsx
│   │   │   ├── SupabaseModal.tsx
│   │   │   └── UpdateProgressModal.tsx
│   │   ├── projects/
│   │   │   ├── AddProjectModal.tsx
│   │   │   └── ProjectsView.tsx
│   │   ├── templates/
│   │   │   └── TemplatesView.tsx
│   │   ├── ui/
│   │   │   └── Toast.tsx
│   │   └── users/
│   │       ├── AddUserModal.tsx
│   │       └── UsersView.tsx
│   ├── lib/
│   │   ├── auth.ts             # Board whitelist, dual-passwords & rate limiter
│   │   ├── constants.ts        # Initial collections, domains & board members
│   │   ├── security.ts         # AES-GCM 256-bit PBKDF2 encryption & PIN logic
│   │   ├── store.ts            # LocalStorage & Supabase dual-sync state
│   │   └── supabase.ts         # Supabase client, queries & audit logging
│   └── types/
│       └── index.ts            # Unified TypeScript data model interfaces
├── next.config.mjs             # Next.js build configuration
├── package.json                # Modern package dependencies
├── postcss.config.js           # PostCSS Tailwind plugin configuration
├── start-zeus.bat              # One-click Windows launch script
├── tailwind.config.js          # Tailwind theme & color extensions
├── tsconfig.json               # TypeScript path alias (@/*) mapping
└── README.md                   # Platform documentation
```

---

## 💻 Running Locally

### Option 1: One-Click Launch (Windows)
Double-click [`start-zeus.bat`](file:///c:/Users/calin/OneDrive/Desktop/ZEUS/zeus/start-zeus.bat) to start the Next.js server and launch the browser automatically at `http://localhost:3000`.

### Option 2: Command Line
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Option 3: Production Build
```bash
npm run build
npm start
```

---
*Built with precision for ZEUS Enterprise OS.*
