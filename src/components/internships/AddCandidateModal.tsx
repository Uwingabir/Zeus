'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Save, GraduationCap } from 'lucide-react';
import { InternshipCandidate } from '@/types';

interface AddCandidateModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: InternshipCandidate | null;
  onSaveCandidate: (candidate: InternshipCandidate, isEdit: boolean) => void;
}

export const AddCandidateModal: React.FC<AddCandidateModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSaveCandidate,
}) => {
  const [candidateName, setCandidateName] = useState('');
  const [email, setEmail] = useState('');
  const [institution, setInstitution] = useState('University of Rwanda (CST)');
  const [track, setTrack] = useState('');
  const [mentor, setMentor] = useState('');
  const [assignedProject, setAssignedProject] = useState('');
  const [gpa, setGpa] = useState('');
  const [evaluationScore, setEvaluationScore] = useState('');
  const [status, setStatus] = useState<InternshipCandidate['status']>('Reviewing');

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setCandidateName(initialData.candidateName || '');
        setEmail(initialData.email || '');
        setInstitution(initialData.institution || 'University of Rwanda (CST)');
        setTrack(initialData.track || '');
        setMentor(initialData.mentor || '');
        setAssignedProject(initialData.assignedProject || '');
        setGpa(initialData.gpa || '');
        setEvaluationScore(initialData.evaluationScore || '');
        setStatus(initialData.status || 'Reviewing');
      } else {
        setCandidateName('');
        setEmail('');
        setInstitution('University of Rwanda (CST)');
        setTrack('');
        setMentor('');
        setAssignedProject('');
        setGpa('');
        setEvaluationScore('');
        setStatus('Reviewing');
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const isEdit = Boolean(initialData);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim()) return;

    const candidate: InternshipCandidate = {
      id: initialData?.id || `intern_${Date.now()}`,
      candidateName: candidateName.trim(),
      email: email.trim() || 'N/A',
      institution: institution.trim() || 'University',
      track: track.trim() || 'General',
      mentor: mentor.trim() || 'Unassigned',
      assignedProject: assignedProject.trim() || 'TBD',
      appliedDate:
        initialData?.appliedDate ||
        new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status,
      evaluationScore: evaluationScore.trim() || 'Pending',
      gpa: gpa.trim() || 'N/A',
      created_at: initialData?.created_at || new Date().toISOString(),
    };

    onSaveCandidate(candidate, isEdit);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl card-premium border border-slate-700/60 shadow-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isEdit ? 'Edit Internship Candidate' : 'Enroll Internship Candidate'}
              </h3>
              <p className="text-xs text-slate-400">
                {isEdit ? 'Update candidate evaluation and assignment' : 'University talent pipeline & mentorship'}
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
              Candidate Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="Enter candidate full name"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Email Address</label>
              <input
                type="email"
                placeholder="candidate@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">University / Academy</label>
              <input
                type="text"
                list="zeus-uni-datalist"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Enter institution"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
              <datalist id="zeus-uni-datalist">
                <option value="University of Rwanda (CST)" />
                <option value="Carnegie Mellon University Africa (CMU)" />
                <option value="African Leadership University (ALU)" />
                <option value="Rwanda Coding Academy" />
                <option value="INES-Ruhengeri" />
                <option value="AUCA" />
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Technical Track</label>
              <input
                type="text"
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                placeholder="e.g. Full-Stack Engineering"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Evaluation Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as InternshipCandidate['status'])}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="Pending">Pending</option>
                <option value="Reviewing">Reviewing</option>
                <option value="Interviewing">Interviewing</option>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Mentor</label>
              <input
                type="text"
                value={mentor}
                onChange={(e) => setMentor(e.target.value)}
                placeholder="Enter mentor name"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Assigned Initiative</label>
              <input
                type="text"
                value={assignedProject}
                onChange={(e) => setAssignedProject(e.target.value)}
                placeholder="Enter project name"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Academic GPA</label>
              <input
                type="text"
                value={gpa}
                onChange={(e) => setGpa(e.target.value)}
                placeholder="e.g. 3.8 / 4.0"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Evaluation Score</label>
              <input
                type="text"
                value={evaluationScore}
                onChange={(e) => setEvaluationScore(e.target.value)}
                placeholder="e.g. 92%"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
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
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-600/30 flex items-center gap-2 transition-all"
            >
              {isEdit ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {isEdit ? 'Save Changes' : 'Enroll Candidate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
