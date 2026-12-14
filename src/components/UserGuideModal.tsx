/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  GitFork,
  Sliders,
  MapPin,
  Paintbrush,
  BarChart3,
  FileCode,
  Layers,
  Sparkles,
} from 'lucide-react';
import { PARTIES } from '../data';

export type GuideTab =
  | 'quickstart'
  | 'party_swing'
  | 'preference_flow'
  | 'map_and_paint'
  | 'seats'
  | 'export_share';

export interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: GuideTab;
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'quickstart',
}) => {
  const [activeTab, setActiveTab] = useState<GuideTab>(initialTab);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const tabs: { id: GuideTab; label: string; icon: React.ReactNode }[] = [
    { id: 'quickstart', label: 'Quick Start', icon: <Sparkles size={15} /> },
    { id: 'party_swing', label: 'Party Swings', icon: <Sliders size={15} /> },
    { id: 'preference_flow', label: 'Preference Flows', icon: <GitFork size={15} /> },
    { id: 'map_and_paint', label: 'Cartogram & Chamber', icon: <MapPin size={15} /> },
    { id: 'seats', label: 'Profile & Directory', icon: <BarChart3 size={15} /> },
    { id: 'export_share', label: 'Share & Restore', icon: <FileCode size={15} /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-[#12161F] border border-white/15 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden text-slate-200"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <BookOpen size={18} />
            </div>
            <div>
              <h2
                id="guide-modal-title"
                className="text-lg font-serif italic text-white leading-tight"
              >
                Victorian Election Explorer — User Guide
              </h2>
              <p className="text-xs text-slate-400">
                Unified primary swing and preferential flow modeling across all 88 seats
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 pt-3 border-b border-white/10 bg-black/20 overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-t-lg transition-all shrink-0 cursor-pointer border-b-2 ${
                  isActive
                    ? 'border-amber-400 text-amber-300 bg-white/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm text-slate-300 leading-relaxed font-sans">
          {activeTab === 'quickstart' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent p-4 rounded-lg border border-amber-500/20">
                <h3 className="text-base font-semibold text-amber-300 mb-1 flex items-center gap-2">
                  <Sparkles size={16} />
                  Unified Simulation Engine
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Victoria&apos;s Legislative Assembly has <strong>88 single-member electorates</strong>, with <strong>45 seats</strong> needed for a majority government. Switch between the <strong>2022 Official</strong> and bundled <strong>2026 VEC</strong> baselines, and model primary vote swings across all 7 parties, custom preference distribution rates, polling presets, and manual seat overrides in one unified instant-runoff engine.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-white/5 border border-white/5 space-y-2">
                  <div className="w-7 h-7 rounded bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <h4 className="font-semibold text-white text-xs uppercase tracking-wider">
                    Pick a Poll or Swing Parties
                  </h4>
                  <p className="text-xs text-slate-400">
                    Start from the 2022 or 2026 VEC baseline, choose a published poll, historical election, or scenario preset at the top, or drag the 7-party swing bar vertically to test custom primary shifts.
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-white/5 border border-white/5 space-y-2">
                  <div className="w-7 h-7 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                    2
                  </div>
                  <h4 className="font-semibold text-white text-xs uppercase tracking-wider">
                    Tune Preference Flows
                  </h4>
                  <p className="text-xs text-slate-400">
                    At Statewide or Regional scope, edit cross-party transfers in the Preference Distribution Matrix (Grid or Bar view). Click any single seat to open its interactive elimination Sankey.
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-white/5 border border-white/5 space-y-2">
                  <div className="w-7 h-7 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                    3
                  </div>
                  <h4 className="font-semibold text-white text-xs uppercase tracking-wider">
                    Share One Scenario Code
                  </h4>
                  <p className="text-xs text-slate-400">
                    Export or restore your entire scenario—baseline year, primary swings, preference transfers, and painted seat overrides—in a single unified <code className="text-amber-300">VIC1:</code> string.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-black/20 border border-white/5 space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Political Parties Represented
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 text-xs">
                  {Object.entries(PARTIES).map(([code, party]) => (
                    <div key={code} className="flex items-center gap-2 p-2 rounded bg-white/5">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{
                          backgroundColor: party.color,
                          border: code === 'VS' ? '1px solid #71717A' : undefined,
                        }}
                      />
                      <span className="font-medium text-white truncate">{party.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'party_swing' && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <h3 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
                  <Sliders size={16} className="text-amber-400" />
                  Primary Vote Swings (7-Party Bar)
                </h3>
                <p className="text-xs text-slate-400">
                  Adjust primary votes independently across Vic Socialists, Greens, Labor, OTH, Liberal, National, and One Nation. Each seat automatically resolves its LNP primary swing to Liberal or National based on local contest history.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-white/5 border border-white/5 space-y-2">
                  <h4 className="font-semibold text-xs uppercase tracking-wider text-amber-400">
                    Controls &amp; Rebalancing
                  </h4>
                  <ul className="text-xs text-slate-400 space-y-1.5 list-disc pl-4">
                    <li><strong>Drag Up / Down:</strong> Increases or decreases that party&apos;s primary vote swing (bounded to 0%–100% effective share).</li>
                    <li><strong>Fine Step Buttons:</strong> Click the small arrow buttons on each party block to step by ±0.1%.</li>
                    <li><strong>Auto-Rebalance Toggle:</strong> Keeps total primary vote at 100%, or switch OFF to adjust parties independently within headroom.</li>
                  </ul>
                </div>

                <div className="p-4 rounded-lg bg-white/5 border border-white/5 space-y-2">
                  <h4 className="font-semibold text-xs uppercase tracking-wider text-blue-400">
                    Global Presets &amp; Scoping
                  </h4>
                  <ul className="text-xs text-slate-400 space-y-1.5 list-disc pl-4">
                    <li><strong>Active Scope Targeting:</strong> Presets and sliders apply Statewide by default, or only to the selected Region (11 seats) or District (1 seat).</li>
                    <li><strong>Hierarchical Inheritance:</strong> Child seat/region adjustments inherit cleanly from parent statewide swings unless overridden.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'preference_flow' && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <h3 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
                  <GitFork size={16} className="text-amber-400" />
                  Scope-Adaptive Preference Flows
                </h3>
                <p className="text-xs text-slate-400">
                  The simulator automatically pairs your active scope with the right preference tool so multi-seat averages and single-seat elimination orders are never confused.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-lg bg-white/5 border border-white/5 flex gap-3">
                  <div className="font-bold text-amber-400 text-xs shrink-0 mt-0.5">A.</div>
                  <div>
                    <h5 className="font-semibold text-white text-xs">
                      Statewide &amp; Regional Matrix (Grid View &amp; Bar View)
                    </h5>
                    <p className="text-xs text-slate-400 mt-1">
                      When viewing Statewide or any Region, the <strong>Preference Distribution Matrix</strong> appears automatically. Switch between <strong>Grid View</strong> (numeric cells) and <strong>Bar View</strong> (proportional row bars). Drag any cell or segment vertically, or click <code className="text-amber-300">+</code>/<code className="text-amber-300">-</code> buttons (±0.5%, or hold Shift for ±0.1%)—each row automatically rebalances to 100.0%.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-white/5 border border-white/5 flex gap-3">
                  <div className="font-bold text-amber-400 text-xs shrink-0 mt-0.5">B.</div>
                  <div>
                    <h5 className="font-semibold text-white text-xs">
                      Single-District Elimination Sankey
                    </h5>
                    <p className="text-xs text-slate-400 mt-1">
                      Selecting a single electorate replaces the matrix with that seat&apos;s interactive <strong>Elimination Sankey</strong>. Drag Round 1 primary badges (synced directly with the 7-party swing bar above) or drag transfer ribbon handles to trace exact 2CP outcomes. Any OTH candidate finishing in the Top 5 on primary votes stays in the race through later rounds while minor OTH candidates flow out in Round 1.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'map_and_paint' && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <h3 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
                  <MapPin size={16} className="text-amber-400" />
                  Cartogram Map, Hemicycle &amp; Paintbrush Mode
                </h3>
                <p className="text-xs text-slate-400">
                  Every electorate can be inspected, filtered, or manually overridden to any party.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-white/5 border border-white/5 space-y-2">
                  <h4 className="font-semibold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                    <Paintbrush size={14} className="text-amber-400" />
                    Rapid Paintbrush Override
                  </h4>
                  <ol className="text-xs text-slate-400 space-y-1 list-decimal pl-4">
                    <li>Select a party brush above the Cartogram map.</li>
                    <li>Click any seat on the map or hemicycle to assign that seat manually.</li>
                    <li>Clear overrides at any time from the global overrides bar or hemicycle.</li>
                  </ol>
                </div>

                <div className="p-4 rounded-lg bg-white/5 border border-white/5 space-y-2">
                  <h4 className="font-semibold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                    <Layers size={14} className="text-blue-400" />
                    Parliament Hemicycle
                  </h4>
                  <ul className="text-xs text-slate-400 space-y-1 list-disc pl-4">
                    <li>Dotted line denotes the <strong>45-seat majority threshold</strong>.</li>
                    <li>Live counters track seats held by every party.</li>
                    <li>Manually overridden seats show a distinct indicator dot.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'seats' && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <h3 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
                  <BarChart3 size={16} className="text-amber-400" />
                  Seat Margin Breakdown &amp; Electorate Directory
                </h3>
                <p className="text-xs text-slate-400">
                  Inspect all 88 Legislative Assembly seats, track seats flipping under your scenario, and drill into seat-level details.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-white/5 border border-white/5 space-y-2">
                  <h4 className="font-semibold text-xs uppercase tracking-wider text-amber-400">
                    Filters &amp; Search
                  </h4>
                  <ul className="text-xs text-slate-400 space-y-1.5 list-disc pl-4">
                    <li><strong>Live Search:</strong> Search by electorate name or sitting member.</li>
                    <li><strong>Status Filter:</strong> Isolate flipped seats immediately.</li>
                    <li><strong>Marginality Filter:</strong> Filter Ultra-Marginal (&lt;3%), Marginal (&lt;5%), or Safe (&gt;10%) seats.</li>
                  </ul>
                </div>

                <div className="p-4 rounded-lg bg-white/5 border border-white/5 space-y-2">
                  <h4 className="font-semibold text-xs uppercase tracking-wider text-blue-400">
                    Interactive Zoom &amp; Snapshots
                  </h4>
                  <ul className="text-xs text-slate-400 space-y-1.5 list-disc pl-4">
                    <li>Click any row to select that district across the map, hemicycle, and Sankey flow diagram.</li>
                    <li>Use the camera button on any section header to export a clean high-resolution PNG snapshot.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'export_share' && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <h3 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
                  <FileCode size={16} className="text-amber-400" />
                  Unified Scenario Sharing (<code className="text-amber-300">VIC1:</code>)
                </h3>
                <p className="text-xs text-slate-400">
                  Share or restore your complete simulation in one portable string or <code className="text-amber-300">.txt</code> file.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-white/5 border border-white/5 space-y-2">
                <h5 className="font-semibold text-white text-xs">What <code className="text-amber-300">VIC1:</code> Captures</h5>
                <ul className="text-xs text-slate-400 space-y-1 list-disc pl-4">
                  <li><code className="text-amber-300">B[2026]</code> — Optional baseline selector (2022 Official or 2026 VEC full distributions)</li>
                  <li><code className="text-amber-300">P[...]</code>, <code className="text-amber-300">R[...]</code>, <code className="text-amber-300">S[...]</code> — Global, regional, and seat-level 7-party primary swings</li>
                  <li><code className="text-amber-300">T[...]</code>, <code className="text-amber-300">TR[...]</code>, <code className="text-amber-300">TS[...]</code> — Custom preference transfer flow overrides</li>
                  <li><code className="text-amber-300">O[...]</code> — Manual painted seat overrides</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/10 bg-white/[0.02]">
          <div className="text-xs text-slate-500">
            Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-300 font-mono text-[10px]">Esc</kbd> to close
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded-lg transition-all cursor-pointer"
          >
            Got It, Let&apos;s Explore
          </button>
        </div>
      </div>
    </div>
  );
};
