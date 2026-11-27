/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Settings, X, Camera, Check, Trash2 } from 'lucide-react';
import { useSnapshotSettings } from '../context/SnapshotSettingsContext';

export const SettingsModal: React.FC = () => {
  const {
    userName,
    isSettingsOpen,
    pendingSnapshot,
    closeSettings,
    saveUserName,
    clearUserName,
  } = useSnapshotSettings();

  const [draftName, setDraftName] = useState(userName);
  const [isSaving, setIsSaving] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSettingsOpen) {
      setDraftName(userName);
      setErrorText(null);
      setIsSaving(false);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isSettingsOpen, userName]);

  useEffect(() => {
    if (!isSettingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSettings();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSettingsOpen, closeSettings]);

  if (!isSettingsOpen) return null;

  const trimmedDraft = draftName.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingSnapshot && !trimmedDraft) {
      setErrorText('Please enter your name before downloading the snapshot.');
      inputRef.current?.focus();
      return;
    }

    try {
      setIsSaving(true);
      setErrorText(null);
      await saveUserName(trimmedDraft);
    } catch (err) {
      console.error('Failed to save settings / export snapshot:', err);
      setErrorText('Failed to save or capture snapshot. Please try again.');
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={closeSettings}
    >
      <div
        className="bg-[#12161F] border border-white/15 rounded-xl shadow-2xl w-full max-w-md overflow-hidden text-slate-200"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 shrink-0">
              <Settings size={16} />
            </div>
            <div>
              <h2 id="settings-modal-title" className="text-base font-serif italic text-white leading-tight">
                Simulator Settings
              </h2>
              <p className="text-[11px] text-slate-400">
                Snapshot attribution & local browser preferences
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeSettings}
            aria-label="Close settings"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          {pendingSnapshot && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs leading-relaxed">
              <Camera size={15} className="text-amber-400 shrink-0 mt-0.5" />
              <span>
                Add your name below to stamp <strong className="text-white">{pendingSnapshot.sectionTitle}</strong> snapshots with{' '}
                <span className="font-mono text-amber-300">scenario set by [your name]</span>. Your snapshot will download immediately after saving.
              </span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="settings-author-name" className="text-xs font-semibold text-slate-200">
              Your Name (for Snapshot Headers)
            </label>
            <input
              ref={inputRef}
              id="settings-author-name"
              type="text"
              maxLength={60}
              value={draftName}
              onChange={(e) => {
                setDraftName(e.target.value);
                if (errorText) setErrorText(null);
              }}
              placeholder="e.g. Jordan Smith"
              className="w-full bg-[#0A0C10] border border-white/15 focus:border-amber-500/60 rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none transition-colors"
            />
            <p className="text-[11px] text-slate-400">
              Stored locally in this browser. Included on all downloaded section PNG snapshots.
            </p>
          </div>

          {/* Live Header Preview */}
          <div className="rounded-lg bg-[#0A0C10] border border-white/10 p-3 flex flex-col gap-1">
            <span className="text-[10px] font-semibold text-slate-500">Snapshot Header Preview</span>
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="text-amber-400 font-bold truncate">VICTORIAN STATE ELECTION SIMULATOR</span>
              <span className="text-slate-200 shrink-0">
                {trimmedDraft ? `scenario set by ${trimmedDraft}` : 'scenario set by [your name]'}
              </span>
            </div>
          </div>

          {errorText && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">
              {errorText}
            </p>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
            {userName ? (
              <button
                type="button"
                onClick={() => {
                  clearUserName();
                  setDraftName('');
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Clear Name</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeSettings}
                className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                id="btn-save-settings"
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 transition-colors cursor-pointer disabled:opacity-60"
              >
                {pendingSnapshot ? <Camera size={13} /> : <Check size={13} />}
                <span>
                  {isSaving
                    ? 'Saving...'
                    : pendingSnapshot
                    ? 'Save & Download Snapshot'
                    : 'Save Settings'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
