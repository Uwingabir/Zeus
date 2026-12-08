'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Save, Users, Clock } from 'lucide-react';
import { Employee } from '@/types';

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Employee | null;
  onSaveEmployee: (emp: Employee, isEdit: boolean) => void;
}

export const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSaveEmployee,
}) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('Engineering & Cloud Architecture');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Employee['status']>('Active');
  const [timeWorkedTogether, setTimeWorkedTogether] = useState('');
  const [joinDate, setJoinDate] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('Full-Time');
  const [projectsCount, setProjectsCount] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setName(initialData.name || '');
        setRole(initialData.role || '');
        setDepartment(initialData.department || 'Engineering & Cloud Architecture');
        setEmail(initialData.email || '');
        setStatus(initialData.status || 'Active');
        setTimeWorkedTogether(initialData.timeWorkedTogether || '');
        setJoinDate(initialData.joinDate || '');
        setLocation(initialData.location || '');
        setType(initialData.type || 'Full-Time');
        setProjectsCount(initialData.projectsCount ?? 1);
        setNotes(initialData.notes || '');
      } else {
        setName('');
        setRole('');
        setDepartment('Engineering & Cloud Architecture');
        setEmail('');
        setStatus('Active');
        setTimeWorkedTogether('');
        setJoinDate('');
        setLocation('');
        setType('Full-Time');
        setProjectsCount(1);
        setNotes('');
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const isEdit = Boolean(initialData);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const emp: Employee = {
      id: initialData?.id || `emp_${Date.now()}`,
      name: name.trim(),
      role: role.trim() || 'Team Member',
      department,
      email: email.trim() || 'N/A',
      status,
      timeWorkedTogether: timeWorkedTogether.trim() || 'Present',
      joinDate: joinDate.trim() || new Date().getFullYear().toString(),
      location: location.trim() || 'HQ',
      type,
      projectsCount,
      notes: notes.trim(),
      created_at: initialData?.created_at || new Date().toISOString(),
    };

    onSaveEmployee(emp, isEdit);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl card-premium border border-slate-700/60 shadow-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isEdit ? 'Edit Team Member' : 'Add Team Member'}
              </h3>
              <p className="text-xs text-slate-400">
                {isEdit ? 'Update colleague tenure & collaboration details' : 'Record colleague tenure & collaboration status'}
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
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="Enter full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Company Role *</label>
              <input
                type="text"
                required
                placeholder="Enter role / title"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Executive Board">Executive Board</option>
                <option value="Engineering & Cloud Architecture">Engineering & Cloud Architecture</option>
                <option value="AI & Applied Machine Learning">AI & Applied Machine Learning</option>
                <option value="Cybersecurity & Cryptography">Cybersecurity & Cryptography</option>
                <option value="Product Strategy & UI/UX">Product Strategy & UI/UX</option>
                <option value="Operations & Legal">Operations & Legal</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Employee['status'])}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Active">Active Employee</option>
                <option value="Former / Alumni">Former / Alumni (Worked With)</option>
                <option value="Contractor (Completed)">Contractor (Completed Collaboration)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Time Worked Together *
              </label>
              <div className="relative">
                <Clock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. 1 year 6 months"
                  value={timeWorkedTogether}
                  onChange={(e) => setTimeWorkedTogether(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Email Address</label>
              <input
                type="email"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Tenure / Join Period</label>
              <input
                type="text"
                placeholder="e.g. 2024 - Present"
                value={joinDate}
                onChange={(e) => setJoinDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Location</label>
            <input
              type="text"
              placeholder="e.g. Kigali HQ / Remote"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Collaboration Notes</label>
            <textarea
              rows={2}
              placeholder="Projects worked on or notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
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
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 flex items-center gap-2 transition-all"
            >
              {isEdit ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {isEdit ? 'Save Changes' : 'Save Person'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
