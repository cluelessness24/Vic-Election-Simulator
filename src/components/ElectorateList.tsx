/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Electorate, REGIONS, PARTIES, PartyCode } from '../data';
import { Search } from 'lucide-react';
import { SectionHeaderActions } from './SectionHeaderActions';
import { GuideTab } from './UserGuideModal';

type DirectorySeat = Electorate & {
  currentParty: PartyCode;
  margin: number;
  primaryShares?: Record<PartyCode, number>;
};

interface ElectorateListProps {
  electorates: DirectorySeat[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  hoveredId: string | null;
  onHover: (id: string | null) => void;
  onOpenGuide?: (tab: GuideTab) => void;
}

type ButtonColorMode = 'winner' | 'primary_lead' | 'primary';
type ColumnMode = 'baseline' | 'primary_lead' | 'winner';
type ColumnKey = 'vic_socialists' | 'greens' | 'labor' | 'other' | 'coalition' | 'one_nation';

const PARTY_ORDER: PartyCode[] = ['VS', 'GRN', 'ALP', 'IND', 'LIB', 'NAT', 'ON'];

function getPartyColumn(party: PartyCode): ColumnKey {
  if (party === 'GRN') return 'greens';
  if (party === 'VS') return 'vic_socialists';
  if (party === 'ALP') return 'labor';
  if (party === 'LIB' || party === 'NAT') return 'coalition';
  if (party === 'ON') return 'one_nation';
  return 'other';
}

function getPrimaryLeadInfo(seat: DirectorySeat): { party: PartyCode; pct: number } {
  const shares = seat.primaryShares;
  if (!shares) return { party: seat.originalParty, pct: 0 };

  let bestParty: PartyCode = seat.originalParty;
  let bestPct = -1;
  PARTY_ORDER.forEach((party) => {
    const pct = Number(shares[party] || 0);
    if (pct > bestPct) {
      bestPct = pct;
      bestParty = party;
    }
  });
  return bestPct > 0 ? { party: bestParty, pct: bestPct } : { party: seat.originalParty, pct: 0 };
}

function getPrimaryLeadParty(seat: DirectorySeat): PartyCode {
  return getPrimaryLeadInfo(seat).party;
}

function getSortedPrimarySlices(seat: DirectorySeat): { party: PartyCode; pct: number; widthPct: number }[] {
  const shares = seat.primaryShares;
  if (!shares) {
    return [{ party: seat.originalParty, pct: 100, widthPct: 100 }];
  }

  const positive = PARTY_ORDER.map((party) => ({
    party,
    pct: Number(shares[party] || 0),
  }))
    .filter((item) => item.pct > 0.05)
    .sort((a, b) => b.pct - a.pct || a.party.localeCompare(b.party));

  if (positive.length === 0) {
    return [{ party: seat.originalParty, pct: 100, widthPct: 100 }];
  }

  const total = positive.reduce((sum, item) => sum + item.pct, 0) || 100;
  return positive.map((item) => ({
    ...item,
    widthPct: (item.pct / total) * 100,
  }));
}

export const ElectorateList: React.FC<ElectorateListProps> = ({
  electorates,
  selectedId,
  onSelect,
  hoveredId,
  onHover,
  onOpenGuide,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<string>('all');
  const [columnMode, setColumnMode] = useState<ColumnMode>('baseline');
  const [colorMode, setColorMode] = useState<ButtonColorMode>('winner');

  // Filter seats by search/region and group into Labor, Other, and Coalition columns sorted by baseline margin (smallest on top)
  const { columns, filteredCount } = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const filtered = electorates.filter((elec) => {
      const matchesSearch =
        query === '' ||
        elec.name.toLowerCase().includes(query) ||
        elec.mp.toLowerCase().includes(query);
      const matchesRegion =
        selectedRegionFilter === 'all' || elec.region === selectedRegionFilter;
      return matchesSearch && matchesRegion;
    });

    const grouped: Record<ColumnKey, DirectorySeat[]> = {
      vic_socialists: [],
      greens: [],
      labor: [],
      other: [],
      coalition: [],
      one_nation: [],
    };

    filtered.forEach((elec) => {
      const groupingParty =
        columnMode === 'baseline'
          ? elec.originalParty
          : columnMode === 'primary_lead'
          ? getPrimaryLeadParty(elec)
          : elec.currentParty;
      grouped[getPartyColumn(groupingParty)].push(elec);
    });

    const byBaselineMarginAsc = (a: DirectorySeat, b: DirectorySeat) =>
      a.originalMargin - b.originalMargin || a.name.localeCompare(b.name);

    grouped.vic_socialists.sort(byBaselineMarginAsc);
    grouped.greens.sort(byBaselineMarginAsc);
    grouped.labor.sort(byBaselineMarginAsc);
    grouped.other.sort(byBaselineMarginAsc);
    grouped.coalition.sort(byBaselineMarginAsc);
    grouped.one_nation.sort(byBaselineMarginAsc);

    return {
      columns: grouped,
      filteredCount: filtered.length,
    };
  }, [electorates, searchTerm, selectedRegionFilter, columnMode]);

  const columnDefs: {
    key: ColumnKey;
    label: string;
    accentColor: string;
    seats: DirectorySeat[];
  }[] = [
    {
      key: 'vic_socialists',
      label: 'Vic Socialists',
      accentColor: '#71717A',
      seats: columns.vic_socialists,
    },
    {
      key: 'greens',
      label: 'Greens',
      accentColor: PARTIES.GRN.color,
      seats: columns.greens,
    },
    {
      key: 'labor',
      label: 'Labor',
      accentColor: PARTIES.ALP.color,
      seats: columns.labor,
    },
    {
      key: 'other',
      label: 'OTH',
      accentColor: PARTIES.IND.color,
      seats: columns.other,
    },
    {
      key: 'coalition',
      label: 'LNP',
      accentColor: PARTIES.LIB.color,
      seats: columns.coalition,
    },
    {
      key: 'one_nation',
      label: 'One Nation',
      accentColor: PARTIES.ON.color,
      seats: columns.one_nation,
    },
  ];

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedRegionFilter('all');
  };

  return (
    <section
      id="section-electorate-list"
      aria-label="Electorate Directory"
      className="flex flex-col bg-card rounded-lg border-subtle p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 mb-3.5">
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-3">
            <h3 className="serif text-white italic text-xl">Electorate Directory</h3>
            {onOpenGuide && (
              <SectionHeaderActions
                elementId="section-electorate-list"
                sectionTitle="Electorate Directory"
                guideTab="seats"
                onOpenGuide={onOpenGuide}
              />
            )}
          </div>
          <p className="text-xs text-slate-400 font-sans">
            Vic Socialists, Greens, Labor, OTH, LNP, and One Nation columns grouped by{' '}
            {columnMode === 'baseline'
              ? 'baseline party'
              : columnMode === 'primary_lead'
              ? 'primary vote lead'
              : 'projected winner'}{' '}
            and sorted by baseline margin (most marginal on top).
          </p>
        </div>

        {/* Column Grouping & Button Colour Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 text-[11px] font-sans">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium whitespace-nowrap">Columns:</span>
            <div
              role="group"
              aria-label="District column grouping"
              className="inline-flex rounded border border-white/10 bg-white/5 p-0.5"
            >
              <button
                type="button"
                id="btn-directory-cols-baseline"
                onClick={() => setColumnMode('baseline')}
                aria-pressed={columnMode === 'baseline'}
                className={`px-2 py-1 rounded-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  columnMode === 'baseline'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Baseline Party
              </button>
              <button
                type="button"
                id="btn-directory-cols-primary-lead"
                onClick={() => setColumnMode('primary_lead')}
                aria-pressed={columnMode === 'primary_lead'}
                className={`px-2 py-1 rounded-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  columnMode === 'primary_lead'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Primary Vote Lead
              </button>
              <button
                type="button"
                id="btn-directory-cols-winner"
                onClick={() => setColumnMode('winner')}
                aria-pressed={columnMode === 'winner'}
                className={`px-2 py-1 rounded-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  columnMode === 'winner'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Projected Winner
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium whitespace-nowrap">Colour:</span>
            <div
              role="group"
              aria-label="District button colour mode"
              className="inline-flex rounded border border-white/10 bg-white/5 p-0.5"
            >
              <button
                type="button"
                id="btn-directory-color-winner"
                onClick={() => setColorMode('winner')}
                aria-pressed={colorMode === 'winner'}
                className={`px-2 py-1 rounded-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  colorMode === 'winner'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Projected Winner
              </button>
              <button
                type="button"
                id="btn-directory-color-primary-lead"
                onClick={() => setColorMode('primary_lead')}
                aria-pressed={colorMode === 'primary_lead'}
                className={`px-2 py-1 rounded-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  colorMode === 'primary_lead'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Primary Vote Leader
              </button>
              <button
                type="button"
                id="btn-directory-color-primary"
                onClick={() => setColorMode('primary')}
                aria-pressed={colorMode === 'primary'}
                className={`px-2 py-1 rounded-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  colorMode === 'primary'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Primary Share
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH & REGION FILTER TOOLBAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 mb-4">
        <div className="relative flex-1 min-w-0">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
            <Search size={14} />
          </span>
          <input
            type="text"
            aria-label="Search districts by name or MP"
            placeholder="Search by seat name or MP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-2 bg-white/5 hover:bg-white/10 focus:bg-[#0D1117] border border-white/10 focus:border-white/30 rounded outline-none transition-all font-sans text-white placeholder-slate-500"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor="directory-region-filter"
            className="text-[11px] font-medium text-slate-400 font-sans whitespace-nowrap"
          >
            Region:
          </label>
          <select
            id="directory-region-filter"
            value={selectedRegionFilter}
            onChange={(e) => setSelectedRegionFilter(e.target.value)}
            className="text-xs py-2 px-2.5 bg-white/5 border border-white/10 rounded outline-none font-sans text-slate-200 focus:border-white/30 cursor-pointer"
          >
            <option value="all" className="bg-[#161B22] text-white">
              All Regions
            </option>
            {Object.entries(REGIONS).map(([id, reg]) => (
              <option key={id} value={id} className="bg-[#161B22] text-white">
                {reg.shortName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 6-COLUMN DISTRICT PENDULUM */}
      {filteredCount === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-12 border border-white/10 rounded bg-[#0D1117]/60 text-slate-400">
          <span className="text-xs font-sans">No matching electorates found.</span>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="border border-white/10 rounded bg-[#0D1117]/60 overflow-x-auto shadow-inner">
          <div className="min-w-[660px] flex flex-col">
            {/* Dedicated List Header Row pinned completely above the scrollable buttons */}
            <div className="grid grid-cols-6 gap-2 px-3 py-2.5 bg-[#12171F] border-b border-white/10 overflow-y-hidden [scrollbar-gutter:stable]">
              {columnDefs.map((col) => {
                const deltaCount =
                  columnMode === 'baseline'
                    ? col.seats.filter((s) => getPartyColumn(s.currentParty) !== col.key).length
                    : columnMode === 'winner'
                    ? col.seats.filter((s) => getPartyColumn(s.originalParty) !== col.key).length
                    : 0;
                const deltaLabel =
                  columnMode === 'baseline' && deltaCount > 0
                    ? ` (-${deltaCount})`
                    : columnMode === 'winner' && deltaCount > 0
                    ? ` (+${deltaCount})`
                    : '';
                const deltaTitle =
                  columnMode === 'baseline' && deltaCount > 0
                    ? `${col.seats.length} baseline seats (${deltaCount} flipped)`
                    : columnMode === 'winner' && deltaCount > 0
                    ? `${col.seats.length} projected seats (+${deltaCount} gained)`
                    : `${col.seats.length} seats`;

                return (
                  <div
                    key={col.key}
                    className="flex items-baseline justify-between gap-1 px-0.5 pb-1.5 border-b-2 min-w-0"
                    style={{ borderColor: `${col.accentColor}99` }}
                    title={deltaTitle}
                  >
                    <span className="text-[11px] font-semibold text-white font-sans truncate">
                      {col.label}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
                      {col.seats.length}
                      {deltaLabel}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Vertically Scrollable District Buttons Area */}
            <div className="max-h-[500px] overflow-y-auto [scrollbar-gutter:stable] px-3 py-2.5">
              <div className="grid grid-cols-6 gap-2 items-start">
                {columnDefs.map((col) => (
                  <div key={col.key} className="flex flex-col min-w-0">
                    {col.seats.length === 0 ? (
                      <div className="py-6 text-center text-[11px] text-slate-500 font-sans">
                        No seats
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        {col.seats.map((elec) => {
                          const isSelected = selectedId === elec.id;
                          const isHovered = hoveredId === elec.id;
                          const winnerParty = PARTIES[elec.currentParty];
                          const primaryLeadInfo = getPrimaryLeadInfo(elec);
                          const primaryLeadParty = PARTIES[primaryLeadInfo.party];
                          const hasFlipped = elec.currentParty !== elec.originalParty;
                          const hasPrimaryLeadDiff = primaryLeadInfo.party !== elec.originalParty;
                          const primarySlices = getSortedPrimarySlices(elec);

                          const solidBgColor =
                            colorMode === 'winner'
                              ? winnerParty.color
                              : colorMode === 'primary_lead'
                              ? primaryLeadParty.color
                              : undefined;

                          const tooltipLines = [
                            `${elec.name} (${REGIONS[elec.region]?.shortName || elec.region})`,
                            `Baseline: ${PARTIES[elec.originalParty].name} ${elec.originalMargin.toFixed(1)}%`,
                            primaryLeadInfo.pct > 0
                              ? `Primary Lead: ${primaryLeadParty.name} ${primaryLeadInfo.pct.toFixed(1)}%`
                              : `Primary Lead: ${primaryLeadParty.name}`,
                            `Projected: ${winnerParty.name} ${elec.margin.toFixed(1)}%`,
                          ];
                          if (primarySlices.length > 0) {
                            tooltipLines.push(
                              `Primary: ${primarySlices
                                .map((s) => `${s.party === 'IND' ? 'OTH' : s.party} ${s.pct.toFixed(1)}%`)
                                .join(' · ')}`
                            );
                          }

                          const currentDisplayCode = elec.currentParty === 'IND' ? 'OTH' : elec.currentParty;
                          const primaryLeadDisplayCode = primaryLeadInfo.party === 'IND' ? 'OTH' : primaryLeadInfo.party;
                          const rightLabel =
                            colorMode === 'winner' && hasFlipped
                              ? `${currentDisplayCode} · ${elec.originalMargin.toFixed(1)}%`
                              : colorMode === 'primary_lead' && hasPrimaryLeadDiff
                              ? `${primaryLeadDisplayCode} · ${elec.originalMargin.toFixed(1)}%`
                              : `${elec.originalMargin.toFixed(1)}%`;

                          return (
                            <button
                              key={elec.id}
                              type="button"
                              onClick={() => onSelect(elec.id)}
                              onMouseEnter={() => onHover(elec.id)}
                              onMouseLeave={() => onHover(null)}
                              aria-pressed={isSelected}
                              title={tooltipLines.join('\n')}
                              style={solidBgColor ? { backgroundColor: solidBgColor } : undefined}
                              className={`isolate relative w-full overflow-hidden rounded border px-2 py-1.5 min-h-[34px] flex items-center justify-between gap-1.5 text-left transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                                colorMode === 'primary' ? 'bg-[#161B22]' : ''
                              } ${
                                isSelected
                                  ? 'border-amber-300 ring-2 ring-amber-400 shadow-md shadow-amber-500/20'
                                  : isHovered
                                  ? 'border-white/80 ring-1 ring-white/50 brightness-110'
                                  : 'border-white/15 hover:border-white/50'
                              }`}
                            >
                              {/* Primary Share Stacked Bar Background (Largest Left -> Smallest Right) */}
                              {colorMode === 'primary' && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-0 flex w-full h-full pointer-events-none"
                                >
                                  {primarySlices.map((slice) => (
                                    <span
                                      key={slice.party}
                                      style={{
                                        width: `${slice.widthPct}%`,
                                        backgroundColor: PARTIES[slice.party].color,
                                      }}
                                      className="h-full shrink-0"
                                    />
                                  ))}
                                </span>
                              )}

                              {/* Contrast Scrim for WCAG AA Legibility over Party Colors */}
                              <span
                                aria-hidden="true"
                                className={`absolute inset-0 pointer-events-none ${
                                  colorMode === 'primary'
                                    ? 'bg-[#0D1117]/35'
                                    : 'bg-gradient-to-b from-[#0D1117]/20 to-[#0D1117]/40'
                                }`}
                              />

                              {/* Foreground District Name & Baseline Margin */}
                              <span className="relative z-[1] text-[11px] sm:text-xs font-semibold text-white truncate min-w-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                                {elec.name}
                              </span>

                              <span className="relative z-[1] text-[10px] font-mono font-bold tabular-nums text-white/95 whitespace-nowrap shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                                {rightLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Directory Footer Legend & Count */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 font-sans">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {PARTY_ORDER.map((code) => (
            <span key={code} className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span
                className="w-2.5 h-2.5 rounded-sm inline-block shrink-0"
                style={{
                  backgroundColor: PARTIES[code].color,
                  border: code === 'VS' ? '1px solid #71717A' : undefined,
                }}
              />
              <span>{PARTIES[code].name}</span>
            </span>
          ))}
        </div>
        <span className="text-[10px] text-slate-500 tabular-nums whitespace-nowrap">
          Showing {filteredCount} of 88 electorates · Sorted by baseline margin
        </span>
      </div>
    </section>
  );
};
