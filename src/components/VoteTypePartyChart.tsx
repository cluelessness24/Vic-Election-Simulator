/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, Minus, Plus } from 'lucide-react';
import { PARTIES, PartyCode } from '../data';
import { LiveVecVotingCentreRow } from '../services/vecLiveScraper';

export type VoteTypeKey = 'ordinary' | 'early' | 'postal' | 'absent_other';
type StackByMode = 'party' | 'vote_type';

interface VoteTypeMeta {
  key: VoteTypeKey;
  label: string;
  shortLabel: string;
  color: string;
}

const VOTE_TYPES: VoteTypeMeta[] = [
  { key: 'ordinary', label: 'Ordinary', shortLabel: 'Ordinary', color: '#38BDF8' },
  { key: 'early', label: 'Early', shortLabel: 'Early', color: '#F59E0B' },
  { key: 'postal', label: 'Postal', shortLabel: 'Postal', color: '#A78BFA' },
  { key: 'absent_other', label: 'Absent & Other', shortLabel: 'Absent/Oth', color: '#34D399' },
];

interface VoteTypePartyChartProps {
  centres: LiveVecVotingCentreRow[];
  mode: 'fp' | '2cp';
}

interface PartyVoteBreakdown {
  partyCode: PartyCode;
  partyName: string;
  partyColor: string;
  totalVotes: number;
  byType: Record<VoteTypeKey, number>;
}

interface ChartSegment {
  key: string;
  label: string;
  color: string;
  hasLightBorder?: boolean;
  votes: number;
  pct: number;
}

interface ChartColumn {
  key: string;
  label: string;
  shortLabel: string;
  accentColor: string;
  hasLightBorder?: boolean;
  totalVotes: number;
  shareOfAllPct: number;
  segments: ChartSegment[];
}

const DEFAULT_CHART_HEIGHT = 220;
const MIN_CHART_HEIGHT = 150;
const MAX_CHART_HEIGHT = 560;
const CHART_HEIGHT_KEY = 'vic_sim_vc_chart_height_v1';

const formatNumber = (num: number) =>
  Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const formatCompact = (num: number) => {
  if (num >= 10000) return `${(num / 1000).toFixed(0)}k`;
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return `${Math.round(num)}`;
};

function classifyVoteType(centre: LiveVecVotingCentreRow): VoteTypeKey {
  const lower = centre.name.toLowerCase();
  if (
    centre.category === 'early' ||
    (!centre.category &&
      (lower.includes('evc') || lower.includes('mevc') || lower.includes('early')))
  ) {
    return 'early';
  }
  if (
    centre.category === 'declaration' ||
    (!centre.category &&
      (lower.includes('postal') ||
        lower.includes('absent') ||
        lower.includes('provisional') ||
        lower.includes('marked as voted') ||
        lower.includes('declaration')))
  ) {
    return lower.includes('postal') ? 'postal' : 'absent_other';
  }
  return 'ordinary';
}

function getNiceScale(maxValue: number, tickCount = 4): { niceMax: number; ticks: number[] } {
  if (maxValue <= 0) {
    return { niceMax: 100, ticks: [0, 25, 50, 75, 100] };
  }
  const rawStep = maxValue / tickCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;
  let niceNormalized = 1;
  if (normalized <= 1) niceNormalized = 1;
  else if (normalized <= 2) niceNormalized = 2;
  else if (normalized <= 2.5) niceNormalized = 2.5;
  else if (normalized <= 5) niceNormalized = 5;
  else niceNormalized = 10;

  const step = niceNormalized * magnitude;
  const niceMax = Math.ceil(maxValue / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= niceMax + step * 0.001; v += step) {
    ticks.push(Math.round(v));
  }
  return { niceMax, ticks };
}

export const VoteTypePartyChart: React.FC<VoteTypePartyChartProps> = ({
  centres,
  mode,
}) => {
  const [stackBy, setStackBy] = useState<StackByMode>('party');
  const [hoveredCell, setHoveredCell] = useState<{
    columnKey: string;
    segmentKey: string;
  } | null>(null);
  const [pinnedSegmentKey, setPinnedSegmentKey] = useState<string | null>(null);
  const [hoveredLegendKey, setHoveredLegendKey] = useState<string | null>(null);

  const [chartHeight, setChartHeight] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(CHART_HEIGHT_KEY);
      if (saved) {
        const parsed = Number.parseInt(saved, 10);
        if (!Number.isNaN(parsed)) {
          return Math.max(MIN_CHART_HEIGHT, Math.min(MAX_CHART_HEIGHT, parsed));
        }
      }
    } catch {
      // Ignore storage failures
    }
    return DEFAULT_CHART_HEIGHT;
  });
  const [isResizingHeight, setIsResizingHeight] = useState(false);

  const svgContainerRef = useRef<HTMLDivElement | null>(null);
  const [svgWidth, setSvgWidth] = useState<number>(420);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHART_HEIGHT_KEY, String(chartHeight));
    } catch {
      // Ignore storage failures
    }
  }, [chartHeight]);

  useEffect(() => {
    const el = svgContainerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const w = Math.round(el.clientWidth);
      if (w > 0) setSvgWidth(w);
    };
    updateWidth();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => updateWidth());
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Reset hovered/pinned segment when toggling stack axis so stale keys don't linger
  useEffect(() => {
    setHoveredCell(null);
    setPinnedSegmentKey(null);
    setHoveredLegendKey(null);
  }, [stackBy]);

  const handleHeightPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = chartHeight;
    setIsResizingHeight(true);

    const onMove = (moveEvt: PointerEvent) => {
      const next = Math.round(
        Math.max(
          MIN_CHART_HEIGHT,
          Math.min(MAX_CHART_HEIGHT, startHeight + (moveEvt.clientY - startY))
        )
      );
      setChartHeight(next);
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

  const { partyRows, activeVoteTypes, totalAllVotes } = useMemo(() => {
    const map = new Map<PartyCode, PartyVoteBreakdown>();
    const typeTotals: Record<VoteTypeKey, number> = {
      ordinary: 0,
      early: 0,
      postal: 0,
      absent_other: 0,
    };

    centres.forEach((centre) => {
      const voteType = classifyVoteType(centre);
      const rows =
        mode === '2cp' && centre.twoCandidatePreferred.length > 0
          ? centre.twoCandidatePreferred
          : centre.candidates;

      rows.forEach((row) => {
        if (row.votes <= 0) return;
        const partyInfo = PARTIES[row.partyCode] || PARTIES.IND;
        let entry = map.get(row.partyCode);
        if (!entry) {
          entry = {
            partyCode: row.partyCode,
            partyName: partyInfo.name,
            partyColor: partyInfo.color,
            totalVotes: 0,
            byType: {
              ordinary: 0,
              early: 0,
              postal: 0,
              absent_other: 0,
            },
          };
          map.set(row.partyCode, entry);
        }
        entry.byType[voteType] += row.votes;
        entry.totalVotes += row.votes;
        typeTotals[voteType] += row.votes;
      });
    });

    const sortedParties = Array.from(map.values())
      .filter((p) => p.totalVotes > 0)
      .sort((a, b) => b.totalVotes - a.totalVotes || a.partyCode.localeCompare(b.partyCode));

    const presentTypes = VOTE_TYPES.filter((vt) => typeTotals[vt.key] > 0);
    const total = sortedParties.reduce((s, p) => s + p.totalVotes, 0);

    return {
      partyRows: sortedParties,
      activeVoteTypes: presentTypes.length > 0 ? presentTypes : VOTE_TYPES,
      totalAllVotes: total,
    };
  }, [centres, mode]);

  const { columns, legendItems } = useMemo<{
    columns: ChartColumn[];
    legendItems: Array<{
      key: string;
      label: string;
      color: string;
      hasLightBorder?: boolean;
    }>;
  }>(() => {
    if (partyRows.length === 0 || totalAllVotes === 0) {
      return { columns: [], legendItems: [] };
    }

    if (stackBy === 'party') {
      const cols: ChartColumn[] = partyRows.map((party) => ({
        key: party.partyCode,
        label: party.partyName,
        shortLabel: party.partyCode,
        accentColor: party.partyColor,
        hasLightBorder: party.partyCode === 'VS',
        totalVotes: party.totalVotes,
        shareOfAllPct: (party.totalVotes / totalAllVotes) * 100,
        segments: activeVoteTypes.map((vt) => {
          const votes = party.byType[vt.key];
          return {
            key: vt.key,
            label: vt.label,
            color: vt.color,
            votes,
            pct: party.totalVotes > 0 ? (votes / party.totalVotes) * 100 : 0,
          };
        }),
      }));

      const legend = activeVoteTypes.map((vt) => ({
        key: vt.key,
        label: vt.label,
        color: vt.color,
      }));

      return { columns: cols, legendItems: legend };
    }

    // stackBy === 'vote_type': Columns = Vote Types, Stacked Segments = Parties
    const cols: ChartColumn[] = activeVoteTypes.map((vt) => {
      const typeTotal = partyRows.reduce((s, p) => s + p.byType[vt.key], 0);
      return {
        key: vt.key,
        label: vt.label,
        shortLabel: vt.shortLabel,
        accentColor: vt.color,
        totalVotes: typeTotal,
        shareOfAllPct: totalAllVotes > 0 ? (typeTotal / totalAllVotes) * 100 : 0,
        segments: partyRows.map((party) => {
          const votes = party.byType[vt.key];
          return {
            key: party.partyCode,
            label: party.partyName,
            color: party.partyColor,
            hasLightBorder: party.partyCode === 'VS',
            votes,
            pct: typeTotal > 0 ? (votes / typeTotal) * 100 : 0,
          };
        }),
      };
    });

    const legend = partyRows.map((p) => ({
      key: p.partyCode,
      label: p.partyCode,
      color: p.partyColor,
      hasLightBorder: p.partyCode === 'VS',
    }));

    return { columns: cols, legendItems: legend };
  }, [partyRows, activeVoteTypes, totalAllVotes, stackBy]);

  if (columns.length === 0 || totalAllVotes === 0) {
    return null;
  }

  const maxStackedValue = Math.max(...columns.map((c) => c.totalVotes), 1);
  const tickGoal = chartHeight >= 320 ? 5 : 4;
  const { niceMax, ticks } = getNiceScale(maxStackedValue, tickGoal);

  // Active segment across all columns (hovering a segment, hovering a legend item, or pinned legend item)
  const activeSegmentKey =
    hoveredCell?.segmentKey || hoveredLegendKey || pinnedSegmentKey || null;

  const activeLegendMeta = activeSegmentKey
    ? legendItems.find((item) => item.key === activeSegmentKey) || null
    : null;

  const hoveredCol = hoveredCell
    ? columns.find((c) => c.key === hoveredCell.columnKey) || null
    : null;
  const hoveredSeg =
    hoveredCol && hoveredCell
      ? hoveredCol.segments.find((s) => s.key === hoveredCell.segmentKey) || null
      : null;

  // Responsive SVG geometry
  const svgW = Math.max(280, svgWidth);
  const svgH = chartHeight;
  const padLeft = 40;
  const padRight = 10;
  const padTop = 18;
  const padBottom = 38;
  const plotW = Math.max(120, svgW - padLeft - padRight);
  const plotH = Math.max(60, svgH - padTop - padBottom);

  const slotW = plotW / columns.length;
  const barW = Math.min(48, Math.max(16, slotW * 0.56));
  const baselineY = padTop + plotH;

  return (
    <div
      id="vote-type-party-chart"
      className="rounded border border-white/10 bg-[#0D1117]/70 flex flex-col"
    >
      <div className="p-3 pb-2 space-y-2">
        {/* Header: Title + Stack-By Toggle + Height Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <BarChart3 size={13} className="text-sky-400 shrink-0" />
            <h5 className="text-[11px] font-semibold text-white tracking-tight truncate">
              {stackBy === 'party' ? 'Vote Type by Party' : 'Party Share by Vote Type'} ({mode === '2cp' ? '2CP' : '1st Pref'})
            </h5>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Stack-By Axis Toggle */}
            <div
              role="group"
              aria-label="Stack bars by"
              className="inline-flex rounded border border-white/10 bg-white/5 p-0.5 text-[9.5px]"
            >
              <button
                type="button"
                id="toggle-stack-by-party"
                onClick={() => setStackBy('party')}
                aria-pressed={stackBy === 'party'}
                title="Stack vote types inside each party column"
                className={`px-2 py-0.5 rounded-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  stackBy === 'party'
                    ? 'bg-sky-500/25 text-sky-200 border border-sky-400/30'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                By Party
              </button>
              <button
                type="button"
                id="toggle-stack-by-vote-type"
                onClick={() => setStackBy('vote_type')}
                aria-pressed={stackBy === 'vote_type'}
                title="Stack parties inside each vote type column"
                className={`px-2 py-0.5 rounded-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  stackBy === 'vote_type'
                    ? 'bg-sky-500/25 text-sky-200 border border-sky-400/30'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                By Vote Type
              </button>
            </div>

            {/* Chart Height Stepper */}
            <div className="inline-flex items-center rounded border border-white/10 bg-white/5 p-0.5 text-[9.5px]">
              <button
                type="button"
                onClick={() => setChartHeight((h) => Math.max(MIN_CHART_HEIGHT, h - 40))}
                disabled={chartHeight <= MIN_CHART_HEIGHT}
                title="Decrease chart height"
                aria-label="Decrease chart height"
                className="px-1 py-0.5 rounded-sm text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <Minus size={10} />
              </button>
              <button
                type="button"
                onClick={() => setChartHeight(DEFAULT_CHART_HEIGHT)}
                title="Reset chart height"
                className="px-1.5 py-0.5 font-mono tabular-nums text-[9.5px] text-slate-300 hover:text-sky-300 cursor-pointer transition-colors"
              >
                {chartHeight}px
              </button>
              <button
                type="button"
                onClick={() => setChartHeight((h) => Math.min(MAX_CHART_HEIGHT, h + 40))}
                disabled={chartHeight >= MAX_CHART_HEIGHT}
                title="Increase chart height"
                aria-label="Increase chart height"
                className="px-1 py-0.5 rounded-sm text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <Plus size={10} />
              </button>
            </div>
          </div>
        </div>

        {/* Live Readout Strip */}
        <p className="text-[10px] text-slate-400 tabular-nums truncate">
          {hoveredCol && hoveredSeg ? (
            <span>
              <span className="font-semibold text-white">{hoveredCol.label}</span>
              {' · '}
              <span className="font-semibold text-sky-300">{hoveredSeg.label}</span>
              {': '}
              <span className="font-mono font-bold text-slate-100">
                {formatNumber(hoveredSeg.votes)}
              </span>
              {' votes ('}
              <span className="font-mono font-semibold text-white">
                {hoveredSeg.pct.toFixed(1)}%
              </span>
              {` of ${hoveredCol.shortLabel})`}
            </span>
          ) : activeLegendMeta ? (
            <span>
              Showing <span className="font-semibold text-white">{activeLegendMeta.label}</span> percentage across all columns
            </span>
          ) : (
            <span>
              Hover a segment to compare its percentage across all columns.
            </span>
          )}
        </p>

        {/* Segment Legend */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px]">
          {legendItems.map((item) => {
            const isActive = activeSegmentKey === item.key;
            const isDimmed = activeSegmentKey !== null && !isActive;
            return (
              <button
                key={item.key}
                type="button"
                onMouseEnter={() => setHoveredLegendKey(item.key)}
                onMouseLeave={() => setHoveredLegendKey(null)}
                onClick={() =>
                  setPinnedSegmentKey((prev) => (prev === item.key ? null : item.key))
                }
                className={`inline-flex items-center gap-1.5 transition-opacity cursor-pointer ${
                  isDimmed ? 'opacity-40' : 'opacity-100'
                }`}
                title={`Compare ${item.label} across all columns`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{
                    backgroundColor: item.color,
                    border: item.hasLightBorder ? '1px solid #71717A' : undefined,
                  }}
                />
                <span className={isActive ? 'text-white font-semibold' : 'text-slate-300'}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Responsive Stacked SVG Chart */}
        <div ref={svgContainerRef} className="w-full">
          <svg
            width={svgW}
            height={svgH}
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full block select-none overflow-visible"
            role="img"
            aria-label={`Stacked bar chart grouped ${stackBy === 'party' ? 'by party' : 'by vote type'}`}
          >
            {/* Horizontal Gridlines & Y-Axis Ticks */}
            {ticks.map((tickVal) => {
              const y = padTop + plotH - (tickVal / niceMax) * plotH;
              return (
                <g key={tickVal}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={svgW - padRight}
                    y2={y}
                    stroke={tickVal === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)'}
                    strokeDasharray={tickVal === 0 ? undefined : '2.5 3'}
                    strokeWidth={1}
                  />
                  <text
                    x={padLeft - 6}
                    y={y + 3}
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize="9"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {formatCompact(tickVal)}
                  </text>
                </g>
              );
            })}

            {/* Stacked Columns */}
            {columns.map((col, idx) => {
              const centerX = padLeft + slotW * idx + slotW / 2;
              let stackTopY = baselineY;

              const segmentBoxes: Array<{
                seg: ChartSegment;
                segY: number;
                segH: number;
              }> = [];

              col.segments.forEach((seg) => {
                if (seg.votes <= 0) {
                  segmentBoxes.push({
                    seg,
                    segY: stackTopY,
                    segH: 0,
                  });
                  return;
                }
                const segH = Math.max((seg.votes / niceMax) * plotH, 1.2);
                const segY = stackTopY - segH;
                stackTopY = segY;
                segmentBoxes.push({
                  seg,
                  segY,
                  segH,
                });
              });

              return (
                <g key={col.key}>
                  {segmentBoxes.map(({ seg, segY, segH }) => {
                    if (seg.votes <= 0) return null;
                    const isSameItemActive = activeSegmentKey === seg.key;
                    const isExactHovered =
                      hoveredCell?.columnKey === col.key &&
                      hoveredCell?.segmentKey === seg.key;
                    const isDimmed = activeSegmentKey !== null && !isSameItemActive;

                    return (
                      <rect
                        key={seg.key}
                        x={centerX - barW / 2}
                        y={segY}
                        width={barW}
                        height={segH}
                        fill={seg.color}
                        fillOpacity={isDimmed ? 0.25 : 0.94}
                        stroke={
                          isExactHovered
                            ? '#FFFFFF'
                            : isSameItemActive
                            ? 'rgba(255,255,255,0.85)'
                            : '#0D1117'
                        }
                        strokeWidth={isExactHovered ? 1.6 : isSameItemActive ? 1.2 : 0.8}
                        rx={1}
                        className="transition-opacity duration-150 cursor-pointer"
                        onMouseEnter={() =>
                          setHoveredCell({ columnKey: col.key, segmentKey: seg.key })
                        }
                        onMouseLeave={() => setHoveredCell(null)}
                      >
                        <title>
                          {`${col.label} · ${seg.label}: ${formatNumber(seg.votes)} votes (${seg.pct.toFixed(1)}% of ${col.shortLabel})`}
                        </title>
                      </rect>
                    );
                  })}

                  {/* Total Votes Above Column */}
                  <text
                    x={centerX}
                    y={Math.max(11, stackTopY - 4)}
                    textAnchor="middle"
                    fill="#CBD5E1"
                    fontSize="8.5"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {formatCompact(col.totalVotes)}
                  </text>

                  {/* X-Axis Column Indicator + Label */}
                  <g>
                    <circle
                      cx={centerX - Math.min(20, col.shortLabel.length * 3.1 + 6)}
                      cy={baselineY + 13}
                      r={3}
                      fill={col.accentColor}
                      stroke={col.hasLightBorder ? '#71717A' : 'rgba(255,255,255,0.25)'}
                      strokeWidth={0.7}
                    />
                    <text
                      x={centerX + 4}
                      y={baselineY + 16}
                      textAnchor="middle"
                      fill="#F1F5F9"
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="ui-sans-serif, system-ui, sans-serif"
                    >
                      {col.shortLabel}
                    </text>
                    <text
                      x={centerX}
                      y={baselineY + 28}
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="8.5"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      {col.shareOfAllPct.toFixed(0)}%
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Top Layer: Percentage Badges Across ALL Columns for the Hovered/Active Item */}
            {activeSegmentKey &&
              columns.map((col, idx) => {
                const centerX = padLeft + slotW * idx + slotW / 2;
                let stackTopY = baselineY;
                let targetSeg: ChartSegment | null = null;
                let targetAnchorY = baselineY;

                col.segments.forEach((seg) => {
                  if (seg.votes <= 0) {
                    if (seg.key === activeSegmentKey) {
                      targetSeg = seg;
                      targetAnchorY = stackTopY;
                    }
                    return;
                  }
                  const segH = Math.max((seg.votes / niceMax) * plotH, 1.2);
                  const segY = stackTopY - segH;
                  if (seg.key === activeSegmentKey) {
                    targetSeg = seg;
                    targetAnchorY = segY + segH / 2;
                  }
                  stackTopY = segY;
                });

                if (!targetSeg) return null;
                const matched: ChartSegment = targetSeg;
                const compactMode = slotW < 40;
                const pctLabel = compactMode
                  ? `${matched.pct.toFixed(0)}%`
                  : `${matched.pct.toFixed(1)}%`;
                const badgeFontSize = compactMode ? 8 : 9;
                const badgeW = Math.min(
                  Math.max(24, slotW - 3),
                  Math.max(28, pctLabel.length * (compactMode ? 4.8 : 5.5) + 7)
                );
                const badgeH = compactMode ? 13 : 15;
                const clampedCenterY = Math.max(
                  padTop + badgeH / 2,
                  Math.min(baselineY - badgeH / 2, targetAnchorY)
                );
                const isZero = matched.votes <= 0;

                return (
                  <g key={`pct-${col.key}`} className="pointer-events-none">
                    <rect
                      x={centerX - badgeW / 2}
                      y={clampedCenterY - badgeH / 2}
                      width={badgeW}
                      height={badgeH}
                      rx={3.5}
                      fill={isZero ? 'rgba(13, 17, 23, 0.88)' : 'rgba(9, 13, 20, 0.94)'}
                      stroke={isZero ? 'rgba(148, 163, 184, 0.45)' : matched.color}
                      strokeWidth={1.1}
                    />
                    <text
                      x={centerX}
                      y={clampedCenterY + (compactMode ? 2.8 : 3.2)}
                      textAnchor="middle"
                      fill={isZero ? '#94A3B8' : '#FFFFFF'}
                      fontSize={badgeFontSize}
                      fontWeight="700"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      {pctLabel}
                    </text>
                  </g>
                );
              })}
          </svg>
        </div>
      </div>

      {/* Bottom Drag-to-Resize Handle */}
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="Resize vote type chart height"
        title="Drag vertically to resize chart height · Double-click to reset"
        onPointerDown={handleHeightPointerDown}
        onDoubleClick={() => setChartHeight(DEFAULT_CHART_HEIGHT)}
        className={`group h-3 rounded-b border-t border-white/10 flex items-center justify-center cursor-row-resize select-none touch-none transition-colors ${
          isResizingHeight
            ? 'bg-sky-500/20'
            : 'bg-white/[0.03] hover:bg-sky-500/15'
        }`}
      >
        <span
          className={`w-10 h-1 rounded-full transition-colors ${
            isResizingHeight
              ? 'bg-sky-400'
              : 'bg-white/20 group-hover:bg-sky-400/80'
          }`}
        />
      </div>
    </div>
  );
};
