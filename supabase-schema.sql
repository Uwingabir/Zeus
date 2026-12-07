-- ==============================================================================
-- ZEUS ENTERPRISE OPERATIONS PLATFORM - SUPABASE POSTGRESQL SCHEMA
-- ==============================================================================
-- Run this script once in your Supabase Dashboard -> SQL Editor -> New Query
-- Matches every table, column name, and ID format used by the ZEUS Next.js app.
-- Starts clean with zero demo records so all data is added from the system UI.
-- ==============================================================================

-- 1. COMPANY DOMAINS (used for connection verification & governance)
CREATE TABLE IF NOT EXISTS public.company_domains (
  id TEXT PRIMARY KEY DEFAULT ('dom-' || extract(epoch from now())::bigint::text),
  domain TEXT UNIQUE NOT NULL,
  company_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.company_domains (id, domain, company_name)
VALUES ('dom-domarilabs', 'domarilabs.tech', 'Domari Labs')
ON CONFLICT (domain) DO NOTHING;

-- 2. USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL,
  domain TEXT NOT NULL DEFAULT 'domarilabs.tech',
  department TEXT DEFAULT 'General',
  status TEXT DEFAULT 'Active',
  "lastLogin" TEXT,
  "passwordHash" TEXT,
  avatar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. PROJECTS TABLE
CREATE TABLE IF NOT EXISTS public.projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  client TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'Ideation',
  status TEXT NOT NULL DEFAULT 'In Progress',
  budget TEXT,
  deadline TEXT,
  lead TEXT,
  priority TEXT DEFAULT 'Medium',
  completion INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'Planning',
  progress INTEGER DEFAULT 0,
  lead TEXT,
  category TEXT,
  version TEXT DEFAULT 'v1.0.0',
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. CLIENTS TABLE
CREATE TABLE IF NOT EXISTS public.clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  industry TEXT,
  "contactPerson" TEXT,
  email TEXT,
  phone TEXT,
  status TEXT DEFAULT 'Active',
  "contractValue" TEXT,
  "activeProjects" INTEGER DEFAULT 1,
  location TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. EMPLOYEES & ALUMNI TABLE
CREATE TABLE IF NOT EXISTS public.employees (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT,
  email TEXT,
  status TEXT NOT NULL DEFAULT 'Active',
  "timeWorkedTogether" TEXT NOT NULL,
  "joinDate" TEXT,
  location TEXT,
  type TEXT,
  "projectsCount" INTEGER DEFAULT 0,
  "performanceScore" TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. IMPORTANT DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS public.documents (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT,
  "fileType" TEXT,
  size TEXT,
  "accessLevel" TEXT DEFAULT 'Internal',
  author TEXT,
  "isPinned" BOOLEAN DEFAULT FALSE,
  "updatedAt" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. TEMPLATES TABLE
CREATE TABLE IF NOT EXISTS public.templates (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT,
  format TEXT,
  "downloadsCount" INTEGER DEFAULT 0,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. INTERNSHIPS TABLE
CREATE TABLE IF NOT EXISTS public.internships (
  id TEXT PRIMARY KEY,
  "candidateName" TEXT NOT NULL,
  email TEXT,
  institution TEXT,
  track TEXT,
  "appliedDate" TEXT,
  status TEXT DEFAULT 'Reviewing',
  mentor TEXT,
  "assignedProject" TEXT,
  "evaluationScore" TEXT,
  gpa TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. CREDENTIALS VAULT TABLE
CREATE TABLE IF NOT EXISTS public.credentials (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  service TEXT,
  environment TEXT DEFAULT 'Production',
  username TEXT,
  "encryptedSecret" TEXT NOT NULL,
  notes TEXT,
  "lastUpdated" TEXT,
  "updatedBy" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. SECURITY AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  user_email TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.company_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'company_domains', 'users', 'projects', 'products', 'clients',
    'employees', 'documents', 'templates', 'internships', 'credentials', 'audit_logs'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "zeus_app_access_%I" ON public.%I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "zeus_app_access_%I" ON public.%I FOR ALL TO anon, authenticated USING (true) WITH CHECK (true)',
      tbl, tbl
    );
  END LOOP;
END $$;
