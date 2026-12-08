'use client';

import React, { useState, useEffect } from 'react';
import { X, Percent, CheckCircle2, Sliders, ArrowRight } from 'lucide-react';
import { Project, Product } from '@/types';

interface UpdateProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  target: { type: 'project'; item: Project } | { type: 'product'; item: Product } | null;
  onSaveProject?: (updated: Project) => void;
  onSaveProduct?: (updated: Product) => void;
}

const PRESET_VALUES = [0, 10, 20, 35, 50, 75, 90, 100];

export const UpdateProgressModal: React.FC<UpdateProgressModalProps> = ({
  isOpen,
  onClose,
  target,
  onSaveProject,
  onSaveProduct,
}) => {
  const [progress, setProgress] = useState<number>(0);
  const [stage, setStage] = useState<string>('');
  const [status, setStatus] = useState<string>('In Progress');

  useEffect(() => {
    if (target) {
      if (target.type === 'project') {
        setProgress(target.item.completion);
        setStage(target.item.stage);
        setStatus(target.item.status);
      } else {
        setProgress(target.item.progress);
        setStage(target.item.stage);
      }
    }
  }, [target]);

  if (!isOpen || !target) return null;

  const isProject = target.type === 'project';
  const name = target.item.name;

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProgress(Number(e.target.value));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = Number(e.target.value);
    if (isNaN(val)) val = 0;
    if (val < 0) val = 0;
    if (val > 100) val = 100;
    setProgress(val);
  };

  const handlePreset = (val: number) => {
    setProgress(val);
    if (val === 100 && isProject) {
      setStatus('Completed');
      setStage('Live Production');
    }
  };

  const handleSave = () => {
    if (isProject && onSaveProject) {
      const updatedProject: Project = {
        ...target.item,
        completion: progress,
        stage: stage as Project['stage'],
        status: status as Project['status'],
      };
      onSaveProject(updatedProject);
    } else if (!isProject && onSaveProduct) {
      const updatedProduct: Product = {
        ...target.item,
        progress,
        stage,
      };
      onSaveProduct(updatedProduct);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl card-premium border border-slate-700/60 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Manual Progress Update</h3>
              <p className="text-xs text-slate-400 truncate max-w-xs">{name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto">
          {/* Progress Display & Input */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Current Completion Percentage
            </span>
            <div className="flex items-center justify-center gap-2">
              <input
                type="number"
                min="0"
                max="100"
                value={progress}
                onChange={handleNumberChange}
                className="w-28 text-center text-4xl font-black text-indigo-400 bg-slate-950/70 border border-indigo-500/30 rounded-2xl py-1 px-2 focus:outline-none focus:border-indigo-400"
              />
              <span className="text-3xl font-extrabold text-slate-400">%</span>
            </div>

            {/* Range Slider */}
            <div className="pt-2 px-2">
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={handleSliderChange}
                className="w-full accent-indigo-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
              </div>
            </div>
          </div>

          {/* Quick Presets */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              One-Click Presets
            </label>
            <div className="grid grid-cols-4 gap-2">
              {PRESET_VALUES.map((preset) => {
                const isSelected = progress === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handlePreset(preset)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-400'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80 border border-slate-700/40 hover:text-white'
                    }`}
                  >
                    {preset}%
                  </button>
                );
              })}
            </div>
          </div>

          {/* Project-specific Stage & Status */}
          {isProject ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Execution Stage
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Ideation">Ideation</option>
                  <option value="Planning">Planning</option>
                  <option value="Development">Development</option>
                  <option value="QA & Testing">QA & Testing</option>
                  <option value="Live Production">Live Production</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Lifecycle Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Current Version / Release Stage
              </label>
              <input
                type="text"
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                placeholder="e.g. v2.4 Enterprise, General Availability"
                className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-900/60 border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all transform hover:scale-[1.02]"
          >
            <CheckCircle2 className="w-4 h-4" /> Save & Synchronize
          </button>
        </div>
      </div>
    </div>
  );
};

