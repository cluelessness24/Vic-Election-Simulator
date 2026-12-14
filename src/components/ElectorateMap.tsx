/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Electorate, REGIONS, PARTIES, PartyCode } from '../data';
import { animate, motion, useMotionValue, useMotionValueEvent } from 'motion/react';
import { Maximize2, Minus, Plus, ZoomIn } from 'lucide-react';

import { SectionHeaderActions } from './SectionHeaderActions';
import { GuideTab } from './UserGuideModal';
import { BaselineYear } from '../types/simulator';

const PARTY_SPECTRUM: PartyCode[] = ['VS', 'GRN', 'ALP', 'IND', 'LIB', 'NAT', 'ON'];

function describePieSlice(
  cx: number,
  cy: number,
  radius: number,
  startAngleRad: number,
  endAngleRad: number
): string {
  const x1 = cx + radius * Math.cos(startAngleRad);
  const y1 = cy + radius * Math.sin(startAngleRad);
  const x2 = cx + radius * Math.cos(endAngleRad);
  const y2 = cy + radius * Math.sin(endAngleRad);
  const largeArcFlag = endAngleRad - startAngleRad > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

function getSeatAbbreviation(name: string): string {
  const words = name.trim().split(/[\s-]+/).filter(Boolean);
  if (words.length === 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

import type { TwoCandidateShareItem } from '../utils/preferenceEngine';

type SimulatedSeat = Electorate & {
  currentParty: PartyCode;
  margin: number;
  primaryShares?: Record<PartyCode, number>;
  twoCandidateShares?: TwoCandidateShareItem[];
  liveSummary?: string;
};

interface ElectorateMapProps {
  electorates: SimulatedSeat[];
  baselineYear?: BaselineYear;
  selectedId: string | null;
  onSelect: (id: string) => void;
  hoveredId: string | null;
  onHover: (id: string | null) => void;
  paintBrushParty: PartyCode | null;
  onPaintBrushPartyChange: (party: PartyCode | null) => void;
  selectedRegionId: string | null;
  onSelectRegion: (regionId: string | null) => void;
  onOpenGuide?: (tab: GuideTab) => void;
}

export const ElectorateMap: React.FC<ElectorateMapProps> = ({
  electorates,
  baselineYear = '2022',
  selectedId,
  onSelect,
  hoveredId,
  onHover,
  paintBrushParty,
  onPaintBrushPartyChange,
  selectedRegionId,
  onSelectRegion,
  onOpenGuide,
}) => {
  const [seatFillMode, setSeatFillMode] = useState<'winner' | 'primary' | '2cp'>('winner');
  const [isZoomedOut, setIsZoomedOut] = useState(false);

  const DEFAULT_CARTOGRAM_HEIGHT = 480;
  const MIN_CARTOGRAM_HEIGHT = 280;
  const MAX_CARTOGRAM_HEIGHT = 960;
  const CARTOGRAM_HEIGHT_KEY = 'vic_sim_cartogram_height_v1';

  const [cartogramHeight, setCartogramHeight] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(CARTOGRAM_HEIGHT_KEY);
      if (saved) {
        const parsed = Number.parseInt(saved, 10);
        if (!Number.isNaN(parsed)) {
          return Math.max(MIN_CARTOGRAM_HEIGHT, Math.min(MAX_CARTOGRAM_HEIGHT, parsed));
        }
      }
    } catch {
      // Ignore storage failures
    }
    return DEFAULT_CARTOGRAM_HEIGHT;
  });
  const [isResizingHeight, setIsResizingHeight] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CARTOGRAM_HEIGHT_KEY, String(cartogramHeight));
    } catch {
      // Ignore storage failures
    }
  }, [cartogramHeight]);

  const handleHeightPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = cartogramHeight;
    setIsResizingHeight(true);

    const onMove = (moveEvt: PointerEvent) => {
      const next = Math.round(
        Math.max(
          MIN_CARTOGRAM_HEIGHT,
          Math.min(MAX_CARTOGRAM_HEIGHT, startHeight + (moveEvt.clientY - startY))
        )
      );
      setCartogramHeight(next);
    };

    const onUp = () => {
      setIsResizingHeight(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // Group electorates by region
  const electoratesByRegion = useMemo(() => {
    const groups: Record<string, SimulatedSeat[]> = {};
    Object.keys(REGIONS).forEach((regId) => {
      groups[regId] = electorates.filter((e) => e.region === regId);
    });
    return groups;
  }, [electorates]);

  const selectedSeatRegionId = useMemo(() => {
    if (!selectedId) return null;
    return electorates.find((e) => e.id === selectedId)?.region ?? null;
  }, [electorates, selectedId]);

  // If a district is selected, zoom its parent region front and center; otherwise zoom the selected region
  const activeFocusRegionId = selectedSeatRegionId || selectedRegionId;

  // Re-enable auto-zoom whenever the focused region changes
  useEffect(() => {
    setIsZoomedOut(false);
  }, [activeFocusRegionId]);

  const SEAT_SIZE = 30;
  const SEAT_STEP = 33;

  const cameraTarget = useMemo(() => {
    if (!activeFocusRegionId || isZoomedOut) {
      return { cx: 400, cy: 260, scale: 1 };
    }
    const reg = REGIONS[activeFocusRegionId];
    if (!reg) {
      return { cx: 400, cy: 260, scale: 1 };
    }
    const panelWidth = reg.cols * SEAT_STEP + 13;
    const panelHeight = reg.rows * SEAT_STEP + 33;
    return {
      cx: reg.mapX + panelWidth / 2,
      cy: reg.mapY + panelHeight / 2,
      scale: 1.95,
    };
  }, [activeFocusRegionId, isZoomedOut]);

  const zoomGroupRef = useRef<SVGGElement>(null);
  const focusX = useMotionValue(400);
  const focusY = useMotionValue(260);
  const focusScale = useMotionValue(1);

  const syncZoomTransform = () => {
    const el = zoomGroupRef.current;
    if (!el) return;
    const s = focusScale.get();
    const tx = 400 - focusX.get() * s;
    const ty = 260 - focusY.get() * s;
    el.setAttribute('transform', `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${s.toFixed(4)})`);
  };

  useMotionValueEvent(focusX, 'change', syncZoomTransform);
  useMotionValueEvent(focusY, 'change', syncZoomTransform);
  useMotionValueEvent(focusScale, 'change', syncZoomTransform);

  useEffect(() => {
    const spring = { type: 'spring' as const, stiffness: 220, damping: 28, mass: 0.9 };
    const controls = [
      animate(focusX, cameraTarget.cx, spring),
      animate(focusY, cameraTarget.cy, spring),
      animate(focusScale, cameraTarget.scale, spring),
    ];
    return () => controls.forEach((c) => c.stop());
  }, [cameraTarget, focusX, focusY, focusScale]);

  const handleRegionClick = (regId: string) => {
    if (selectedId && selectedSeatRegionId && selectedSeatRegionId !== regId) {
      // Pan across from a selected district in one region to a neighbouring region
      onSelect('');
      onSelectRegion(regId);
      setIsZoomedOut(false);
      return;
    }
    if (selectedId && selectedSeatRegionId === regId && selectedRegionId === regId) {
      // Clicking the active region while a seat inside it is selected clears the seat & region or toggles zoom
      onSelectRegion(null);
      return;
    }
    onSelectRegion(selectedRegionId === regId ? null : regId);
    setIsZoomedOut(false);
  };

  const handleSeatClick = (seat: SimulatedSeat) => {
    if (!paintBrushParty && selectedRegionId && selectedRegionId !== seat.region) {
      onSelectRegion(seat.region);
    }
    onSelect(seat.id);
    setIsZoomedOut(false);
  };

  // Simplified SVG path for Victorian state outline converted from Wikipedia Commons SVG-Koort_Viktoria.svg
  const victoriaOutlinePath = "M 21.1 12.2 L 15 13.3 L 23.3 388.1 L 47.3 401.8 L 53.7 416 L 69.6 419.6 L 84.6 404.3 L 103.9 406.7 L 117.1 416.9 L 135.7 413 L 172 437.3 L 234.9 463.9 L 257.2 448.3 L 273.6 427.8 L 305.9 410.6 L 327 407.1 L 328.6 393.2 L 305.2 397.2 L 302.4 391.7 L 349.3 369.9 L 362.5 384.9 L 361.9 396.4 L 347.8 414.8 L 327.3 414.6 L 343.7 428.8 L 356.2 428.6 L 360.3 421.5 L 371.6 420.3 L 374.2 405.7 L 388.9 403.5 L 396 416.7 L 388.2 419.7 L 383.9 431.7 L 403.1 445.8 L 416.1 441.4 L 430.2 449.1 L 414.2 445.8 L 426.9 467.7 L 438.6 460.8 L 444.9 463.3 L 444.7 457.6 L 459.8 486.1 L 468.2 489.6 L 472.1 456.2 L 469.5 453.3 L 461.3 465.7 L 448.5 451.5 L 462 445.2 L 478 448.9 L 502.6 438.9 L 504.8 442.2 L 577 381.4 L 613.1 367.4 L 663.2 358.1 L 724 360.6 L 742.6 349.4 L 746.5 339.9 L 741.3 334.4 L 750.6 335 L 750.4 341.5 L 764.9 337.2 L 619.5 264.8 L 618.3 241.3 L 605.6 221.6 L 604.4 196.6 L 591.8 188.8 L 535.7 189.6 L 529 200.9 L 482.9 186.3 L 468.4 194.5 L 436.5 192.2 L 434.9 187.8 L 424.1 191.7 L 396.3 174.3 L 386.5 180.2 L 353 181.1 L 354 202.2 L 333.6 202.9 L 309.4 187.4 L 303.5 172.6 L 282.1 162.6 L 276 152.2 L 246.2 137.3 L 241.7 140.6 L 232.9 123.1 L 219.9 117.6 L 215.3 109.2 L 215.4 79.6 L 195.2 72.1 L 176.3 73.6 L 168.2 58 L 159.9 63.6 L 157.9 78.4 L 146.3 80 L 139.4 59.7 L 130.7 58.4 L 132.6 37.9 L 120.3 34.1 L 116.1 21.7 L 76.3 16 L 58 27.1 L 56.7 22.4 L 21.1 12.2 Z M 376.9 408.1 L 375.9 417.2 L 374.2 420.8 L 382.2 421.6 L 385.3 419.2 L 386.7 415.4 L 393.6 413.6 L 388.3 410 L 386.3 411.1 L 376.9 408.1 Z M 371.3 424 L 368.2 424.2 L 360.3 430.1 L 366.4 430.8 L 370.1 432.9 L 370.2 431.3 L 375.2 431.3 L 379.7 434.4 L 379.5 436.3 L 382.6 437 L 380.7 434.4 L 380.5 432.4 L 381.7 431.5 L 375.8 429.3 L 376.5 425.4 L 371.3 424 Z";

  return (
    <div id="section-cartogram-map" className="flex flex-col bg-card rounded-lg border-subtle p-5 shadow-sm overflow-hidden select-none">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h3 className="serif text-white italic text-xl">Electoral Cartogram</h3>
            {onOpenGuide && (
              <SectionHeaderActions
                elementId="section-cartogram-map"
                sectionTitle="Electoral Cartogram"
                guideTab="map_and_paint"
                onOpenGuide={onOpenGuide}
              />
            )}
          </div>
          <p className="text-xs text-slate-400 font-sans mt-1">
            {paintBrushParty ? (
              <span className="text-amber-400 font-semibold flex items-center gap-1.5 flex-wrap">
                <span>
                  Paint Mode Active: Click a seat to override to {PARTIES[paintBrushParty].name}. Click the party button again to exit.
                </span>
              </span>
            ) : selectedRegionId ? (
              <span className="text-amber-400 font-semibold flex items-center gap-2 flex-wrap">
                <span>
                  Region Focus: <span className="text-white underline">{REGIONS[selectedRegionId]?.name}</span>
                </span>
                <button
                  onClick={() => onSelectRegion(null)}
                  className="bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 px-2 py-0.5 rounded text-[10px] font-bold border border-amber-500/30 cursor-pointer"
                >
                  Clear Region
                </button>
                {selectedId && (
                  <button
                    onClick={() => onSelect('')}
                    className="bg-white/10 hover:bg-white/20 text-slate-200 px-2 py-0.5 rounded text-[10px] font-semibold border border-white/20 cursor-pointer"
                  >
                    Clear Seat
                  </button>
                )}
              </span>
            ) : selectedId ? (
              <span className="text-slate-300 font-medium flex items-center gap-2 flex-wrap">
                <span>
                  Selected Seat: <span className="text-white underline font-semibold">{electorates.find(e => e.id === selectedId)?.name || selectedId}</span>
                </span>
                <button
                  onClick={() => onSelect('')}
                  className="bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 px-2 py-0.5 rounded text-[10px] font-bold border border-amber-500/30 cursor-pointer"
                >
                  Clear Seat
                </button>
              </span>
            ) : (
              "Click a seat or region card to zoom in and filter simulator controls."
            )}
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-2">
          <div className="flex flex-wrap gap-1 text-[10px] font-sans font-medium">
            {PARTY_SPECTRUM.map((pCode) => {
              const party = PARTIES[pCode];
              const isSelected = paintBrushParty === pCode;
              return (
                <button
                  key={pCode}
                  onClick={() => onPaintBrushPartyChange(isSelected ? null : pCode)}
                  title={`Click to toggle Paint Mode for ${party.name}`}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white/15 text-white border-white/40 ring-1 ring-white/20 font-bold'
                      : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-sm inline-block"
                    style={{
                      backgroundColor: party.color,
                      border: pCode === 'VS' ? '1px solid #71717A' : undefined,
                    }}
                  />
                  <span>{party.name}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 text-[10px] font-sans">
            <span className="text-slate-400 font-medium">Height:</span>
            <div className="inline-flex items-center rounded border border-white/10 bg-white/5 p-0.5">
              <button
                type="button"
                onClick={() =>
                  setCartogramHeight((h) => Math.max(MIN_CARTOGRAM_HEIGHT, h - 40))
                }
                disabled={cartogramHeight <= MIN_CARTOGRAM_HEIGHT}
                title="Decrease cartogram height"
                aria-label="Decrease cartogram height"
                className="px-1.5 py-0.5 rounded-sm text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <Minus size={11} />
              </button>
              <button
                type="button"
                onClick={() => setCartogramHeight(DEFAULT_CARTOGRAM_HEIGHT)}
                title="Reset cartogram height to default"
                className="px-1.5 py-0.5 font-mono tabular-nums text-[10px] text-slate-300 hover:text-amber-300 cursor-pointer transition-colors"
              >
                {cartogramHeight}px
              </button>
              <button
                type="button"
                onClick={() =>
                  setCartogramHeight((h) => Math.min(MAX_CARTOGRAM_HEIGHT, h + 40))
                }
                disabled={cartogramHeight >= MAX_CARTOGRAM_HEIGHT}
                title="Increase cartogram height"
                aria-label="Increase cartogram height"
                className="px-1.5 py-0.5 rounded-sm text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <Plus size={11} />
              </button>
            </div>

            <span className="text-slate-400 font-medium">Seat Fill:</span>
            <div className="inline-flex rounded border border-white/10 bg-white/5 p-0.5">
              <button
                type="button"
                onClick={() => setSeatFillMode('winner')}
                className={`px-2 py-0.5 rounded-sm font-semibold transition-colors cursor-pointer ${
                  seatFillMode === 'winner'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Projected Winner
              </button>
              <button
                type="button"
                onClick={() => setSeatFillMode('primary')}
                className={`px-2 py-0.5 rounded-sm font-semibold transition-colors cursor-pointer ${
                  seatFillMode === 'primary'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Primary Share
              </button>
              <button
                type="button"
                id="btn-seat-fill-2cp"
                onClick={() => setSeatFillMode('2cp')}
                className={`px-2 py-0.5 rounded-sm font-semibold transition-colors cursor-pointer ${
                  seatFillMode === '2cp'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                2CP
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive SVG Cartogram canvas + Bottom Drag-to-Resize Handle */}
      <div className="flex flex-col">
        <div
          className="relative bg-[#0D1117] rounded-t-lg border border-white/10 overflow-auto flex items-center justify-center p-2"
          style={{ height: `${cartogramHeight}px` }}
        >
          {activeFocusRegionId && (
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsZoomedOut((prev) => !prev)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#161B22]/90 hover:bg-[#1F2937] text-slate-200 border border-white/15 shadow-lg text-[11px] font-sans font-semibold backdrop-blur-sm transition-colors cursor-pointer"
                title={isZoomedOut ? `Zoom back into ${REGIONS[activeFocusRegionId]?.name}` : 'Zoom out to full Victoria map'}
              >
                {isZoomedOut ? <ZoomIn size={13} className="text-amber-400" /> : <Maximize2 size={13} className="text-amber-400" />}
                <span>{isZoomedOut ? 'Zoom to Region' : 'Full Map'}</span>
              </button>
            </div>
          )}

          <svg
            viewBox="0 0 800 520"
            className="w-full h-full min-w-[560px] drop-shadow-sm mx-auto overflow-hidden"
          >
            <g ref={zoomGroupRef} transform="translate(0, 0) scale(1)">
          {/* 1. Abstract Victoria State Background Outline */}
          <path
            d={victoriaOutlinePath}
            fill="#161B22"
            stroke="rgba(255, 255, 255, 0.15)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            className="transition-colors duration-300"
          />         

          {/* 3. Render Region Boundaries & Electorate Cards */}
          {Object.entries(REGIONS).map(([regId, reg]) => {
            const seats = electoratesByRegion[regId] || [];
            // Calculate panel size for 30x30 squares with 33px grid spacing
            const seatSize = SEAT_SIZE;
            const seatStep = SEAT_STEP;
            const panelWidth = reg.cols * seatStep + 13;
            const panelHeight = reg.rows * seatStep + 33;
            const isRegionSelected = selectedRegionId === regId;
            const isRegionFocused = activeFocusRegionId === regId;

            // Compute voter-weighted regional primary vote share for background radial pie chart
            const regionPrimaryTotals: Record<PartyCode, number> = {
              VS: 0,
              GRN: 0,
              ALP: 0,
              IND: 0,
              LIB: 0,
              NAT: 0,
              ON: 0,
            };
            let regionTotalWeight = 0;
            seats.forEach((s) => {
              if (!s.primaryShares) return;
              const weight = s.voters > 0 ? s.voters : 1;
              regionTotalWeight += weight;
              PARTY_SPECTRUM.forEach((pCode) => {
                regionPrimaryTotals[pCode] += (s.primaryShares?.[pCode] || 0) * weight;
              });
            });

            const regionPrimaryShares: Record<PartyCode, number> = {
              VS: 0,
              GRN: 0,
              ALP: 0,
              IND: 0,
              LIB: 0,
              NAT: 0,
              ON: 0,
            };
            if (regionTotalWeight > 0) {
              PARTY_SPECTRUM.forEach((pCode) => {
                regionPrimaryShares[pCode] = regionPrimaryTotals[pCode] / regionTotalWeight;
              });
            }

            const regionTotalShare = PARTY_SPECTRUM.reduce(
              (sum, pCode) => sum + regionPrimaryShares[pCode],
              0
            );
            const sortedRegionParties =
              regionTotalShare > 0
                ? [...PARTY_SPECTRUM]
                    .filter((pCode) => regionPrimaryShares[pCode] > 0)
                    .sort((a, b) => regionPrimaryShares[b] - regionPrimaryShares[a])
                : [];

            const regionPieCenterX = reg.mapX + panelWidth / 2;
            const regionPieCenterY = reg.mapY + panelHeight / 2;
            const regionPieRadius = Math.hypot(panelWidth / 2, panelHeight / 2) + 2;

            const regionPieSlices: {
              key: string;
              party: PartyCode;
              d: string;
              isFull: boolean;
            }[] = [];
            if (seatFillMode === 'primary' && regionTotalShare > 0) {
              let currentAngle = -Math.PI / 2;
              sortedRegionParties.forEach((pCode) => {
                const ratio = regionPrimaryShares[pCode] / regionTotalShare;
                const sliceAngle = ratio * Math.PI * 2;
                const nextAngle = currentAngle + sliceAngle;
                regionPieSlices.push({
                  key: pCode,
                  party: pCode,
                  d: describePieSlice(
                    regionPieCenterX,
                    regionPieCenterY,
                    regionPieRadius,
                    currentAngle,
                    nextAngle
                  ),
                  isFull: ratio >= 0.999,
                });
                currentAngle = nextAngle;
              });
            }

            const hasRegionRadialBg = seatFillMode === 'primary' && regionPieSlices.length > 0;
            const regionPrimaryTooltip =
              sortedRegionParties.length > 0
                ? `${reg.name} — Regional Primary: ${sortedRegionParties
                    .map(
                      (p) =>
                        `${p === 'IND' ? 'OTH' : p} ${regionPrimaryShares[p].toFixed(1)}%`
                    )
                    .join(' · ')}`
                : `${reg.name} (${seats.length} seats)`;

            return (
              <g
                key={regId}
                className="group/region transition-opacity duration-200"
                opacity={activeFocusRegionId && !isZoomedOut && !isRegionFocused ? 0.72 : 1}
              >
                {/* Regional Primary Share radial pie background when Primary Share mode is active */}
                {hasRegionRadialBg && (
                  <>
                    <defs>
                      <clipPath id={`region-bg-clip-${regId}`}>
                        <rect
                          x={reg.mapX}
                          y={reg.mapY}
                          width={panelWidth}
                          height={panelHeight}
                          rx="10"
                        />
                      </clipPath>
                    </defs>
                    <g clipPath={`url(#region-bg-clip-${regId})`} className="pointer-events-none">
                      <rect
                        x={reg.mapX}
                        y={reg.mapY}
                        width={panelWidth}
                        height={panelHeight}
                        fill="#161B22"
                      />
                      <g opacity={isRegionSelected ? 0.65 : 0.55}>
                        {regionPieSlices.map((slice) =>
                          slice.isFull ? (
                            <circle
                              key={slice.key}
                              cx={regionPieCenterX}
                              cy={regionPieCenterY}
                              r={regionPieRadius}
                              fill={PARTIES[slice.party].color}
                            />
                          ) : (
                            <path
                              key={slice.key}
                              d={slice.d}
                              fill={PARTIES[slice.party].color}
                              stroke="rgba(10, 12, 16, 0.75)"
                              strokeWidth="1.1"
                            />
                          )
                        )}
                      </g>
                      {isRegionSelected && (
                        <rect
                          x={reg.mapX}
                          y={reg.mapY}
                          width={panelWidth}
                          height={panelHeight}
                          fill="rgba(245, 158, 11, 0.08)"
                        />
                      )}
                    </g>
                  </>
                )}

                {/* Region boundary panel card */}
                <rect
                  x={reg.mapX}
                  y={reg.mapY}
                  width={panelWidth}
                  height={panelHeight}
                  rx="10"
                  fill={
                    hasRegionRadialBg
                      ? 'transparent'
                      : isRegionSelected
                      ? 'rgba(245, 158, 11, 0.08)'
                      : '#161B22'
                  }
                  stroke={isRegionSelected || isRegionFocused ? "#F59E0B" : "rgba(255, 255, 255, 0.15)"}
                  strokeWidth={isRegionSelected ? "2.5" : isRegionFocused ? "2" : "1.5"}
                  className="transition-all duration-200 cursor-pointer group-hover/region:stroke-white/40"
                  onClick={() => handleRegionClick(regId)}
                >
                  <title>{regionPrimaryTooltip}</title>
                </rect>

                {/* Sub-label for region inside panel */}
                <text
                  x={reg.mapX + 10}
                  y={reg.mapY + 18}
                  fill={isRegionSelected || isRegionFocused ? "#F59E0B" : "#E0E0E0"}
                  fontSize="10"
                  fontWeight="bold"
                  stroke={hasRegionRadialBg ? "rgba(10, 12, 16, 0.88)" : undefined}
                  strokeWidth={hasRegionRadialBg ? 2.6 : undefined}
                  strokeLinejoin={hasRegionRadialBg ? "round" : undefined}
                  paintOrder={hasRegionRadialBg ? "stroke" : undefined}
                  className="font-sans tracking-wide cursor-pointer select-none"
                  onClick={() => handleRegionClick(regId)}
                >
                  {reg.shortName}
                </text>

                {/* Seat Count Tag */}
                <rect
                  x={reg.mapX + panelWidth - 28}
                  y={reg.mapY + 8}
                  width="18"
                  height="12"
                  rx="3"
                  fill={
                    isRegionSelected || isRegionFocused
                      ? "rgba(245, 158, 11, 0.28)"
                      : hasRegionRadialBg
                      ? "rgba(10, 12, 16, 0.65)"
                      : "rgba(255, 255, 255, 0.05)"
                  }
                  className="cursor-pointer"
                  onClick={() => handleRegionClick(regId)}
                />
                <text
                  x={reg.mapX + panelWidth - 19}
                  y={reg.mapY + 17}
                  fill={isRegionSelected || isRegionFocused ? "#F59E0B" : hasRegionRadialBg ? "#E2E8F0" : "#A0A0A0"}
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                  className="font-mono cursor-pointer select-none"
                  onClick={() => handleRegionClick(regId)}
                >
                  11
                </text>

                {/* Render the 11 Seats inside the Region Card */}
                {seats.map((seat, index) => {
                  const col = index % reg.cols;
                  const row = Math.floor(index / reg.cols);

                  // Coordinate of each seat square inside the region panel
                  const seatX = reg.mapX + 8 + col * seatStep;
                  const seatY = reg.mapY + 26 + row * seatStep;

                  const isSelected = selectedId === seat.id;
                  const isHovered = hoveredId === seat.id;
                  const partyColor = PARTIES[seat.currentParty].color;
                  const incumbentColor = PARTIES[seat.originalParty].color;
                  const incumbentName = PARTIES[seat.originalParty].name;
                  const barTopOffset = seatSize - 5;
                  const barTopY = seatY + barTopOffset;
                  const bottomBarPath = `M ${seatX} ${barTopY} L ${seatX + seatSize} ${barTopY} A 5 5 0 0 1 ${seatX + seatSize - 5} ${seatY + seatSize} L ${seatX + 5} ${seatY + seatSize} A 5 5 0 0 1 ${seatX} ${barTopY} Z`;

                  const isRadialMode = seatFillMode === 'primary' || seatFillMode === '2cp';
                  const shares = seat.primaryShares;
                  const totalShare = shares
                    ? PARTY_SPECTRUM.reduce((sum, p) => sum + (shares[p] || 0), 0)
                    : 0;

                  const pieCenterX = seatX + seatSize / 2;
                  const pieCenterY = seatY + barTopOffset / 2;
                  const pieRadius = 21;

                  const sortedShareParties =
                    shares && totalShare > 0
                      ? [...PARTY_SPECTRUM]
                          .filter((pCode) => (shares[pCode] || 0) > 0)
                          .sort((a, b) => (shares[b] || 0) - (shares[a] || 0))
                      : [];

                  const twoCpItems = (seat.twoCandidateShares || [])
                    .filter((item) => item.pct > 0)
                    .sort((a, b) => b.pct - a.pct);
                  const totalTwoCp = twoCpItems.reduce((sum, item) => sum + item.pct, 0);

                  const pieSlices: { key: string; party: PartyCode; d: string; isFull: boolean }[] = [];
                  if (seatFillMode === 'primary' && shares && totalShare > 0) {
                    let currentAngle = -Math.PI / 2;
                    sortedShareParties.forEach((pCode) => {
                      const pct = shares[pCode] || 0;
                      const ratio = pct / totalShare;
                      const sliceAngle = ratio * Math.PI * 2;
                      const nextAngle = currentAngle + sliceAngle;
                      pieSlices.push({
                        key: pCode,
                        party: pCode,
                        d: describePieSlice(pieCenterX, pieCenterY, pieRadius, currentAngle, nextAngle),
                        isFull: ratio >= 0.999,
                      });
                      currentAngle = nextAngle;
                    });
                  } else if (seatFillMode === '2cp' && twoCpItems.length > 0 && totalTwoCp > 0) {
                    let currentAngle = -Math.PI / 2;
                    twoCpItems.forEach((item, idx) => {
                      const ratio = item.pct / totalTwoCp;
                      const sliceAngle = ratio * Math.PI * 2;
                      const nextAngle = currentAngle + sliceAngle;
                      pieSlices.push({
                        key: `${item.party}-${idx}`,
                        party: item.party,
                        d: describePieSlice(pieCenterX, pieCenterY, pieRadius, currentAngle, nextAngle),
                        isFull: ratio >= 0.999,
                      });
                      currentAngle = nextAngle;
                    });
                  }

                  const primaryTooltipSummary =
                    sortedShareParties.length > 0 && shares
                      ? sortedShareParties
                          .map((p) => `${p === 'IND' ? 'OTH' : p} ${shares[p].toFixed(1)}%`)
                          .join(' · ')
                      : `Incumbent: ${incumbentName}`;

                  const twoCpTooltipSummary =
                    twoCpItems.length > 0
                      ? twoCpItems.map((item) => `${item.party === 'IND' ? 'OTH' : item.party} ${item.pct.toFixed(1)}%`).join(' vs ')
                      : `Incumbent: ${incumbentName}`;

                  const liveTooltipSuffix = seat.liveSummary ? ` | ${seat.liveSummary}` : '';

                  // Dynamic rendering of seat
                  return (
                    <g key={seat.id}>
                      {/* Interactive block overlay for hovering/clicking */}
                      <rect
                        x={seatX - 1.5}
                        y={seatY - 1.5}
                        width={seatStep}
                        height={seatStep}
                        rx="7"
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => onHover(seat.id)}
                        onMouseLeave={() => onHover(null)}
                        onClick={() => handleSeatClick(seat)}
                      >
                        <title>
                          {seatFillMode === 'primary'
                            ? `${seat.name} — Projected: ${PARTIES[seat.currentParty].name} | Incumbent: ${incumbentName} | Primary: ${primaryTooltipSummary}${liveTooltipSuffix}`
                            : seatFillMode === '2cp'
                            ? `${seat.name} — Projected: ${PARTIES[seat.currentParty].name} | Incumbent: ${incumbentName} | 2CP: ${twoCpTooltipSummary}${liveTooltipSuffix}`
                            : `${seat.name} — Projected: ${PARTIES[seat.currentParty].name} | Incumbent: ${incumbentName}${liveTooltipSuffix}`}
                        </title>
                      </rect>

                      {/* Actual visual seat block + thick bottom incumbent bar */}
                      <motion.g
                        style={{
                          transformOrigin: `${seatX + seatSize / 2}px ${seatY + seatSize / 2}px`,
                        }}
                        animate={{
                          scale: isSelected ? 1.14 : isHovered ? 1.07 : 1,
                        }}
                        transition={{ duration: 0.1 }}
                        className="pointer-events-none"
                      >
                        {/* Main square: Projected Winner solid fill OR radial pie chart (Primary Share / 2CP) */}
                        {isRadialMode && pieSlices.length > 0 ? (
                          <>
                            <defs>
                              <clipPath id={`seat-main-clip-${seat.id}`}>
                                <rect
                                  x={seatX}
                                  y={seatY}
                                  width={seatSize}
                                  height={seatSize}
                                  rx="5"
                                />
                              </clipPath>
                            </defs>
                            <g clipPath={`url(#seat-main-clip-${seat.id})`}>
                              <rect
                                x={seatX}
                                y={seatY}
                                width={seatSize}
                                height={seatSize}
                                fill="#0A0C10"
                              />
                              {pieSlices.map((slice) =>
                                slice.isFull ? (
                                  <circle
                                    key={slice.key}
                                    cx={pieCenterX}
                                    cy={pieCenterY}
                                    r={pieRadius}
                                    fill={PARTIES[slice.party].color}
                                  />
                                ) : (
                                  <path
                                    key={slice.key}
                                    d={slice.d}
                                    fill={PARTIES[slice.party].color}
                                    stroke="rgba(10, 12, 16, 0.55)"
                                    strokeWidth="0.6"
                                  />
                                )
                              )}
                            </g>
                          </>
                        ) : (
                          <rect
                            x={seatX}
                            y={seatY}
                            width={seatSize}
                            height={seatSize}
                            rx="5"
                            fill={partyColor}
                          />
                        )}

                        {/* Thick bottom bar: 2022 incumbent (winner mode) OR Incumbent (left) / Projected Winner (right) in radial modes */}
                        {isRadialMode ? (
                          <>
                            <path
                              d={`M ${seatX} ${barTopY} L ${seatX + seatSize / 2} ${barTopY} L ${seatX + seatSize / 2} ${seatY + seatSize} L ${seatX + 5} ${seatY + seatSize} A 5 5 0 0 1 ${seatX} ${barTopY} Z`}
                              fill={incumbentColor}
                            />
                            <path
                              d={`M ${seatX + seatSize / 2} ${barTopY} L ${seatX + seatSize} ${barTopY} A 5 5 0 0 1 ${seatX + seatSize - 5} ${seatY + seatSize} L ${seatX + seatSize / 2} ${seatY + seatSize} Z`}
                              fill={partyColor}
                            />
                            <line
                              x1={seatX + seatSize / 2}
                              y1={barTopY}
                              x2={seatX + seatSize / 2}
                              y2={seatY + seatSize}
                              stroke="rgba(10, 12, 16, 0.75)"
                              strokeWidth="1"
                            />
                          </>
                        ) : (
                          <path d={bottomBarPath} fill={incumbentColor} />
                        )}
                        <line
                          x1={seatX + 0.5}
                          y1={barTopY}
                          x2={seatX + seatSize - 0.5}
                          y2={barTopY}
                          stroke="rgba(10, 12, 16, 0.75)"
                          strokeWidth="1.2"
                        />

                        {/* Outer square border */}
                        <rect
                          x={seatX}
                          y={seatY}
                          width={seatSize}
                          height={seatSize}
                          rx="5"
                          fill="none"
                          stroke={
                            isSelected
                              ? '#ffffff'
                              : isHovered
                              ? 'rgba(255,255,255,0.85)'
                              : seat.currentParty === 'VS'
                              ? 'rgba(255,255,255,0.34)'
                              : 'rgba(255,255,255,0.18)'
                          }
                          strokeWidth={isSelected ? 2 : 1}
                        />

                        {/* Small text acronym inside cell */}
                        <text
                          x={seatX + seatSize / 2}
                          y={seatY + barTopOffset / 2 + 3.5}
                          fill="#ffffff"
                          fontSize="10.5"
                          fontWeight="bold"
                          textAnchor="middle"
                          opacity={isRadialMode ? '0.96' : '0.88'}
                          stroke={isRadialMode ? 'rgba(10, 12, 16, 0.85)' : undefined}
                          strokeWidth={isRadialMode ? 2.4 : undefined}
                          strokeLinejoin={isRadialMode ? 'round' : undefined}
                          paintOrder={isRadialMode ? 'stroke' : undefined}
                          className="font-sans"
                        >
                          {getSeatAbbreviation(seat.name)}
                        </text>
                      </motion.g>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Guide connectors from regional outskirts to the metro bay area inserts */}
          <line
            x1="132"
            y1="190"
            x2="142"
            y2="215"
            stroke="rgba(255, 255, 255, 0.2)"
            strokeWidth="1"
            strokeDasharray="2 2"
            opacity="0.5"
          />
          <line
            x1="604"
            y1="190"
            x2="593"
            y2="215"
            stroke="rgba(255, 255, 255, 0.2)"
            strokeWidth="1"
            strokeDasharray="2 2"
            opacity="0.5"
          />
          </g>

          {/* Subtle map key for seat fill and thick bottom bar (fixed outside zoomed layer) */}
          <g transform="translate(26, 496)">
            <rect
              x="-8"
              y="-14"
              width={seatFillMode === '2cp' ? 430 : seatFillMode === 'primary' ? 446 : 316}
              height="22"
              rx="6"
              fill="rgba(13, 17, 23, 0.88)"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="0.8"
            />
            {seatFillMode === 'primary' ? (
              <>
                <defs>
                  <clipPath id="legend-main-clip">
                    <rect x="0" y="-9" width="14" height="12" rx="2.5" />
                  </clipPath>
                </defs>
                <g clipPath="url(#legend-main-clip)">
                  <rect x="0" y="-9" width="14" height="12" fill="#0A0C10" />
                  <path d={describePieSlice(7, -4.5, 10, -Math.PI / 2, 0.3)} fill={PARTIES.ALP.color} />
                  <path d={describePieSlice(7, -4.5, 10, 0.3, 2.5)} fill={PARTIES.LIB.color} />
                  <path d={describePieSlice(7, -4.5, 10, 2.5, 3.8)} fill={PARTIES.GRN.color} />
                  <path d={describePieSlice(7, -4.5, 10, 3.8, (Math.PI * 3) / 2)} fill={PARTIES.ON.color} />
                </g>
                <path d="M 0 0 L 7 0 L 7 3 L 2.5 3 A 2.5 2.5 0 0 1 0 0 Z" fill="#E61E2B" />
                <path d="M 7 0 L 14 0 A 2.5 2.5 0 0 1 11.5 3 L 7 3 Z" fill="#00559B" />
                <line x1="7" y1="0" x2="7" y2="3" stroke="rgba(10,12,16,0.75)" strokeWidth="0.9" />
              </>
            ) : seatFillMode === '2cp' ? (
              <>
                <defs>
                  <clipPath id="legend-2cp-clip">
                    <rect x="0" y="-9" width="14" height="12" rx="2.5" />
                  </clipPath>
                </defs>
                <g clipPath="url(#legend-2cp-clip)">
                  <rect x="0" y="-9" width="14" height="12" fill="#0A0C10" />
                  <path d={describePieSlice(7, -4.5, 10, -Math.PI / 2, Math.PI * 0.56)} fill={PARTIES.ALP.color} />
                  <path d={describePieSlice(7, -4.5, 10, Math.PI * 0.56, (Math.PI * 3) / 2)} fill={PARTIES.LIB.color} />
                </g>
                <path d="M 0 0 L 7 0 L 7 3 L 2.5 3 A 2.5 2.5 0 0 1 0 0 Z" fill="#E61E2B" />
                <path d="M 7 0 L 14 0 A 2.5 2.5 0 0 1 11.5 3 L 7 3 Z" fill="#00559B" />
                <line x1="7" y1="0" x2="7" y2="3" stroke="rgba(10,12,16,0.75)" strokeWidth="0.9" />
              </>
            ) : (
              <>
                <rect x="0" y="-9" width="14" height="12" rx="2.5" fill="#334155" />
                <path d="M 0 0 L 14 0 A 2.5 2.5 0 0 1 11.5 3 L 2.5 3 A 2.5 2.5 0 0 1 0 0 Z" fill="#E61E2B" />
              </>
            )}
            <line x1="0.4" y1="0" x2="13.6" y2="0" stroke="rgba(10,12,16,0.75)" strokeWidth="0.9" />
            <rect x="0" y="-9" width="14" height="12" rx="2.5" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="0.8" />
            <text x="20" y="0.5" fill="#94A3B8" fontSize="9.5" className="font-sans">
              {seatFillMode === 'primary'
                ? 'Square & Region = Primary vote share (radial) · Bottom bar = Incumbent / Projected'
                : seatFillMode === '2cp'
                ? 'Square = Two-candidate preferred (radial) · Bottom bar = Incumbent (left) / Projected (right)'
                : `Square = Projected winner · Thick bottom bar = ${baselineYear} incumbent party`}
            </text>
          </g>
        </svg>
        </div>
        <div
          role="separator"
          aria-orientation="horizontal"
          aria-label="Resize cartogram map height"
          title="Drag vertically to resize cartogram height · Double-click to reset"
          onPointerDown={handleHeightPointerDown}
          onDoubleClick={() => setCartogramHeight(DEFAULT_CARTOGRAM_HEIGHT)}
          className={`group h-3 rounded-b-lg border-x border-b border-white/10 flex items-center justify-center cursor-row-resize select-none touch-none transition-colors ${
            isResizingHeight
              ? 'bg-amber-500/20'
              : 'bg-white/[0.03] hover:bg-amber-500/15'
          }`}
        >
          <span
            className={`w-10 h-1 rounded-full transition-colors ${
              isResizingHeight
                ? 'bg-amber-400'
                : 'bg-white/20 group-hover:bg-amber-400/80'
            }`}
          />
        </div>
      </div>
    </div>
  );
};
