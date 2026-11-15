'use client';

import React from 'react';
import {
  FolderKanban,
  Building2,
  Users,
  ShieldCheck,
  ShieldAlert,
  TrendingUp,
  LineChart,
  PieChart,
  Layers,
  ArrowRight,
  Edit3,
} from 'lucide-react';
import { Client, CredentialItem, Employee, Product, Project, ViewType } from '@/types';
import { Security } from '@/lib/security';
import { PortfolioChart } from './PortfolioChart';
import { PipelinePieChart } from './PipelinePieChart';

interface DashboardViewProps {
  projects: Project[];
  clients: Client[];
  employees: Employee[];
  products: Product[];
  credentials: CredentialItem[];
  onNavigate: (view: ViewType) => void;
  onOpenUpdateProductProgress: (productId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  projects,
  clients,
  employees,
  products,
  credentials,
  onNavigate,
  onOpenUpdateProductProgress,
}) => {
  const isVaultUnlocked = Security.isUnlocked();
  const activeEmployees = employees.filter((e) => e.status === 'Active').length;
  const pastEmployees = employees.length - activeEmployees;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. TOP EXECUTIVE TELEMETRY KPI METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 rounded-3xl card-premium">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Projects
            </span>
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-400">
              <FolderKanban className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{projects.length}</span>
            <span className="text-xs font-semibold text-emerald-400 flex items-center bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
              <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> +18% MoM
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2.5">Across Domari, Ikirezi & FraudShield</p>
        </div>

        {/* Metric 2 */}
        <div className="p-5 rounded-3xl card-premium">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Enterprise Clients
            </span>
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-400">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{clients.length}</span>
            <span className="text-xs font-semibold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md">
              Tier-1 Institutional
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2.5">Telecom, Banking & Utilities</p>
        </div>

        {/* Metric 3 */}
        <div className="p-5 rounded-3xl card-premium">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Unified Workforce
            </span>
            <div className="p-2.5 rounded-2xl bg-blue-500/10 text-blue-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{employees.length}</span>
            <span className="text-xs font-semibold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
              {activeEmployees} Active • {pastEmployees} Alumni/Past
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2.5">Unified staff & historical collaborators</p>
        </div>

        {/* Metric 4 */}
        <div className="p-5 rounded-3xl card-premium">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Security Vault
            </span>
            <div
              className={`p-2.5 rounded-2xl ${
                isVaultUnlocked ? 'bg-emerald-500/10 text-emerald-400' : 'bg-purple-500/10 text-purple-400'
              }`}
            >
              {isVaultUnlocked ? (
                <ShieldCheck className="w-5 h-5" />
              ) : (
                <ShieldAlert className="w-5 h-5" />
              )}
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{credentials.length}</span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${
                isVaultUnlocked
                  ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                  : 'text-purple-400 bg-purple-500/10 border-purple-500/20'
              }`}
            >
              {isVaultUnlocked ? 'Vault Cleared' : 'AES-256 Protected'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2.5">KMS, Database & Root keys</p>
        </div>
      </div>

      {/* 2. INTERACTIVE ANALYTICS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-3xl card-premium">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <LineChart className="w-4 h-4 text-indigo-400" />
                Portfolio Delivery & Financial Trajectory
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Contract values and delivery velocity across quarters</p>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
              Total Value: $1.43M
            </span>
          </div>
          <PortfolioChart />
        </div>

        <div className="p-6 rounded-3xl card-premium flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <PieChart className="w-4 h-4 text-purple-400" />
                Pipeline Stage Breakdown
              </h3>
            </div>
            <PipelinePieChart projects={projects} />
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 pt-3 border-t border-slate-800">
            <div><strong className="text-white">4</strong> In Production</div>
            <div><strong className="text-white">5</strong> Under Review</div>
          </div>
        </div>
      </div>

      {/* 3. PRODUCTS AND PIPELINE STAGES WITH MANUAL PROGRESS EDITING */}
      <div className="p-6 rounded-3xl card-premium">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              Products & Pipeline Stages
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Lifecycle track across Ideation, Planning, Development, QA, and Live Production
            </p>
          </div>
          <button
            onClick={() => onNavigate('projects')}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            <span>View All Projects</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/30 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h4 className="font-bold text-sm text-slate-100">{product.name}</h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                    {product.version}
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2 mb-4">{product.description}</p>
              </div>

              <div>
                <div
                  onClick={() => onOpenUpdateProductProgress(product.id)}
                  className="cursor-pointer group p-1.5 -mx-1.5 rounded-xl hover:bg-slate-800/60 transition-colors"
                  title="Click to manually update progress (e.g. 10%, 20%)"
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-indigo-400 flex items-center gap-1.5">
                      <span className="status-dot status-dot-indigo" />
                      {product.stage}
                    </span>
                    <span className="text-slate-400 font-mono group-hover:text-indigo-400 transition-colors flex items-center gap-1">
                      {product.progress}%
                      <Edit3 className="w-2.5 h-2.5 text-slate-500 group-hover:text-indigo-400 opacity-60 group-hover:opacity-100" />
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden ring-1 ring-slate-700/40">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-1.5 rounded-full transition-all"
                      style={{ width: `${product.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
                  <span>Lead: <strong className="text-slate-300">{product.lead}</strong></span>
                  <span className="text-slate-500">{product.category}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

