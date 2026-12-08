'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Save, FileText } from 'lucide-react';
import { DocumentItem } from '@/types';

interface AddDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultAuthor?: string;
  initialData?: DocumentItem | null;
  onSaveDocument: (doc: DocumentItem, isEdit: boolean) => void;
}

export const AddDocumentModal: React.FC<AddDocumentModalProps> = ({
  isOpen,
  onClose,
  defaultAuthor = '',
  initialData,
  onSaveDocument,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Corporate Governance');
  const [fileType, setFileType] = useState('PDF');
  const [size, setSize] = useState('');
  const [accessLevel, setAccessLevel] = useState<DocumentItem['accessLevel']>('Internal');
  const [author, setAuthor] = useState(defaultAuthor);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setTitle(initialData.title || '');
        setCategory(initialData.category || 'Corporate Governance');
        setFileType(initialData.fileType || 'PDF');
        setSize(initialData.size || '');
        setAccessLevel(initialData.accessLevel || 'Internal');
        setAuthor(initialData.author || defaultAuthor);
      } else {
        setTitle('');
        setCategory('Corporate Governance');
        setFileType('PDF');
        setSize('');
        setAccessLevel('Internal');
        setAuthor(defaultAuthor);
      }
    }
  }, [isOpen, initialData, defaultAuthor]);

  if (!isOpen) return null;

  const isEdit = Boolean(initialData);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const doc: DocumentItem = {
      id: initialData?.id || `doc_${Date.now()}`,
      title: title.trim(),
      category,
      fileType,
      size: size.trim() || '1.0 MB',
      accessLevel,
      author: author.trim() || defaultAuthor || 'System User',
      isPinned: initialData?.isPinned ?? false,
      updatedAt: new Date().toISOString().split('T')[0],
      created_at: initialData?.created_at || new Date().toISOString(),
    };

    onSaveDocument(doc, isEdit);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl card-premium border border-slate-700/60 shadow-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isEdit ? 'Edit Document' : 'Add Document'}
              </h3>
              <p className="text-xs text-slate-400">
                {isEdit ? 'Update document metadata and classification' : 'Register an important document in the repository'}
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
              Document Title *
            </label>
            <input
              type="text"
              required
              placeholder="Enter document title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="Corporate Governance">Corporate Governance</option>
                <option value="Financial">Financial</option>
                <option value="Security">Security</option>
                <option value="Product Specifications">Product Specifications</option>
                <option value="Legal Agreements">Legal Agreements</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">File Type</label>
              <select
                value={fileType}
                onChange={(e) => setFileType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="PDF">PDF</option>
                <option value="DOCX">DOCX</option>
                <option value="XLSX">XLSX</option>
                <option value="Markdown">Markdown</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Access Level</label>
              <select
                value={accessLevel}
                onChange={(e) => setAccessLevel(e.target.value as DocumentItem['accessLevel'])}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="Internal">Internal</option>
                <option value="Confidential">Confidential</option>
                <option value="Board Restricted">Board Restricted</option>
                <option value="Restricted / Audit Ready">Restricted / Audit Ready</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">File Size</label>
              <input
                type="text"
                placeholder="e.g. 2.4 MB"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Author / Owner</label>
            <input
              type="text"
              placeholder="Enter author name"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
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
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center gap-2 transition-all"
            >
              {isEdit ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {isEdit ? 'Save Changes' : 'Save Document'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
