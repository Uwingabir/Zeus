'use client';

import React, { useState, useMemo } from 'react';
import {
  Users,
  Plus,
  Download,
  Search,
  Clock,
  Briefcase,
  Mail,
  MapPin,
  Trash2,
  Edit3,
} from 'lucide-react';
import { Employee } from '@/types';

interface EmployeesViewProps {
  employees: Employee[];
  onOpenAddModal: () => void;
  onEditEmployee: (emp: Employee) => void;
  onDeleteEmployee: (empId: string) => void;
}

export const EmployeesView: React.FC<EmployeesViewProps> = ({
  employees,
  onOpenAddModal,
  onEditEmployee,
  onDeleteEmployee,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch =
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.notes && emp.notes.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesStatus = selectedStatus === 'All' || emp.status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [employees, searchTerm, selectedStatus]);

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Role', 'Department', 'Email', 'Status', 'Time Worked Together', 'Join Date', 'Location', 'Type', 'Notes'];
    const rows = filteredEmployees.map((e) => [
      e.id,
      `"${e.name.replace(/"/g, '""')}"`,
      `"${e.role.replace(/"/g, '""')}"`,
      `"${e.department.replace(/"/g, '""')}"`,
      e.email,
      e.status,
      `"${e.timeWorkedTogether}"`,
      `"${e.joinDate}"`,
      `"${e.location}"`,
      e.type,
      `"${(e.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `zeus_workforce_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: Employee['status']) => {
    switch (status) {
      case 'Active':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Former / Alumni':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'Contractor (Completed)':
      default:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-400" /> Unified Workforce & Collaboration Roster
          </h2>
          <p className="text-xs text-slate-400">
            {employees.length} team members and alumni • Full tracking of tenure, time worked together & status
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
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 flex items-center gap-2 transition-all transform hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" /> Add Person
          </button>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="p-4 rounded-3xl card-premium flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search colleagues, roles, tenure..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {['All', 'Active', 'Former / Alumni', 'Contractor (Completed)'].map((status) => {
            const isSelected = selectedStatus === status;
            return (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Employees Table */}
      <div className="rounded-3xl card-premium border border-slate-800/80 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-900/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-4 px-5">Team Member / Role</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4">Time Worked Together</th>
                <th className="py-4 px-4">Department & Location</th>
                <th className="py-4 px-4">Tenure / Notes</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-xs">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No colleagues or alumni found matching the criteria.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-800/30 transition-colors group">
                    {/* Name & Role */}
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-blue-500/20 border border-indigo-500/30 flex items-center justify-center font-bold text-sm text-indigo-300">
                          {emp.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-bold text-white text-sm group-hover:text-blue-400 transition-colors">
                            {emp.name}
                          </div>
                          <div className="text-xs text-slate-400 font-medium">{emp.role}</div>
                          <div className="text-[11px] text-slate-500">{emp.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${getStatusBadge(emp.status)}`}>
                        {emp.status}
                      </span>
                    </td>

                    {/* Time Worked Together */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 font-bold text-white bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800 inline-flex">
                        <Clock className="w-3.5 h-3.5 text-blue-400" />
                        <span>{emp.timeWorkedTogether}</span>
                      </div>
                    </td>

                    {/* Department & Location */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="text-slate-300 font-medium">{emp.department}</div>
                      <div className="text-slate-500 text-[11px] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" /> {emp.location}
                      </div>
                    </td>

                    {/* Tenure / Notes */}
                    <td className="py-4 px-4">
                      <div className="text-slate-300 font-semibold">{emp.joinDate}</div>
                      {emp.notes && (
                        <div className="text-[11px] text-slate-400 max-w-xs truncate" title={emp.notes}>
                          {emp.notes}
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onEditEmployee(emp)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600/30 border border-slate-700/60 hover:border-blue-500/50 text-slate-300 hover:text-blue-300 transition-all"
                          title="Edit person"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteEmployee(emp.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/30 border border-slate-700/60 hover:border-rose-500/50 text-slate-400 hover:text-rose-400 transition-all"
                          title="Remove person"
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

