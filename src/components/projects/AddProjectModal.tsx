'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Save, FolderKanban } from 'lucide-react';
import { Project, Client } from '@/types';

interface AddProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  initialData?: Project | null;
  onSaveProject: (project: Project, isEdit: boolean) => void;
}

export const AddProjectModal: React.FC<AddProjectModalProps> = ({
  isOpen,
  onClose,
  clients,
  initialData,
  onSaveProject,
}) => {
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [stage, setStage] = useState<Project['stage']>('Ideation');
  const [status, setStatus] = useState<Project['status']>('In Progress');
  const [priority, setPriority] = useState<Project['priority']>('Medium');
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [lead, setLead] = useState('');
  const [completion, setCompletion] = useState(0);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setName(initialData.name || '');
        setClient(initialData.client || 'Internal');
        setStage(initialData.stage || 'Ideation');
        setStatus(initialData.status || 'In Progress');
        setPriority(initialData.priority || 'Medium');
        setBudget(initialData.budget || '');
        setDeadline(initialData.deadline || '');
        setLead(initialData.lead || '');
        setCompletion(initialData.completion ?? 0);
      } else {
        setName('');
        setClient(clients[0]?.name || 'Internal');
        setStage('Ideation');
        setStatus('In Progress');
        setPriority('Medium');
        setBudget('');
        setDeadline('');
        setLead('');
        setCompletion(0);
      }
    }
  }, [isOpen, initialData, clients]);

  if (!isOpen) return null;

  const isEdit = Boolean(initialData);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const project: Project = {
      id: initialData?.id || `proj_${Date.now()}`,
      name: name.trim(),
      client: client.trim() || 'Internal',
      stage,
      status,
      priority,
      budget: budget.trim() || '$0',
      deadline: deadline.trim() || 'TBD',
      lead: lead.trim() || 'Unassigned',
      completion,
      created_at: initialData?.created_at || new Date().toISOString(),
    };

    onSaveProject(project, isEdit);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-3xl card-premium border border-slate-700/60 shadow-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isEdit ? 'Edit Project' : 'Create New Project'}
              </h3>
              <p className="text-xs text-slate-400">
                {isEdit ? 'Update project details and milestones' : 'Add an institutional or strategic initiative'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Project Initiative Name *
            </label>
            <input
              type="text"
              required
              placeholder="Enter project name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Client / Partner</label>
              <input
                type="text"
                list="zeus-clients-datalist"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="Select or type client name"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <datalist id="zeus-clients-datalist">
                {clients.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
                <option value="Internal R&D" />
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Project Lead</label>
              <input
                type="text"
                value={lead}
                onChange={(e) => setLead(e.target.value)}
                placeholder="Enter lead name"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Stage</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as Project['stage'])}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Ideation">Ideation</option>
                <option value="Planning">Planning</option>
                <option value="Development">Development</option>
                <option value="QA & Testing">QA & Testing</option>
                <option value="Live Production">Live Production</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Project['priority'])}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Project['status'])}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Budget Allocation</label>
              <input
                type="text"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. $50,000"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Target Timeline</label>
              <input
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="e.g. Q4 2026"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">Progress</span>
              <span className="text-sm font-bold text-indigo-400">{completion}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={completion}
              onChange={(e) => setCompletion(Number(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {[0, 10, 20, 50, 100].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCompletion(val)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                    completion === val
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  {val}%
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all"
            >
              {isEdit ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {isEdit ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
