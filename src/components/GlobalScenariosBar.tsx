/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Electorate, PARTIES, REGIONS } from '../data';
import {
  PARTY_WAVE_PRESETS,
  PartyWavePreset,
  ScenarioPresetCategory,
  getPresetScenarioState,
} from '../data/partyWavePresets';
import {
  BaselineYear,
  INITIAL_PARTY_SWINGS,
  PartySwings,
  SLIDER_PARTIES,
} from '../types/simulator';
import { getBaselineStatewideShares } from '../utils/preferenceEngine';
import { UnifiedScenarioState } from '../utils/scenarioString';
import { Newspaper, RotateCcw, Paintbrush, X, Radio, RefreshCw } from 'lucide-react';
import type { LiveVecSeatData, LiveVecSnapshot } from '../services/vecLiveScraper';

interface GlobalScenariosBarProps {
  baselineYear: BaselineYear;
  onChangeBaselineYear: (year: BaselineYear) => void;
  currentSwings: PartySwings;
  selectedSeatId: string | null;
  selectedRegionId: string | null;
  electorates: Electorate[];
  activePresetId: string | null;
  customOverridesCount: number;
  hasAnyModifications: boolean;
  onApplyPresetState: (state: UnifiedScenarioState, presetId: string) => void;
  onClearScope: () => void;
  onClearOverrides: () => void;
  onResetAll: () => void;
  liveVecSnapshot: LiveVecSnapshot | null;
  liveVecFetching: boolean;
  liveVecProgress: { done: number; total: number } | null;
  liveVecError: string | null;
  onLoadLiveVecPrimaries: () => void;
  onLoadLiveVec2cp: () => void;
}

export const GlobalScenariosBar: React.FC<GlobalScenariosBarProps> = ({
  baselineYear,
  onChangeBaselineYear,
  currentSwings,
  selectedSeatId,
  selectedRegionId,
  electorates,
  activePresetId,
  customOverridesCount,
  hasAnyModifications,
  onApplyPresetState,
  onClearScope,
  onClearOverrides,
  onResetAll,
  liveVecSnapshot,
  liveVecFetching,
  liveVecProgress,
  liveVecError,
  onLoadLiveVecPrimaries,
  onLoadLiveVec2cp,
}) => {
  const [presetFilter, setPresetFilter] = useState<'all' | ScenarioPresetCategory>('poll');
  const [hoveredPresetTooltip, setHoveredPresetTooltip] = useState<{
    preset: PartyWavePreset;
    swings: PartySwings;
    regionalCount: number;
    overrideCount: number;
    rect: DOMRect;
  } | null>(null);

  const scopeInfo = useMemo(() => {
    if (selectedSeatId) {
      const seat = electorates.find((e) => e.id === selectedSeatId);
      return {
        label: `${seat?.name || selectedSeatId} District`,
        meta: '1 Seat',
        isLocal: true,
      };
    }
    if (selectedRegionId) {
      return {
        label: `${REGIONS[selectedRegionId]?.name || selectedRegionId} Region`,
        meta: '11 Seats',
        isLocal: true,
      };
    }
    return {
      label: 'Victoria Statewide',
      meta: '88 Seats',
      isLocal: false,
    };
  }, [selectedSeatId, selectedRegionId, electorates]);

  const baselinePreset = useMemo<PartyWavePreset>(() => {
    const election2026 = PARTY_WAVE_PRESETS.find((p) => p.id === 'election_2026');
    return {
      ...(election2026 || {
        id: 'election_2026',
        name: 'Baseline',
        date: '2026 VEC',
        category: 'historical',
        description:
          'Bundled VEC 2026 full distribution of preferences across all 88 districts, including Vic Socialists and candidate-level preference flows.',
        exportString:
          'VIC1:B[2026]|P[GRN:0.0,VS:0.0,ALP:0.0,IND:0.0,LIB:0.0,NAT:0.0,ON:0.0]',
        badgeColor: '#18181B',
      }),
      name: 'Baseline',
      date: '2026 VEC',
    };
  }, []);

  const filteredPresets = useMemo(() => {
    if (presetFilter === 'historical') {
      return PARTY_WAVE_PRESETS.filter((p) => p.category === 'historical');
    }
    if (presetFilter === 'all') {
      return [
        baselinePreset,
        ...PARTY_WAVE_PRESETS.filter((p) => p.id !== 'election_2026'),
      ];
    }
    return [
      baselinePreset,
      ...PARTY_WAVE_PRESETS.filter((p) => p.category === presetFilter),
    ];
  }, [presetFilter, baselinePreset]);

  return (
    <div className="flex flex-col gap-3 pb-4 border-b border-white/10">
      {/* Scope, Baseline Year & Global Scenario Overrides Row */}
      <div className="flex flex-col gap-2 bg-black/30 px-3 py-2.5 rounded-lg border border-white/10">
        {/* Row 1: Active Scope, Baseline Selector & Override Status Note */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-slate-400 shrink-0">Active Scope:</span>
            <span
              className={`font-semibold truncate ${
                selectedSeatId
                  ? 'text-blue-300'
                  : selectedRegionId
                  ? 'text-amber-300'
                  : 'text-white'
              }`}
            >
              {scopeInfo.label}
            </span>
            <span className="text-slate-500 font-mono tabular-nums shrink-0">
              · {scopeInfo.meta}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Segmented Baseline Selector (Bundled 2022 vs 2026 VEC Full Distributions) */}
            <div
              className="flex items-center gap-1 bg-black/45 p-0.5 rounded-lg border border-white/10 shrink-0"
              role="group"
              aria-label="Election Baseline Dataset"
            >
              <button
                type="button"
                id="btn-baseline-2022"
                onClick={() => onChangeBaselineYear('2022')}
                className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  baselineYear === '2022'
                    ? 'bg-blue-500/20 text-blue-200 font-bold border border-blue-500/35'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
                title="Use official 2022 Victorian election results and preference flows as baseline"
              >
                2022 Baseline
              </button>
              <button
                type="button"
                id="btn-baseline-2026"
                onClick={() => onChangeBaselineYear('2026')}
                className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  baselineYear === '2026'
                    ? 'bg-amber-500/20 text-amber-200 font-bold border border-amber-500/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
                title="Use bundled 2026 VEC full distribution of preferences across all 88 districts"
              >
                2026 VEC Baseline
              </button>
            </div>

            {customOverridesCount > 0 && (
              <div className="flex items-center gap-1.5 text-[11px] text-amber-200 font-mono tabular-nums">
                <Paintbrush size={11} className="text-amber-400 shrink-0" />
                <span>
                  {customOverridesCount} seat{customOverridesCount !== 1 ? 's' : ''} overridden
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Row 2: Scope & Reset Action Buttons (separate row from status text) */}
        {(scopeInfo.isLocal || customOverridesCount > 0 || hasAnyModifications) && (
          <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-white/5">
            {scopeInfo.isLocal && (
              <button
                type="button"
                id="clear-active-scope-btn"
                onClick={onClearScope}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-1 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Return to Victoria Statewide scope"
              >
                <X size={11} />
                <span>Clear Scope</span>
              </button>
            )}

            {customOverridesCount > 0 && (
              <button
                type="button"
                id="btn-clear-global-overrides"
                onClick={onClearOverrides}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 px-2.5 py-1 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Paintbrush size={11} />
                <span>Clear Overrides</span>
              </button>
            )}

            {hasAnyModifications && (
              <button
                type="button"
                id="btn-reset-all-global"
                onClick={onResetAll}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-1 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Reset all primary swings, preference flows, and manual seat overrides"
              >
                <RotateCcw size={11} />
                <span>Reset All</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Global Polling & Scenario Presets */}
      <div className="flex flex-col gap-2.5 bg-white/[0.03] p-3.5 rounded-xl border border-white/10">
        {/* Row 1: Title & Scope Note */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
          <Newspaper size={13} className="text-amber-400 shrink-0" />
          <span className="text-[11px] font-semibold text-slate-200">
            Polling &amp; Scenario Presets
          </span>
          <span className="text-[11px] text-slate-500">
            · Applies to {scopeInfo.label}
          </span>
        </div>

        {/* Row 2: Filter Segmented Control Buttons (separate row from note) */}
        <div className="flex items-center gap-1 bg-black/40 p-0.5 rounded-lg border border-white/10 self-start overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setPresetFilter('poll')}
            className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              presetFilter === 'poll'
                ? 'bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            Published Polls
          </button>
          <button
            type="button"
            onClick={() => setPresetFilter('scenario')}
            className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              presetFilter === 'scenario'
                ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            Scenarios
          </button>
          <button
            type="button"
            onClick={() => setPresetFilter('historical')}
            className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              presetFilter === 'historical'
                ? 'bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            Historical
          </button>
          <button
            type="button"
            onClick={() => setPresetFilter('all')}
            className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              presetFilter === 'all'
                ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30'
                : 'text-slate-400 hover:text-white border border-transparent'
            }`}
          >
            All ({PARTY_WAVE_PRESETS.length})
          </button>
        </div>

        {/* Separate Live 2026 VEC Scenarios: Primaries vs 2CP */}
        {(() => {
          const isPrimariesActive = activePresetId === 'live_vec_primaries';
          const is2cpActive = activePresetId === 'live_vec_2cp';
          const activeBaselineShares = getBaselineStatewideShares(baselineYear);

          const livePrimaryShares = SLIDER_PARTIES.map((p) => {
            if (!liveVecSnapshot) {
              return { partyCode: p, color: PARTIES[p].color, pct: activeBaselineShares[p] };
            }
            let totalPrimary = 0;
            let partyPrimary = 0;
            (Object.values(liveVecSnapshot.seats) as LiveVecSeatData[]).forEach((seat) => {
              if (seat.formalVotes > 0) {
                totalPrimary += seat.formalVotes;
                partyPrimary += seat.primaryVotes[p] || 0;
              }
            });
            const pct =
              totalPrimary > 0 ? (partyPrimary / totalPrimary) * 100 : activeBaselineShares[p];
            return { partyCode: p, color: PARTIES[p].color, pct };
          });
          const livePrimaryTotal = livePrimaryShares.reduce((s, item) => s + item.pct, 0) || 100;

          const live2cpShares = SLIDER_PARTIES.map((p) => {
            if (!liveVecSnapshot) {
              return { partyCode: p, color: PARTIES[p].color, pct: activeBaselineShares[p] };
            }
            let total2cpVotes = 0;
            let party2cpVotes = 0;
            (Object.values(liveVecSnapshot.seats) as LiveVecSeatData[]).forEach((seat) => {
              if (seat.twoCandidateTotalVotes > 0) {
                total2cpVotes += seat.twoCandidateTotalVotes;
                seat.twoCandidatePreferred.forEach((row) => {
                  if (row.partyCode === p) party2cpVotes += row.votes;
                });
              }
            });
            const pct =
              total2cpVotes > 0 ? (party2cpVotes / total2cpVotes) * 100 : activeBaselineShares[p];
            return { partyCode: p, color: PARTIES[p].color, pct };
          });
          const live2cpTotal = live2cpShares.reduce((s, item) => s + item.pct, 0) || 100;

          const liveFetchTimeStr = liveVecSnapshot
            ? new Date(liveVecSnapshot.fetchedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })
            : null;

          return (
            <div className="flex flex-col gap-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {/* Scenario 1: Live VEC Primaries */}
                <button
                  type="button"
                  id="btn-load-live-vec-primaries"
                  disabled={liveVecFetching}
                  onClick={onLoadLiveVecPrimaries}
                  title={
                    liveVecSnapshot
                      ? `Load live 2026 VEC 1st-preference vote swings (${liveVecSnapshot.reportingPrimaryCount}/88 districts reporting; projects outcomes via preference flows)`
                      : 'Scrape live 2026 VEC HTML pages and load 1st-preference primary swings'
                  }
                  className={`relative overflow-hidden flex flex-col justify-between w-full rounded-md border text-[11px] font-sans transition-colors cursor-pointer disabled:opacity-75 disabled:cursor-wait ${
                    isPrimariesActive
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200'
                      : 'bg-emerald-500/10 hover:bg-emerald-500/15 border-emerald-500/30 hover:border-emerald-400/50 text-slate-100'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-1.5 px-2.5 py-2 min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {liveVecFetching ? (
                        <RefreshCw size={12} className="text-emerald-400 animate-spin shrink-0" />
                      ) : (
                        <Radio size={12} className="text-emerald-400 shrink-0" />
                      )}
                      <span className="font-semibold text-white truncate">
                        {liveVecFetching && liveVecProgress
                          ? `Syncing ${liveVecProgress.done}/${liveVecProgress.total}...`
                          : 'Live VEC · Primaries'}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono tabular-nums text-emerald-300/90 shrink-0">
                      {liveVecSnapshot
                        ? `${liveVecSnapshot.reportingPrimaryCount}/88 · ${liveFetchTimeStr}`
                        : '1st Pref'}
                    </span>
                  </div>

                  <div className="w-full h-[3px] flex bg-black/50 overflow-hidden">
                    {livePrimaryShares.map((item) =>
                      item.pct > 0 ? (
                        <div
                          key={item.partyCode}
                          style={{
                            width: `${(item.pct / livePrimaryTotal) * 100}%`,
                            backgroundColor: item.color,
                          }}
                          className="h-full"
                        />
                      ) : null
                    )}
                  </div>
                </button>

                {/* Scenario 2: Live VEC 2CP */}
                <button
                  type="button"
                  id="btn-load-live-vec-2cp"
                  disabled={liveVecFetching}
                  onClick={onLoadLiveVec2cp}
                  title={
                    liveVecSnapshot
                      ? `Load live 2026 VEC Two-Candidate-Preferred (2CP) results from VEC district pages (${liveVecSnapshot.reportingTwoCandidateCount}/88 districts reporting 2CP)`
                      : 'Scrape live 2026 VEC HTML pages and load Two-Candidate-Preferred (2CP) results'
                  }
                  className={`relative overflow-hidden flex flex-col justify-between w-full rounded-md border text-[11px] font-sans transition-colors cursor-pointer disabled:opacity-75 disabled:cursor-wait ${
                    is2cpActive
                      ? 'bg-teal-500/20 border-teal-400/55 text-teal-100'
                      : 'bg-teal-500/10 hover:bg-teal-500/15 border-teal-500/30 hover:border-teal-400/50 text-slate-100'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-1.5 px-2.5 py-2 min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {liveVecFetching ? (
                        <RefreshCw size={12} className="text-teal-400 animate-spin shrink-0" />
                      ) : (
                        <Radio size={12} className="text-teal-400 shrink-0" />
                      )}
                      <span className="font-semibold text-white truncate">
                        {liveVecFetching && liveVecProgress
                          ? `Syncing ${liveVecProgress.done}/${liveVecProgress.total}...`
                          : 'Live VEC · 2CP'}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono tabular-nums text-teal-300/90 shrink-0">
                      {liveVecSnapshot
                        ? `${liveVecSnapshot.reportingTwoCandidateCount}/88 · ${liveFetchTimeStr}`
                        : '2CP Table'}
                    </span>
                  </div>

                  <div className="w-full h-[3px] flex bg-black/50 overflow-hidden">
                    {live2cpShares.map((item) =>
                      item.pct > 0 ? (
                        <div
                          key={item.partyCode}
                          style={{
                            width: `${(item.pct / live2cpTotal) * 100}%`,
                            backgroundColor: item.color,
                          }}
                          className="h-full"
                        />
                      ) : null
                    )}
                  </div>
                </button>
              </div>
              {liveVecError && (
                <p className="text-[10px] text-rose-400 px-1 leading-snug">
                  {liveVecError}
                </p>
              )}
            </div>
          );
        })()}

        {/* Equal-Width Compact Preset Grid */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-1.5">
          {filteredPresets.map((preset) => {
            const decoded = getPresetScenarioState(preset);
            const regionalCount = decoded.regionalSwings
              ? Object.keys(decoded.regionalSwings).length
              : 0;
            const overrideCount = decoded.seatOverrides
              ? Object.keys(decoded.seatOverrides).length
              : 0;

            const comparisonSwings: PartySwings =
              selectedRegionId && decoded.regionalSwings?.[selectedRegionId]
                ? decoded.regionalSwings[selectedRegionId]
                : decoded.globalSwings || INITIAL_PARTY_SWINGS;

            const presetBaselineYear: BaselineYear = decoded.baselineYear || '2022';
            const swingsMatch = SLIDER_PARTIES.every(
              (p) => Math.abs((currentSwings[p] || 0) - (comparisonSwings[p] || 0)) < 0.15
            );
            const isActive =
              activePresetId === preset.id ||
              (preset.id === 'election_2026'
                ? baselineYear === '2026' &&
                  !hasAnyModifications &&
                  activePresetId !== 'live_vec_primaries' &&
                  activePresetId !== 'live_vec_2cp'
                : overrideCount === 0 &&
                  customOverridesCount === 0 &&
                  baselineYear === presetBaselineYear &&
                  swingsMatch &&
                  preset.id !== 'current_parliament');

            const presetBaseShares = getBaselineStatewideShares(presetBaselineYear);
            const presetShares = SLIDER_PARTIES.map((p) => ({
              partyCode: p,
              color: PARTIES[p].color,
              pct: Math.max(0, presetBaseShares[p] + (comparisonSwings[p] || 0)),
            }));
            const presetTotalPct =
              presetShares.reduce((sum, item) => sum + item.pct, 0) || 100;

            const updateTooltip = (el: HTMLButtonElement) => {
              setHoveredPresetTooltip({
                preset,
                swings: comparisonSwings,
                regionalCount,
                overrideCount,
                rect: el.getBoundingClientRect(),
              });
            };

            return (
              <button
                key={preset.id}
                type="button"
                id={`preset-party-wave-${preset.id}`}
                onClick={() => onApplyPresetState(decoded, preset.id)}
                onMouseEnter={(e) => updateTooltip(e.currentTarget)}
                onMouseLeave={() => setHoveredPresetTooltip(null)}
                onFocus={(e) => updateTooltip(e.currentTarget)}
                onBlur={() => setHoveredPresetTooltip(null)}
                className={`relative overflow-hidden flex flex-col justify-between w-full rounded-md border text-[11px] font-sans transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-amber-500/20 border-amber-500/45 text-amber-200'
                    : 'bg-black/30 hover:bg-white/[0.08] border-white/10 hover:border-white/25 text-slate-200'
                }`}
              >
                <div className="w-full flex items-center justify-between gap-1.5 px-2.5 py-1.5 min-w-0">
                  <span
                    className={`font-semibold leading-none truncate ${
                      isActive ? 'text-amber-200' : 'text-white'
                    }`}
                  >
                    {preset.name}
                  </span>
                  <span className="text-[10px] font-mono tabular-nums text-slate-400 leading-none shrink-0">
                    {preset.date || preset.category}
                  </span>
                </div>

                {/* Thin Party-Colored Primary Share Progress Bar Underline */}
                <div className="w-full h-[3px] flex bg-black/50 overflow-hidden">
                  {presetShares.map((item) =>
                    item.pct > 0 ? (
                      <div
                        key={item.partyCode}
                        style={{
                          width: `${(item.pct / presetTotalPct) * 100}%`,
                          backgroundColor: item.color,
                        }}
                        className="h-full"
                      />
                    ) : null
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Hover Tooltip Portal */}
        {hoveredPresetTooltip &&
          typeof document !== 'undefined' &&
          createPortal(
            (() => {
              const { preset, swings, regionalCount, overrideCount, rect } =
                hoveredPresetTooltip;
              const tooltipWidth = 290;
              const showBelow = rect.top < 155;
              const left = Math.max(
                12,
                Math.min(
                  window.innerWidth - tooltipWidth - 12,
                  rect.left + rect.width / 2 - tooltipWidth / 2
                )
              );
              const nonZeroSwings = SLIDER_PARTIES.filter(
                (p) => Math.abs(swings[p] || 0) >= 0.1
              );

              return (
                <div
                  role="tooltip"
                  style={{
                    position: 'fixed',
                    left,
                    top: showBelow ? rect.bottom + 8 : rect.top - 8,
                    transform: showBelow ? 'translateY(0)' : 'translateY(-100%)',
                    width: tooltipWidth,
                  }}
                  className="z-50 pointer-events-none bg-[#0D1117]/95 backdrop-blur-md border border-white/15 rounded-lg p-3 shadow-2xl shadow-black/80 text-left font-sans"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white truncate">
                      {preset.name}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">
                      {preset.date || preset.category}
                    </span>
                  </div>

                  {(regionalCount > 0 || overrideCount > 0) && (
                    <div className="text-[10px] font-mono text-amber-400/90 mt-0.5 flex flex-wrap gap-2">
                      {regionalCount > 0 && (
                        <span>{regionalCount} regional overlays</span>
                      )}
                      {overrideCount > 0 && (
                        <span>
                          {overrideCount} seat override{overrideCount !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1 mt-2">
                    {nonZeroSwings.length > 0 ? (
                      nonZeroSwings.map((p) => {
                        const val = swings[p] || 0;
                        const party = PARTIES[p];
                        return (
                          <span
                            key={p}
                            style={{
                              backgroundColor: party.color,
                              border: p === 'VS' ? '1px solid #71717A' : undefined,
                              textShadow: '0 1px 2px rgba(0,0,0,0.6)',
                            }}
                            className="text-[10px] font-mono tabular-nums font-bold px-1.5 py-0.5 rounded text-white inline-flex items-center gap-1 leading-none"
                          >
                            <span>{p === 'IND' ? 'OTH' : p}</span>
                            <span>
                              {val > 0 ? '+' : ''}
                              {val.toFixed(1)}%
                            </span>
                          </span>
                        );
                      })
                    ) : (
                      <span className="text-[10px] font-mono text-slate-400">
                        {overrideCount > 0
                          ? 'Baseline primary votes with historical seat map'
                          : 'Baseline primary shares (0.0%)'}
                      </span>
                    )}
                  </div>

                  {preset.description && (
                    <p className="text-[11px] text-slate-400 mt-2 leading-snug">
                      {preset.description}
                    </p>
                  )}
                </div>
              );
            })(),
            document.body
          )}
      </div>
    </div>
  );
};
