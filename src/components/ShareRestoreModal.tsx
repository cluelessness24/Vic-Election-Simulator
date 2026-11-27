/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode,
  GitFork,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import { Electorate, PARTIES, PartyCode } from '../data';
import { PARTY_TO_CHAR } from '../utils/overridesString';
import { SectionHeaderActions } from './SectionHeaderActions';
import { GuideTab } from './UserGuideModal';

export type ShareTab = 'party_swings' | 'preference_flow' | 'overrides';

export interface FeedbackState {
  type: 'success' | 'error';
  text: string;
}

interface ShareRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: ShareTab;
  onOpenGuide: (tab: GuideTab) => void;

  // Party Swings
  currentPartySwingsString: string;
  partySwingsSummaryText: string;
  importPartySwingsInput: string;
  setImportPartySwingsInput: (val: string) => void;
  onCopyPartySwingsString: () => void;
  copiedPartySwingsFeedback: boolean;
  onApplyImportedPartySwingsString: (val: string) => void;
  partySwingsFeedbackMessage: FeedbackState | null;

  // Preference Flow
  currentPreferenceFlowString: string;
  preferenceSummaryText: string;
  importPrefStringInput: string;
  setImportPrefStringInput: (val: string) => void;
  onCopyPrefString: () => void;
  copiedPrefFeedback: boolean;
  onApplyImportedPrefString: (val: string) => void;
  prefFeedbackMessage: FeedbackState | null;

  // Seat Overrides
  currentOverridesString: string;
  customOverridesCount: number;
  importStringInput: string;
  setImportStringInput: (val: string) => void;
  onCopyOverridesString: () => void;
  copiedFeedback: boolean;
  onDownloadOverridesFile: () => void;
  onCopyPresetSnippet: () => void;
  copiedSnippetFeedback: boolean;
  onApplyImportedString: (val: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  feedbackMessage: FeedbackState | null;
  alphabeticalElectorates: Electorate[];
}

export const ShareRestoreModal: React.FC<ShareRestoreModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'party_swings',
  onOpenGuide,
  currentPartySwingsString,
  partySwingsSummaryText,
  importPartySwingsInput,
  setImportPartySwingsInput,
  onCopyPartySwingsString,
  copiedPartySwingsFeedback,
  onApplyImportedPartySwingsString,
  partySwingsFeedbackMessage,
  currentPreferenceFlowString,
  preferenceSummaryText,
  importPrefStringInput,
  setImportPrefStringInput,
  onCopyPrefString,
  copiedPrefFeedback,
  onApplyImportedPrefString,
  prefFeedbackMessage,
  currentOverridesString,
  customOverridesCount,
  importStringInput,
  setImportStringInput,
  onCopyOverridesString,
  copiedFeedback,
  onDownloadOverridesFile,
  onCopyPresetSnippet,
  copiedSnippetFeedback,
  onApplyImportedString,
  onFileUpload,
  feedbackMessage,
  alphabeticalElectorates,
}) => {
  const [activeTab, setActiveTab] = useState<ShareTab>(initialTab);
  const [showAlphabeticalGuide, setShowAlphabeticalGuide] = useState(false);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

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
        className="bg-[#12161F] border border-white/15 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden text-slate-200"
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
              <h2 id="share-restore-modal-title" className="text-lg font-serif italic text-white leading-tight truncate">
                Share & Restore Scenarios
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Export or restore Party Swings, Preference Flow models, and Seat Overrides
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SectionHeaderActions
              elementId="section-share-restore"
              sectionTitle="Share & Restore Scenarios"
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

        {/* Tab Strip */}
        <div className="grid grid-cols-3 gap-1 p-2 bg-black/30 border-b border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab('party_swings')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'party_swings'
                ? 'bg-teal-500/20 text-teal-300 border border-teal-500/35'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <SlidersHorizontal size={13} className="shrink-0" />
            <span>Party Swings</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('preference_flow')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'preference_flow'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <GitFork size={13} className="shrink-0" />
            <span>Preference Flow</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('overrides')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'overrides'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <FileCode size={13} className="shrink-0" />
            <span>Seat Overrides ({customOverridesCount})</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-5">
          {activeTab === 'party_swings' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Export or restore state-wide, regional, and seat-level Party Swings across all 6 party groups.
                </p>
                <span className="text-[11px] font-mono text-teal-300 shrink-0">
                  {partySwingsSummaryText}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-3">
                  <span className="text-[11px] font-semibold text-slate-300">
                    Active Party Swings String
                  </span>
                  <input
                    type="text"
                    readOnly
                    value={currentPartySwingsString}
                    aria-label="Exported party swings string"
                    className="w-full bg-[#0A0C10] border border-white/10 rounded-lg px-3 py-2.5 text-xs font-mono text-teal-400 focus:outline-none select-all"
                  />
                  <button
                    id="btn-copy-party-swings-string"
                    type="button"
                    onClick={onCopyPartySwingsString}
                    className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-slate-200 hover:text-white px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                  >
                    {copiedPartySwingsFeedback ? (
                      <>
                        <Check size={14} className="text-emerald-400" />
                        <span className="text-emerald-400">Party Swings String Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        <span>Copy Party Swings String</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-col gap-3">
                  <span className="text-[11px] font-semibold text-slate-300">
                    Restore Party Swings
                  </span>
                  <input
                    id="input-restore-party-swings"
                    type="text"
                    placeholder="Paste string (e.g. SWING1:P[...] or ALP:+4, LIB:-2)"
                    value={importPartySwingsInput}
                    onChange={(e) => setImportPartySwingsInput(e.target.value)}
                    className="w-full bg-[#0A0C10] border border-white/10 rounded-lg px-3 py-2.5 text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-teal-500/50"
                  />
                  <button
                    id="btn-apply-imported-party-swings-string"
                    type="button"
                    onClick={() => onApplyImportedPartySwingsString(importPartySwingsInput)}
                    className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold bg-teal-500/20 hover:bg-teal-500/30 border border-teal-500/30 text-teal-300 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <span>Apply Party Swings String</span>
                  </button>

                  {partySwingsFeedbackMessage && (
                    <div
                      className={`p-2.5 rounded-lg text-xs flex items-center gap-2 border ${
                        partySwingsFeedbackMessage.type === 'success'
                          ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                          : 'bg-red-500/10 border-red-500/25 text-red-300'
                      }`}
                    >
                      <span>{partySwingsFeedbackMessage.text}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'preference_flow' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Export or restore Preference Flow primary vote deltas, transfer flow rates, and regional/seat modifiers.
                </p>
                <span className="text-[11px] font-mono text-amber-300 shrink-0">
                  {preferenceSummaryText}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-3">
                  <span className="text-[11px] font-semibold text-slate-300">
                    Active Preference Model String
                  </span>
                  <input
                    type="text"
                    readOnly
                    value={currentPreferenceFlowString}
                    aria-label="Exported preference model string"
                    className="w-full bg-[#0A0C10] border border-white/10 rounded-lg px-3 py-2.5 text-xs font-mono text-amber-400 focus:outline-none select-all"
                  />
                  <button
                    id="btn-copy-pref-string"
                    type="button"
                    onClick={onCopyPrefString}
                    className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-slate-200 hover:text-white px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                  >
                    {copiedPrefFeedback ? (
                      <>
                        <Check size={14} className="text-emerald-400" />
                        <span className="text-emerald-400">Preference String Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        <span>Copy Preference String</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-col gap-3">
                  <span className="text-[11px] font-semibold text-slate-300">
                    Restore Preference Model
                  </span>
                  <input
                    type="text"
                    placeholder="Paste string (e.g. PREF1:P[ALP:+1.5,COAL:-2.0,...])"
                    value={importPrefStringInput}
                    onChange={(e) => setImportPrefStringInput(e.target.value)}
                    className="w-full bg-[#0A0C10] border border-white/10 rounded-lg px-3 py-2.5 text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500/50"
                  />
                  <button
                    id="btn-apply-imported-pref-string"
                    type="button"
                    onClick={() => onApplyImportedPrefString(importPrefStringInput)}
                    className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <span>Apply Preference String</span>
                  </button>

                  {prefFeedbackMessage && (
                    <div
                      className={`p-2.5 rounded-lg text-xs flex items-center gap-2 border ${
                        prefFeedbackMessage.type === 'success'
                          ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                          : 'bg-red-500/10 border-red-500/25 text-red-300'
                      }`}
                    >
                      <span>{prefFeedbackMessage.text}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'overrides' && (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-300">
                      88-Character Seat Override String
                    </span>
                    <span className="text-[11px] font-mono text-amber-400">
                      {customOverridesCount} seat{customOverridesCount !== 1 ? 's' : ''} overridden
                    </span>
                  </div>

                  <input
                    type="text"
                    readOnly
                    value={currentOverridesString}
                    aria-label="Exported overrides string"
                    className="w-full bg-[#0A0C10] border border-white/10 rounded-lg px-3 py-2.5 text-xs font-mono text-amber-400 focus:outline-none select-all"
                  />

                  <div className="flex flex-wrap gap-2">
                    <button
                      id="btn-copy-overrides"
                      type="button"
                      onClick={onCopyOverridesString}
                      className="flex-1 min-w-[130px] flex items-center justify-center gap-1.5 text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-slate-200 hover:text-white px-3 py-2 rounded-lg transition-colors cursor-pointer"
                    >
                      {copiedFeedback ? (
                        <>
                          <Check size={14} className="text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} />
                          <span>Copy String</span>
                        </>
                      )}
                    </button>

                    <button
                      id="btn-download-overrides"
                      type="button"
                      onClick={onDownloadOverridesFile}
                      className="flex-1 min-w-[130px] flex items-center justify-center gap-1.5 text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/25 text-amber-300 px-3 py-2 rounded-lg transition-colors cursor-pointer"
                    >
                      <Download size={14} />
                      <span>Download .txt</span>
                    </button>

                    <button
                      id="btn-copy-preset-snippet"
                      type="button"
                      onClick={onCopyPresetSnippet}
                      className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white px-3 py-2 rounded-lg transition-colors cursor-pointer"
                      title="Copy TypeScript preset snippet"
                    >
                      {copiedSnippetFeedback ? (
                        <>
                          <Check size={14} className="text-emerald-400" />
                          <span className="text-emerald-400">Preset TS Code Copied</span>
                        </>
                      ) : (
                        <>
                          <FileCode size={14} className="text-amber-400" />
                          <span>Copy Preset TS Code</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Character Key */}
                  <div className="bg-black/25 p-3 rounded-lg border border-white/10 flex flex-col gap-2">
                    <span className="text-[10px] font-semibold text-slate-400">
                      Character Reference Key
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10.5px]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-slate-400 bg-white/5 w-4 h-4 rounded flex items-center justify-center">.</span>
                        <span className="text-slate-400">No Override</span>
                      </div>
                      {Object.entries(PARTY_TO_CHAR).map(([party, char]) => (
                        <div key={party} className="flex items-center gap-1.5">
                          <span
                            className="font-mono font-bold text-white w-4 h-4 rounded flex items-center justify-center text-[10px]"
                            style={{ backgroundColor: PARTIES[party as PartyCode]?.color || '#555' }}
                          >
                            {char}
                          </span>
                          <span className="text-slate-300">{PARTIES[party as PartyCode]?.name || party}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <span className="text-[11px] font-semibold text-slate-300">
                    Restore From String or File
                  </span>

                  <input
                    type="text"
                    placeholder="Paste 88-character scenario string (e.g. ................L..N...)"
                    value={importStringInput}
                    onChange={(e) => setImportStringInput(e.target.value)}
                    className="w-full bg-[#0A0C10] border border-white/10 rounded-lg px-3 py-2.5 text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500/50"
                  />

                  <div className="flex flex-wrap gap-2">
                    <button
                      id="btn-apply-imported-string"
                      type="button"
                      onClick={() => onApplyImportedString(importStringInput)}
                      className="flex-1 min-w-[130px] flex items-center justify-center gap-1.5 text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 px-3 py-2 rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Apply String</span>
                    </button>

                    <div className="flex-1 min-w-[130px]">
                      <input
                        type="file"
                        id="file-override-upload"
                        accept=".txt"
                        onChange={onFileUpload}
                        className="hidden"
                      />
                      <label
                        htmlFor="file-override-upload"
                        className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white px-3 py-2 rounded-lg transition-colors cursor-pointer select-none"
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

                  <div className="mt-auto pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAlphabeticalGuide((prev) => !prev)}
                      className="text-xs text-amber-400/90 hover:text-amber-300 font-medium hover:underline cursor-pointer"
                    >
                      {showAlphabeticalGuide ? 'Hide' : 'Show'} Alphabetical 88-Seat Key Map
                    </button>
                  </div>
                </div>
              </div>

              {showAlphabeticalGuide && (
                <div className="pt-4 border-t border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-semibold text-slate-300">
                      Alphabetical Seat Positions & Active Override Characters
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">1–88</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 bg-black/25 p-3 rounded-lg border border-white/10 max-h-52 overflow-y-auto font-mono text-[10.5px]">
                    {alphabeticalElectorates.map((e, index) => {
                      const charValue = currentOverridesString[index] || '.';
                      const isOverridden = charValue !== '.';
                      return (
                        <div
                          key={e.id}
                          className={`flex items-center justify-between px-2 py-1 rounded border ${
                            isOverridden
                              ? 'bg-amber-500/10 border-amber-500/25 text-amber-300 font-semibold'
                              : 'border-transparent text-slate-400'
                          }`}
                        >
                          <span className="truncate pr-1">
                            <span className="text-slate-600 mr-1">#{index + 1}</span>
                            {e.name}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              isOverridden ? 'bg-amber-500/20 text-amber-300' : 'bg-white/5 text-slate-600'
                            }`}
                          >
                            {charValue}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
