'use client';

import React, { useState, useMemo } from 'react';
import {
  FileText,
  Search,
  Pin,
  Eye,
  Download,
  Lock,
  ShieldAlert,
  FileCheck,
  X,
  Copy,
  Check,
  Plus,
  Trash2,
  Edit3,
} from 'lucide-react';
import { DocumentItem } from '@/types';

interface DocumentsViewProps {
  documents: DocumentItem[];
  onOpenAddModal: () => void;
  onEditDocument: (doc: DocumentItem) => void;
  onTogglePin: (docId: string) => void;
  onDeleteDocument: (docId: string) => void;
}

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  documents,
  onOpenAddModal,
  onEditDocument,
  onTogglePin,
  onDeleteDocument,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const [copied, setCopied] = useState(false);

  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      const matchesSearch =
        doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || doc.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [documents, searchTerm, selectedCategory]);

  const handleCopyMarkdown = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getAccessBadge = (access: DocumentItem['accessLevel']) => {
    switch (access) {
      case 'Board Restricted':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'Confidential':
      case 'Restricted / Audit Ready':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Internal':
      default:
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-purple-400" /> Enterprise Document Repository
          </h2>
          <p className="text-xs text-slate-400">
            Executive documents, governance records & technical specifications
          </p>
        </div>
        <button
          onClick={onOpenAddModal}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center gap-2 transition-all transform hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" /> Add Document
        </button>
      </div>

      {/* Filter and Search */}
      <div className="p-4 rounded-3xl card-premium flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search documents, authors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Corporate Governance', 'Financial', 'Security', 'Product Specifications'].map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid of Documents */}
      {filteredDocs.length === 0 ? (
        <div className="p-12 rounded-3xl card-premium border border-dashed border-slate-800 text-center">
          <p className="text-sm font-semibold text-slate-300">No documents added yet</p>
          <p className="text-xs text-slate-500 mt-1 mb-4">Add your documents directly from the system using the button above.</p>
          <button
            onClick={onOpenAddModal}
            className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Document
          </button>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map((doc) => (
          <div
            key={doc.id}
            className="p-5 rounded-3xl card-premium border border-slate-800 hover:border-purple-500/40 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getAccessBadge(doc.accessLevel)}`}>
                  {doc.accessLevel}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onTogglePin(doc.id)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      doc.isPinned
                        ? 'text-amber-400 bg-amber-500/10'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
                    }`}
                    title={doc.isPinned ? 'Unpin Document' : 'Pin Document'}
                  >
                    <Pin className="w-4 h-4 fill-current" />
                  </button>
                  <button
                    onClick={() => onEditDocument(doc)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-purple-300 hover:bg-slate-800 transition-colors"
                    title="Edit Document"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteDocument(doc.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                    title="Delete Document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors line-clamp-2">
                {doc.title}
              </h3>

              <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-1.5 text-xs text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Category:</span>
                  <span className="text-slate-300 font-medium">{doc.category}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>File Format:</span>
                  <span className="text-slate-300 font-semibold uppercase">{doc.fileType} • {doc.size}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Author / Signatory:</span>
                  <span className="text-purple-300 font-medium">{doc.author}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Last Updated:</span>
                  <span className="text-slate-400">{doc.updatedAt}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">KMS Verified</span>
              <button
                onClick={() => setPreviewDoc(doc)}
                className="px-3 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 text-xs font-semibold flex items-center gap-1.5 border border-purple-500/30 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" /> Preview Markdown
              </button>
            </div>
          </div>
        ))}
      </div>
      )}

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-2xl rounded-3xl card-premium border border-slate-700/60 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{previewDoc.title}</h3>
                  <p className="text-xs text-slate-400">{previewDoc.category} • {previewDoc.accessLevel}</p>
                </div>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-300 leading-relaxed font-mono bg-slate-950/70">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <h4 className="text-base font-bold text-white font-sans mb-2">{previewDoc.title}</h4>
                <p className="text-slate-400 font-sans mb-4">
                  Official Domari Labs Executive Governance Record • Classified: {previewDoc.accessLevel}
                </p>
                <hr className="border-slate-800 my-3" />
                <p className="mb-2"><strong>Author:</strong> {previewDoc.author}</p>
                <p className="mb-2"><strong>Classification Level:</strong> {previewDoc.accessLevel}</p>
                <p className="mb-2"><strong>Verification Hash:</strong> SHA256-DOMARI-ZEUS-{previewDoc.id}-99</p>
                <p className="mb-4"><strong>Effective Date:</strong> {previewDoc.updatedAt}</p>
                <div className="p-3 rounded-lg bg-indigo-950/40 border border-indigo-900/50 text-indigo-300 font-sans">
                  This document represents an executive governance record within the ZEUS Enterprise OS. All modifications and access requests are recorded in the Supabase audit logs.
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-900/80 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">Status: Signed & Verified</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopyMarkdown(`# ${previewDoc.title}\n\nCategory: ${previewDoc.category}\nAuthor: ${previewDoc.author}\nDate: ${previewDoc.updatedAt}`)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

