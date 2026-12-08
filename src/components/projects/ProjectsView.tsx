'use client';

import React, { useState, useMemo } from 'react';
import {
  FolderKanban,
  Plus,
  Download,
  Search,
  Filter,
  Sliders,
  ChevronRight,
  Trash2,
  Edit3,
  DollarSign,
  Calendar,
} from 'lucide-react';
import { Project } from '@/types';

interface ProjectsViewProps {
  projects: Project[];
  onOpenAddModal: () => void;
  onEditProject: (project: Project) => void;
  onOpenUpdateProgress: (project: Project) => void;
  onAdvanceStage: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  onOpenAddModal,
  onEditProject,
  onOpenUpdateProgress,
  onAdvanceStage,
  onDeleteProject,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStage, setSelectedStage] = useState<string>('All');

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.lead.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStage = selectedStage === 'All' || project.stage === selectedStage;
      return matchesSearch && matchesStage;
    });
  }, [projects, searchTerm, selectedStage]);

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Client', 'Stage', 'Status', 'Budget', 'Deadline', 'Lead', 'Priority', 'Completion %'];
    const rows = filteredProjects.map((p) => [
      p.id,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.client.replace(/"/g, '""')}"`,
      p.stage,
      p.status,
      `"${p.budget}"`,
      `"${p.deadline}"`,
      `"${p.lead}"`,
      p.priority,
      p.completion,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `zeus_projects_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStageBadge = (stage: Project['stage']) => {
    switch (stage) {
      case 'Live Production':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'QA & Testing':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
      case 'Development':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'Planning':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Ideation':
      default:
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <FolderKanban className="w-6 h-6 text-indigo-400" /> Strategic Project Initiatives
          </h2>
          <p className="text-xs text-slate-400">
            {projects.length} initiatives tracked • Direct manual progress overrides and stage pipeline control
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={onOpenAddModal}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all transform hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" /> New Project
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="p-4 rounded-3xl card-premium flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search projects, clients, leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {['All', 'Ideation', 'Planning', 'Development', 'QA & Testing', 'Live Production'].map((stage) => {
            const isSelected = selectedStage === stage;
            return (
              <button
                key={stage}
                onClick={() => setSelectedStage(stage)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {stage}
              </button>
            );
          })}
        </div>
      </div>

      {/* Projects Table Card */}
      <div className="rounded-3xl card-premium border border-slate-800/80 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-900/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-4 px-5">Initiative / Client</th>
                <th className="py-4 px-4">Stage</th>
                <th className="py-4 px-4">Progress (Manual / Preset)</th>
                <th className="py-4 px-4">Budget / Timeline</th>
                <th className="py-4 px-4">Lead</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-xs">
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No projects found matching the filter criteria.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-slate-800/30 transition-colors group">
                    {/* Initiative & Client */}
                    <td className="py-4 px-5">
                      <div className="font-bold text-white text-sm group-hover:text-indigo-400 transition-colors">
                        {project.name}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="text-indigo-300 font-medium">{project.client}</span>
                        <span>•</span>
                        <span className="text-slate-500 text-[11px]">Priority: {project.priority}</span>
                      </div>
                    </td>

                    {/* Stage */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${getStageBadge(project.stage)}`}>
                        {project.stage}
                      </span>
                    </td>

                    {/* Progress with clickable manual update */}
                    <td className="py-4 px-4">
                      <div className="space-y-1.5 min-w-[150px]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-white">{project.completion}%</span>
                          <button
                            onClick={() => onOpenUpdateProgress(project)}
                            className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5 hover:underline"
                            title="Update progress manually (e.g. 10%, 20%)"
                          >
                            <Sliders className="w-3 h-3" /> Update %
                          </button>
                        </div>
                        <div
                          onClick={() => onOpenUpdateProgress(project)}
                          className="w-full bg-slate-800 rounded-full h-2 cursor-pointer overflow-hidden border border-slate-700/40 hover:border-indigo-500 transition-colors"
                          title="Click to manually update progress"
                        >
                          <div
                            className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-full rounded-full transition-all duration-300"
                            style={{ width: `${project.completion}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Budget / Timeline */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="text-white font-semibold flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                        {project.budget}
                      </div>
                      <div className="text-slate-400 text-[11px] flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        {project.deadline}
                      </div>
                    </td>

                    {/* Lead */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="text-slate-300 font-medium">{project.lead}</div>
                      <div className="text-[11px] text-slate-500">{project.status}</div>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onEditProject(project)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600/30 border border-slate-700/60 hover:border-blue-500/50 text-slate-300 hover:text-blue-300 transition-all"
                          title="Edit Project Details"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onOpenUpdateProgress(project)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600/30 border border-slate-700/60 hover:border-indigo-500/50 text-slate-300 hover:text-indigo-300 transition-all"
                          title="Manual Progress & Stage Editor"
                        >
                          <Sliders className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onAdvanceStage(project.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600/30 border border-slate-700/60 hover:border-emerald-500/50 text-slate-300 hover:text-emerald-300 transition-all"
                          title="Advance to Next Stage"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteProject(project.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 border border-slate-700/60 hover:border-rose-500/50 text-slate-400 hover:text-rose-400 transition-all"
                          title="Delete Project"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

