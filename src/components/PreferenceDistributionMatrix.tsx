/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  PartyGroup,
  PartyTransferFlow,
  getPartyColor,
  getPartyLabel,
  getPartyCode,
  getBaselinePreferenceMap,
  getScopeBaselineData,
  computeAdjustedTransferFlows,
} from '../utils/preferenceEngine';
import { BaselineYear } from '../types/simulator';
import {
  Table,
  SlidersHorizontal,
  Database,
  Info,
  RotateCcw,
  Plus,
  Minus,
  MoveVertical,
} from 'lucide-react';

export type PreferenceSourceType =
  | 'USER_OVERRIDE'
  | 'VEC_OFFICIAL'
  | 'AEC_BENCHMARK'
  | 'MODEL_AVERAGE';

export const PARTY_TO_FLOW_KEY: Record<PartyGroup, keyof PartyTransferFlow> = {
  VS: 'toVicSocialists',
  GRN: 'toGreens',
  ALP: 'toALP',
  OTH: 'toOther',
  COALITION: 'toCoalition',
  ON: 'toOneNation',
};

export const PARTIES_LIST: PartyGroup[] = ['VS', 'GRN', 'ALP', 'OTH', 'COALITION', 'ON'];

type MatrixViewMode = 'grid' | 'bar';

interface PreferenceDistributionMatrixProps {
  scopeId: string | null;
  scopeTitle: string;
  baselineYear?: BaselineYear;
  officialSeatCount?: number;
  totalScopeSeats?: number;
  observedPartyCounts?: Record<PartyGroup, number>;
  currentTransferFlows: Record<PartyGroup, PartyTransferFlow>;
  baselineTransferFlows: Record<PartyGroup, PartyTransferFlow>;
  transferOverrides: Partial<Record<PartyGroup, Partial<PartyTransferFlow>>>;
  activeFlows: Set<string>;
  flowDistrictCounts?: Record<string, number>;
  flowSeatLists?: Record<string, string[]>;
  onUpdateTransferRow: (fromParty: PartyGroup, nextFlow: PartyTransferFlow) => void;
  onResetTransferRow?: (fromParty: PartyGroup) => void;
  onResetAllTransfers?: () => void;
}

export const PreferenceDistributionMatrix: React.FC<PreferenceDistributionMatrixProps> = ({
  scopeId,
  scopeTitle,
  baselineYear = '2022' as BaselineYear,
  officialSeatCount,
  totalScopeSeats,
  observedPartyCounts,
  currentTransferFlows,
  baselineTransferFlows,
  transferOverrides,
  activeFlows,
  flowDistrictCounts = {},
  flowSeatLists = {},
  onUpdateTransferRow,
  onResetTransferRow,
  onResetAllTransfers,
}) => {
  const [viewMode, setViewMode] = useState<MatrixViewMode>('grid');
  const [showStepperButtons, setShowStepperButtons] = useState<boolean>(true);
  const [showDistrictCounts, setShowDistrictCounts] = useState<boolean>(false);
  const [hoveredStateAvg, setHoveredStateAvg] = useState<{
    fromParty: PartyGroup;
    toParty: PartyGroup;
  } | null>(null);
  const [hoveredSeatListTooltip, setHoveredSeatListTooltip] = useState<{
    title: string;
    subtitle: string;
    seats: string[];
    rect: DOMRect;
  } | null>(null);

  const rowSeatLists = useMemo(() => {
    const map: Record<PartyGroup, string[]> = {
      VS: [],
      GRN: [],
      ALP: [],
      OTH: [],
      COALITION: [],
      ON: [],
    };
    PARTIES_LIST.forEach((fromParty) => {
      const seatSet = new Set<string>();
      PARTIES_LIST.forEach((toParty) => {
        if (fromParty === toParty) return;
        const list = flowSeatLists[`${fromParty}->${toParty}`];
        list?.forEach((name) => seatSet.add(name));
      });
      map[fromParty] = Array.from(seatSet).sort((a, b) => a.localeCompare(b));
    });
    return map;
  }, [flowSeatLists]);

  useEffect(() => {
    const clearTooltip = () => setHoveredSeatListTooltip(null);
    window.addEventListener('scroll', clearTooltip, true);
    return () => window.removeEventListener('scroll', clearTooltip, true);
  }, []);

  const stateAverageFlows = useMemo(() => {
    const stateBaseline = getScopeBaselineData(null, baselineYear);
    return computeAdjustedTransferFlows(
      stateBaseline.transferFlows,
      true,
      {},
      true,
      baselineYear
    );
  }, [baselineYear]);

  const getStateRowValues = useCallback(
    (fromParty: PartyGroup): Record<PartyGroup, number> => {
      const flow = stateAverageFlows[fromParty];
      return {
        VS: flow?.toVicSocialists ?? 0,
        GRN: flow?.toGreens ?? 0,
        ALP: flow?.toALP ?? 0,
        OTH: flow?.toOther ?? 0,
        COALITION: flow?.toCoalition ?? 0,
        ON: flow?.toOneNation ?? 0,
      };
    },
    [stateAverageFlows]
  );

  const [dragState, setDragState] = useState<{
    fromParty: PartyGroup;
    toParty: PartyGroup;
    startRow: Record<PartyGroup, number>;
  } | null>(null);
  const dragStartYRef = useRef<number>(0);
  const touchStartXRef = useRef<number>(0);
  const touchStartYRef = useRef<number>(0);
  const isVerticalDragRef = useRef<boolean>(false);

  const buildNormalizedRowFrom = useCallback(
    (
      fromParty: PartyGroup,
      targetParty: PartyGroup,
      desiredPct: number,
      baseRow: Record<PartyGroup, number>
    ): PartyTransferFlow => {
      const clampedTarget = Math.max(0, Math.min(100, Number(desiredPct.toFixed(1))));
      const others = PARTIES_LIST.filter((p) => p !== fromParty && p !== targetParty);
      const remaining = Math.max(0, Number((100 - clampedTarget).toFixed(1)));

      const currentOthersSum = others.reduce((sum, p) => sum + Math.max(0, baseRow[p] || 0), 0);
      const nextRow: Record<PartyGroup, number> = {
        ...baseRow,
        [fromParty]: 0,
        [targetParty]: clampedTarget,
      };

      if (currentOthersSum > 0.05) {
        let allocated = 0;
        others.forEach((p, idx) => {
          if (idx === others.length - 1) {
            nextRow[p] = Math.max(0, Number((remaining - allocated).toFixed(1)));
          } else {
            const share = Number(
              ((Math.max(0, baseRow[p] || 0) / currentOthersSum) * remaining).toFixed(1)
            );
            nextRow[p] = Math.max(0, share);
            allocated = Number((allocated + nextRow[p]).toFixed(1));
          }
        });
      } else {
        let allocated = 0;
        others.forEach((p, idx) => {
          if (idx === others.length - 1) {
            nextRow[p] = Math.max(0, Number((remaining - allocated).toFixed(1)));
          } else {
            const equalShare = Number((remaining / others.length).toFixed(1));
            nextRow[p] = equalShare;
            allocated = Number((allocated + equalShare).toFixed(1));
          }
        });
      }

      return {
        toALP: nextRow.ALP,
        toCoalition: nextRow.COALITION,
        toGreens: nextRow.GRN,
        toVicSocialists: nextRow.VS,
        toOneNation: nextRow.ON,
        toOther: nextRow.OTH,
      };
    },
    []
  );

  const getRowValues = useCallback(
    (fromParty: PartyGroup): Record<PartyGroup, number> => {
      const flow = currentTransferFlows[fromParty];
      return {
        ALP: flow?.toALP ?? 0,
        COALITION: flow?.toCoalition ?? 0,
        GRN: flow?.toGreens ?? 0,
        VS: flow?.toVicSocialists ?? 0,
        ON: flow?.toOneNation ?? 0,
        OTH: flow?.toOther ?? 0,
      };
    },
    [currentTransferFlows]
  );

  const handleStepCell = (
    fromParty: PartyGroup,
    toParty: PartyGroup,
    stepDelta: number
  ) => {
    const row = getRowValues(fromParty);
    const nextFlow = buildNormalizedRowFrom(
      fromParty,
      toParty,
      (row[toParty] || 0) + stepDelta,
      row
    );
    onUpdateTransferRow(fromParty, nextFlow);
  };

  const handleResetCell = (fromParty: PartyGroup, toParty: PartyGroup) => {
    const baseFlow = baselineTransferFlows[fromParty];
    const baseVal = baseFlow?.[PARTY_TO_FLOW_KEY[toParty]] ?? 0;
    const row = getRowValues(fromParty);
    const nextFlow = buildNormalizedRowFrom(fromParty, toParty, baseVal, row);

    // If all recipients in the resulting row match baseline within 0.2%, clear the whole row override
    const allNearBaseline = PARTIES_LIST.filter((p) => p !== fromParty).every((p) => {
      const k = PARTY_TO_FLOW_KEY[p];
      return Math.abs((nextFlow[k] || 0) - (baseFlow?.[k] || 0)) < 0.2;
    });

    if (allNearBaseline && onResetTransferRow) {
      onResetTransferRow(fromParty);
    } else {
      onUpdateTransferRow(fromParty, nextFlow);
    }
  };

  const startMouseDrag = (
    e: React.MouseEvent,
    fromParty: PartyGroup,
    toParty: PartyGroup
  ) => {
    e.preventDefault();
    setHoveredSeatListTooltip(null);
    dragStartYRef.current = e.clientY;
    setDragState({
      fromParty,
      toParty,
      startRow: getRowValues(fromParty),
    });
  };

  const startTouchDrag = (
    e: React.TouchEvent,
    fromParty: PartyGroup,
    toParty: PartyGroup,
    requireAxisLock: boolean
  ) => {
    if (!e.touches[0]) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    dragStartYRef.current = e.touches[0].clientY;
    isVerticalDragRef.current = !requireAxisLock;
    setDragState({
      fromParty,
      toParty,
      startRow: getRowValues(fromParty),
    });
  };

  useEffect(() => {
    if (!dragState) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaY = dragStartYRef.current - e.clientY;
      const pctChange = deltaY * 0.25;
      const startVal = dragState.startRow[dragState.toParty] || 0;
      const nextFlow = buildNormalizedRowFrom(
        dragState.fromParty,
        dragState.toParty,
        startVal + pctChange,
        dragState.startRow
      );
      onUpdateTransferRow(dragState.fromParty, nextFlow);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!e.touches[0]) return;
      const dx = Math.abs(e.touches[0].clientX - touchStartXRef.current);
      const dy = Math.abs(e.touches[0].clientY - touchStartYRef.current);

      if (!isVerticalDragRef.current) {
        if (dx > dy && dx > 6) {
          setDragState(null);
          return;
        }
        if (dy > 6 && dy >= dx) {
          isVerticalDragRef.current = true;
        }
      }

      if (isVerticalDragRef.current) {
        if (e.cancelable) e.preventDefault();
        const deltaY = dragStartYRef.current - e.touches[0].clientY;
        const pctChange = deltaY * 0.25;
        const startVal = dragState.startRow[dragState.toParty] || 0;
        const nextFlow = buildNormalizedRowFrom(
          dragState.fromParty,
          dragState.toParty,
          startVal + pctChange,
          dragState.startRow
        );
        onUpdateTransferRow(dragState.fromParty, nextFlow);
      }
    };

    const handleEnd = () => {
      setDragState(null);
      isVerticalDragRef.current = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleEnd);
    window.addEventListener('touchcancel', handleEnd);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleEnd);
      window.removeEventListener('touchcancel', handleEnd);
    };
  }, [dragState, buildNormalizedRowFrom, onUpdateTransferRow]);

  const getCellProvenance = (
    fromParty: PartyGroup,
    toParty: PartyGroup
  ): {
    source: PreferenceSourceType;
    sourceLabel: string;
    isOverridden: boolean;
    baselineVal: number;
    currentVal: number;
    isActiveFlow: boolean;
  } => {
    const flowKey = PARTY_TO_FLOW_KEY[toParty];
    const baselineVal = baselineTransferFlows[fromParty]?.[flowKey] ?? 0;
    const currentVal = currentTransferFlows[fromParty]?.[flowKey] ?? baselineVal;
    const isExplicitOverride = Boolean(
      transferOverrides?.[fromParty] &&
        transferOverrides[fromParty]![flowKey] !== undefined &&
        Math.abs(currentVal - baselineVal) >= 0.05
    );
    const isActiveFlow = activeFlows.has(`${fromParty}->${toParty}`);

    if (isExplicitOverride) {
      return {
        source: 'USER_OVERRIDE',
        sourceLabel: 'User Override',
        isOverridden: true,
        baselineVal,
        currentVal,
        isActiveFlow,
      };
    }

    const prefMap = getBaselinePreferenceMap(baselineYear);
    const vecLabel = baselineYear === '2026' ? 'VEC 2026 Count' : 'VEC 2022 Count';

    if (scopeId && prefMap[scopeId]) {
      const seat = prefMap[scopeId];
      if (seat.hasOfficialDistribution) {
        if (fromParty === 'ON' || toParty === 'ON') {
          const seatHadON = (seat.primaryVotes.ON || 0) > 0;
          const seatHadONTransfers =
            (seat.transferFlows[fromParty]?.toOneNation || 0) > 0.5 ||
            (fromParty === 'ON' &&
              ((seat.transferFlows.ON?.toALP || 0) > 0 ||
                (seat.transferFlows.ON?.toCoalition || 0) > 0));

          if (seatHadON && seatHadONTransfers) {
            return {
              source: 'VEC_OFFICIAL',
              sourceLabel: vecLabel,
              isOverridden: false,
              baselineVal,
              currentVal,
              isActiveFlow,
            };
          }
          return {
            source: 'AEC_BENCHMARK',
            sourceLabel: 'AEC Senate Benchmark',
            isOverridden: false,
            baselineVal,
            currentVal,
            isActiveFlow,
          };
        }
        return {
          source: 'VEC_OFFICIAL',
          sourceLabel: vecLabel,
          isOverridden: false,
          baselineVal,
          currentVal,
          isActiveFlow,
        };
      }
    }

    if (baselineYear === '2026') {
      const observedCount = observedPartyCounts?.[fromParty];
      if (observedCount !== undefined && observedCount === 0) {
        return {
          source: 'MODEL_AVERAGE',
          sourceLabel: 'VEC 2026 Statewide Observed Avg (0 exclusions in scope)',
          isOverridden: false,
          baselineVal,
          currentVal,
          isActiveFlow,
        };
      }
      return {
        source: 'VEC_OFFICIAL',
        sourceLabel:
          observedCount !== undefined
            ? `VEC 2026 Observed Avg (${observedCount} ${observedCount === 1 ? 'district' : 'districts'} in scope)`
            : 'VEC 2026 Observed Avg',
        isOverridden: false,
        baselineVal,
        currentVal,
        isActiveFlow,
      };
    }

    if (fromParty === 'ON' || toParty === 'ON') {
      return {
        source: 'AEC_BENCHMARK',
        sourceLabel: 'AEC Senate Benchmark',
        isOverridden: false,
        baselineVal,
        currentVal,
        isActiveFlow,
      };
    }

    return {
      source: 'MODEL_AVERAGE',
      sourceLabel: 'Regional / State Average',
      isOverridden: false,
      baselineVal,
      currentVal,
      isActiveFlow,
    };
  };

  let vecCount = 0;
  let aecCount = 0;
  let modelCount = 0;
  let overrideCount = 0;

  PARTIES_LIST.forEach((from) => {
    PARTIES_LIST.forEach((to) => {
      if (from !== to) {
        const info = getCellProvenance(from, to);
        if (info.isOverridden) overrideCount++;
        else if (info.source === 'VEC_OFFICIAL') vecCount++;
        else if (info.source === 'AEC_BENCHMARK') aecCount++;
        else modelCount++;
      }
    });
  });

  return (
    <div className="flex flex-col gap-3 pt-4 border-t border-white/10 text-xs font-sans">
      {/* Row 1: Title */}
      <div className="flex items-center gap-2 flex-wrap">
        <h4 className="text-xs font-semibold text-white tracking-wide">
          Preference Distribution Matrix
        </h4>
        <span className="text-[11px] text-slate-400 font-mono truncate">
          · {scopeTitle}
        </span>
        {overrideCount > 0 && (
          <span className="text-[11px] font-mono text-amber-300">
            · {overrideCount} custom {overrideCount === 1 ? 'flow' : 'flows'}
          </span>
        )}
      </div>

      {/* Row 2: Notes & Instructions (separate row from buttons) */}
      <div className="flex flex-col gap-2">
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Drag any cell or bar segment vertically (<span className="text-amber-400 font-bold">▲▼</span>)
          {showStepperButtons ? (
            <>
              {' '}or use <span className="font-mono text-slate-300">+/-</span> buttons (<span className="font-mono text-slate-300">Shift + +/-</span> for 0.1% step).
            </>
          ) : (
            ' to adjust.'
          )}
        </p>

        <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-200 text-[11px] leading-snug">
          <Info size={13} className="shrink-0 mt-0.5 text-blue-400" />
          <span>
            Select a single district on the map or electorate list to show its interactive elimination Sankey diagram.
          </span>
        </div>
      </div>

      {/* Row 3: Action Buttons (Grid View | Bar View Toggle + +/- Toggle + Reset Flows) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Preference matrix display mode"
            className="flex items-center gap-1 p-0.5 bg-black/40 border border-white/10 rounded-lg"
          >
            <button
              type="button"
              id="btn-matrix-mode-grid"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'grid'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <Table size={12} />
              <span>Grid View</span>
            </button>
            <button
              type="button"
              id="btn-matrix-mode-bar"
              onClick={() => setViewMode('bar')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'bar'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <SlidersHorizontal size={12} />
              <span>Bar View</span>
            </button>
          </div>

          <label
            htmlFor="chk-matrix-show-steppers"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-200 cursor-pointer select-none whitespace-nowrap"
            title="Show or hide +/- stepper buttons. When hidden in Bar View, segments render at exact percentage widths."
          >
            <input
              id="chk-matrix-show-steppers"
              type="checkbox"
              checked={showStepperButtons}
              onChange={(e) => setShowStepperButtons(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-white/25 bg-[#0D1117] accent-amber-500 cursor-pointer"
            />
            <span>Show +/- buttons</span>
          </label>

          {viewMode === 'grid' && (
            <label
              htmlFor="chk-matrix-show-district-counts"
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-200 cursor-pointer select-none whitespace-nowrap"
              title="Show how many districts within the current scope use each preference flow combination"
            >
              <input
                id="chk-matrix-show-district-counts"
                type="checkbox"
                checked={showDistrictCounts}
                onChange={(e) => setShowDistrictCounts(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-white/25 bg-[#0D1117] accent-amber-500 cursor-pointer"
              />
              <span>Show district counts</span>
            </label>
          )}
        </div>

        {overrideCount > 0 && onResetAllTransfers && (
          <button
            type="button"
            id="btn-reset-matrix-flows"
            onClick={onResetAllTransfers}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            title="Reset all custom preference transfer rates for this scope"
          >
            <RotateCcw size={11} />
            <span>Reset Flows</span>
          </button>
        )}
      </div>

      {/* Compact Data Source Legend */}
      {showStepperButtons && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-[10.5px] text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-slate-300 font-medium">
            <Database size={11} className="text-slate-400" />
            {baselineYear === '2026' &&
            officialSeatCount !== undefined &&
            totalScopeSeats !== undefined
              ? `Provenance (${officialSeatCount}/${totalScopeSeats} VEC 2026 distributions):`
              : 'Provenance:'}
          </span>
          {baselineYear === '2026' ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>VEC 2026 Scope Avg ({vecCount})</span>
              </span>
              {modelCount > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  <span>State Fallback ({modelCount})</span>
                </span>
              )}
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-400" />
                <span>Model Avg ({modelCount})</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-purple-200">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                <span>AEC Benchmark ({aecCount})</span>
              </span>
            </>
          )}
          <span className="inline-flex items-center gap-1.5 text-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>User Override ({overrideCount})</span>
          </span>
        </div>
      )}

      {/* MODE 1: GRID VIEW */}
      {viewMode === 'grid' && (
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0D1117]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-900/90 border-b border-white/10">
                <th className="p-2.5 text-[10px] font-semibold tracking-wider text-slate-400 min-w-[102px]">
                  Excluded \ To
                </th>
                {PARTIES_LIST.map((toParty) => (
                  <th
                    key={toParty}
                    title={getPartyLabel(toParty)}
                    className="p-2 text-center min-w-[92px] border-l border-white/10"
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/25"
                        style={{ backgroundColor: getPartyColor(toParty) }}
                      />
                      <span className="font-bold text-white text-[11px] font-mono">
                        {getPartyCode(toParty)}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {PARTIES_LIST.map((fromParty) => {
                const rowValues = getRowValues(fromParty);
                const rowHasOverride = PARTIES_LIST.some(
                  (to) => to !== fromParty && getCellProvenance(fromParty, to).isOverridden
                );
                const rowSegments = PARTIES_LIST.filter((to) => to !== fromParty).map((to) => ({
                  party: to,
                  pct: Math.max(0, rowValues[to] || 0),
                }));
                const rowTotal = rowSegments.reduce((sum, seg) => sum + seg.pct, 0) || 100;

                return (
                  <tr key={fromParty} className="hover:bg-white/[0.02] transition-colors">
                    {/* Excluded Party Row Header + Stacked 100% Distribution Bar */}
                    <td
                      className="p-2.5 bg-slate-900/60 font-medium border-r border-white/10 align-middle"
                      title={`${getPartyLabel(fromParty)} (${getPartyCode(fromParty)}) preference split`}
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/25"
                              style={{ backgroundColor: getPartyColor(fromParty) }}
                            />
                            <span className="font-bold text-white text-[11px] font-mono">
                              {getPartyCode(fromParty)}
                            </span>
                          </div>
                          {rowHasOverride && onResetTransferRow && (
                            <button
                              type="button"
                              onClick={() => onResetTransferRow(fromParty)}
                              className="p-1 rounded text-amber-300 hover:text-white hover:bg-amber-500/20 transition-colors cursor-pointer shrink-0"
                              title={`Reset all ${getPartyCode(fromParty)} transfer flows to baseline`}
                              aria-label={`Reset ${getPartyCode(fromParty)} row`}
                            >
                              <RotateCcw size={11} />
                            </button>
                          )}
                        </div>

                        {/* Stacked Mini Distribution Bar */}
                        <div
                          className="h-1.5 w-full rounded-full overflow-hidden flex bg-black/50 border border-white/10"
                          title={rowSegments
                            .filter((seg) => seg.pct > 0)
                            .map((seg) => `${getPartyCode(seg.party)} ${seg.pct.toFixed(1)}%`)
                            .join(' · ')}
                        >
                          {rowSegments.map((seg) =>
                            seg.pct > 0 ? (
                              <div
                                key={seg.party}
                                style={{
                                  width: `${(seg.pct / rowTotal) * 100}%`,
                                  backgroundColor:
                                    seg.party === 'VS' ? '#52525B' : getPartyColor(seg.party),
                                }}
                                className="h-full transition-all duration-150"
                              />
                            ) : null
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Recipient Cells */}
                    {PARTIES_LIST.map((toParty) => {
                      if (fromParty === toParty) {
                        return (
                          <td
                            key={toParty}
                            className="p-2 text-center border-l border-white/5 bg-black/35 text-slate-600 font-mono select-none"
                            title="Same party: preferences cannot transfer to self"
                          >
                            —
                          </td>
                        );
                      }

                      const cellInfo = getCellProvenance(fromParty, toParty);
                      const isDraggingThis =
                        dragState?.fromParty === fromParty &&
                        dragState?.toParty === toParty;

                      let cellBg = 'bg-slate-800/35';
                      let cellTextColor = 'text-slate-200';
                      if (cellInfo.isOverridden) {
                        cellBg = 'bg-amber-500/20';
                        cellTextColor = 'text-amber-200';
                      } else if (cellInfo.source === 'AEC_BENCHMARK') {
                        cellBg = 'bg-[#3B0764]/65';
                        cellTextColor = 'text-purple-100';
                      } else if (cellInfo.source === 'VEC_OFFICIAL') {
                        cellBg = 'bg-emerald-950/35';
                        cellTextColor = 'text-emerald-100';
                      }

                      const cellRing = isDraggingThis
                        ? 'inset 0 0 0 2px #FFFFFF'
                        : cellInfo.isOverridden
                        ? 'inset 0 0 0 1.5px rgba(245,158,11,0.75)'
                        : undefined;

                      const barWidthPct = Math.max(0, Math.min(100, cellInfo.currentVal));
                      const baselinePct = Math.max(0, Math.min(100, cellInfo.baselineVal));
                      const barColor =
                        toParty === 'VS' ? '#52525B' : getPartyColor(toParty);
                      const flowKey = `${fromParty}->${toParty}`;
                      const flowSeats = flowSeatLists[flowKey] || [];
                      const districtUsageCount =
                        flowSeatLists[flowKey] !== undefined
                          ? flowSeats.length
                          : flowDistrictCounts[flowKey] ?? 0;
                      const scopeSeatLabel =
                        totalScopeSeats !== undefined
                          ? `Used in ${districtUsageCount} of ${totalScopeSeats} districts in scope. `
                          : `Used in ${districtUsageCount} ${
                              districtUsageCount === 1 ? 'district' : 'districts'
                            } in scope. `;

                      return (
                        <td
                          key={toParty}
                          onMouseDown={(e) => startMouseDrag(e, fromParty, toParty)}
                          onTouchStart={(e) => startTouchDrag(e, fromParty, toParty, false)}
                          title={`${getPartyCode(fromParty)} → ${getPartyCode(
                            toParty
                          )}: ${cellInfo.currentVal.toFixed(1)}% (${
                            cellInfo.sourceLabel
                          }). ${showDistrictCounts ? scopeSeatLabel : ''}Drag up/down or use +/- buttons to adjust.`}
                          className={`p-2 text-center border-l border-white/5 transition-colors relative cursor-ns-resize select-none touch-none group ${cellBg} ${cellTextColor} hover:brightness-115`}
                          style={{
                            boxShadow: cellRing,
                            touchAction: 'none',
                          }}
                        >
                          <div className="flex flex-col items-center justify-center gap-1.5">
                            {/* Center Value & Optional +/- Stepper Buttons */}
                            <div className="flex items-center justify-center gap-1 w-full">
                              {showStepperButtons && (
                                <button
                                  type="button"
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onTouchStart={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStepCell(
                                      fromParty,
                                      toParty,
                                      e.shiftKey ? -0.1 : -0.5
                                    );
                                  }}
                                  className="w-5 h-5 rounded bg-black/35 hover:bg-black/60 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                  title={`Decrease ${getPartyCode(fromParty)} → ${getPartyCode(
                                    toParty
                                  )} (-0.5%, Shift -0.1%)`}
                                  aria-label={`Decrease ${getPartyCode(fromParty)} to ${getPartyCode(
                                    toParty
                                  )}`}
                                >
                                  <Minus size={10} />
                                </button>
                              )}

                              <span className="font-mono tabular-nums font-bold text-[11.5px] min-w-[40px] text-center">
                                {cellInfo.currentVal.toFixed(1)}%
                              </span>

                              {showStepperButtons && (
                                <button
                                  type="button"
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onTouchStart={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStepCell(
                                      fromParty,
                                      toParty,
                                      e.shiftKey ? 0.1 : 0.5
                                    );
                                  }}
                                  className="w-5 h-5 rounded bg-black/35 hover:bg-black/60 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                  title={`Increase ${getPartyCode(fromParty)} → ${getPartyCode(
                                    toParty
                                  )} (+0.5%, Shift +0.1%)`}
                                  aria-label={`Increase ${getPartyCode(fromParty)} to ${getPartyCode(
                                    toParty
                                  )}`}
                                >
                                  <Plus size={10} />
                                </button>
                              )}
                            </div>

                            {/* Graphical Distribution Bar */}
                            <div className="relative w-full h-1.5 rounded-full bg-black/50 border border-white/10 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-150"
                                style={{
                                  width: `${barWidthPct}%`,
                                  backgroundColor: barColor,
                                }}
                              />
                              {cellInfo.isOverridden && (
                                <span
                                  className="absolute inset-y-0 w-0.5 bg-amber-300/90 pointer-events-none"
                                  style={{ left: `calc(${baselinePct}% - 1px)` }}
                                />
                              )}
                            </div>

                            {showDistrictCounts && (
                              <div className="w-full flex justify-center">
                                <span
                                  title=""
                                  onMouseEnter={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    setHoveredSeatListTooltip({
                                      title: `${getPartyCode(fromParty)} → ${getPartyCode(toParty)}`,
                                      subtitle:
                                        totalScopeSeats !== undefined
                                          ? `${districtUsageCount} of ${totalScopeSeats} seats`
                                          : `${districtUsageCount} ${
                                              districtUsageCount === 1 ? 'seat' : 'seats'
                                            }`,
                                      seats: flowSeats,
                                      rect,
                                    });
                                  }}
                                  onMouseLeave={() => setHoveredSeatListTooltip(null)}
                                  className={`px-1 py-0.5 rounded text-[9px] font-mono tabular-nums leading-none whitespace-nowrap cursor-help transition-colors ${
                                    districtUsageCount > 0
                                      ? 'text-sky-300 hover:bg-sky-500/15 underline decoration-dotted decoration-sky-400/50 underline-offset-2'
                                      : 'text-slate-500 hover:bg-white/5'
                                  }`}
                                >
                                  {districtUsageCount}{' '}
                                  {districtUsageCount === 1 ? 'district' : 'districts'}
                                </span>
                              </div>
                            )}

                            {cellInfo.isOverridden && (
                              <div className="w-full flex items-center justify-between gap-1 text-[9px] font-mono tabular-nums text-amber-300/90 leading-none">
                                <span>Base {cellInfo.baselineVal.toFixed(1)}%</span>
                                <button
                                  type="button"
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onTouchStart={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleResetCell(fromParty, toParty);
                                  }}
                                  className="text-amber-300 hover:text-white p-0.5 rounded hover:bg-black/35 cursor-pointer leading-none"
                                  title={`Reset ${getPartyCode(fromParty)} → ${getPartyCode(
                                    toParty
                                  )} back to ${cellInfo.baselineVal.toFixed(1)}%`}
                                  aria-label={`Reset ${getPartyCode(fromParty)} to ${getPartyCode(
                                    toParty
                                  )}`}
                                >
                                  <RotateCcw size={9} />
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* MODE 2: BAR VIEW (Segmented Party-Colored Row Bars) */}
      {viewMode === 'bar' && (
        <div className="flex flex-col gap-2">
          {PARTIES_LIST.map((fromParty) => {
            const recipientParties = PARTIES_LIST.filter((p) => p !== fromParty);
            const rowValues = getRowValues(fromParty);
            const stateRowValues = getStateRowValues(fromParty);
            const rowSum =
              recipientParties.reduce(
                (sum, p) => sum + Math.max(0, rowValues[p] || 0),
                0
              ) || 100;
            const stateRowSum =
              recipientParties.reduce(
                (sum, p) => sum + Math.max(0, stateRowValues[p] || 0),
                0
              ) || 100;
            const rowHasOverride = recipientParties.some(
              (to) => getCellProvenance(fromParty, to).isOverridden
            );
            const smallSegments = !showStepperButtons
              ? recipientParties
                  .map((p) => {
                    const pct = Math.max(0, rowValues[p] || 0);
                    const exactWidthPct = (pct / rowSum) * 100;
                    return { party: p, pct, exactWidthPct };
                  })
                  .filter((item) => item.pct > 0.01 && item.exactWidthPct < 5.2)
              : [];

            return (
              <div
                key={fromParty}
                className="flex flex-col gap-1 bg-[#0D1117] border border-white/10 rounded-xl p-2"
              >
                {/* Excluded Party Row Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0 border border-white/25"
                      style={{ backgroundColor: getPartyColor(fromParty) }}
                    />
                    <span className="text-[11px] font-semibold text-white truncate">
                      From {getPartyLabel(fromParty)}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      ({getPartyCode(fromParty)}) → 100%
                    </span>
                    <span
                      onMouseEnter={(e) => {
                        const rowSeats = rowSeatLists[fromParty] || [];
                        const rect = e.currentTarget.getBoundingClientRect();
                        setHoveredSeatListTooltip({
                          title: `From ${getPartyLabel(fromParty)} (${getPartyCode(fromParty)})`,
                          subtitle:
                            totalScopeSeats !== undefined
                              ? `${rowSeats.length} of ${totalScopeSeats} seats`
                              : `${rowSeats.length} ${
                                  rowSeats.length === 1 ? 'seat' : 'seats'
                                }`,
                          seats: rowSeats,
                          rect,
                        });
                      }}
                      onMouseLeave={() => setHoveredSeatListTooltip(null)}
                      className={`px-1 py-0.5 rounded text-[10px] font-mono tabular-nums leading-none whitespace-nowrap cursor-help transition-colors ${
                        (rowSeatLists[fromParty]?.length ?? 0) > 0
                          ? 'text-sky-300 hover:bg-sky-500/15 underline decoration-dotted decoration-sky-400/50 underline-offset-2'
                          : 'text-slate-500 hover:bg-white/5'
                      }`}
                    >
                      · {rowSeatLists[fromParty]?.length ?? 0}{' '}
                      {(rowSeatLists[fromParty]?.length ?? 0) === 1 ? 'seat' : 'seats'}
                    </span>
                    {rowHasOverride && (
                      <span className="text-[10px] font-mono text-amber-300">
                        · Custom
                      </span>
                    )}
                    {smallSegments.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9.5px] font-mono text-slate-300 pl-1 border-l border-white/10">
                        {smallSegments.map((item) => (
                          <span
                            key={item.party}
                            className="inline-flex items-center gap-1 whitespace-nowrap"
                            title={`${getPartyCode(fromParty)} → ${getPartyCode(item.party)}: ${item.pct.toFixed(1)}%`}
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{
                                backgroundColor:
                                  item.party === 'VS' ? '#71717A' : getPartyColor(item.party),
                              }}
                            />
                            <span>
                              {getPartyCode(item.party)} {item.pct.toFixed(1)}%
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {rowHasOverride && onResetTransferRow && (
                    <button
                      type="button"
                      onClick={() => onResetTransferRow(fromParty)}
                      className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 px-1.5 py-0.5 rounded transition-colors cursor-pointer whitespace-nowrap"
                      title={`Reset ${getPartyLabel(fromParty)} preference row to baseline`}
                    >
                      <RotateCcw size={10} />
                      <span>Reset Row</span>
                    </button>
                  )}
                </div>

                {/* Segmented Row Flow Bar */}
                <div className="w-full overflow-x-auto pb-0.5 scrollbar-thin">
                  <div
                    className={`h-10 w-full bg-white/5 rounded-lg overflow-hidden flex border border-white/10 select-none touch-pan-x ${
                      showStepperButtons ? 'min-w-[460px]' : ''
                    }`}
                  >
                    {recipientParties.map((toParty) => {
                      const pct = Math.max(0, rowValues[toParty] || 0);
                      if (!showStepperButtons && pct <= 0.01) {
                        return null;
                      }

                      const cellInfo = getCellProvenance(fromParty, toParty);
                      const isDraggingThis =
                        dragState?.fromParty === fromParty &&
                        dragState?.toParty === toParty;
                      const exactWidthPct = (pct / rowSum) * 100;
                      const flexBasis = Math.max(8, pct);

                      return (
                        <div
                          key={toParty}
                          onMouseDown={(e) => startMouseDrag(e, fromParty, toParty)}
                          onTouchStart={(e) => startTouchDrag(e, fromParty, toParty, true)}
                          style={
                            showStepperButtons
                              ? {
                                  flex: `${flexBasis} 1 0%`,
                                  minWidth: '78px',
                                  backgroundColor: getPartyColor(toParty),
                                }
                              : {
                                  width: `${exactWidthPct}%`,
                                  flex: '0 0 auto',
                                  minWidth: 0,
                                  backgroundColor: getPartyColor(toParty),
                                }
                          }
                          title={`${getPartyCode(fromParty)} → ${getPartyCode(
                            toParty
                          )}: ${pct.toFixed(1)}% (Base: ${cellInfo.baselineVal.toFixed(
                            1
                          )}%). Drag vertically${showStepperButtons ? ' or use +/- buttons' : ''} to adjust.`}
                          className={`h-full relative flex flex-col items-center justify-between py-1 ${
                            showStepperButtons
                              ? 'px-1'
                              : exactWidthPct >= 5.2
                              ? 'px-0.5'
                              : 'px-0'
                          } text-white font-sans cursor-ns-resize group overflow-hidden border-r border-white/15 last:border-r-0 transition-all duration-75 ${
                            isDraggingThis
                              ? 'ring-2 ring-white z-10 brightness-110'
                              : 'hover:brightness-105'
                          }`}
                        >
                          {showStepperButtons ? (
                            <>
                              {/* Top Line: Recipient Code & Optional Override Baseline */}
                              <div className="w-full flex items-center justify-between gap-1 px-0.5 leading-none pointer-events-none">
                                <span className="text-[9px] font-bold font-mono tracking-tight truncate opacity-90">
                                  {getPartyCode(toParty)}
                                </span>
                                {cellInfo.isOverridden && (
                                  <span className="text-[8px] font-mono tabular-nums text-amber-200/90 shrink-0">
                                    B:{cellInfo.baselineVal.toFixed(0)}%
                                  </span>
                                )}
                              </div>

                              {/* Bottom Line: [-] Percentage [+] */}
                              <div className="w-full flex items-center justify-between gap-0.5">
                                <button
                                  type="button"
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onTouchStart={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStepCell(
                                      fromParty,
                                      toParty,
                                      e.shiftKey ? -0.1 : -0.5
                                    );
                                  }}
                                  className="w-4 h-4 rounded bg-black/25 hover:bg-black/50 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                  title={`Decrease ${getPartyCode(fromParty)} → ${getPartyCode(
                                    toParty
                                  )} (-0.5%, Shift -0.1%)`}
                                  aria-label={`Decrease ${getPartyCode(fromParty)} to ${getPartyCode(
                                    toParty
                                  )}`}
                                >
                                  <Minus size={9} />
                                </button>

                                <span
                                  className={`px-1 py-0.5 rounded text-[10.5px] font-mono tabular-nums font-bold leading-none pointer-events-none ${
                                    cellInfo.isOverridden
                                      ? 'bg-black/55 text-amber-300 ring-1 ring-amber-400/70'
                                      : 'bg-black/35 text-white'
                                  }`}
                                >
                                  {pct.toFixed(1)}%
                                </span>

                                <button
                                  type="button"
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onTouchStart={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStepCell(
                                      fromParty,
                                      toParty,
                                      e.shiftKey ? 0.1 : 0.5
                                    );
                                  }}
                                  className="w-4 h-4 rounded bg-black/25 hover:bg-black/50 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                  title={`Increase ${getPartyCode(fromParty)} → ${getPartyCode(
                                    toParty
                                  )} (+0.5%, Shift +0.1%)`}
                                  aria-label={`Increase ${getPartyCode(fromParty)} to ${getPartyCode(
                                    toParty
                                  )}`}
                                >
                                  <Plus size={9} />
                                </button>
                              </div>
                            </>
                          ) : exactWidthPct >= 5.2 ? (
                            <>
                              {/* Medium & Wide Proportional Segments */}
                              <div className="w-full flex items-center justify-center gap-1 px-0.5 leading-none pointer-events-none">
                                <span className="text-[8.5px] font-bold font-mono tracking-tight truncate opacity-95">
                                  {getPartyCode(toParty)}
                                </span>
                                {cellInfo.isOverridden && exactWidthPct >= 14 && (
                                  <span className="text-[8px] font-mono tabular-nums text-amber-200/90 shrink-0">
                                    B:{cellInfo.baselineVal.toFixed(0)}%
                                  </span>
                                )}
                              </div>

                              <span
                                className={`${
                                  exactWidthPct >= 8
                                    ? 'px-1 py-0.5 rounded text-[10px]'
                                    : 'px-0.5 py-0.5 rounded text-[9px]'
                                } font-mono tabular-nums font-bold leading-none pointer-events-none my-auto ${
                                  cellInfo.isOverridden
                                    ? 'bg-black/55 text-amber-300 ring-1 ring-amber-400/70'
                                    : 'bg-black/35 text-white'
                                }`}
                              >
                                {exactWidthPct >= 7.5
                                  ? `${pct.toFixed(1)}%`
                                  : `${Math.round(pct)}%`}
                              </span>
                            </>
                          ) : exactWidthPct >= 2.1 ? (
                            /* Compact % label inside narrow segments */
                            <span
                              className={`font-mono tabular-nums font-bold leading-none pointer-events-none my-auto [text-shadow:0_1px_2px_rgba(0,0,0,0.95)] ${
                                exactWidthPct >= 3.6 ? 'text-[9px]' : 'text-[8px]'
                              } ${cellInfo.isOverridden ? 'text-amber-300' : 'text-white'}`}
                            >
                              {exactWidthPct >= 3.6
                                ? `${pct.toFixed(1)}%`
                                : `${Math.round(pct)}%`}
                            </span>
                          ) : null}

                          {isDraggingThis && (
                            <div className="absolute inset-0 bg-white/10 pointer-events-none flex items-center justify-center">
                              <MoveVertical size={15} className="text-white animate-bounce" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Thin Statewide Average Bar Line (values shown only on hover) */}
                <div
                  className="relative"
                  onMouseLeave={() =>
                    setHoveredStateAvg((prev) =>
                      prev?.fromParty === fromParty ? null : prev
                    )
                  }
                >
                  <div className="h-[5px] w-full rounded-full overflow-hidden flex bg-black/60 border border-white/10">
                    {recipientParties.map((toParty) => {
                      const statePct = Math.max(0, stateRowValues[toParty] || 0);
                      if (statePct <= 0.01) return null;
                      const stateWidthPct = (statePct / stateRowSum) * 100;
                      const isSegHovered =
                        hoveredStateAvg?.fromParty === fromParty &&
                        hoveredStateAvg?.toParty === toParty;

                      return (
                        <div
                          key={toParty}
                          onMouseEnter={() =>
                            setHoveredStateAvg({ fromParty, toParty })
                          }
                          style={{
                            width: `${stateWidthPct}%`,
                            flex: '0 0 auto',
                            backgroundColor:
                              toParty === 'VS' ? '#52525B' : getPartyColor(toParty),
                          }}
                          title={`State Avg (${getPartyCode(fromParty)} → ${getPartyCode(
                            toParty
                          )}): ${statePct.toFixed(1)}%`}
                          className={`h-full border-r border-black/40 last:border-r-0 cursor-help transition-all ${
                            isSegHovered ? 'brightness-125' : 'opacity-80 hover:opacity-100'
                          }`}
                        />
                      );
                    })}
                  </div>

                  {hoveredStateAvg?.fromParty === fromParty && (
                    <div className="absolute left-0 right-0 top-full mt-1 z-30 pointer-events-none flex justify-center">
                      <div className="bg-slate-900/95 backdrop-blur border border-white/15 rounded-md px-2.5 py-1 shadow-xl flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[10px] font-mono text-slate-200">
                        <span className="text-slate-400 font-sans font-semibold">
                          State Avg ({baselineYear}):
                        </span>
                        {recipientParties
                          .filter((p) => (stateRowValues[p] || 0) > 0.05)
                          .map((p) => {
                            const isFocused = hoveredStateAvg.toParty === p;
                            const val = stateRowValues[p] || 0;
                            return (
                              <span
                                key={p}
                                className={`inline-flex items-center gap-1 whitespace-nowrap ${
                                  isFocused ? 'text-white font-bold' : 'text-slate-400'
                                }`}
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{
                                    backgroundColor:
                                      p === 'VS' ? '#71717A' : getPartyColor(p),
                                  }}
                                />
                                <span>
                                  {getPartyCode(p)} {val.toFixed(1)}%
                                </span>
                              </span>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Educational Footnote */}
      <div className="flex items-start gap-2 p-2.5 rounded-lg bg-white/[0.03] border border-white/10 text-slate-400 text-[10.5px] leading-relaxed">
        <Info size={13} className="shrink-0 mt-0.5 text-slate-400" />
        <span>
          Each excluded party&apos;s row sums to 100.0%. When an excluded candidate&apos;s preferences point toward a party already eliminated in a district&apos;s count, those votes automatically re-apportion across continuing candidates.
        </span>
      </div>

      {/* Seat List Hover Tooltip Portal */}
      {hoveredSeatListTooltip &&
        typeof document !== 'undefined' &&
        createPortal(
          (() => {
            const { title, subtitle, seats, rect } = hoveredSeatListTooltip;
            const tooltipWidth = Math.min(340, window.innerWidth - 24);
            const showBelow = rect.top < 240;
            const left = Math.max(
              12,
              Math.min(
                window.innerWidth - tooltipWidth - 12,
                rect.left + rect.width / 2 - tooltipWidth / 2
              )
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
                className="z-50 pointer-events-none bg-[#0D1117]/95 backdrop-blur-md border border-white/15 rounded-lg p-2.5 shadow-2xl shadow-black/80 text-left font-sans"
              >
                <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-white/10">
                  <span className="text-[11px] font-bold text-white truncate">
                    {title}
                  </span>
                  <span className="text-[10px] font-mono text-sky-300 shrink-0">
                    {subtitle}
                  </span>
                </div>
                {seats.length > 0 ? (
                  <p className="text-[10px] leading-relaxed text-slate-200">
                    {seats.join(', ')}
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-400 italic">
                    No seats in this scope use this preference flow.
                  </p>
                )}
              </div>
            );
          })(),
          document.body
        )}
    </div>
  );
};
