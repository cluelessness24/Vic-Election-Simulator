/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  PartyGroup,
  PartyTransferFlow,
  getPartyColor,
  getPartyLabel,
  getPartyCode,
} from '../utils/preferenceEngine';
import { PREFERENCE_DATA } from '../preferenceData';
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
  ALP: 'toALP',
  COALITION: 'toCoalition',
  GRN: 'toGreens',
  ON: 'toOneNation',
  OTH: 'toOther',
};

export const PARTIES_LIST: PartyGroup[] = ['ALP', 'COALITION', 'GRN', 'ON', 'OTH'];

type MatrixViewMode = 'grid' | 'bar';

interface PreferenceDistributionMatrixProps {
  scopeId: string | null;
  scopeTitle: string;
  currentTransferFlows: Record<PartyGroup, PartyTransferFlow>;
  baselineTransferFlows: Record<PartyGroup, PartyTransferFlow>;
  transferOverrides: Partial<Record<PartyGroup, Partial<PartyTransferFlow>>>;
  activeFlows: Set<string>;
  onUpdateTransferRow: (fromParty: PartyGroup, nextFlow: PartyTransferFlow) => void;
  onResetTransferRow?: (fromParty: PartyGroup) => void;
  onResetAllTransfers?: () => void;
}

export const PreferenceDistributionMatrix: React.FC<PreferenceDistributionMatrixProps> = ({
  scopeId,
  scopeTitle,
  currentTransferFlows,
  baselineTransferFlows,
  transferOverrides,
  activeFlows,
  onUpdateTransferRow,
  onResetTransferRow,
  onResetAllTransfers,
}) => {
  const [viewMode, setViewMode] = useState<MatrixViewMode>('grid');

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

    if (scopeId && PREFERENCE_DATA[scopeId]) {
      const seat = PREFERENCE_DATA[scopeId];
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
              sourceLabel: 'VEC 2022 Count',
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
          sourceLabel: 'VEC 2022 Count',
          isOverridden: false,
          baselineVal,
          currentVal,
          isActiveFlow,
        };
      }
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

  let aecCount = 0;
  let modelCount = 0;
  let overrideCount = 0;

  PARTIES_LIST.forEach((from) => {
    PARTIES_LIST.forEach((to) => {
      if (from !== to) {
        const info = getCellProvenance(from, to);
        if (info.isOverridden) overrideCount++;
        else if (info.source === 'AEC_BENCHMARK') aecCount++;
        else modelCount++;
      }
    });
  });

  return (
    <div className="flex flex-col gap-3 pt-4 border-t border-white/10 text-xs font-sans">
      {/* Header Row with View Mode Toggle (Grid View | Bar View) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-col min-w-0">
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
          <p className="text-[11px] text-slate-400 mt-0.5">
            Drag any cell or bar segment vertically (<span className="text-amber-400 font-bold">▲▼</span>) or use <span className="font-mono text-slate-300">+/-</span> buttons · Select a single district to open its elimination Sankey
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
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

          {/* Grid View | Bar View Toggle */}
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
        </div>
      </div>

      {/* Compact Data Source Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-[10.5px]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-slate-300 font-medium">
            <Database size={11} className="text-slate-400" />
            Provenance:
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            <span>Model Avg ({modelCount})</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-purple-200">
            <span className="w-2 h-2 rounded-full bg-purple-400" />
            <span>AEC Benchmark ({aecCount})</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>User Override ({overrideCount})</span>
          </span>
        </div>
        <span className="text-[10px] font-mono text-slate-500 whitespace-nowrap">
          Shift + +/- for 0.1% step
        </span>
      </div>

      {/* MODE 1: GRID VIEW */}
      {viewMode === 'grid' && (
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0D1117]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-900/90 border-b border-white/10">
                <th className="p-2.5 text-[10px] font-semibold tracking-wider text-slate-400 min-w-[125px]">
                  Excluded \ Recipient
                </th>
                {PARTIES_LIST.map((toParty) => (
                  <th
                    key={toParty}
                    className="p-2 text-center min-w-[92px] border-l border-white/10"
                  >
                    <div className="flex flex-col items-center gap-0.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: getPartyColor(toParty) }}
                        />
                        <span className="font-bold text-white text-[11px]">
                          {getPartyCode(toParty)}
                        </span>
                      </div>
                      <span className="text-[9.5px] text-slate-400 font-normal truncate max-w-[84px]">
                        {getPartyLabel(toParty)}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {PARTIES_LIST.map((fromParty) => {
                const rowHasOverride = PARTIES_LIST.some(
                  (to) => to !== fromParty && getCellProvenance(fromParty, to).isOverridden
                );
                return (
                  <tr key={fromParty} className="hover:bg-white/[0.02] transition-colors">
                    {/* Excluded Party Row Header */}
                    <td className="p-2.5 bg-slate-900/60 font-medium border-r border-white/10 align-middle">
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: getPartyColor(fromParty) }}
                          />
                          <div className="flex flex-col min-w-0">
                            <span className="font-bold text-white text-[11px] truncate">
                              {getPartyLabel(fromParty)}
                            </span>
                            <span className="text-[9.5px] text-slate-400 font-mono">
                              {getPartyCode(fromParty)}
                            </span>
                          </div>
                        </div>
                        {rowHasOverride && onResetTransferRow && (
                          <button
                            type="button"
                            onClick={() => onResetTransferRow(fromParty)}
                            className="p-1 rounded text-amber-300 hover:text-white hover:bg-amber-500/20 transition-colors cursor-pointer shrink-0"
                            title={`Reset all ${getPartyLabel(fromParty)} transfer flows to baseline`}
                            aria-label={`Reset ${getPartyLabel(fromParty)} row`}
                          >
                            <RotateCcw size={11} />
                          </button>
                        )}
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
                      }

                      const cellRing = isDraggingThis
                        ? 'inset 0 0 0 2px #FFFFFF'
                        : cellInfo.isOverridden
                        ? 'inset 0 0 0 1.5px rgba(245,158,11,0.75)'
                        : undefined;

                      return (
                        <td
                          key={toParty}
                          onMouseDown={(e) => startMouseDrag(e, fromParty, toParty)}
                          onTouchStart={(e) => startTouchDrag(e, fromParty, toParty, false)}
                          title={`${getPartyLabel(fromParty)} → ${getPartyLabel(
                            toParty
                          )}: ${cellInfo.currentVal.toFixed(1)}% (${
                            cellInfo.sourceLabel
                          }). Drag up/down or use +/- buttons to adjust.`}
                          className={`p-1.5 text-center border-l border-white/5 transition-colors relative cursor-ns-resize select-none touch-none group ${cellBg} ${cellTextColor} hover:brightness-115`}
                          style={{
                            boxShadow: cellRing,
                            touchAction: 'none',
                          }}
                        >
                          <div className="flex flex-col items-center justify-center gap-1">
                            {/* Top Row: Provenance / Reset */}
                            <div className="w-full flex items-center justify-between px-0.5 text-[9px] font-mono">
                              <span className="opacity-70 uppercase tracking-tight">
                                {cellInfo.isOverridden
                                  ? 'Custom'
                                  : cellInfo.source === 'AEC_BENCHMARK'
                                  ? 'AEC'
                                  : 'AVG'}
                              </span>
                              {cellInfo.isOverridden && (
                                <button
                                  type="button"
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onTouchStart={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleResetCell(fromParty, toParty);
                                  }}
                                  className="text-amber-300 hover:text-white p-0.5 rounded hover:bg-black/30 cursor-pointer leading-none"
                                  title={`Reset ${getPartyLabel(fromParty)} → ${getPartyLabel(
                                    toParty
                                  )} back to ${cellInfo.baselineVal.toFixed(1)}%`}
                                  aria-label={`Reset ${getPartyLabel(fromParty)} to ${getPartyLabel(
                                    toParty
                                  )}`}
                                >
                                  <RotateCcw size={9} />
                                </button>
                              )}
                            </div>

                            {/* Center Value & +/- Stepper Buttons */}
                            <div className="flex items-center justify-center gap-1 w-full">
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
                                title={`Decrease ${getPartyLabel(fromParty)} → ${getPartyLabel(
                                  toParty
                                )} (-0.5%, Shift -0.1%)`}
                                aria-label={`Decrease ${getPartyLabel(fromParty)} to ${getPartyLabel(
                                  toParty
                                )}`}
                              >
                                <Minus size={10} />
                              </button>

                              <span className="font-mono tabular-nums font-bold text-[11.5px] min-w-[40px] text-center">
                                {cellInfo.currentVal.toFixed(1)}%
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
                                className="w-5 h-5 rounded bg-black/35 hover:bg-black/60 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                title={`Increase ${getPartyLabel(fromParty)} → ${getPartyLabel(
                                  toParty
                                )} (+0.5%, Shift +0.1%)`}
                                aria-label={`Increase ${getPartyLabel(fromParty)} to ${getPartyLabel(
                                  toParty
                                )}`}
                              >
                                <Plus size={10} />
                              </button>
                            </div>

                            {/* Baseline Sub-caption when Overridden */}
                            {cellInfo.isOverridden && (
                              <span className="text-[9px] font-mono tabular-nums text-amber-300/85 leading-none">
                                Base: {cellInfo.baselineVal.toFixed(1)}%
                              </span>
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
        <div className="flex flex-col gap-3">
          {PARTIES_LIST.map((fromParty) => {
            const recipientParties = PARTIES_LIST.filter((p) => p !== fromParty);
            const rowValues = getRowValues(fromParty);
            const rowHasOverride = recipientParties.some(
              (to) => getCellProvenance(fromParty, to).isOverridden
            );

            return (
              <div
                key={fromParty}
                className="flex flex-col gap-1.5 bg-[#0D1117] border border-white/10 rounded-xl p-2.5"
              >
                {/* Excluded Party Row Header */}
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: getPartyColor(fromParty) }}
                    />
                    <span className="text-xs font-semibold text-white truncate">
                      From {getPartyLabel(fromParty)}
                    </span>
                    <span className="text-[10.5px] font-mono text-slate-400">
                      ({getPartyCode(fromParty)}) → 100%
                    </span>
                    {rowHasOverride && (
                      <span className="text-[10px] font-mono text-amber-300">
                        · Custom
                      </span>
                    )}
                  </div>

                  {rowHasOverride && onResetTransferRow && (
                    <button
                      type="button"
                      onClick={() => onResetTransferRow(fromParty)}
                      className="inline-flex items-center gap-1 text-[10.5px] font-medium text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 px-2 py-0.5 rounded transition-colors cursor-pointer whitespace-nowrap"
                      title={`Reset ${getPartyLabel(fromParty)} preference row to baseline`}
                    >
                      <RotateCcw size={10} />
                      <span>Reset Row</span>
                    </button>
                  )}
                </div>

                {/* Segmented Row Flow Bar */}
                <div className="w-full overflow-x-auto pb-0.5 scrollbar-thin">
                  <div className="h-18 min-w-[420px] w-full bg-white/5 rounded-lg overflow-hidden flex border border-white/10 select-none touch-pan-x">
                    {recipientParties.map((toParty) => {
                      const pct = rowValues[toParty] || 0;
                      const cellInfo = getCellProvenance(fromParty, toParty);
                      const isDraggingThis =
                        dragState?.fromParty === fromParty &&
                        dragState?.toParty === toParty;
                      const flexBasis = Math.max(8, pct);

                      return (
                        <div
                          key={toParty}
                          onMouseDown={(e) => startMouseDrag(e, fromParty, toParty)}
                          onTouchStart={(e) => startTouchDrag(e, fromParty, toParty, true)}
                          style={{
                            flex: `${flexBasis} 1 0%`,
                            minWidth: '72px',
                            backgroundColor: getPartyColor(toParty),
                          }}
                          title={`${getPartyLabel(fromParty)} → ${getPartyLabel(
                            toParty
                          )}: ${pct.toFixed(1)}% (Base: ${cellInfo.baselineVal.toFixed(
                            1
                          )}%). Drag vertically or use +/- buttons.`}
                          className={`h-full relative flex flex-col items-center justify-between py-1 px-1.5 text-white font-sans cursor-ns-resize group overflow-hidden border-r border-black/25 last:border-r-0 transition-all duration-75 ${
                            isDraggingThis
                              ? 'ring-2 ring-white z-10 brightness-110'
                              : 'hover:brightness-105'
                          }`}
                        >
                          {/* Top Row: Recipient Code + Step Up (+) */}
                          <div className="w-full flex items-center justify-between gap-1 opacity-85 group-hover:opacity-100">
                            <span className="text-[10px] font-bold font-mono tracking-tight truncate">
                              {getPartyCode(toParty)}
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
                              className="p-0.5 rounded bg-black/25 hover:bg-black/45 text-white transition-colors cursor-pointer"
                              title={`Increase ${getPartyLabel(fromParty)} → ${getPartyLabel(
                                toParty
                              )} (+0.5%, Shift +0.1%)`}
                              aria-label={`Increase ${getPartyLabel(fromParty)} to ${getPartyLabel(
                                toParty
                              )}`}
                            >
                              <Plus size={10} />
                            </button>
                          </div>

                          {/* Center: Transfer Percentage */}
                          <div className="flex flex-col items-center justify-center my-auto pointer-events-none">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums font-bold leading-none ${
                                cellInfo.isOverridden
                                  ? 'bg-black/55 text-amber-300 ring-1 ring-amber-400/70'
                                  : 'bg-black/35 text-white'
                              }`}
                            >
                              {pct.toFixed(1)}%
                            </span>
                          </div>

                          {/* Bottom Row: Base or Recipient Label + Step Down (-) */}
                          <div className="w-full flex items-center justify-between gap-1 opacity-85 group-hover:opacity-100">
                            <span className="text-[8.5px] font-mono tabular-nums text-white/80 truncate">
                              {cellInfo.isOverridden
                                ? `B:${cellInfo.baselineVal.toFixed(0)}%`
                                : getPartyLabel(toParty)}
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
                                  e.shiftKey ? -0.1 : -0.5
                                );
                              }}
                              className="p-0.5 rounded bg-black/25 hover:bg-black/45 text-white transition-colors cursor-pointer"
                              title={`Decrease ${getPartyLabel(fromParty)} → ${getPartyLabel(
                                toParty
                              )} (-0.5%, Shift -0.1%)`}
                              aria-label={`Decrease ${getPartyLabel(fromParty)} to ${getPartyLabel(
                                toParty
                              )}`}
                            >
                              <Minus size={10} />
                            </button>
                          </div>

                          {isDraggingThis && (
                            <div className="absolute inset-0 bg-white/10 pointer-events-none flex items-center justify-center">
                              <MoveVertical size={18} className="text-white animate-bounce" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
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
    </div>
  );
};
