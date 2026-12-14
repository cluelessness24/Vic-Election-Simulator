/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, Table2 } from 'lucide-react';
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
  { key: 'absent_other', label: 'Absent & Other', shortLabel: 'Abs/Other', color: '#34D399' },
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

interface ChartRow {
  key: string;
  label: string;
  shortLabel: string;
  accentColor: string;
  hasLightBorder?: boolean;
  totalVotes: number;
  shareOfAllPct: number;
  segments: ChartSegment[];
}

const formatNumber = (num: number) =>
  Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const formatCompact = (num: number) => {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M`;
  if (num >= 10_000) return `${(num / 1000).toFixed(0)}k`;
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
    rowKey: string;
    segmentKey: string;
  } | null>(null);
  const [pinnedSegmentKey, setPinnedSegmentKey] = useState<string | null>(null);
  const [hoveredLegendKey, setHoveredLegendKey] = useState<string | null>(null);
  const [showTable, setShowTable] = useState<boolean>(false);
  const [is100Percent, setIs100Percent] = useState<boolean>(false);

  const svgContainerRef = useRef<HTMLDivElement | null>(null);
  const [svgWidth, setSvgWidth] = useState<number>(420);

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

  // Reset hovered/pinned segment when toggling stack axis
  useEffect(() => {
    setHoveredCell(null);
    setPinnedSegmentKey(null);
    setHoveredLegendKey(null);
  }, [stackBy]);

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

  const { rows, legendItems } = useMemo<{
    rows: ChartRow[];
    legendItems: Array<{
      key: string;
      label: string;
      color: string;
      hasLightBorder?: boolean;
    }>;
  }>(() => {
    if (partyRows.length === 0 || totalAllVotes === 0) {
      return { rows: [], legendItems: [] };
    }

    if (stackBy === 'party') {
      const chartRows: ChartRow[] = partyRows.map((party) => ({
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

      return { rows: chartRows, legendItems: legend };
    }

    // stackBy === 'vote_type': Rows = Vote Types, Stacked Segments = Parties
    const chartRows: ChartRow[] = activeVoteTypes.map((vt) => {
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

    return { rows: chartRows, legendItems: legend };
  }, [partyRows, activeVoteTypes, totalAllVotes, stackBy]);

  if (rows.length === 0 || totalAllVotes === 0) {
    return null;
  }

  const maxStackedValue = Math.max(...rows.map((r) => r.totalVotes), 1);
  const { niceMax: rawNiceMax, ticks: rawTicks } = getNiceScale(maxStackedValue, 4);
  const axisMax = is100Percent ? 100 : rawNiceMax;
  const ticks = is100Percent ? [0, 25, 50, 75, 100] : rawTicks;

  const activeSegmentKey =
    hoveredCell?.segmentKey || hoveredLegendKey || pinnedSegmentKey || null;

  const activeLegendMeta = activeSegmentKey
    ? legendItems.find((item) => item.key === activeSegmentKey) || null
    : null;

  const hoveredRow = hoveredCell
    ? rows.find((r) => r.key === hoveredCell.rowKey) || null
    : null;
  const hoveredSeg =
    hoveredRow && hoveredCell
      ? hoveredRow.segments.find((s) => s.key === hoveredCell.segmentKey) || null
      : null;

  // Horizontal Stacked Bar SVG geometry
  const svgW = Math.max(280, svgWidth);
  const padLeft = 108;
  const padRight = 48;
  const padTop = 8;
  const padBottom = 24;
  const rowStep = 33;
  const barH = 21;
  const svgH = padTop + rows.length * rowStep + padBottom;
  const plotW = Math.max(110, svgW - padLeft - padRight);
  const baselineBottomY = padTop + rows.length * rowStep;

  return (
    <div
      id="vote-type-party-chart"
      className="rounded border border-white/10 bg-[#0D1117]/70 p-3 space-y-2.5"
    >
      {/* Header: Title + Stack-By Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <BarChart3 size={15} className="text-sky-400 shrink-0" />
          <h5 className="text-[13px] font-semibold text-white tracking-tight truncate">
            {stackBy === 'party' ? 'Vote Type by Party' : 'Party Share by Vote Type'} ({mode === '2cp' ? '2CP' : '1st Pref'})
          </h5>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Stack-By Axis Toggle */}
          <div
            role="group"
            aria-label="Stack bars by"
            className="inline-flex rounded border border-white/10 bg-white/5 p-0.5 text-[11px]"
          >
            <button
              type="button"
              id="toggle-stack-by-party"
              onClick={() => setStackBy('party')}
              aria-pressed={stackBy === 'party'}
              title="Stack vote types across each party bar"
              className={`px-2.5 py-0.5 rounded-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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
              title="Stack parties across each vote type bar"
              className={`px-2.5 py-0.5 rounded-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                stackBy === 'vote_type'
                  ? 'bg-sky-500/25 text-sky-200 border border-sky-400/30'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              By Vote Type
            </button>
          </div>

          {/* Toggle 100% Stacked Scale */}
          <button
            type="button"
            id="toggle-vote-type-100pct"
            onClick={() => setIs100Percent((prev) => !prev)}
            aria-pressed={is100Percent}
            title="Switch between vote count scale and 100% stacked bars"
            className={`px-2 py-1 rounded border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              is100Percent
                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            100%
          </button>

          {/* Toggle Percentages & Numbers Table */}
          <button
            type="button"
            id="toggle-vote-type-table"
            onClick={() => setShowTable((prev) => !prev)}
            aria-pressed={showTable}
            title="Show or hide table of percentages and vote numbers"
            className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              showTable
                ? 'bg-amber-500/20 border-amber-400/40 text-amber-200 hover:bg-amber-500/30'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Table2 size={12} className={showTable ? 'text-amber-300' : 'text-slate-400'} />
            <span>Table</span>
          </button>
        </div>
      </div>

      {/* Live Readout Strip */}
      <p className="text-[11.5px] text-slate-400 tabular-nums truncate">
        {hoveredRow && hoveredSeg ? (
          <span>
            <span className="font-semibold text-white">{hoveredRow.label}</span>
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
            {` of ${hoveredRow.shortLabel})`}
          </span>
        ) : activeLegendMeta ? (
          <span>
            Showing <span className="font-semibold text-white">{activeLegendMeta.label}</span> percentage across all bars
          </span>
        ) : (
          <span>
            Hover a segment to compare its percentage across all bars.
          </span>
        )}
      </p>

      {/* Segment Legend */}
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11.5px]">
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
              title={`Compare ${item.label} across all bars`}
            >
              <span
                className="w-3 h-3 rounded-xs shrink-0"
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

      {/* Horizontal Stacked SVG Bar Chart */}
      <div ref={svgContainerRef} className="w-full">
        <svg
          width={svgW}
          height={svgH}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full block select-none overflow-visible"
          role="img"
          aria-label={`Horizontal stacked bar chart grouped ${stackBy === 'party' ? 'by party' : 'by vote type'}`}
        >
          {/* Vertical Gridlines & X-Axis Ticks */}
          {ticks.map((tickVal) => {
            const x = padLeft + (tickVal / axisMax) * plotW;
            return (
              <g key={tickVal}>
                <line
                  x1={x}
                  y1={padTop}
                  x2={x}
                  y2={baselineBottomY}
                  stroke={tickVal === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)'}
                  strokeDasharray={tickVal === 0 ? undefined : '2.5 3'}
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={baselineBottomY + 15}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="10.5"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {is100Percent ? `${tickVal}%` : formatCompact(tickVal)}
                </text>
              </g>
            );
          })}

          {/* Horizontal Stacked Rows */}
          {rows.map((row, idx) => {
            const rowTopY = padTop + idx * rowStep + (rowStep - barH) / 2;
            const rowCenterY = rowTopY + barH / 2;
            let cursorX = padLeft;

            const segBoxes: Array<{
              seg: ChartSegment;
              segX: number;
              segW: number;
            }> = [];

            row.segments.forEach((seg) => {
              if (seg.votes <= 0) {
                segBoxes.push({ seg, segX: cursorX, segW: 0 });
                return;
              }
              const rawW = is100Percent
                ? (seg.pct / 100) * plotW
                : (seg.votes / axisMax) * plotW;
              const segW = is100Percent ? rawW : Math.max(rawW, 1.2);
              const segX = cursorX;
              cursorX += segW;
              segBoxes.push({ seg, segX, segW });
            });

            return (
              <g key={row.key}>
                {/* Subtle row track */}
                <rect
                  x={padLeft}
                  y={rowTopY}
                  width={plotW}
                  height={barH}
                  fill="rgba(255,255,255,0.03)"
                  rx={2}
                />

                {/* Left Y-Axis Row Label */}
                <g>
                  <circle
                    cx={6}
                    cy={rowCenterY}
                    r={3.5}
                    fill={row.accentColor}
                    stroke={row.hasLightBorder ? '#71717A' : 'rgba(255,255,255,0.25)'}
                    strokeWidth={0.7}
                  />
                  <text
                    x={15}
                    y={rowCenterY + 4}
                    fill="#F1F5F9"
                    fontSize="11.5"
                    fontWeight="700"
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                  >
                    {row.shortLabel}
                  </text>
                  <text
                    x={padLeft - 6}
                    y={rowCenterY + 3.8}
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize="10.5"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {row.shareOfAllPct.toFixed(0)}%
                  </text>
                </g>

                {/* Horizontal Segments */}
                {segBoxes.map(({ seg, segX, segW }) => {
                  if (seg.votes <= 0) return null;
                  const isSameItemActive = activeSegmentKey === seg.key;
                  const isExactHovered =
                    hoveredCell?.rowKey === row.key &&
                    hoveredCell?.segmentKey === seg.key;
                  const isDimmed = activeSegmentKey !== null && !isSameItemActive;

                  return (
                    <rect
                      key={seg.key}
                      x={segX}
                      y={rowTopY}
                      width={segW}
                      height={barH}
                      fill={seg.color}
                      fillOpacity={isDimmed ? 0.25 : 0.94}
                      stroke={
                        isExactHovered
                          ? '#FFFFFF'
                          : isSameItemActive
                          ? 'rgba(255,255,255,0.85)'
                          : '#0D1117'
                      }
                      strokeWidth={isExactHovered ? 1.5 : isSameItemActive ? 1.1 : 0.7}
                      rx={1}
                      className="transition-opacity duration-150 cursor-pointer"
                      onMouseEnter={() =>
                        setHoveredCell({ rowKey: row.key, segmentKey: seg.key })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                    >
                      <title>
                        {`${row.label} · ${seg.label}: ${formatNumber(seg.votes)} votes (${seg.pct.toFixed(1)}% of ${row.shortLabel})`}
                      </title>
                    </rect>
                  );
                })}

                {/* Right-End Total Vote Count */}
                <text
                  x={Math.min(svgW - 2, cursorX + 6)}
                  y={rowCenterY + 3.8}
                  textAnchor="start"
                  fill="#CBD5E1"
                  fontSize="10.5"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {formatCompact(row.totalVotes)}
                </text>
              </g>
            );
          })}

          {/* Top Layer: Percentage Badges Across ALL Horizontal Bars for Hovered/Active Item */}
          {activeSegmentKey &&
            rows.map((row, idx) => {
              const rowTopY = padTop + idx * rowStep + (rowStep - barH) / 2;
              const rowCenterY = rowTopY + barH / 2;
              let cursorX = padLeft;
              let targetSeg: ChartSegment | null = null;
              let targetCenterX = padLeft;

              row.segments.forEach((seg) => {
                if (seg.votes <= 0) {
                  if (seg.key === activeSegmentKey) {
                    targetSeg = seg;
                    targetCenterX = cursorX;
                  }
                  return;
                }
                const rawW = is100Percent
                  ? (seg.pct / 100) * plotW
                  : (seg.votes / axisMax) * plotW;
                const segW = is100Percent ? rawW : Math.max(rawW, 1.2);
                const segX = cursorX;
                if (seg.key === activeSegmentKey) {
                  targetSeg = seg;
                  targetCenterX = segX + segW / 2;
                }
                cursorX += segW;
              });

              if (!targetSeg) return null;
              const matched: ChartSegment = targetSeg;
              const pctLabel = `${matched.pct.toFixed(1)}%`;
              const badgeW = Math.max(38, pctLabel.length * 6.4 + 10);
              const badgeH = 17;
              const clampedCenterX = Math.max(
                padLeft + badgeW / 2 + 1,
                Math.min(svgW - padRight - badgeW / 2 - 1, targetCenterX)
              );
              const isZero = matched.votes <= 0;

              return (
                <g key={`pct-${row.key}`} className="pointer-events-none">
                  <rect
                    x={clampedCenterX - badgeW / 2}
                    y={rowCenterY - badgeH / 2}
                    width={badgeW}
                    height={badgeH}
                    rx={4}
                    fill={isZero ? 'rgba(13, 17, 23, 0.88)' : 'rgba(9, 13, 20, 0.94)'}
                    stroke={isZero ? 'rgba(148, 163, 184, 0.45)' : matched.color}
                    strokeWidth={1.1}
                  />
                  <text
                    x={clampedCenterX}
                    y={rowCenterY + 3.6}
                    textAnchor="middle"
                    fill={isZero ? '#94A3B8' : '#FFFFFF'}
                    fontSize="10.5"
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

      {/* Percentages & Numbers Breakdown Table */}
      {showTable && (
        <div className="overflow-x-auto rounded border border-white/10 bg-[#090D14]/85">
          <table className="w-full border-collapse text-[11px] font-sans tabular-nums">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04] text-slate-300">
                <th className="sticky left-0 z-10 bg-[#0E131B] px-2.5 py-1.5 text-left font-semibold whitespace-nowrap">
                  {stackBy === 'party' ? 'Party' : 'Vote Type'}
                </th>
                {legendItems.map((colItem) => (
                  <th
                    key={colItem.key}
                    className="px-2 py-1.5 text-right font-semibold whitespace-nowrap"
                  >
                    <span className="inline-flex items-center justify-end gap-1.5">
                      <span
                        className="w-2 h-2 rounded-xs shrink-0"
                        style={{
                          backgroundColor: colItem.color,
                          border: colItem.hasLightBorder ? '1px solid #71717A' : undefined,
                        }}
                      />
                      <span>{colItem.label}</span>
                    </span>
                  </th>
                ))}
                <th className="px-2.5 py-1.5 text-right font-semibold text-white whitespace-nowrap border-l border-white/10">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((row) => (
                <tr
                  key={row.key}
                  className="hover:bg-white/[0.04] transition-colors"
                >
                  <td
                    className="sticky left-0 z-10 bg-[#090D14] px-2.5 py-1.5 font-semibold text-white whitespace-nowrap"
                    title={row.label}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{
                          backgroundColor: row.accentColor,
                          border: row.hasLightBorder ? '1px solid #71717A' : undefined,
                        }}
                      />
                      <span>{row.shortLabel}</span>
                    </span>
                  </td>
                  {legendItems.map((colItem) => {
                    const seg = row.segments.find((s) => s.key === colItem.key);
                    const votes = seg?.votes ?? 0;
                    const pct = seg?.pct ?? 0;
                    const isHighlighted = activeSegmentKey === colItem.key;
                    return (
                      <td
                        key={colItem.key}
                        onMouseEnter={() =>
                          setHoveredCell({ rowKey: row.key, segmentKey: colItem.key })
                        }
                        onMouseLeave={() => setHoveredCell(null)}
                        className={`px-2 py-1.5 text-right font-mono leading-tight whitespace-nowrap transition-colors ${
                          isHighlighted ? 'bg-white/[0.06]' : ''
                        }`}
                      >
                        <div className="font-semibold text-white">
                          {pct.toFixed(1)}%
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {formatNumber(votes)}
                        </div>
                      </td>
                    );
                  })}
                  <td className="px-2.5 py-1.5 text-right font-mono leading-tight whitespace-nowrap border-l border-white/10 bg-white/[0.02]">
                    <div className="font-semibold text-slate-100">
                      {row.shareOfAllPct.toFixed(1)}%
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {formatNumber(row.totalVotes)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-white/15 bg-white/[0.04] font-semibold">
                <td className="sticky left-0 z-10 bg-[#0E131B] px-2.5 py-1.5 text-slate-200 whitespace-nowrap">
                  Total
                </td>
                {legendItems.map((colItem) => {
                  const colVotes = rows.reduce((sum, r) => {
                    const seg = r.segments.find((s) => s.key === colItem.key);
                    return sum + (seg?.votes ?? 0);
                  }, 0);
                  const colPct = totalAllVotes > 0 ? (colVotes / totalAllVotes) * 100 : 0;
                  return (
                    <td
                      key={colItem.key}
                      className="px-2 py-1.5 text-right font-mono leading-tight whitespace-nowrap"
                    >
                      <div className="text-slate-100">{colPct.toFixed(1)}%</div>
                      <div className="text-[10px] text-slate-400">
                        {formatNumber(colVotes)}
                      </div>
                    </td>
                  );
                })}
                <td className="px-2.5 py-1.5 text-right font-mono leading-tight whitespace-nowrap border-l border-white/10">
                  <div className="text-white">100.0%</div>
                  <div className="text-[10px] text-slate-300">
                    {formatNumber(totalAllVotes)}
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
};
