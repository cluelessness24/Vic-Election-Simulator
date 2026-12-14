/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { PARTIES, Electorate, getCoalitionPartyForSeat } from '../data';
import { RotateCcw, ArrowUp, ArrowDown, MoveVertical } from 'lucide-react';
import {
  BaselineYear,
  SliderPartyCode,
  SLIDER_PARTIES,
  PartySwings,
  INITIAL_PARTY_SWINGS,
  STATEWIDE_BASELINE,
} from '../types/simulator';
import {
  getBaselinePreferenceMap,
  getBaselineStatewideShares,
} from '../utils/preferenceEngine';

export {
  type SliderPartyCode,
  SLIDER_PARTIES,
  type PartySwings,
  INITIAL_PARTY_SWINGS,
  STATEWIDE_BASELINE,
};

interface PartySwingBarProps {
  currentSwings: PartySwings;
  onUpdateSwings: (newSwings: PartySwings) => void;
  onResetSwings: () => void;
  selectedSeatId: string | null;
  selectedRegionId: string | null;
  electorates: Electorate[];
  baselineYear?: BaselineYear;
}

export const PartySwingBar: React.FC<PartySwingBarProps> = ({
  currentSwings,
  onUpdateSwings,
  onResetSwings,
  selectedSeatId,
  selectedRegionId,
  electorates,
  baselineYear = '2022' as BaselineYear,
}) => {
  const [draggingParty, setDraggingParty] = useState<SliderPartyCode | null>(null);
  const dragStartYRef = useRef<number>(0);
  const touchStartXRef = useRef<number>(0);
  const touchStartYRef = useRef<number>(0);
  const isVerticalDragRef = useRef<boolean>(false);
  const startSwingsRef = useRef<PartySwings>(INITIAL_PARTY_SWINGS);

  // Toggle for auto-rebalancing other parties (defaults to true)
  const [autoRebalance, setAutoRebalance] = useState<boolean>(true);

  // Compute baseline primary shares for the active scope (Seat > Region > Statewide)
  const baselineShares = useMemo<Record<SliderPartyCode, number>>(() => {
    const prefMap = getBaselinePreferenceMap(baselineYear);

    if (selectedSeatId && prefMap[selectedSeatId]) {
      const pData = prefMap[selectedSeatId];
      const seat = electorates.find((e) => e.id === selectedSeatId);
      const isNatSeat = seat ? getCoalitionPartyForSeat(seat) === 'NAT' : false;

      const alp = pData.primaryPercentages.ALP || 0;
      const grn = pData.primaryPercentages.GRN || 0;
      const vs = pData.primaryPercentages.VS || 0;
      const on = pData.primaryPercentages.ON || 0;
      const ind = pData.primaryPercentages.OTH || 0;
      const coal = pData.primaryPercentages.COALITION || 0;

      let lib = 0;
      let nat = 0;
      if (isNatSeat) {
        nat = coal;
      } else {
        lib = coal;
      }

      return {
        GRN: Math.max(0.5, grn),
        VS: Math.max(0.5, vs),
        ALP: Math.max(1.0, alp),
        IND: Math.max(1.0, ind),
        LIB: Math.max(1.0, lib),
        NAT: Math.max(1.0, nat),
        ON: Math.max(1.0, on),
      };
    }

    if (selectedRegionId) {
      const regionSeats = electorates.filter((e) => e.region === selectedRegionId);
      let totalFormal = 0;
      let alpVotes = 0;
      let grnVotes = 0;
      let vsVotes = 0;
      let onVotes = 0;
      let indVotes = 0;
      let libVotes = 0;
      let natVotes = 0;

      regionSeats.forEach((s) => {
        const pd = prefMap[s.id];
        if (pd) {
          totalFormal += pd.totalFormalVotes;
          alpVotes += pd.primaryVotes.ALP || 0;
          grnVotes += pd.primaryVotes.GRN || 0;
          vsVotes += pd.primaryVotes.VS || 0;
          onVotes += pd.primaryVotes.ON || 0;
          indVotes += pd.primaryVotes.OTH || 0;
          const coalVotes = pd.primaryVotes.COALITION || 0;
          if (s.originalParty === 'NAT') {
            natVotes += coalVotes;
          } else {
            libVotes += coalVotes;
          }
        }
      });

      if (totalFormal > 0) {
        return {
          GRN: Number(((grnVotes / totalFormal) * 100).toFixed(1)),
          VS: Number(((vsVotes / totalFormal) * 100).toFixed(1)),
          ALP: Number(((alpVotes / totalFormal) * 100).toFixed(1)),
          IND: Number(((indVotes / totalFormal) * 100).toFixed(1)),
          LIB: Number(((libVotes / totalFormal) * 100).toFixed(1)),
          NAT: Number(((natVotes / totalFormal) * 100).toFixed(1)),
          ON: Number(((onVotes / totalFormal) * 100).toFixed(1)),
        };
      }
    }

    return getBaselineStatewideShares(baselineYear);
  }, [selectedSeatId, selectedRegionId, electorates, baselineYear]);

  const effectiveShares = useMemo(() => {
    return {
      GRN: Math.max(0, baselineShares.GRN + (currentSwings.GRN || 0)),
      VS: Math.max(0, baselineShares.VS + (currentSwings.VS || 0)),
      ALP: Math.max(0, baselineShares.ALP + (currentSwings.ALP || 0)),
      IND: Math.max(0, baselineShares.IND + (currentSwings.IND || 0)),
      LIB: Math.max(0, baselineShares.LIB + (currentSwings.LIB || 0)),
      NAT: Math.max(0, baselineShares.NAT + (currentSwings.NAT || 0)),
      ON: Math.max(0, baselineShares.ON + (currentSwings.ON || 0)),
    };
  }, [baselineShares, currentSwings]);

  const totalEffectiveVote = useMemo(() => {
    const total = SLIDER_PARTIES.reduce((sum, p) => sum + effectiveShares[p], 0);
    return Number(total.toFixed(1));
  }, [effectiveShares]);

  const remainingHeadroom = useMemo(() => {
    return Number(Math.max(0, 100 - totalEffectiveVote).toFixed(1));
  }, [totalEffectiveVote]);

  const calculateRebalancedSwings = useCallback(
    (targetParty: SliderPartyCode, desiredSwing: number, baseSwings: PartySwings): PartySwings => {
      let clampedSwing = Math.max(-100, Math.min(100, desiredSwing));
      const baseShare = baselineShares[targetParty];
      if (baseShare + clampedSwing < 0) {
        clampedSwing = -baseShare;
      } else if (baseShare + clampedSwing > 100) {
        clampedSwing = 100 - baseShare;
      }
      clampedSwing = Number(clampedSwing.toFixed(1));

      const currentPartySwing = baseSwings[targetParty] || 0;
      const delta = clampedSwing - currentPartySwing;

      if (Math.abs(delta) < 0.01) {
        return { ...baseSwings, [targetParty]: clampedSwing };
      }

      const otherParties = SLIDER_PARTIES.filter((p) => p !== targetParty);
      const updatedSwings = { ...baseSwings, [targetParty]: clampedSwing };
      let remainingDeltaToAbsorb = -delta;

      for (let pass = 0; pass < 3 && Math.abs(remainingDeltaToAbsorb) > 0.05; pass++) {
        const eligibleParties = otherParties.filter((p) => {
          const eff = baselineShares[p] + (updatedSwings[p] || 0);
          if (remainingDeltaToAbsorb < 0) {
            return eff > 0.1 && (updatedSwings[p] || 0) > -100;
          }
          return eff < 99.9 && (updatedSwings[p] || 0) < 100;
        });

        if (eligibleParties.length === 0) break;

        const totalEligibleShare = eligibleParties.reduce((sum, p) => {
          const eff = Math.max(0.1, baselineShares[p] + (updatedSwings[p] || 0));
          return sum + eff;
        }, 0);

        let deltaDistributed = 0;
        eligibleParties.forEach((p) => {
          const eff = Math.max(0.1, baselineShares[p] + (updatedSwings[p] || 0));
          const proportion = eff / totalEligibleShare;
          const shareAdjustment = remainingDeltaToAbsorb * proportion;

          let newSwing = (updatedSwings[p] || 0) + shareAdjustment;
          if (baselineShares[p] + newSwing < 0) {
            newSwing = -baselineShares[p];
          } else if (baselineShares[p] + newSwing > 100) {
            newSwing = 100 - baselineShares[p];
          }
          newSwing = Math.max(-100, Math.min(100, newSwing));

          const actualAdjusted = newSwing - (updatedSwings[p] || 0);
          updatedSwings[p] = Number(newSwing.toFixed(1));
          deltaDistributed += actualAdjusted;
        });

        remainingDeltaToAbsorb -= deltaDistributed;
      }

      return updatedSwings;
    },
    [baselineShares]
  );

  const calculateIndependentSwing = useCallback(
    (targetParty: SliderPartyCode, desiredSwing: number, baseSwings: PartySwings): PartySwings => {
      const otherPartiesSum = SLIDER_PARTIES.filter((p) => p !== targetParty).reduce(
        (sum, p) => sum + Math.max(0, baselineShares[p] + (baseSwings[p] || 0)),
        0
      );

      const maxEffectiveShare = Math.max(0, 100 - otherPartiesSum);
      const baseShare = baselineShares[targetParty];
      const maxAllowedSwing = Math.min(100.0, maxEffectiveShare - baseShare);
      const minAllowedSwing = Math.max(-100.0, -baseShare);

      const clamped = Number(
        Math.max(minAllowedSwing, Math.min(maxAllowedSwing, desiredSwing)).toFixed(1)
      );

      return {
        ...baseSwings,
        [targetParty]: clamped,
      };
    },
    [baselineShares]
  );

  const getNextSwings = useCallback(
    (party: SliderPartyCode, desiredSwing: number, baseSwings: PartySwings) => {
      return autoRebalance
        ? calculateRebalancedSwings(party, desiredSwing, baseSwings)
        : calculateIndependentSwing(party, desiredSwing, baseSwings);
    },
    [autoRebalance, calculateRebalancedSwings, calculateIndependentSwing]
  );

  const handleStepSwing = (party: SliderPartyCode, stepDelta: number) => {
    const current = currentSwings[party] || 0;
    const next = getNextSwings(party, current + stepDelta, currentSwings);
    onUpdateSwings(next);
  };

  const handleMouseDown = (e: React.MouseEvent, party: SliderPartyCode) => {
    e.preventDefault();
    setDraggingParty(party);
    dragStartYRef.current = e.clientY;
    startSwingsRef.current = { ...currentSwings };
  };

  const handleTouchStart = (e: React.TouchEvent, party: SliderPartyCode) => {
    if (e.touches[0]) {
      touchStartXRef.current = e.touches[0].clientX;
      touchStartYRef.current = e.touches[0].clientY;
      dragStartYRef.current = e.touches[0].clientY;
      startSwingsRef.current = { ...currentSwings };
      isVerticalDragRef.current = false;
      setDraggingParty(party);
    }
  };

  useEffect(() => {
    if (!draggingParty) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaY = dragStartYRef.current - e.clientY;
      const swingChange = deltaY * 0.15;
      const initialPartySwing = startSwingsRef.current[draggingParty] || 0;
      const next = getNextSwings(
        draggingParty,
        initialPartySwing + swingChange,
        startSwingsRef.current
      );
      onUpdateSwings(next);
    };

    const handleMouseUp = () => {
      setDraggingParty(null);
      isVerticalDragRef.current = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!e.touches[0] || !draggingParty) return;

      const dx = Math.abs(e.touches[0].clientX - touchStartXRef.current);
      const dy = Math.abs(e.touches[0].clientY - touchStartYRef.current);

      if (!isVerticalDragRef.current) {
        if (dx > dy && dx > 6) {
          setDraggingParty(null);
          return;
        }
        if (dy > 6 && dy >= dx) {
          isVerticalDragRef.current = true;
        }
      }

      if (isVerticalDragRef.current) {
        if (e.cancelable) e.preventDefault();
        const deltaY = dragStartYRef.current - e.touches[0].clientY;
        const swingChange = deltaY * 0.15;
        const initialPartySwing = startSwingsRef.current[draggingParty] || 0;
        const next = getNextSwings(
          draggingParty,
          initialPartySwing + swingChange,
          startSwingsRef.current
        );
        onUpdateSwings(next);
      }
    };

    const handleTouchEnd = () => {
      setDraggingParty(null);
      isVerticalDragRef.current = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);
    window.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [draggingParty, getNextSwings, onUpdateSwings]);

  const hasActiveSwings = useMemo(() => {
    return SLIDER_PARTIES.some((p) => Math.abs(currentSwings[p] || 0) >= 0.1);
  }, [currentSwings]);

  return (
    <div className="flex flex-col gap-3">
      {/* Scope Header, Instructions & Controls (Stacked vertically on separate rows) */}
      <div className="flex flex-col gap-2">
        <h4 className="text-xs font-semibold text-white tracking-wide">
          Primary Vote Swings
        </h4>
        <p className="text-[11px] text-slate-400">
          Click &amp; drag vertically (<span className="text-amber-400 font-bold">▲</span> add,{' '}
          <span className="text-amber-400 font-bold">▼</span> subtract)
          {autoRebalance
            ? ' · Auto-rebalance ON'
            : ' · Auto-rebalance OFF (capped at 100%)'}
        </p>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <div
              id="toggle-auto-rebalance"
              onClick={() => setAutoRebalance(!autoRebalance)}
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer select-none"
              title={
                autoRebalance
                  ? 'Auto-rebalancing is ON: Dragging any party proportionally adjusts others to keep total vote at 100%.'
                  : 'Auto-rebalancing is OFF: Set precise independent swings per party.'
              }
            >
              <span className="text-[11px] font-sans text-slate-300 whitespace-nowrap">
                Auto-rebalance:
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={autoRebalance}
                onClick={(e) => {
                  e.stopPropagation();
                  setAutoRebalance(!autoRebalance);
                }}
                className={`relative inline-flex h-4.5 w-8 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  autoRebalance ? 'bg-amber-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out mt-0.5 ml-0.5 ${
                    autoRebalance ? 'translate-x-3.5' : 'translate-x-0'
                  }`}
                />
              </button>
              <span
                className={`text-[10px] font-mono font-bold ${
                  autoRebalance ? 'text-amber-400' : 'text-slate-400'
                }`}
              >
                {autoRebalance ? 'ON' : 'OFF'}
              </span>
            </div>

            {hasActiveSwings && (
              <button
                type="button"
                onClick={onResetSwings}
                id="btn-reset-party-swings"
                className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                title="Reset all party swings for this scope to 0.0%"
              >
                <RotateCcw size={12} />
                <span>Reset Swings (0%)</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-[10px] font-mono tabular-nums">
            <span
              className={`px-2 py-0.5 rounded font-bold border ${
                Math.abs(totalEffectiveVote - 100) < 0.1
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                  : totalEffectiveVote < 100
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                  : 'bg-red-500/10 text-red-300 border-red-500/20'
              }`}
            >
              Total Primary: {totalEffectiveVote.toFixed(1)}% / 100%
            </span>

            {!autoRebalance && remainingHeadroom > 0.05 && (
              <span className="text-slate-400 hidden sm:inline">
                ({remainingHeadroom.toFixed(1)}% headroom)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* INTERACTIVE PARTY PROGRESS BAR */}
      <div className="w-full bg-[#0D1117] border border-white/15 rounded-xl p-2.5 sm:p-3 shadow-inner">
        <div className="w-full overflow-x-auto pb-1 scrollbar-thin">
          <div
            id="party-swing-progress-slider"
            className="h-20 sm:h-22 min-w-[500px] w-full bg-white/5 rounded-lg overflow-hidden flex shadow-inner border border-white/10 select-none touch-pan-x relative"
          >
            {SLIDER_PARTIES.map((partyCode) => {
              const party = PARTIES[partyCode];
              const effShare = effectiveShares[partyCode];
              const swing = currentSwings[partyCode] || 0;
              const isDragging = draggingParty === partyCode;
              const isPositive = swing > 0.05;
              const isNegative = swing < -0.05;
              const flexBasisPct = Math.max(5.0, effShare);

              return (
                <div
                  key={partyCode}
                  id={`party-slider-${partyCode}`}
                  onMouseDown={(e) => handleMouseDown(e, partyCode)}
                  onTouchStart={(e) => handleTouchStart(e, partyCode)}
                  style={{
                    flex: `${flexBasisPct} 1 0%`,
                    minWidth: '64px',
                    backgroundColor: party.color,
                  }}
                  className={`h-full relative flex flex-col items-center justify-between py-1.5 px-1 text-white font-sans transition-all duration-75 cursor-ns-resize group overflow-hidden border-r border-black/20 last:border-r-0 ${
                    partyCode === 'VS' ? 'ring-1 ring-inset ring-white/25' : ''
                  } ${
                    isDragging
                      ? 'ring-2 ring-white z-20 brightness-110 shadow-lg'
                      : 'hover:brightness-105'
                  }`}
                  title={`${party.fullName} (${partyCode === 'IND' ? 'OTH' : partyCode}): Baseline ${baselineShares[partyCode].toFixed(1)}%, Swing: ${
                    swing >= 0 ? '+' : ''
                  }${swing.toFixed(1)}%, Current: ${effShare.toFixed(1)}%`}
                >
                  {/* Top Code & Step Up */}
                  <div className="w-full flex items-center justify-between px-1 opacity-75 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] font-bold tracking-wider font-mono">
                      {partyCode === 'IND' ? 'OTH' : partyCode}
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStepSwing(partyCode, 0.1);
                      }}
                      className="p-0.5 hover:bg-black/30 rounded text-white/80 hover:text-white transition-colors cursor-pointer"
                      title={`Increase ${partyCode === 'IND' ? 'OTH' : partyCode} swing by +0.1%`}
                      aria-label={`Increase ${partyCode === 'IND' ? 'OTH' : partyCode} swing`}
                    >
                      <ArrowUp size={11} />
                    </button>
                  </div>

                  {/* Center Swing Badge */}
                  <div className="flex flex-col items-center justify-center my-auto pointer-events-none">
                    <div
                      className={`px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums font-bold tracking-tight shadow-sm flex items-center gap-0.5 ${
                        isPositive
                          ? 'bg-black/50 text-emerald-300 ring-1 ring-emerald-400/50'
                          : isNegative
                          ? 'bg-black/50 text-red-300 ring-1 ring-red-400/50'
                          : 'bg-black/30 text-white/90'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      {swing.toFixed(1)}%
                    </div>

                    <span className="text-[10px] text-white/85 font-mono tabular-nums mt-0.5 drop-shadow">
                      {effShare.toFixed(1)}%
                    </span>
                  </div>

                  {/* Bottom Name & Step Down */}
                  <div className="w-full flex items-center justify-between px-1 opacity-75 group-hover:opacity-100 transition-opacity">
                    <span className="text-[8px] font-sans text-white/70 truncate pr-0.5">
                      {party.name}
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStepSwing(partyCode, -0.1);
                      }}
                      className="p-0.5 hover:bg-black/30 rounded text-white/80 hover:text-white transition-colors cursor-pointer"
                      title={`Decrease ${partyCode === 'IND' ? 'OTH' : partyCode} swing by -0.1%`}
                      aria-label={`Decrease ${partyCode === 'IND' ? 'OTH' : partyCode} swing`}
                    >
                      <ArrowDown size={11} />
                    </button>
                  </div>

                  {isDragging && (
                    <div className="absolute inset-0 bg-white/10 pointer-events-none flex items-center justify-center">
                      <MoveVertical size={20} className="text-white animate-bounce" />
                    </div>
                  )}
                </div>
              );
            })}

            {!autoRebalance && remainingHeadroom > 0.1 && (
              <div
                style={{
                  flex: `${remainingHeadroom} 1 0%`,
                  minWidth: '50px',
                }}
                className="h-full bg-black/40 border-l border-white/10 flex flex-col items-center justify-center text-[10px] text-slate-400 font-mono select-none px-1"
                title={`Unallocated capacity: ${remainingHeadroom.toFixed(1)}% (Total vote cannot exceed 100%)`}
              >
                <span className="text-[8px] uppercase tracking-wider opacity-60">Remaining</span>
                <span className="text-[10px] text-slate-300 font-semibold tabular-nums">
                  {remainingHeadroom.toFixed(1)}%
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
