/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Check, Copy, Download, FileCode, Upload, X } from 'lucide-react';
import { SectionHeaderActions } from './SectionHeaderActions';
import { GuideTab } from './UserGuideModal';

export interface FeedbackState {
  type: 'success' | 'error';
  text: string;
}

interface ShareRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenGuide: (tab: GuideTab) => void;
  currentScenarioString: string;
  scenarioSummaryText: string;
  importScenarioInput: string;
  setImportScenarioInput: (val: string) => void;
  onCopyScenarioString: () => void;
  copiedFeedback: boolean;
  onDownloadScenarioFile: () => void;
  onApplyImportedScenario: (val: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  feedbackMessage: FeedbackState | null;
}

export const ShareRestoreModal: React.FC<ShareRestoreModalProps> = ({
  isOpen,
  onClose,
  onOpenGuide,
  currentScenarioString,
  scenarioSummaryText,
  importScenarioInput,
  setImportScenarioInput,
  onCopyScenarioString,
  copiedFeedback,
  onDownloadScenarioFile,
  onApplyImportedScenario,
  onFileUpload,
  feedbackMessage,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="section-share-restore"
        className="bg-[#12161F] border border-white/15 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden text-slate-200"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-restore-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <FileCode size={18} />
            </div>
            <div className="min-w-0">
              <h2
                id="share-restore-modal-title"
                className="text-lg font-serif italic text-white leading-tight truncate"
              >
                Share &amp; Restore Scenario
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Single unified code capturing primary swings, preference flows, and painted seat overrides
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SectionHeaderActions
              elementId="section-share-restore"
              sectionTitle="Share & Restore Scenario"
              guideTab="export_share"
              onOpenGuide={(tab) => {
                onClose();
                onOpenGuide(tab);
              }}
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Share & Restore"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
            <span className="text-xs text-slate-400">Active Scenario Summary:</span>
            <span className="text-[11px] font-mono tabular-nums text-amber-300">
              {scenarioSummaryText}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Export Column */}
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold text-white">
                Export Unified Scenario String
              </span>
              <textarea
                readOnly
                rows={4}
                value={currentScenarioString}
                aria-label="Exported unified scenario string"
                className="w-full bg-[#0A0C10] border border-white/10 rounded-lg px-3 py-2.5 text-xs font-mono text-amber-300 focus:outline-none select-all resize-none"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  id="btn-copy-scenario-string"
                  type="button"
                  onClick={onCopyScenarioString}
                  className="flex-1 min-w-[130px] flex items-center justify-center gap-1.5 text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-slate-200 hover:text-white px-3 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  {copiedFeedback ? (
                    <>
                      <Check size={14} className="text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Copy VIC1 String</span>
                    </>
                  )}
                </button>

                <button
                  id="btn-download-scenario"
                  type="button"
                  onClick={onDownloadScenarioFile}
                  className="flex-1 min-w-[130px] flex items-center justify-center gap-1.5 text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/25 text-amber-300 px-3 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Download size={14} />
                  <span>Download .txt</span>
                </button>
              </div>
            </div>

            {/* Restore Column */}
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold text-white">
                Restore From String or File
              </span>
              <textarea
                id="input-restore-scenario"
                rows={4}
                placeholder="Paste unified scenario string (VIC1:P[...]|T[...]|O[...])"
                value={importScenarioInput}
                onChange={(e) => setImportScenarioInput(e.target.value)}
                className="w-full bg-[#0A0C10] border border-white/10 rounded-lg px-3 py-2.5 text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500/50 resize-none"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  id="btn-apply-imported-scenario"
                  type="button"
                  onClick={() => onApplyImportedScenario(importScenarioInput)}
                  className="flex-1 min-w-[130px] flex items-center justify-center gap-1.5 text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 px-3 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  <span>Apply Scenario</span>
                </button>

                <div className="flex-1 min-w-[130px]">
                  <input
                    type="file"
                    id="file-scenario-upload"
                    accept=".txt"
                    onChange={onFileUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="file-scenario-upload"
                    className="w-full h-full flex items-center justify-center gap-1.5 text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white px-3 py-2.5 rounded-lg transition-colors cursor-pointer select-none"
                  >
                    <Upload size={14} />
                    <span>Upload .txt</span>
                  </label>
                </div>
              </div>

              {feedbackMessage && (
                <div
                  className={`p-2.5 rounded-lg text-xs flex items-center gap-2 border ${
                    feedbackMessage.type === 'success'
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                      : 'bg-red-500/10 border-red-500/25 text-red-300'
                  }`}
                >
                  <span>{feedbackMessage.text}</span>
                </div>
              )}
            </div>
          </div>

          {/* Format Quick Reference */}
          <div className="bg-black/30 p-3 rounded-lg border border-white/10 text-[11px] text-slate-400 space-y-1">
            <div className="font-semibold text-slate-300">Unified Format Key (`VIC1:`)</div>
            <div className="font-mono text-[10.5px] text-slate-400 leading-relaxed">
              <span className="text-amber-300">B[2026]</span> Baseline dataset ·{' '}
              <span className="text-amber-300">P[...]</span> Global 7-party swings ·{' '}
              <span className="text-amber-300">R[...]</span> Regional swings ·{' '}
              <span className="text-amber-300">S[...]</span> Seat swings ·{' '}
              <span className="text-amber-300">T[...]</span> Preference flows ·{' '}
              <span className="text-amber-300">O[...]</span> Painted seat overrides
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
