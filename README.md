# ZEUS — Enterprise Operations & Intelligence Platform

**ZEUS** is an enterprise operations suite designed for centralized management of strategic projects, clients, workforce and alumni directories, corporate documentation, templates, internship pipelines, and cryptographic security vaults.

---

## ⚡ What's New & Upgraded

### 1. Official Domari Labs Board Member Governance
- **Strict Board Registry Enforcement**: Restricted exclusively to the official board members: *Athanase Abayo*, *Elyse Niyimenya*, *Mukarwema Alice*, *Caline Uwingabire*, and *Elissa*.
- **Role Specification on Sign Up**: When creating an account, users explicitly specify their designated company role (e.g., Executive Director, Managing Director, Operations Director, Governance Director, Strategic Director, CTO, CEO, or custom title).
- **Domain Format**: Standardized on `@domarilabs.tech`. No outside or unauthorized emails are permitted.
- **Dual-Verification Authentication**: Pre-configured with official board passwords (`Domari2003?.`, fallback `Bushe1957?.` for Athanase Abayo) alongside self-serve board account activation.
- **Strong Password Defense**: Enforces minimum 8 characters with required alphanumeric complexity.

### 2. Real Cloud Database (Supabase PostgreSQL Integration)
- Connects directly to **Supabase** for real-time cloud data storage:
  - All projects, clients, employees, documents, templates, internships, and users are stored in real PostgreSQL tables.
  - Automatic synchronization with offline-resilient local cache.
  - Complete SQL database schema provided in [`supabase-schema.sql`](file:///c:/Users/calin/OneDrive/Desktop/ZEUS/zeus/supabase-schema.sql) with Row Level Security (RLS) policies.
  - One-click configuration via the **"Database Cloud"** modal in the top header.

### 3. Unified Employees & Alumni Register
- Consolidated the previous separate "Employees we worked with" section directly into the **Employees & Alumni** register.
- Tracks:
  - **Status**: *Active*, *Former / Alumni*, *Contractor (Completed)*
  - **Time Worked Together**: Exact tenure (e.g. *Jan 2023 - Present*, *Jan 2024 - Dec 2024 (12 mos)*)
  - Quick filter pills: `[All Statuses] [Active] [Former / Alumni] [Contractor (Completed)]`

### 4. Enterprise-Grade Security Hardening
- **Anti-Brute Force Protection**: Automatic 60-second cooldown lockout after 5 failed login attempts or 3 failed PIN attempts.
- **AES-GCM 256-bit Vault Encryption**: Sensitive keys and credentials in the vault are encrypted using browser-native Web Crypto API derived with PBKDF2.
- **XSS Sanitization**: User inputs are sanitized prior to DOM insertion to prevent script injection.
- **Audit Logging**: All security-critical events (logins, vault access, secret copying) are recorded in security audit logs.
- **Inactivity Auto-Lock**: Credentials vault auto-locks after 15 minutes of inactivity.

### 5. Removed Demo Data Resets
- Cleaned up demo reset buttons from the interface for a genuine production operational feel.

### 6. Manual Progress Tracking (10%, 20%, Custom %)
- **Interactive Progress Controls**: Projects and Products progress percentages can now be manually adjusted anytime by clicking the progress bar or the `%` button.
- **1-Click Quick Presets**: Instant chips for `0%`, `10%`, `20%`, `35%`, `50%`, `75%`, `90%`, and `100%`.
- **Synchronized Slider & Direct Input**: Drag the slider or type any exact number (e.g. 10%, 20%) with automatic status synchronization.
- **Initial Progress Configuration**: Specify starting progress percentage directly when registering new projects.

---

## 🚀 Connecting Your Supabase Database

1. Create a free project at [https://supabase.com](https://supabase.com).
2. In the Supabase Dashboard, go to the **SQL Editor**, open [`supabase-schema.sql`](file:///c:/Users/calin/OneDrive/Desktop/ZEUS/zeus/supabase-schema.sql), and click **Run**.
3. Open ZEUS, click the **"Database Cloud"** button in the top header, and paste your:
   - **Project URL** (e.g. `https://xyzcompany.supabase.co`)
   - **Anon Public API Key**
4. Click **Test & Save Connection** — all records will immediately synchronize live to your Supabase PostgreSQL cloud!

---

## 🔑 Authorized Board Members & Official Credentials

Authentication is strictly governed and whitelisted exclusively for **Domari Labs Board Members** (`@domarilabs.tech`):

| Board Member | Official Email | Board Role | Primary Password | Fallback Password |
|---|---|---|---|---|
| **Athanase Abayo** | `athanase@domarilabs.tech` | Executive Director | `Domari2003?.` | `Bushe1957?.` |
| **Elyse Niyimenya** | `elyse@domarilabs.tech` | Managing Director | `Domari2003?.` | — |
| **Mukarwema Alice** | `alice@domarilabs.tech` | Governance Director | `Domari2003?.` | — |
| **Caline Uwingabire** | `caline@domarilabs.tech` | Operations Director | `Domari2003?.` | — |
| **Elissa** | `elissa@domarilabs.tech` | Strategic Director | `Domari2003?.` | — |

> [!IMPORTANT]
> **Strict Governance Whitelist**: No outside accounts or unauthorized emails are permitted to register or sign in. All attempts from non-whitelisted addresses are immediately blocked with security audit logging.

- **Security Clearance PIN (for Credentials Vault)**: **`7799`** (or Master Key: `zeus2026`)
- **Command Palette Shortcut**: Press <kbd>Ctrl</kbd> + <kbd>K</kbd> to search and navigate instantly.

---

## 📁 Repository Structure

```
zeus/
├── index.html            # Main application interface and modal containers
├── supabase-schema.sql   # Complete Supabase PostgreSQL schema with RLS
├── css/
│   └── style.css         # Custom styles, glassmorphism, animations, and keypad
├── js/
│   ├── supabase.js       # Real-time Supabase database adapter and audit logger
│   ├── store.js          # Unified store with cloud sync and localStorage cache
│   ├── security.js       # AES-256 vault encryption, rate limiting, and sanitization
│   ├── auth.js           # Account creation, domain checks, and login rate limiting
│   ├── ui.js             # Table renderers, consolidated employees, and charts
│   └── app.js            # Lifecycle controller, command palette, and auth tab routing
├── start-zeus.bat        # One-click Windows launch script
└── README.md             # Documentation and operations guide
```

---
*Built with precision for ZEUS Enterprise.*
