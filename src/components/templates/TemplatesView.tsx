'use client';

import React, { useState, useMemo } from 'react';
import {
  FileCode2,
  Search,
  Download,
  Eye,
  Copy,
  Check,
  X,
  Plus,
  Trash2,
  Edit3,
} from 'lucide-react';
import { TemplateItem } from '@/types';

interface TemplatesViewProps {
  templates: TemplateItem[];
  onOpenAddModal: () => void;
  onEditTemplate: (template: TemplateItem) => void;
  onDownloadTemplate: (templateId: string) => void;
  onDeleteTemplate: (templateId: string) => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({
  templates,
  onOpenAddModal,
  onEditTemplate,
  onDownloadTemplate,
  onDeleteTemplate,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);
  const [copied, setCopied] = useState(false);

  const filteredTemplates = useMemo(() => {
    return templates.filter((tpl) => {
      const matchesSearch =
        tpl.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tpl.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tpl.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || tpl.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [templates, searchTerm, selectedCategory]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <FileCode2 className="w-6 h-6 text-amber-400" /> Executive Template Library
          </h2>
          <p className="text-xs text-slate-400">
            Standardized operational templates for legal contracts, board minutes, and technical statements of work
          </p>
        </div>
        <button
          onClick={onOpenAddModal}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold shadow-lg shadow-amber-600/30 flex items-center gap-2 transition-all transform hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" /> Add Template
        </button>
      </div>

      {/* Filter and Search */}
      <div className="p-4 rounded-3xl card-premium flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Legal', 'Commercial', 'Corporate Governance', 'Security & Engineering'].map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${isSelected
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                  : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="p-12 rounded-3xl card-premium border border-dashed border-slate-800 text-center">
          <p className="text-sm font-semibold text-slate-300">No templates added yet</p>
          <p className="text-xs text-slate-500 mt-1 mb-4">Add reusable templates directly from the system using the button above.</p>
          <button
            onClick={onOpenAddModal}
            className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Template
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="p-5 rounded-3xl card-premium border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase tracking-wider">
                    {tpl.format}
                  </span>
                  <button
                    onClick={() => onEditTemplate(tpl)}
                    className="p-1 text-slate-400 hover:text-amber-300 transition-colors"
                    title="Edit template"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteTemplate(tpl.id)}
                    className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                    title="Delete template"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                  {tpl.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{tpl.description}</p>

                <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-500">
                  Category: <span className="text-slate-300 font-medium">{tpl.category}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <button
                  onClick={() => onDownloadTemplate(tpl.id)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
                <button
                  onClick={() => setPreviewTemplate(tpl)}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-semibold flex items-center gap-1.5 border border-amber-500/30 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl rounded-3xl card-premium border border-slate-700/60 shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <FileCode2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{previewTemplate.title}</h3>
                  <p className="text-xs text-slate-400">{previewTemplate.category} • {previewTemplate.format}</p>
                </div>
              </div>
              <button
                onClick={() => setPreviewTemplate(null)}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3 bg-slate-950/70 text-xs text-slate-300 font-mono">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <p className="text-amber-400 font-bold mb-2"># {previewTemplate.title}</p>
                <p className="mb-2"><strong>Standard Form:</strong> Domari Labs Enterprise {previewTemplate.category}</p>
                <p className="mb-4">{previewTemplate.description}</p>
                <div className="p-3 rounded-lg bg-slate-800/80 text-slate-300 text-[11px]">
                  <code>
                    1. PARTIES: Domari Labs Tech Ltd and [Counterparty Name]<br />
                    2. EFFECTIVE DATE: [Date]<br />
                    3. JURISDICTION: Republic of Rwanda<br />
                    4. CONFIDENTIALITY CLAUSE: Standard 5-year AES-256 compliant mutual non-disclosure.
                  </code>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-900/80 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">Official Standard Template</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(`# ${previewTemplate.title}\n\n${previewTemplate.description}\n\n1. PARTIES: Domari Labs Tech Ltd and [Counterparty Name]\n2. EFFECTIVE DATE: [Date]`)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy Template'}
                </button>
                <button
                  onClick={() => setPreviewTemplate(null)}
                  className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

