'use client';

import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Plus,
  Download,
  Search,
  Award,
  Trash2,
  Edit3,
} from 'lucide-react';
import { InternshipCandidate } from '@/types';

interface InternshipsViewProps {
  candidates: InternshipCandidate[];
  onOpenAddModal: () => void;
  onEditCandidate: (candidate: InternshipCandidate) => void;
  onUpdateCandidateStatus: (candidateId: string, status: InternshipCandidate['status']) => void;
  onDeleteCandidate: (candidateId: string) => void;
}

export const InternshipsView: React.FC<InternshipsViewProps> = ({
  candidates,
  onOpenAddModal,
  onEditCandidate,
  onUpdateCandidateStatus,
  onDeleteCandidate,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  const filteredCandidates = useMemo(() => {
    return candidates.filter((cand) => {
      const matchesSearch =
        cand.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cand.institution.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cand.track.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cand.mentor.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = selectedStatus === 'All' || cand.status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [candidates, searchTerm, selectedStatus]);

  const handleExportCSV = () => {
    const headers = ['ID', 'Candidate Name', 'Email', 'Institution', 'Track', 'Applied Date', 'Status', 'Mentor', 'Project', 'GPA', 'Score'];
    const rows = filteredCandidates.map((c) => [
      c.id,
      `"${c.candidateName.replace(/"/g, '""')}"`,
      c.email,
      `"${c.institution.replace(/"/g, '""')}"`,
      `"${c.track.replace(/"/g, '""')}"`,
      `"${c.appliedDate}"`,
      c.status,
      `"${c.mentor}"`,
      `"${c.assignedProject}"`,
      `"${c.gpa}"`,
      `"${c.evaluationScore}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `zeus_internships_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: InternshipCandidate['status']) => {
    switch (status) {
      case 'Accepted':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Interviewing':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'Reviewing':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Rejected':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'Pending':
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-cyan-400" /> University Internship Pipeline
          </h2>
          <p className="text-xs text-slate-400">
            {candidates.length} university candidates • Rwanda top engineering talent incubation & mentorship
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
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-600/30 flex items-center gap-2 transition-all transform hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" /> Enroll Candidate
          </button>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="p-4 rounded-3xl card-premium flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search candidates, universities, tracks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Pending', 'Reviewing', 'Interviewing', 'Accepted', 'Rejected'].map((status) => {
            const isSelected = selectedStatus === status;
            return (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Candidates Table */}
      <div className="rounded-3xl card-premium border border-slate-800/80 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-900/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-4 px-5">Candidate / Institution</th>
                <th className="py-4 px-4">Track</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4">Academic GPA & Score</th>
                <th className="py-4 px-4">Mentor / Project</th>
                <th className="py-4 px-5 text-right">Decision Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-xs">
              {filteredCandidates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No candidates found matching the selected stage.
                  </td>
                </tr>
              ) : (
                filteredCandidates.map((cand) => (
                  <tr key={cand.id} className="hover:bg-slate-800/30 transition-colors group">
                    {/* Candidate */}
                    <td className="py-4 px-5">
                      <div className="font-bold text-white text-sm group-hover:text-cyan-400 transition-colors">
                        {cand.candidateName}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{cand.institution}</div>
                      <div className="text-[11px] text-slate-500">{cand.email}</div>
                    </td>

                    {/* Track */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="font-semibold text-slate-200">{cand.track}</span>
                      <div className="text-[11px] text-slate-500 mt-0.5">Applied: {cand.appliedDate}</div>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${getStatusBadge(cand.status)}`}>
                        {cand.status}
                      </span>
                    </td>

                    {/* GPA & Score */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="text-cyan-400 font-bold flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" /> GPA: {cand.gpa}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Assessment: {cand.evaluationScore}</div>
                    </td>

                    {/* Mentor / Project */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="text-slate-300 font-medium">Mentor: {cand.mentor}</div>
                      <div className="text-[11px] text-indigo-400 mt-0.5">Proj: {cand.assignedProject}</div>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onUpdateCandidateStatus(cand.id, 'Interviewing')}
                          className="px-2.5 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[11px] font-semibold transition-colors"
                          title="Move to Interview"
                        >
                          Interview
                        </button>
                        <button
                          onClick={() => onUpdateCandidateStatus(cand.id, 'Accepted')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-semibold transition-colors"
                          title="Accept Candidate"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => onEditCandidate(cand)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-600/30 border border-slate-700/60 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 transition-all"
                          title="Edit candidate"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteCandidate(cand.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 border border-slate-700/60 hover:border-rose-500/50 text-slate-400 hover:text-rose-400 transition-all"
                          title="Remove candidate"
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

