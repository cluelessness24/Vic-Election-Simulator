/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Electorate, ELECTORATES_DATA, PARTIES, PartyCode, REGIONS } from '../data';
import { 
  User, 
  Users, 
  Compass, 
  ShieldAlert, 
  Award, 
  RotateCcw, 
  GraduationCap, 
  Home, 
  DollarSign, 
  Heart, 
  Calendar, 
  X,
  Layers,
  ChevronRight,
  MapPin,
  Sparkles,
  ExternalLink,
  RefreshCw,
  Radio,
  CheckCircle2,
  Search
} from 'lucide-react';
import { getABSDemographics, DemographicData } from '../utils/demographics';
import { DemographicFactorsState, getSeatDemographicDrivers } from '../utils/demographicEngine';
import { SectionHeaderActions } from './SectionHeaderActions';
import { GuideTab } from './UserGuideModal';
import {
  fetchLiveVecDistrictVotingCentres,
  getVec2026DistrictUrl,
  LiveVecDistrictVotingCentresData,
  LiveVecSeatData,
  LiveVecSnapshot,
  LiveVecVotingCentreRow,
  loadBundled2026VotingCentres,
  VEC_2026_INDEX_URL,
} from '../services/vecLiveScraper';
import { ScopedVotingCentreRow, VotingCentresMap } from './VotingCentresMap';
import { VoteTypePartyChart } from './VoteTypePartyChart';
import { BaselineYear } from '../types/simulator';

interface ElectorateDetailProps {
  electorate: (Electorate & { currentParty: PartyCode; margin: number }) | null;
  baselineYear?: BaselineYear;
  customOverrides: Record<string, PartyCode>;
  onOverrideSeat: (seatId: string, party: PartyCode | null) => void;
  onClearSeatSelection?: () => void;
  selectedRegionId?: string | null;
  onClearRegionSelection?: () => void;
  electorates?: (Electorate & { currentParty: PartyCode; margin: number })[];
  onSelectSeat?: (seatId: string) => void;
  demographicFactors?: DemographicFactorsState;
  onOpenGuide?: (tab: GuideTab) => void;
  liveVecSnapshot?: LiveVecSnapshot | null;
  liveVecFetching?: boolean;
  onFetchLiveVec?: () => void;
}

interface StatBarProps {
  label: string;
  value: number;
  stateAvg: number;
  colorClass: string;
}

const StatBar: React.FC<StatBarProps> = ({ label, value, stateAvg, colorClass }) => {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[9px] text-slate-400 font-sans">
        <span>{label}</span>
        <span className="flex items-center gap-1">
          <span className="text-white font-semibold">{value}%</span>
          <span className="text-slate-500 text-[8px]">(Avg: {stateAvg}%)</span>
        </span>
      </div>
      <div className="relative w-full bg-white/10 h-2 rounded-full overflow-visible">
        {/* Progress Bar */}
        <div className={`absolute top-0 left-0 ${colorClass} h-full rounded-full transition-all duration-300`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
        {/* State Average Marker */}
        <div 
          className="absolute top-1/2 -translate-y-1/2 w-0.5 h-3.5 bg-amber-400 z-10 hover:scale-x-150 transition-transform cursor-help" 
          style={{ left: `${Math.min(100, Math.max(0, stateAvg))}%` }} 
          title={`Victoria State Average: ${stateAvg}%`}
        />
      </div>
    </div>
  );
};

// Helper to format numbers with commas
const formatNumber = (num: number) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

// Margin classification helper
const getMarginClass = (margin: number) => {
  if (margin < 2) return { text: 'Ultra-Marginal (<2%)', color: 'text-red-400 bg-red-950/40 border-red-500/20' };
  if (margin < 6) return { text: 'Marginal (2-6%)', color: 'text-amber-400 bg-amber-950/40 border-amber-500/20' };
  if (margin < 12) return { text: 'Fairly Safe (6-12%)', color: 'text-blue-400 bg-blue-950/40 border-blue-500/20' };
  return { text: 'Very Safe (>12%)', color: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/20' };
};

// Aggregates census demographics across all seats in a region
function aggregateRegionDemographics(seats: (Electorate & { currentParty: PartyCode; margin: number })[]): DemographicData {
  if (seats.length === 0) {
    return getABSDemographics({ id: 'dummy', name: '', region: '', voters: 0, mp: '', originalParty: 'ALP', originalMargin: 0 });
  }

  const demos = seats.map(s => ({
    demo: getABSDemographics(s),
    voters: s.voters || 1,
  }));

  const totalVoters = demos.reduce((sum, d) => sum + d.voters, 0) || 1;

  // Weighted average based on enrolled voter population
  const wAvg = (getter: (d: DemographicData) => number) => {
    const sum = demos.reduce((acc, d) => acc + getter(d.demo) * d.voters, 0);
    return Number((sum / totalVoters).toFixed(1));
  };

  return {
    age: {
      median: Math.round(wAvg(d => d.age.median)),
      under20: wAvg(d => d.age.under20),
      twentyTo34: wAvg(d => d.age.twentyTo34),
      thirtyFiveTo54: wAvg(d => d.age.thirtyFiveTo54),
      fiftyFivePlus: wAvg(d => d.age.fiftyFivePlus),
    },
    gender: {
      male: wAvg(d => d.gender.male),
      female: wAvg(d => d.gender.female),
    },
    income: {
      medianWeekly: Math.round(wAvg(d => d.income.medianWeekly)),
      ranges: {
        low: wAvg(d => d.income.ranges.low),
        mid: wAvg(d => d.income.ranges.mid),
        high: wAvg(d => d.income.ranges.high),
      },
    },
    education: {
      bachelorDegreeOrHigher: wAvg(d => d.education.bachelorDegreeOrHigher),
      diplomaCertificate: wAvg(d => d.education.diplomaCertificate),
      highSchoolOrBelow: wAvg(d => d.education.highSchoolOrBelow),
    },
    homeOwnership: {
      ownedOutright: wAvg(d => d.homeOwnership.ownedOutright),
      mortgage: wAvg(d => d.homeOwnership.mortgage),
      rented: wAvg(d => d.homeOwnership.rented),
      other: wAvg(d => d.homeOwnership.other),
    },
    religion: {
      noReligion: wAvg(d => d.religion.noReligion),
      christianity: wAvg(d => d.religion.christianity),
      islam: wAvg(d => d.religion.islam),
      hinduism: wAvg(d => d.religion.hinduism),
      buddhism: wAvg(d => d.religion.buddhism),
      other: wAvg(d => d.religion.other),
    },
  };
}

type GranularVoteType = 'ordinary' | 'early' | 'postal' | 'absent_other';

function getCentreVoteType(centre: LiveVecVotingCentreRow): GranularVoteType {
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

function getCentreVoteTypeLabel(type: GranularVoteType): string {
  switch (type) {
    case 'ordinary':
      return 'Ordinary';
    case 'early':
      return 'Early';
    case 'postal':
      return 'Postal';
    case 'absent_other':
      return 'Absent/Oth';
  }
}

function getCentreFormalityPct(centre: LiveVecVotingCentreRow): number | null {
  const total =
    centre.totalVotes > 0
      ? centre.totalVotes
      : centre.formalVotes + centre.informalVotes;
  if (total <= 0 || centre.formalVotes <= 0) return null;
  return (centre.formalVotes / total) * 100;
}

function getCentre2cpMargin(
  centre: LiveVecVotingCentreRow
): { marginPct: number; leader: PartyCode; runnerUp: PartyCode } | null {
  if (!centre.twoCandidatePreferred || centre.twoCandidatePreferred.length < 2) {
    return null;
  }
  const sorted = [...centre.twoCandidatePreferred].sort((a, b) => b.votes - a.votes);
  const sum = sorted[0].votes + sorted[1].votes;
  if (sum <= 0) return null;
  return {
    marginPct: ((sorted[0].votes - sorted[1].votes) / sum) * 100,
    leader: sorted[0].partyCode,
    runnerUp: sorted[1].partyCode,
  };
}

export const ElectorateDetail: React.FC<ElectorateDetailProps> = ({
  electorate,
  baselineYear = '2022' as BaselineYear,
  customOverrides,
  onOverrideSeat,
  onClearSeatSelection,
  selectedRegionId,
  onClearRegionSelection,
  electorates = [],
  onSelectSeat,
  demographicFactors,
  onOpenGuide,
  liveVecSnapshot,
  liveVecFetching = false,
  onFetchLiveVec,
}) => {
  // Remember last selected tab across district / region / state changes (default: Voting Centres)
  type ProfileTab = 'election' | 'demographics' | 'vec_live' | 'voting_centres';
  type VcTypeFilter = 'all' | 'ordinary' | 'early' | 'declaration' | 'postal' | 'absent_other';
  type VcFormalityFilter = 'all' | 'high' | 'medium' | 'low';
  type VcMarginFilter = 'all' | 'close' | 'marginal' | 'safe' | 'landslide';
  type VcSortOption =
    | 'votes_desc'
    | 'votes_asc'
    | 'alpha'
    | 'type'
    | 'formality_desc'
    | 'formality_asc'
    | 'margin_asc'
    | 'margin_desc';

  const [activeTab, setActiveTab] = React.useState<ProfileTab>('voting_centres');

  // Lazy per-district Voting Centres cache & loading state
  const [votingCentresBySeat, setVotingCentresBySeat] = React.useState<
    Record<string, LiveVecDistrictVotingCentresData>
  >({});
  const [bundledAllSeats, setBundledAllSeats] = React.useState<
    Record<string, LiveVecDistrictVotingCentresData> | null
  >(null);
  const [bundledLoading, setBundledLoading] = React.useState<boolean>(false);
  const [vcLoadingSeatId, setVcLoadingSeatId] = React.useState<string | null>(null);
  const [vcErrorBySeat, setVcErrorBySeat] = React.useState<Record<string, string>>({});

  const [vcSearch, setVcSearch] = React.useState<string>('');
  const [vcViewMode, setVcViewMode] = React.useState<'fp' | '2cp'>('fp');
  const [vcTypeFilter, setVcTypeFilter] = React.useState<VcTypeFilter>('all');
  const [vcFormalityFilter, setVcFormalityFilter] = React.useState<VcFormalityFilter>('all');
  const [vcMarginFilter, setVcMarginFilter] = React.useState<VcMarginFilter>('all');
  const [vcSortBy, setVcSortBy] = React.useState<VcSortOption>('votes_desc');
  const [vcVisibleCount, setVcVisibleCount] = React.useState<number>(20);

  const loadVotingCentres = React.useCallback(
    async (targetSeat: Electorate, forceRefresh: boolean) => {
      const seatId = targetSeat.id;
      const districtUrl = liveVecSnapshot?.seats[seatId]?.url;
      setVcLoadingSeatId(seatId);
      setVcErrorBySeat((prev) => {
        if (!prev[seatId]) return prev;
        const next = { ...prev };
        delete next[seatId];
        return next;
      });

      try {
        const data = await fetchLiveVecDistrictVotingCentres(targetSeat, districtUrl, forceRefresh);
        setVotingCentresBySeat((prev) => ({
          ...prev,
          [seatId]: data,
        }));
      } catch (err: any) {
        setVcErrorBySeat((prev) => ({
          ...prev,
          [seatId]: err?.message || 'Failed to load voting centre results from VEC.',
        }));
      } finally {
        setVcLoadingSeatId((current) => (current === seatId ? null : current));
      }
    },
    [liveVecSnapshot]
  );

  // Clear search filter whenever electorate or region changes
  React.useEffect(() => {
    setVcSearch('');
  }, [electorate?.id, selectedRegionId]);

  // Reset pagination back to 20 whenever scope, filters, or sort order change
  React.useEffect(() => {
    setVcVisibleCount(20);
  }, [
    electorate?.id,
    selectedRegionId,
    vcSearch,
    vcTypeFilter,
    vcFormalityFilter,
    vcMarginFilter,
    vcSortBy,
  ]);

  // Load selected district's voting centre data when Voting Centres tab is selected in seat mode
  React.useEffect(() => {
    if (activeTab !== 'voting_centres' || !electorate) return;
    if (
      votingCentresBySeat[electorate.id] ||
      vcLoadingSeatId === electorate.id ||
      vcErrorBySeat[electorate.id]
    ) {
      return;
    }
    void loadVotingCentres(electorate, false);
  }, [activeTab, electorate, votingCentresBySeat, vcLoadingSeatId, vcErrorBySeat, loadVotingCentres]);

  // Load bundled voting centre data for all districts when viewing Region or Statewide Voting Centres
  React.useEffect(() => {
    if (activeTab !== 'voting_centres' || electorate || bundledAllSeats) return;
    let cancelled = false;
    setBundledLoading(true);
    loadBundled2026VotingCentres()
      .then((data) => {
        if (!cancelled) setBundledAllSeats(data);
      })
      .finally(() => {
        setBundledLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, electorate, bundledAllSeats]);

  const demographicDrivers = React.useMemo(() => {
    if (!demographicFactors || !electorate) return [];
    return getSeatDemographicDrivers(electorate.id, demographicFactors);
  }, [electorate?.id, demographicFactors]);

  // Shared Voting Centres Panel renderer across Seat, Region, and Statewide views
  const renderVotingCentresPanel = (params: {
    scopeKey: string;
    scopeLabel: string;
    seatsInScope: Electorate[];
    isSeatScope: boolean;
    singleSeat?: Electorate;
  }) => {
    const { scopeKey, scopeLabel, seatsInScope, isSeatScope, singleSeat } = params;
    const isLoading = isSeatScope && singleSeat
      ? vcLoadingSeatId === singleSeat.id
      : bundledLoading;
    const vcError = isSeatScope && singleSeat ? vcErrorBySeat[singleSeat.id] : undefined;
    const singleSeatData =
      isSeatScope && singleSeat ? votingCentresBySeat[singleSeat.id] : undefined;

    let scopedCentres: ScopedVotingCentreRow[] = [];
    let vecLastUpdated = '';
    let sourceUrl = VEC_2026_INDEX_URL;

    if (isSeatScope && singleSeat) {
      if (singleSeatData) {
        scopedCentres = singleSeatData.centres.map((c) => ({
          ...c,
          seatId: singleSeat.id,
          districtName: singleSeat.name,
        }));
        vecLastUpdated = singleSeatData.vecLastUpdated;
        sourceUrl = singleSeatData.sourceUrl;
      }
    } else if (bundledAllSeats) {
      seatsInScope.forEach((seat) => {
        const seatData = votingCentresBySeat[seat.id] || bundledAllSeats[seat.id];
        if (!seatData) return;
        if (!vecLastUpdated && seatData.vecLastUpdated) {
          vecLastUpdated = seatData.vecLastUpdated;
        }
        seatData.centres.forEach((c) => {
          scopedCentres.push({
            ...c,
            seatId: seat.id,
            districtName: seat.name,
          });
        });
      });
    }

    if (isLoading && scopedCentres.length === 0) {
      return (
        <div className="space-y-3 py-2 font-sans">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="inline-flex items-center gap-2">
              <RefreshCw size={13} className="animate-spin text-amber-400" />
              <span>Loading VEC voting centre results for {scopeLabel}...</span>
            </span>
          </div>
          <div className="space-y-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-16 rounded border border-white/10 bg-white/5 animate-pulse"
              />
            ))}
          </div>
        </div>
      );
    }

    if (vcError && scopedCentres.length === 0 && singleSeat) {
      return (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center border border-rose-500/25 rounded bg-rose-950/20 font-sans">
          <ShieldAlert size={22} className="text-rose-400 mb-2.5" />
          <h5 className="text-sm font-semibold text-white">Unable to Load Voting Centres</h5>
          <p className="text-xs text-slate-300 max-w-[320px] mt-1 leading-relaxed">
            {vcError}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => void loadVotingCentres(singleSeat, true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 rounded transition-colors cursor-pointer"
            >
              <RefreshCw size={12} />
              <span>Retry</span>
            </button>
            <a
              href={getVec2026DistrictUrl(singleSeat.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded transition-colors"
            >
              <span>Open VEC Page</span>
              <ExternalLink size={11} />
            </a>
          </div>
        </div>
      );
    }

    if (scopedCentres.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center border border-white/10 rounded bg-white/5 font-sans">
          <Radio size={22} className="text-slate-400 mb-2.5" />
          <h5 className="text-sm font-semibold text-white">No Voting Centre Breakdown Published Yet</h5>
          <p className="text-xs text-slate-400 max-w-[310px] mt-1 leading-relaxed">
            VEC has not yet published per-voting-centre vote tables for {scopeLabel}.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
            {isSeatScope && singleSeat && (
              <button
                type="button"
                onClick={() => void loadVotingCentres(singleSeat, true)}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600/80 hover:bg-emerald-600 disabled:opacity-60 border border-emerald-400/30 rounded transition-colors cursor-pointer"
              >
                <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
                <span>{isLoading ? 'Checking VEC...' : 'Refresh'}</span>
              </button>
            )}
            <a
              href={isSeatScope && singleSeat ? sourceUrl || getVec2026DistrictUrl(singleSeat.name) : VEC_2026_INDEX_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded transition-colors"
            >
              <span>Open VEC Page</span>
              <ExternalLink size={11} />
            </a>
          </div>
        </div>
      );
    }

    const hasFpData = scopedCentres.some((c) => c.candidates.length > 0);
    const has2cpData = scopedCentres.some((c) => c.twoCandidatePreferred.length > 0);
    const effectiveMode: 'fp' | '2cp' =
      vcViewMode === '2cp' && has2cpData
        ? '2cp'
        : hasFpData
        ? 'fp'
        : has2cpData
        ? '2cp'
        : 'fp';

    const query = vcSearch.trim().toLowerCase();
    const typeOrderRank: Record<GranularVoteType, number> = {
      ordinary: 0,
      early: 1,
      postal: 2,
      absent_other: 3,
    };

    const filteredCentres = scopedCentres
      .filter((c) => {
        if (query !== '') {
          const matchesName = c.name.toLowerCase().includes(query);
          const matchesDistrict = (c.districtName || '').toLowerCase().includes(query);
          const matchesVenue = (c.venue || '').toLowerCase().includes(query);
          if (!matchesName && !matchesDistrict && !matchesVenue) return false;
        }

        const vType = getCentreVoteType(c);
        if (vcTypeFilter !== 'all') {
          if (vcTypeFilter === 'declaration') {
            if (vType !== 'postal' && vType !== 'absent_other') return false;
          } else if (vType !== vcTypeFilter) {
            return false;
          }
        }

        if (vcFormalityFilter !== 'all') {
          const fPct = getCentreFormalityPct(c);
          if (fPct === null) return false;
          if (vcFormalityFilter === 'high' && fPct < 95) return false;
          if (vcFormalityFilter === 'medium' && (fPct < 92 || fPct >= 95)) return false;
          if (vcFormalityFilter === 'low' && fPct >= 92) return false;
        }

        if (vcMarginFilter !== 'all') {
          const marginInfo = getCentre2cpMargin(c);
          if (!marginInfo) return false;
          const m = marginInfo.marginPct;
          if (vcMarginFilter === 'close' && m >= 5) return false;
          if (vcMarginFilter === 'marginal' && (m < 5 || m >= 15)) return false;
          if (vcMarginFilter === 'safe' && (m < 15 || m > 30)) return false;
          if (vcMarginFilter === 'landslide' && m <= 30) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (vcSortBy === 'alpha') {
          return (
            a.name.localeCompare(b.name) ||
            (a.districtName || '').localeCompare(b.districtName || '')
          );
        }
        if (vcSortBy === 'votes_asc') {
          return (
            a.totalVotes - b.totalVotes ||
            a.formalVotes - b.formalVotes ||
            a.name.localeCompare(b.name)
          );
        }
        if (vcSortBy === 'type') {
          const diff =
            typeOrderRank[getCentreVoteType(a)] - typeOrderRank[getCentreVoteType(b)];
          if (diff !== 0) return diff;
          return b.totalVotes - a.totalVotes || a.name.localeCompare(b.name);
        }
        if (vcSortBy === 'formality_desc' || vcSortBy === 'formality_asc') {
          const fa = getCentreFormalityPct(a);
          const fb = getCentreFormalityPct(b);
          if (fa === null && fb === null) return b.totalVotes - a.totalVotes;
          if (fa === null) return 1;
          if (fb === null) return -1;
          return vcSortBy === 'formality_desc' ? fb - fa : fa - fb;
        }
        if (vcSortBy === 'margin_asc' || vcSortBy === 'margin_desc') {
          const ma = getCentre2cpMargin(a)?.marginPct ?? null;
          const mb = getCentre2cpMargin(b)?.marginPct ?? null;
          if (ma === null && mb === null) return b.totalVotes - a.totalVotes;
          if (ma === null) return 1;
          if (mb === null) return -1;
          return vcSortBy === 'margin_asc' ? ma - mb : mb - ma;
        }
        return (
          b.totalVotes - a.totalVotes ||
          b.formalVotes - a.formalVotes ||
          a.name.localeCompare(b.name)
        );
      });

    const hasActiveFilters =
      vcSearch.trim() !== '' ||
      vcTypeFilter !== 'all' ||
      vcFormalityFilter !== 'all' ||
      vcMarginFilter !== 'all';

    const visibleCentres = filteredCentres.slice(0, vcVisibleCount);
    const remainingCentres = Math.max(0, filteredCentres.length - visibleCentres.length);

    const presentPartyCodes = Array.from(
      new Set(
        filteredCentres.flatMap((centre) => {
          const rows =
            effectiveMode === '2cp' && centre.twoCandidatePreferred.length > 0
              ? centre.twoCandidatePreferred
              : centre.candidates;
          return rows.filter((r) => r.votes > 0).map((r) => r.partyCode);
        })
      )
    );

    const centreSections: Array<{
      key: GranularVoteType | 'all';
      title: string;
      items: ScopedVotingCentreRow[];
    }> =
      vcSortBy === 'type'
        ? (
            [
              {
                key: 'ordinary' as const,
                title: 'Ordinary votes',
                items: visibleCentres.filter((c) => getCentreVoteType(c) === 'ordinary'),
              },
              {
                key: 'early' as const,
                title: 'Early voting centres',
                items: visibleCentres.filter((c) => getCentreVoteType(c) === 'early'),
              },
              {
                key: 'postal' as const,
                title: 'Postal votes',
                items: visibleCentres.filter((c) => getCentreVoteType(c) === 'postal'),
              },
              {
                key: 'absent_other' as const,
                title: 'Absent & Other votes',
                items: visibleCentres.filter((c) => getCentreVoteType(c) === 'absent_other'),
              },
            ]
          ).filter((s) => s.items.length > 0)
        : [
            {
              key: 'all' as const,
              title: hasActiveFilters ? 'Filtered voting centres' : 'Voting centres',
              items: visibleCentres,
            },
          ];

    const getUid = (c: ScopedVotingCentreRow) =>
      `${c.seatId || scopeKey}::${c.name}`;

    const centreBreakdownMap = new Map<
      string,
      {
        groupedSum: number;
        maxPartyVotes: number;
        formalityPct: number | null;
        marginInfo: { marginPct: number; leader: PartyCode; runnerUp: PartyCode } | null;
        groupedParties: Array<{
          partyCode: PartyCode;
          party: (typeof PARTIES)[PartyCode];
          votes: number;
          pct: number;
        }>;
      }
    >();

    visibleCentres.forEach((centre) => {
      const activeRows =
        effectiveMode === '2cp' && centre.twoCandidatePreferred.length > 0
          ? centre.twoCandidatePreferred
          : centre.candidates;

      const groupedMap = new Map<PartyCode, number>();
      activeRows.forEach((r) => {
        groupedMap.set(r.partyCode, (groupedMap.get(r.partyCode) || 0) + r.votes);
      });

      const groupedSum = Array.from(groupedMap.values()).reduce((sum, v) => sum + v, 0);
      const pctDenom =
        effectiveMode === '2cp'
          ? groupedSum
          : centre.formalVotes > 0
          ? centre.formalVotes
          : groupedSum;

      const groupedParties = Array.from(groupedMap.entries())
        .filter(([, votes]) => votes > 0)
        .map(([partyCode, votes]) => ({
          partyCode,
          party: PARTIES[partyCode],
          votes,
          pct: pctDenom > 0 ? (votes / pctDenom) * 100 : 0,
        }))
        .sort((a, b) => b.votes - a.votes || a.partyCode.localeCompare(b.partyCode));

      centreBreakdownMap.set(getUid(centre), {
        groupedSum,
        maxPartyVotes: groupedParties[0]?.votes || 0,
        formalityPct: getCentreFormalityPct(centre),
        marginInfo: getCentre2cpMargin(centre),
        groupedParties,
      });
    });

    return (
      <div className="flex-1 overflow-y-auto pr-1 space-y-3 font-sans text-xs text-slate-300 scrollbar-thin">
        {/* Metadata & Refresh Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
            <span className="font-semibold text-white tabular-nums">
              {formatNumber(scopedCentres.length)} voting centres
            </span>
            {!isSeatScope && (
              <>
                <span aria-hidden="true">·</span>
                <span>{seatsInScope.length} districts</span>
              </>
            )}
            {vecLastUpdated && (
              <>
                <span aria-hidden="true">·</span>
                <span>Updated {vecLastUpdated}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isSeatScope && singleSeat && (
              <button
                type="button"
                onClick={() => void loadVotingCentres(singleSeat, true)}
                disabled={isLoading}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 rounded transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={11} className={isLoading ? 'animate-spin' : ''} />
                <span>{isLoading ? 'Syncing...' : 'Refresh'}</span>
              </button>
            )}
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white underline underline-offset-2"
            >
              <span>Source</span>
              <ExternalLink size={10} />
            </a>
          </div>
        </div>

        {/* Search, View Mode, Type/Formality/2CP Margin Filters & Sort Controls */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[150px]">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-slate-400">
                <Search size={12} />
              </span>
              <input
                type="text"
                aria-label="Filter voting centres"
                placeholder={
                  isSeatScope
                    ? 'Filter voting centres...'
                    : 'Filter centres or districts...'
                }
                value={vcSearch}
                onChange={(e) => setVcSearch(e.target.value)}
                className="w-full text-[11px] pl-8 pr-3 py-1.5 bg-white/5 hover:bg-white/10 focus:bg-[#0D1117] border border-white/10 focus:border-white/30 rounded outline-none transition-all text-white placeholder-slate-500"
              />
            </div>

            {hasFpData && has2cpData && (
              <div className="inline-flex rounded border border-white/10 bg-white/5 p-0.5 text-[10px] shrink-0">
                <button
                  type="button"
                  onClick={() => setVcViewMode('fp')}
                  className={`px-2 py-1 rounded-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    effectiveMode === 'fp'
                      ? 'bg-white/15 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  1st Pref
                </button>
                <button
                  type="button"
                  onClick={() => setVcViewMode('2cp')}
                  className={`px-2 py-1 rounded-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    effectiveMode === '2cp'
                      ? 'bg-white/15 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  2CP
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            <select
              aria-label="Filter by voting centre type"
              value={vcTypeFilter}
              onChange={(e) => setVcTypeFilter(e.target.value as VcTypeFilter)}
              className="text-[10.5px] py-1 px-1.5 bg-white/5 border border-white/10 rounded outline-none text-slate-200 cursor-pointer"
            >
              <option value="all" className="bg-[#161B22] text-white">Type: All</option>
              <option value="ordinary" className="bg-[#161B22] text-white">Ordinary</option>
              <option value="early" className="bg-[#161B22] text-white">Early</option>
              <option value="declaration" className="bg-[#161B22] text-white">Declaration (All)</option>
              <option value="postal" className="bg-[#161B22] text-white">Postal</option>
              <option value="absent_other" className="bg-[#161B22] text-white">Absent &amp; Other</option>
            </select>

            <select
              aria-label="Filter by formality"
              value={vcFormalityFilter}
              onChange={(e) => setVcFormalityFilter(e.target.value as VcFormalityFilter)}
              className="text-[10.5px] py-1 px-1.5 bg-white/5 border border-white/10 rounded outline-none text-slate-200 cursor-pointer"
            >
              <option value="all" className="bg-[#161B22] text-white">Formality: All</option>
              <option value="high" className="bg-[#161B22] text-white">High (&ge; 95%)</option>
              <option value="medium" className="bg-[#161B22] text-white">Mid (92–95%)</option>
              <option value="low" className="bg-[#161B22] text-white">Low (&lt; 92%)</option>
            </select>

            <select
              aria-label="Filter by 2CP margin"
              value={vcMarginFilter}
              onChange={(e) => setVcMarginFilter(e.target.value as VcMarginFilter)}
              className="text-[10.5px] py-1 px-1.5 bg-white/5 border border-white/10 rounded outline-none text-slate-200 cursor-pointer"
            >
              <option value="all" className="bg-[#161B22] text-white">2CP Margin: All</option>
              <option value="close" className="bg-[#161B22] text-white">Close (&lt; 5%)</option>
              <option value="marginal" className="bg-[#161B22] text-white">Marginal (5–15%)</option>
              <option value="safe" className="bg-[#161B22] text-white">Safe (15–30%)</option>
              <option value="landslide" className="bg-[#161B22] text-white">Wide (&gt; 30%)</option>
            </select>

            <select
              aria-label="Sort voting centres"
              value={vcSortBy}
              onChange={(e) => setVcSortBy(e.target.value as VcSortOption)}
              className="text-[10.5px] py-1 px-1.5 bg-white/5 border border-white/10 rounded outline-none text-slate-200 cursor-pointer"
            >
              <option value="votes_desc" className="bg-[#161B22] text-white">Sort: Most Votes</option>
              <option value="votes_asc" className="bg-[#161B22] text-white">Sort: Least Votes</option>
              <option value="alpha" className="bg-[#161B22] text-white">Sort: A–Z</option>
              <option value="type" className="bg-[#161B22] text-white">Sort: By Type</option>
              <option value="formality_desc" className="bg-[#161B22] text-white">Sort: Highest Formality</option>
              <option value="formality_asc" className="bg-[#161B22] text-white">Sort: Lowest Formality</option>
              <option value="margin_asc" className="bg-[#161B22] text-white">Sort: Closest 2CP</option>
              <option value="margin_desc" className="bg-[#161B22] text-white">Sort: Widest 2CP</option>
            </select>
          </div>

          {hasActiveFilters && (
            <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400">
              <span className="tabular-nums">
                Matched <strong className="text-white">{formatNumber(filteredCentres.length)}</strong> of{' '}
                {formatNumber(scopedCentres.length)} centres
              </span>
              <button
                type="button"
                onClick={() => {
                  setVcSearch('');
                  setVcTypeFilter('all');
                  setVcFormalityFilter('all');
                  setVcMarginFilter('all');
                }}
                className="text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>

        {/* Voting Centre Map, Vote Type Chart & Paginated Breakdown List */}
        {filteredCentres.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400 border border-white/10 rounded bg-white/5">
            No voting centres match the active filters.
          </div>
        ) : (
          <div className="space-y-3.5">
            {presentPartyCodes.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-0.5 text-[10px] text-slate-400">
                {(['VS', 'GRN', 'ALP', 'IND', 'LIB', 'NAT', 'ON'] as PartyCode[])
                  .filter((code) => presentPartyCodes.includes(code))
                  .map((code) => (
                    <span key={code} className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-xs shrink-0"
                        style={{
                          backgroundColor: PARTIES[code].color,
                          border: code === 'VS' ? '1px solid #71717A' : undefined,
                        }}
                      />
                      <span>{PARTIES[code].name}</span>
                    </span>
                  ))}
              </div>
            )}

            {/* Voting Centres Map: Pie charts sized by total vote count */}
            <VotingCentresMap
              scopeKey={scopeKey}
              scopeLabel={scopeLabel}
              boundarySeatIds={seatsInScope.map((s) => s.id)}
              centres={filteredCentres}
              mode={effectiveMode}
            />

            {/* Vote Type Horizontal Stacked Bar Chart */}
            <VoteTypePartyChart
              centres={filteredCentres}
              mode={effectiveMode}
            />

            {/* Paginated Centre Bar Chart Cards (20 per batch) */}
            {centreSections.map((section) => (
              <div key={section.key} className="space-y-2">
                <div className="flex items-center justify-between border-b border-white/10 pb-1">
                  <span className="text-[11px] font-semibold text-slate-200">
                    {section.title}
                  </span>
                  <span className="text-[10px] font-mono tabular-nums text-slate-400">
                    {vcSortBy === 'type'
                      ? `${section.items.length}`
                      : `${visibleCentres.length} / ${formatNumber(filteredCentres.length)}`}
                  </span>
                </div>

                <div className="grid grid-cols-[repeat(auto-fit,minmax(165px,1fr))] gap-2">
                  {section.items.map((centre) => {
                    const uid = getUid(centre);
                    const breakdown = centreBreakdownMap.get(uid);
                    const groupedSum = breakdown?.groupedSum || 0;
                    const groupedParties = breakdown?.groupedParties || [];
                    const maxPartyVotes = breakdown?.maxPartyVotes || 0;
                    const formalityPct = breakdown?.formalityPct ?? null;
                    const marginInfo = breakdown?.marginInfo ?? null;
                    const leader = groupedParties[0];
                    const voteType = getCentreVoteType(centre);

                    return (
                      <div
                        key={uid}
                        className="p-2 rounded border border-white/10 bg-white/5 space-y-1.5 min-w-0 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1.5">
                            <div className="flex items-center gap-1.5 min-w-0">
                              {leader && (
                                <span
                                  className="w-2 h-2 rounded-xs shrink-0"
                                  style={{
                                    backgroundColor: leader.party.color,
                                    border:
                                      leader.partyCode === 'VS'
                                        ? '1px solid #71717A'
                                        : undefined,
                                  }}
                                />
                              )}
                              <span
                                className="font-semibold text-white text-[11px] truncate"
                                title={centre.name}
                              >
                                {centre.name}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono font-bold tabular-nums text-slate-200 shrink-0">
                              {formatNumber(centre.totalVotes || groupedSum)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-1 mt-1">
                            {!isSeatScope && centre.districtName && (
                              <span className="text-[8.5px] font-semibold px-1 py-0.2 rounded bg-white/10 text-slate-300 border border-white/10 truncate max-w-[96px]">
                                {centre.districtName}
                              </span>
                            )}
                            <span className="text-[8.5px] font-medium px-1 py-0.2 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20">
                              {getCentreVoteTypeLabel(voteType)}
                            </span>
                            {formalityPct !== null && (
                              <span
                                className="text-[8.5px] font-mono tabular-nums px-1 py-0.2 rounded bg-white/5 text-slate-300 border border-white/10"
                                title={`Formal ${formatNumber(centre.formalVotes)} · Informal ${formatNumber(centre.informalVotes)}`}
                              >
                                F {formalityPct.toFixed(1)}%
                              </span>
                            )}
                            {marginInfo !== null && (
                              <span
                                className="text-[8.5px] font-mono tabular-nums px-1 py-0.2 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20"
                                title={`2CP margin: ${PARTIES[marginInfo.leader].name} leads ${PARTIES[marginInfo.runnerUp].name} by ${marginInfo.marginPct.toFixed(1)}%`}
                              >
                                2CP +{marginInfo.marginPct.toFixed(1)}%
                              </span>
                            )}
                          </div>

                          <div
                            className="text-[9.5px] text-slate-400 mt-1 tabular-nums truncate"
                            title={
                              centre.formalVotes > 0 || centre.informalVotes > 0
                                ? `Formal ${formatNumber(centre.formalVotes)} · Informal ${formatNumber(centre.informalVotes)}`
                                : undefined
                            }
                          >
                            {centre.formalVotes > 0 &&
                              `Formal ${formatNumber(centre.formalVotes)}`}
                            {centre.informalVotes > 0 &&
                              ` · Inf ${formatNumber(centre.informalVotes)}`}
                            {centre.totalVotes === 0 &&
                              groupedSum === 0 &&
                              'No votes counted yet'}
                          </div>
                        </div>

                        {groupedParties.length > 0 && (
                          <div className="space-y-0.5">
                            {groupedParties.map((item) => {
                              const barWidthPct =
                                maxPartyVotes > 0
                                  ? (item.votes / maxPartyVotes) * 100
                                  : 0;
                              return (
                                <div
                                  key={item.partyCode}
                                  title={`${item.party.name}: ${formatNumber(item.votes)} votes (${item.pct.toFixed(1)}%)`}
                                  className="relative h-3.5 w-full bg-[#0D1117] rounded-xs overflow-hidden"
                                >
                                  <div
                                    className="absolute inset-y-0 left-0 transition-all duration-300"
                                    style={{
                                      width: `${barWidthPct}%`,
                                      backgroundColor: item.party.color,
                                      borderRight:
                                        item.partyCode === 'VS'
                                          ? '1px solid #71717A'
                                          : undefined,
                                    }}
                                  />
                                  <div className="relative z-10 h-full px-1.5 flex items-center justify-between gap-1 font-mono tabular-nums text-[9.5px] leading-none text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.95)]">
                                    <span className="font-medium">
                                      {formatNumber(item.votes)}
                                    </span>
                                    <span className="font-bold">
                                      {item.pct.toFixed(1)}%
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Pagination Footer: Count label + Show 20 More button */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <span className="text-[10.5px] text-slate-400 tabular-nums">
                Showing <strong className="text-white">{formatNumber(visibleCentres.length)}</strong> of{' '}
                <strong className="text-white">{formatNumber(filteredCentres.length)}</strong> centres
                {remainingCentres > 0 && (
                  <span className="text-slate-300">
                    {' · '}
                    {formatNumber(remainingCentres)} more available in {scopeLabel}
                  </span>
                )}
              </span>

              {remainingCentres > 0 && (
                <button
                  type="button"
                  id="show-more-voting-centres-btn"
                  onClick={() => setVcVisibleCount((prev) => prev + 20)}
                  className="px-2.5 py-1 rounded border border-amber-400/35 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Show {Math.min(20, remainingCentres)} more
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // SCENARIO 1: A specific seat is selected
  if (electorate) {
    const regionInfo = REGIONS[electorate.region];
    const isOverridden = !!customOverrides[electorate.id];
    const originalPartyInfo = PARTIES[electorate.originalParty];
    const currentPartyInfo = PARTIES[electorate.currentParty];
    const demo = getABSDemographics(electorate);
    const currentMarginTier = getMarginClass(electorate.margin);

    return (
      <div id="section-electorate-profile" className="flex flex-col bg-card rounded-lg border-subtle p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3 mb-3 pb-3 border-b border-white/10">
          <h3 className="serif text-white italic text-xl">Electorate Profile</h3>
          <div className="flex items-center gap-2 shrink-0">
            {onClearSeatSelection && (
              <button
                onClick={onClearSeatSelection}
                id="clear-seat-selection-btn"
                title="Deselect this electorate"
                className="bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 px-2 py-0.5 rounded text-[10px] font-bold border border-amber-500/30 flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
              >
                <X size={10} />
                <span>Clear Seat</span>
              </button>
            )}
            {onOpenGuide && (
              <SectionHeaderActions
                elementId="section-electorate-profile"
                sectionTitle={`Electorate Profile — ${electorate.name}`}
                guideTab="seats"
                onOpenGuide={onOpenGuide}
              />
            )}
          </div>
        </div>

        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="min-w-0">
            <h4 className="font-sans font-bold text-white text-lg tracking-tight">
              {electorate.name}
            </h4>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-0.5">
              <span className="text-[11px] text-slate-400 font-medium font-sans">
                {regionInfo?.name || electorate.region} Region
              </span>
              <a
                href={getVec2026DistrictUrl(electorate.name)}
                target="_blank"
                rel="noopener noreferrer"
                id="link-vec-district-results"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 underline underline-offset-2 transition-colors"
                title={`Open official 2026 VEC results page for ${electorate.name} District`}
              >
                <span>VEC 2026 Results</span>
                <ExternalLink size={11} className="shrink-0" />
              </a>
            </div>
          </div>

          {/* Marginality Tier Badge */}
          <span className={`text-[10px] font-sans font-bold px-2.5 py-1 rounded border shrink-0 ${currentMarginTier.color}`}>
            {currentMarginTier.text}
          </span>
        </div>

        {/* Meta grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="p-3 bg-white/5 rounded border border-white/5 flex items-center gap-2.5">
            <div className="p-2 bg-[#0D1117] rounded border border-white/10 text-slate-400 shrink-0">
              <User size={14} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-sans font-medium">Current MP</span>
              <span className="text-xs font-bold text-white font-sans truncate max-w-[120px]">
                {electorate.mp}
              </span>
            </div>
          </div>

          <div className="p-3 bg-white/5 rounded border border-white/5 flex items-center gap-2.5">
            <div className="p-2 bg-[#0D1117] rounded border border-white/10 text-slate-400 shrink-0">
              <Users size={14} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-sans font-medium">Enrolled Voters</span>
              <span className="text-xs font-bold text-white font-sans font-mono">
                {formatNumber(electorate.voters)}
              </span>
            </div>
          </div>
        </div>

        {/* Profile Navigation Tabs (Default: Voting Centres) */}
        <div className="flex border-b border-white/10 mb-4 text-[11px] sm:text-xs font-sans shrink-0 overflow-x-auto">
          <button
            type="button"
            id="tab-seat-demographics"
            onClick={() => setActiveTab('demographics')}
            className={`flex-1 pb-2 px-1.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'demographics'
                ? 'text-white border-blue-500'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            Demographics
          </button>
          <button
            type="button"
            id="tab-seat-electoral-outcomes"
            onClick={() => setActiveTab('election')}
            className={`flex-1 pb-2 px-1.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'election'
                ? 'text-white border-blue-500'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            Outcomes
          </button>
          <button
            type="button"
            id="tab-seat-vec-live"
            onClick={() => setActiveTab('vec_live')}
            className={`flex-1 pb-2 px-1.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'vec_live'
                ? 'text-white border-emerald-500'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            VEC Live
          </button>
          <button
            type="button"
            id="tab-seat-voting-centres"
            onClick={() => setActiveTab('voting_centres')}
            className={`flex-1 pb-2 px-1.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'voting_centres'
                ? 'text-white border-amber-400'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            Voting Centres
          </button>
        </div>

        {activeTab === 'voting_centres' ? (
          renderVotingCentresPanel({
            scopeKey: `seat:${electorate.id}`,
            scopeLabel: electorate.name,
            seatsInScope: [electorate],
            isSeatScope: true,
            singleSeat: electorate,
          })
        ) : activeTab === 'vec_live' ? (
          (() => {
            const liveSeat: LiveVecSeatData | undefined = liveVecSnapshot?.seats[electorate.id];
            if (!liveVecSnapshot || !liveSeat) {
              return (
                <div className="flex flex-col items-center justify-center py-8 px-4 text-center border border-white/10 rounded bg-white/5 font-sans">
                  <Radio size={22} className="text-slate-400 mb-2.5" />
                  <h5 className="text-sm font-semibold text-white">No Live VEC Data Loaded Yet</h5>
                  <p className="text-xs text-slate-400 max-w-[300px] mt-1 leading-relaxed">
                    Fetch the live 2026 Victorian Electoral Commission count to view votes counted, candidate first-preferences, and 2CP figures for {electorate.name}.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
                    {onFetchLiveVec && (
                      <button
                        type="button"
                        onClick={onFetchLiveVec}
                        disabled={liveVecFetching}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600/80 hover:bg-emerald-600 disabled:opacity-60 border border-emerald-400/30 rounded transition-colors cursor-pointer"
                      >
                        <RefreshCw size={12} className={liveVecFetching ? 'animate-spin' : ''} />
                        <span>{liveVecFetching ? 'Fetching VEC...' : 'Fetch Live VEC Data'}</span>
                      </button>
                    )}
                    <a
                      href={getVec2026DistrictUrl(electorate.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded transition-colors"
                    >
                      <span>Open VEC Page</span>
                      <ExternalLink size={11} />
                    </a>
                  </div>
                </div>
              );
            }

            const sortedCandidates = [...liveSeat.candidates].sort(
              (a, b) => b.votes - a.votes || b.pct - a.pct || a.candidate.localeCompare(b.candidate)
            );
            const sortedTwoCandidate = [...liveSeat.twoCandidatePreferred].sort(
              (a, b) => b.votes - a.votes || b.pct - a.pct
            );
            const has2cpVotes = liveSeat.twoCandidateTotalVotes > 0 && sortedTwoCandidate.length >= 2;
            const twoCpMargin = has2cpVotes
              ? Math.abs(
                  (sortedTwoCandidate[0].pct || (sortedTwoCandidate[0].votes / liveSeat.twoCandidateTotalVotes) * 100) -
                    (sortedTwoCandidate[1].pct || (sortedTwoCandidate[1].votes / liveSeat.twoCandidateTotalVotes) * 100)
                )
              : null;
            const formalSharePct =
              liveSeat.totalVotes > 0 ? (liveSeat.formalVotes / liveSeat.totalVotes) * 100 : 0;
            const informalSharePct =
              liveSeat.totalVotes > 0 ? (liveSeat.informalVotes / liveSeat.totalVotes) * 100 : 0;

            return (
              <div className="flex-1 overflow-y-auto pr-1 space-y-4 font-sans text-xs text-slate-300 scrollbar-thin">
                {/* Metadata & Refresh Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10 text-[11px] text-slate-400">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                    <span>
                      VEC Updated:{' '}
                      <strong className="text-slate-200 font-medium">
                        {liveSeat.lastUpdated || liveVecSnapshot.vecLastUpdated || 'Unknown'}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Fetched {new Date(liveVecSnapshot.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {onFetchLiveVec && (
                      <button
                        type="button"
                        onClick={onFetchLiveVec}
                        disabled={liveVecFetching}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-emerald-300 hover:text-emerald-200 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 rounded transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw size={11} className={liveVecFetching ? 'animate-spin' : ''} />
                        <span>{liveVecFetching ? 'Syncing...' : 'Refresh'}</span>
                      </button>
                    )}
                    <a
                      href={liveSeat.url || getVec2026DistrictUrl(electorate.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white underline underline-offset-2"
                    >
                      <span>Source</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>
                </div>

                {/* Official Declaration Notice (if declared) */}
                {liveSeat.isDeclared && liveSeat.declaredCandidateText && (
                  <div className="p-3 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2.5">
                    <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                        Successful Candidate Declared
                      </div>
                      <div className="text-xs font-medium text-white mt-0.5 leading-snug">
                        {liveSeat.declaredCandidateText}
                      </div>
                    </div>
                  </div>
                )}

                {/* Count Progress & Vote Summary */}
                <div className="p-3 bg-white/5 rounded border border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-200">Votes Counted</span>
                    <span className="font-mono font-bold tabular-nums text-white">
                      {liveSeat.countedPct.toFixed(2)}% of enrolled
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#0D1117] rounded-full overflow-hidden border border-white/10">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(0, liveSeat.countedPct))}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    <div className="p-2 rounded bg-[#0D1117]/70 border border-white/5">
                      <div className="text-[10px] text-slate-400">Enrolled</div>
                      <div className="text-xs font-bold font-mono tabular-nums text-white">
                        {formatNumber(liveSeat.enrolledVoters)}
                      </div>
                    </div>
                    <div className="p-2 rounded bg-[#0D1117]/70 border border-white/5">
                      <div className="text-[10px] text-slate-400">Total Counted</div>
                      <div className="text-xs font-bold font-mono tabular-nums text-white">
                        {formatNumber(liveSeat.totalVotes)}
                      </div>
                    </div>
                    <div className="p-2 rounded bg-[#0D1117]/70 border border-white/5">
                      <div className="text-[10px] text-slate-400">Formal</div>
                      <div className="text-xs font-bold font-mono tabular-nums text-white">
                        {formatNumber(liveSeat.formalVotes)}
                        {liveSeat.totalVotes > 0 && (
                          <span className="text-[10px] font-normal text-slate-400 ml-1">
                            ({formalSharePct.toFixed(1)}%)
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="p-2 rounded bg-[#0D1117]/70 border border-white/5">
                      <div className="text-[10px] text-slate-400">Informal</div>
                      <div className="text-xs font-bold font-mono tabular-nums text-white">
                        {formatNumber(liveSeat.informalVotes)}
                        {liveSeat.totalVotes > 0 && (
                          <span className="text-[10px] font-normal text-slate-400 ml-1">
                            ({informalSharePct.toFixed(1)}%)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Two-Candidate Preferred (2CP) Results */}
                <div className="p-3 bg-white/5 rounded border border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-200">
                      Two-Candidate Preferred (2CP)
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                      {has2cpVotes && twoCpMargin !== null
                        ? `${formatNumber(liveSeat.twoCandidateTotalVotes)} votes · Margin ${twoCpMargin.toFixed(2)}%`
                        : 'Pending 2CP count'}
                    </span>
                  </div>

                  {sortedTwoCandidate.length === 0 ? (
                    <div className="text-[11px] text-slate-400 py-2">
                      No 2CP candidates published on the VEC district page yet.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {sortedTwoCandidate.map((row, idx) => {
                        const party = PARTIES[row.partyCode];
                        const computedPct =
                          row.pct > 0
                            ? row.pct
                            : liveSeat.twoCandidateTotalVotes > 0
                            ? (row.votes / liveSeat.twoCandidateTotalVotes) * 100
                            : 0;
                        return (
                          <div key={`${row.candidate}-${idx}`} className="space-y-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[11px]">
                              <div className="flex items-center gap-2 max-w-full min-w-0">
                                <span
                                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                                  style={{
                                    backgroundColor: party.color,
                                    border: row.partyCode === 'VS' ? '1px solid #71717A' : undefined,
                                  }}
                                />
                                <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0 min-w-0">
                                  <span className="font-semibold text-white">
                                    {row.candidate || party.name}
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    {row.partyName}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-baseline gap-x-2 font-mono tabular-nums text-white ml-auto whitespace-nowrap shrink-0">
                                <span className="font-bold">{computedPct.toFixed(2)}%</span>
                                <span className="text-[10px] text-slate-400">{formatNumber(row.votes)} votes</span>
                              </div>
                            </div>
                            <div className="h-1.5 w-full bg-[#0D1117] rounded-full overflow-hidden">
                              <div
                                className="h-full transition-all duration-300"
                                style={{
                                  width: `${Math.min(100, Math.max(0, computedPct))}%`,
                                  backgroundColor: party.color,
                                  borderRight: row.partyCode === 'VS' ? '1px solid #71717A' : undefined,
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* First Preference (Primary) Candidate Breakdown */}
                {(() => {
                  const candidateRows = sortedCandidates.map((row) => {
                    const computedPct =
                      row.pct > 0
                        ? row.pct
                        : liveSeat.formalVotes > 0
                        ? (row.votes / liveSeat.formalVotes) * 100
                        : 0;
                    return { row, computedPct };
                  });
                  const showInformalRow =
                    candidateRows.length > 0 || liveSeat.informalVotes > 0;
                  const maxFirstPrefVotes = Math.max(
                    ...candidateRows.map((c) => c.row.votes),
                    showInformalRow ? liveSeat.informalVotes : 0,
                    0
                  );
                  const maxFirstPrefPct = Math.max(
                    ...candidateRows.map((c) => c.computedPct),
                    showInformalRow ? informalSharePct : 0,
                    0
                  );

                  return (
                    <div className="p-3 bg-white/5 rounded border border-white/10 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-200">
                          First Preference Votes ({candidateRows.length} Candidates)
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                          {formatNumber(liveSeat.formalVotes)} formal
                          {liveSeat.totalVotes > 0 && (
                            <> · {formatNumber(liveSeat.totalVotes)} total</>
                          )}
                        </span>
                      </div>

                      {!showInformalRow ? (
                        <div className="text-[11px] text-slate-400 py-2">
                          No candidate first-preference table found on VEC page.
                        </div>
                      ) : (
                        <div className="divide-y divide-white/5 border border-white/5 rounded bg-[#0D1117]/60">
                          {candidateRows.map(({ row, computedPct }, idx) => {
                            const party = PARTIES[row.partyCode];
                            const barWidthPct =
                              maxFirstPrefVotes > 0
                                ? (row.votes / maxFirstPrefVotes) * 100
                                : maxFirstPrefPct > 0
                                ? (computedPct / maxFirstPrefPct) * 100
                                : 0;
                            return (
                              <div key={`${row.candidate}-${idx}`} className="px-2.5 py-2 space-y-1.5">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[11px]">
                                  <div className="flex items-center gap-2 max-w-full min-w-0">
                                    <span
                                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                                      style={{
                                        backgroundColor: party.color,
                                        border: row.partyCode === 'VS' ? '1px solid #71717A' : undefined,
                                      }}
                                    />
                                    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0 min-w-0">
                                      <span className="font-semibold text-white">
                                        {row.candidate || 'Candidate'}
                                      </span>
                                      <span className="text-[10px] text-slate-400">
                                        {row.partyName}
                                        {row.partyName !== party.name ? ` · ${row.partyCode === 'IND' ? 'OTH' : row.partyCode}` : ''}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex flex-wrap items-baseline justify-end gap-x-2 gap-y-0 font-mono tabular-nums ml-auto shrink-0">
                                    <span className="font-bold text-white whitespace-nowrap">
                                      {computedPct.toFixed(2)}%
                                    </span>
                                    <span className="text-[10px] text-slate-400 whitespace-nowrap">
                                      {formatNumber(row.votes)} votes
                                    </span>
                                  </div>
                                </div>
                                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                  <div
                                    className="h-full transition-all duration-300"
                                    style={{
                                      width: `${Math.min(100, Math.max(0, barWidthPct))}%`,
                                      backgroundColor: party.color,
                                      borderRight: row.partyCode === 'VS' ? '1px solid #71717A' : undefined,
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}

                          {/* Informal Votes Row */}
                          {showInformalRow && (
                            <div className="px-2.5 py-2 space-y-1.5 bg-white/[0.02]">
                              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[11px]">
                                <div className="flex items-center gap-2 max-w-full min-w-0">
                                  <span className="w-2.5 h-2.5 rounded-sm shrink-0 bg-slate-500" />
                                  <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0 min-w-0">
                                    <span className="font-semibold text-slate-200">
                                      Informal
                                    </span>
                                    <span className="text-[10px] text-slate-400">
                                      % of total votes
                                    </span>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-baseline justify-end gap-x-2 gap-y-0 font-mono tabular-nums ml-auto shrink-0">
                                  <span className="font-bold text-slate-200 whitespace-nowrap">
                                    {informalSharePct.toFixed(2)}%
                                  </span>
                                  <span className="text-[10px] text-slate-400 whitespace-nowrap">
                                    {formatNumber(liveSeat.informalVotes)} votes
                                  </span>
                                </div>
                              </div>
                              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-slate-500 transition-all duration-300"
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.max(
                                        0,
                                        maxFirstPrefVotes > 0
                                          ? (liveSeat.informalVotes / maxFirstPrefVotes) * 100
                                          : maxFirstPrefPct > 0
                                          ? (informalSharePct / maxFirstPrefPct) * 100
                                          : 0
                                      )
                                    )}%`,
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Party Group Aggregates */}
                <div className="p-3 bg-white/5 rounded border border-white/10 space-y-2">
                  <div className="text-[11px] font-semibold text-slate-200">
                    Grouped Party Totals (Model Mapping)
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                    {(['VS', 'GRN', 'ALP', 'IND', 'LIB', 'NAT', 'ON'] as PartyCode[]).map((code) => {
                      const pct = liveSeat.primaryPercentages[code] || 0;
                      const votes = liveSeat.primaryVotes[code] || 0;
                      return (
                        <div
                          key={code}
                          className="p-2 rounded bg-[#0D1117]/70 border border-white/5 flex flex-col gap-0.5"
                        >
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-300">
                            <span
                              className="w-2 h-2 rounded-sm shrink-0"
                              style={{
                                backgroundColor: PARTIES[code].color,
                                border: code === 'VS' ? '1px solid #71717A' : undefined,
                              }}
                            />
                            <span>{code === 'IND' ? 'OTH' : code}</span>
                          </div>
                          <div className="text-xs font-bold font-mono tabular-nums text-white">
                            {pct.toFixed(1)}%
                          </div>
                          <div className="text-[9px] font-mono tabular-nums text-slate-400">
                            {formatNumber(votes)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()
        ) : activeTab === 'election' ? (
          <div className="flex flex-col flex-1 min-h-0 justify-between">
            {/* Campaign Standing Card */}
            <div className="p-4 rounded border border-white/5 mb-4 bg-white/5 flex flex-col gap-3.5 shrink-0">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 font-sans uppercase tracking-wider">
                <span>Simulation Standing</span>
                <Award size={12} className="text-slate-400" />
              </div>

              <div className="flex items-center justify-between gap-4">
                {/* Left: Baseline Election Result */}
                <div className="flex flex-col items-center gap-1.5 flex-1 p-2 bg-[#0D1117] rounded border border-white/10 text-center">
                  <span className="text-[9px] text-slate-400 font-sans font-medium uppercase tracking-wide">
                    {baselineYear} Election
                  </span>
                  <span
                    className="w-3.5 h-3.5 rounded-full"
                    style={{
                      backgroundColor: originalPartyInfo.color,
                      border: electorate.originalParty === 'VS' ? '1px solid #71717A' : undefined,
                    }}
                  />
                  <div className="text-xs font-bold text-white font-sans">
                    {originalPartyInfo.name}
                  </div>
                  <div className="text-[10px] font-mono font-semibold text-slate-400">
                    +{electorate.originalMargin.toFixed(1)}%
                  </div>
                </div>

                <div className="text-slate-500 font-semibold text-lg select-none">→</div>

                {/* Right: Current Simulated Outcome */}
                <div className="flex flex-col items-center gap-1.5 flex-1 p-2 bg-[#0D1117] rounded border border-white/10 text-center">
                  <span className="text-[9px] text-slate-400 font-sans font-medium uppercase tracking-wide">
                    Simulated Winner
                  </span>
                  <span
                    className="w-3.5 h-3.5 rounded-full"
                    style={{
                      backgroundColor: currentPartyInfo.color,
                      border: electorate.currentParty === 'VS' ? '1px solid #71717A' : undefined,
                    }}
                  />
                  <div className="text-xs font-bold text-white font-sans">
                    {currentPartyInfo.name}
                  </div>
                  <div className="text-[10px] font-mono font-semibold text-slate-400">
                    +{electorate.margin.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>

            {/* MANUAL OVERRIDE TOOL */}
            <div className="mt-auto flex flex-col gap-3 shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider opacity-50 block font-bold text-slate-400">
                  Toggle Winner Manual Override
                </span>
                {isOverridden && (
                  <button
                    onClick={() => onOverrideSeat(electorate.id, null)}
                    className="flex items-center gap-1 text-[10px] font-sans font-medium text-rose-400 hover:text-rose-300 cursor-pointer transition-colors"
                  >
                    <RotateCcw size={10} />
                    <span>Reset to Swing</span>
                  </button>
                )}
              </div>

              {/* Buttons grid */}
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1" id="manual-override-controls">
                {(['VS', 'GRN', 'ALP', 'IND', 'LIB', 'NAT', 'ON'] as PartyCode[]).map((pCode) => {
                  const party = PARTIES[pCode];
                  const isSelected = electorate.currentParty === pCode;
                  const isManualMatch = customOverrides[electorate.id] === pCode;

                  return (
                    <button
                      key={pCode}
                      onClick={() => onOverrideSeat(electorate.id, pCode)}
                      className={`flex flex-col items-center gap-1 px-1 py-2.5 rounded border text-[10px] font-bold font-sans transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? 'text-white shadow-sm ring-1 ring-offset-1 ring-offset-[#0A0C10]'
                          : 'text-slate-300 hover:bg-white/10 hover:border-white/20 border-white/10'
                      }`}
                      style={{
                        backgroundColor: isSelected ? party.color : undefined,
                        borderColor: isSelected ? (pCode === 'VS' ? '#71717A' : party.color) : undefined,
                        boxShadow: isSelected ? `0 4px 12px -2px ${pCode === 'VS' ? '#52525B' : party.color}40` : undefined,
                      }}
                    >
                      <span className="text-[10px] tracking-wider uppercase">
                        {pCode === 'IND' ? 'OTH' : pCode === 'VS' ? 'VS' : party.name.substring(0, 3)}
                      </span>
                      {isManualMatch && (
                        <span className="w-1.5 h-1.5 bg-white rounded-full" title="Manual choice" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Helper Note for Override Status */}
              <div className="mt-2 flex items-start gap-2 text-[10px] leading-relaxed text-slate-400 bg-white/5 p-2.5 rounded border border-white/5">
                <ShieldAlert size={12} className="shrink-0 text-slate-400 mt-0.5" />
                <span>
                  {isOverridden
                    ? "Manual override active. This seat is locked to your choice and is exempt from the uniform swing sliders."
                    : "No override active. This seat responds dynamically to the statewide partisan swing sliders."}
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* ABS Census Demographics Tab */
          <div className="flex-1 overflow-y-auto pr-1 space-y-4 font-sans text-xs text-slate-300 scrollbar-thin">
            {/* Active Demographic Factor Drivers (if configured) */}
            {demographicDrivers.length > 0 && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-lg text-xs space-y-2">
                <div className="font-semibold text-amber-300 flex items-center gap-1.5 text-[11px]">
                  <Sparkles size={12} className="text-amber-400 shrink-0" />
                  <span>Active Demographic Swing Drivers for {electorate.name}:</span>
                </div>
                <div className="space-y-1">
                  {demographicDrivers.map(d => (
                    <div key={d.label} className="flex justify-between items-center text-[10px] text-slate-300">
                      <span><strong className="text-white">{d.label}:</strong> {d.deviationDesc}</span>
                      <span className="font-semibold text-amber-300 shrink-0">{d.impactDesc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Age & Gender */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-white/5 rounded border border-white/5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <Calendar size={12} className="text-blue-400" />
                  <span>Age Distribution</span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px]">
                    <span>Median Age</span>
                    <span className="font-bold text-white">{demo.age.median} yrs (State Avg: 38)</span>
                  </div>
                  <StatBar label="Under 20" value={demo.age.under20} stateAvg={24.0} colorClass="bg-blue-500" />
                  <StatBar label="20 – 34" value={demo.age.twentyTo34} stateAvg={21.5} colorClass="bg-cyan-500" />
                  <StatBar label="35 – 54" value={demo.age.thirtyFiveTo54} stateAvg={26.5} colorClass="bg-emerald-500" />
                  <StatBar label="55+" value={demo.age.fiftyFivePlus} stateAvg={28.0} colorClass="bg-amber-500" />
                </div>
              </div>

              <div className="p-3 bg-white/5 rounded border border-white/5 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                    <Users size={12} className="text-pink-400" />
                    <span>Gender</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px]">Female</span>
                      <span className="flex items-center gap-1 text-[10px]">
                        <span className="font-bold text-white">{demo.gender.female}%</span>
                        <span className="text-slate-500 text-[8px]">(Avg: 50.7%)</span>
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px]">Male</span>
                      <span className="flex items-center gap-1 text-[10px]">
                        <span className="font-bold text-white">{demo.gender.male}%</span>
                        <span className="text-slate-500 text-[8px]">(Avg: 49.3%)</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <div className="relative mt-4">
                    <div className="h-2.5 w-full bg-sky-500 rounded-full overflow-hidden flex">
                      <div className="bg-pink-500 h-full transition-all duration-300" style={{ width: `${demo.gender.female}%` }} />
                    </div>
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-amber-400 z-10 cursor-help"
                      style={{ left: "50.7%" }}
                      title="Victoria State Average (Female: 50.7%, Male: 49.3%)"
                    />
                  </div>
                  <div className="text-[8px] text-slate-500 mt-1.5 text-center font-sans">ABS Census Proportions (Pink: Female, Blue: Male)</div>
                </div>
              </div>
            </div>

            {/* Household Income & Education */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-white/5 rounded border border-white/5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <DollarSign size={12} className="text-emerald-400" />
                  <span>Household Income</span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px]">
                    <span>Median Weekly</span>
                    <span className="font-bold text-white">${demo.income.medianWeekly.toLocaleString()} (State Avg: $1,800)</span>
                  </div>
                  <StatBar label="Low (<$1k/wk)" value={demo.income.ranges.low} stateAvg={22.0} colorClass="bg-rose-500/80" />
                  <StatBar label="Mid ($1k–$3k/wk)" value={demo.income.ranges.mid} stateAvg={58.0} colorClass="bg-blue-500/80" />
                  <StatBar label="High (>$3k/wk)" value={demo.income.ranges.high} stateAvg={20.0} colorClass="bg-emerald-500/80" />
                </div>
              </div>

              <div className="p-3 bg-white/5 rounded border border-white/5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <GraduationCap size={12} className="text-indigo-400" />
                  <span>Education Level</span>
                </div>
                <div className="space-y-3">
                  <StatBar label="Bachelor+ Degree" value={demo.education.bachelorDegreeOrHigher} stateAvg={32.0} colorClass="bg-indigo-500" />
                  <StatBar label="Diploma/Cert" value={demo.education.diplomaCertificate} stateAvg={29.0} colorClass="bg-purple-500" />
                  <StatBar label="High School or Below" value={demo.education.highSchoolOrBelow} stateAvg={39.0} colorClass="bg-slate-400" />
                </div>
              </div>
            </div>

            {/* Home Ownership & Religion */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-white/5 rounded border border-white/5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <Home size={12} className="text-amber-400" />
                  <span>Home Ownership</span>
                </div>
                <div className="space-y-3">
                  <StatBar label="Owned Outright" value={demo.homeOwnership.ownedOutright} stateAvg={29.0} colorClass="bg-amber-500/80" />
                  <StatBar label="Mortgage" value={demo.homeOwnership.mortgage} stateAvg={35.0} colorClass="bg-blue-500/80" />
                  <StatBar label="Rented" value={demo.homeOwnership.rented} stateAvg={31.0} colorClass="bg-orange-500/80" />
                </div>
              </div>

              <div className="p-3 bg-white/5 rounded border border-white/5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <Heart size={12} className="text-red-400" />
                  <span>Religion</span>
                </div>
                <div className="space-y-3">
                  <StatBar label="No Religion" value={demo.religion.noReligion} stateAvg={44.0} colorClass="bg-slate-400" />
                  <StatBar label="Christianity" value={demo.religion.christianity} stateAvg={41.0} colorClass="bg-blue-500" />
                  <StatBar label="Islam" value={demo.religion.islam} stateAvg={4.2} colorClass="bg-emerald-500" />
                  <StatBar label="Hinduism" value={demo.religion.hinduism} stateAvg={3.8} colorClass="bg-orange-500" />
                  <StatBar label="Buddhism" value={demo.religion.buddhism} stateAvg={3.2} colorClass="bg-purple-500" />
                  <StatBar label="Other / Secular" value={demo.religion.other} stateAvg={3.8} colorClass="bg-pink-500" />
                </div>
              </div>
            </div>

            {/* Comparison Guide Legend */}
            <div className="flex items-center justify-center gap-4 bg-white/5 p-2 rounded border border-white/5 text-[9px] text-slate-400 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-1.5 bg-white/10 rounded-sm inline-block" />
                <span>Seat Proportion</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-0.5 h-3 bg-amber-400 inline-block" />
                <span>Victoria State Average</span>
              </div>
            </div>

            <div className="text-[9px] text-slate-500 text-center italic mt-2 shrink-0">
              Source: ABS Census 2021 Electorate Profiling. Comparison markers represent the official Victoria-wide averages.
            </div>
          </div>
        )}
      </div>
    );
  }

  // SCENARIO 2: No specific seat selected, but a Region IS selected
  if (selectedRegionId && REGIONS[selectedRegionId]) {
    const regionInfo = REGIONS[selectedRegionId];
    const regionSeats = electorates.filter(e => e.region === selectedRegionId);
    const totalRegionVoters = regionSeats.reduce((sum, s) => sum + s.voters, 0);
    const aggregatedDemo = aggregateRegionDemographics(regionSeats);

    // Regional seats tally by simulated winning party
    const partySeatCounts: Record<PartyCode, number> = {
      ALP: 0,
      LIB: 0,
      NAT: 0,
      GRN: 0,
      VS: 0,
      ON: 0,
      IND: 0,
    };
    regionSeats.forEach(s => {
      partySeatCounts[s.currentParty] = (partySeatCounts[s.currentParty] || 0) + 1;
    });

    return (
      <div id="section-electorate-profile" className="flex flex-col bg-card rounded-lg border-subtle p-5 shadow-sm">
        {/* Top Section Header */}
        <div className="flex items-start justify-between gap-3 mb-3 pb-3 border-b border-white/10">
          <h3 className="serif text-white italic text-xl">Electorate Profile</h3>
          <div className="flex items-center gap-2 shrink-0">
            {onClearRegionSelection && (
              <button
                onClick={onClearRegionSelection}
                id="clear-region-filter-btn"
                title="Clear region selection"
                className="bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 px-2 py-0.5 rounded text-[10px] font-bold border border-amber-500/30 flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
              >
                <X size={10} />
                <span>Clear Region</span>
              </button>
            )}
            {onOpenGuide && (
              <SectionHeaderActions
                elementId="section-electorate-profile"
                sectionTitle={`Electorate Profile — ${regionInfo.name}`}
                guideTab="seats"
                onOpenGuide={onOpenGuide}
              />
            )}
          </div>
        </div>

        {/* Region Header */}
        <div className="flex flex-col gap-2.5 mb-4">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-400 font-sans mb-0.5">
              <MapPin size={12} />
              <span>Region Overview · {regionSeats.length} Seats</span>
            </div>
            <h4 className="font-sans font-bold text-white text-lg tracking-tight leading-tight">
              {regionInfo.name} Region
            </h4>
            <span className="text-[11px] text-slate-400 font-medium font-sans">
              Victorian Legislative Council Electoral Region
            </span>
          </div>

          {/* Seats Tally Pills */}
          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
            {(['VS', 'GRN', 'ALP', 'IND', 'LIB', 'NAT', 'ON'] as PartyCode[]).map(pCode => {
              const count = partySeatCounts[pCode];
              if (!count) return null;
              const party = PARTIES[pCode];
              const isVs = pCode === 'VS';
              return (
                <span
                  key={pCode}
                  className="text-[10px] font-bold px-2 py-0.5 rounded border flex items-center gap-1"
                  style={{
                    backgroundColor: isVs ? 'rgba(24, 24, 27, 0.9)' : `${party.color}20`,
                    borderColor: isVs ? '#71717A' : `${party.color}50`,
                    color: isVs ? '#E4E4E7' : party.color,
                  }}
                >
                  <span>{party.name}</span>
                  <span className="text-white font-mono bg-black/40 px-1 rounded">{count}</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Region Meta Grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="p-3 bg-white/5 rounded border border-white/5 flex items-center gap-2.5">
            <div className="p-2 bg-[#0D1117] rounded border border-white/10 text-slate-400 shrink-0">
              <Layers size={14} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-sans font-medium">Assembly Seats</span>
              <span className="text-xs font-bold text-white font-sans">
                {regionSeats.length} Districts Total
              </span>
            </div>
          </div>

          <div className="p-3 bg-white/5 rounded border border-white/5 flex items-center gap-2.5">
            <div className="p-2 bg-[#0D1117] rounded border border-white/10 text-slate-400 shrink-0">
              <Users size={14} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-sans font-medium">Regional Enrolment</span>
              <span className="text-xs font-bold text-white font-sans font-mono">
                {formatNumber(totalRegionVoters)} Voters
              </span>
            </div>
          </div>
        </div>

        {/* Profile Navigation Tabs (Remembers last selected tab, Voting Centres always visible) */}
        <div className="flex border-b border-white/10 mb-4 text-[11px] sm:text-xs font-sans shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('demographics')}
            id="tab-region-demographics"
            className={`flex-1 pb-2 px-1.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'demographics'
                ? 'text-white border-blue-500'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            Demographics
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('election')}
            id="tab-region-electoral-outcomes"
            className={`flex-1 pb-2 px-1.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'election'
                ? 'text-white border-blue-500'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            Outcomes ({regionSeats.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('vec_live')}
            id="tab-region-vec-live"
            className={`flex-1 pb-2 px-1.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'vec_live'
                ? 'text-white border-emerald-500'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            VEC Live
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('voting_centres')}
            id="tab-region-voting-centres"
            className={`flex-1 pb-2 px-1.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'voting_centres'
                ? 'text-white border-amber-400'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            Voting Centres
          </button>
        </div>

        {activeTab === 'voting_centres' ? (
          renderVotingCentresPanel({
            scopeKey: `region:${selectedRegionId}`,
            scopeLabel: `${regionInfo.name} Region`,
            seatsInScope: regionSeats,
            isSeatScope: false,
          })
        ) : activeTab === 'vec_live' ? (
          (() => {
            if (!liveVecSnapshot) {
              return (
                <div className="flex flex-col items-center justify-center py-8 px-4 text-center border border-white/10 rounded bg-white/5 font-sans">
                  <Radio size={22} className="text-slate-400 mb-2.5" />
                  <h5 className="text-sm font-semibold text-white">No Live VEC Data Loaded Yet</h5>
                  <p className="text-xs text-slate-400 max-w-[300px] mt-1 leading-relaxed">
                    Fetch the live 2026 VEC election count to view regional vote totals and district-by-district live tallies across {regionInfo.name}.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
                    {onFetchLiveVec && (
                      <button
                        type="button"
                        onClick={onFetchLiveVec}
                        disabled={liveVecFetching}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600/80 hover:bg-emerald-600 disabled:opacity-60 border border-emerald-400/30 rounded transition-colors cursor-pointer"
                      >
                        <RefreshCw size={12} className={liveVecFetching ? 'animate-spin' : ''} />
                        <span>{liveVecFetching ? 'Fetching VEC...' : 'Fetch Live VEC Data'}</span>
                      </button>
                    )}
                    <a
                      href={VEC_2026_INDEX_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded transition-colors"
                    >
                      <span>Open VEC Page</span>
                      <ExternalLink size={11} />
                    </a>
                  </div>
                </div>
              );
            }

            const regionalLiveSeats = regionSeats.map((seat) => ({
              seat,
              live: liveVecSnapshot.seats[seat.id],
            }));
            const regEnrolled = regionalLiveSeats.reduce(
              (sum, item) => sum + (item.live?.enrolledVoters || item.seat.voters),
              0
            );
            const regTotalVotes = regionalLiveSeats.reduce(
              (sum, item) => sum + (item.live?.totalVotes || 0),
              0
            );
            const regFormalVotes = regionalLiveSeats.reduce(
              (sum, item) => sum + (item.live?.formalVotes || 0),
              0
            );
            const regInformalVotes = regionalLiveSeats.reduce(
              (sum, item) => sum + (item.live?.informalVotes || 0),
              0
            );
            const regReportingPrimary = regionalLiveSeats.filter(
              (item) => (item.live?.formalVotes || 0) > 0
            ).length;
            const regReporting2cp = regionalLiveSeats.filter(
              (item) => (item.live?.twoCandidateTotalVotes || 0) > 0
            ).length;
            const regDeclared = regionalLiveSeats.filter((item) => item.live?.isDeclared).length;
            const regCountedPct = regEnrolled > 0 ? (regTotalVotes / regEnrolled) * 100 : 0;

            return (
              <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 font-sans text-xs text-slate-300 scrollbar-thin">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10 text-[11px] text-slate-400">
                  <span>
                    {regReportingPrimary}/{regionSeats.length} primaries · {regReporting2cp}/{regionSeats.length} 2CP · {regDeclared} declared
                  </span>
                  {onFetchLiveVec && (
                    <button
                      type="button"
                      onClick={onFetchLiveVec}
                      disabled={liveVecFetching}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-emerald-300 hover:text-emerald-200 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 rounded transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw size={11} className={liveVecFetching ? 'animate-spin' : ''} />
                      <span>{liveVecFetching ? 'Syncing...' : 'Refresh'}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="p-2 rounded bg-white/5 border border-white/10">
                    <div className="text-[10px] text-slate-400">Counted</div>
                    <div className="text-xs font-bold font-mono tabular-nums text-white">
                      {regCountedPct.toFixed(1)}%
                    </div>
                  </div>
                  <div className="p-2 rounded bg-white/5 border border-white/10">
                    <div className="text-[10px] text-slate-400">Total Votes</div>
                    <div className="text-xs font-bold font-mono tabular-nums text-white">
                      {formatNumber(regTotalVotes)}
                    </div>
                  </div>
                  <div className="p-2 rounded bg-white/5 border border-white/10">
                    <div className="text-[10px] text-slate-400">Formal</div>
                    <div className="text-xs font-bold font-mono tabular-nums text-white">
                      {formatNumber(regFormalVotes)}
                    </div>
                  </div>
                  <div className="p-2 rounded bg-white/5 border border-white/10">
                    <div className="text-[10px] text-slate-400">Informal</div>
                    <div className="text-xs font-bold font-mono tabular-nums text-white">
                      {formatNumber(regInformalVotes)}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {regionalLiveSeats.map(({ seat, live }) => {
                    const leaderParty = live?.leadingParty ? PARTIES[live.leadingParty] : null;
                    const has2cp =
                      Boolean(live && live.twoCandidateTotalVotes > 0 && live.twoCandidateShares.length >= 2);
                    const sortedFp = live
                      ? [...live.candidates].sort((a, b) => b.votes - a.votes)
                      : [];
                    const topFp = sortedFp[0];

                    return (
                      <button
                        key={seat.id}
                        type="button"
                        onClick={() => onSelectSeat && onSelectSeat(seat.id)}
                        className="w-full p-2.5 rounded border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            {leaderParty && (
                              <span
                                className="w-2.5 h-2.5 rounded-sm shrink-0"
                                style={{
                                  backgroundColor: leaderParty.color,
                                  border: live?.leadingParty === 'VS' ? '1px solid #71717A' : undefined,
                                }}
                              />
                            )}
                            <span className="font-semibold text-white truncate">{seat.name}</span>
                            {live?.isDeclared && (
                              <span className="text-[10px] text-emerald-400 font-medium">Declared</span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                            {has2cp && live
                              ? `2CP: ${live.twoCandidateShares[0].party === 'IND' ? 'OTH' : live.twoCandidateShares[0].party} ${live.twoCandidateShares[0].pct.toFixed(1)}% vs ${live.twoCandidateShares[1].party === 'IND' ? 'OTH' : live.twoCandidateShares[1].party} ${live.twoCandidateShares[1].pct.toFixed(1)}%`
                              : topFp && topFp.votes > 0
                              ? `Primary lead: ${topFp.candidate} (${topFp.partyCode === 'IND' ? 'OTH' : topFp.partyCode}) ${topFp.pct.toFixed(1)}%`
                              : 'Awaiting live count'}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums text-[10px] text-slate-300">
                          <span>{live ? `${live.countedPct.toFixed(1)}%` : '—'}</span>
                          <ChevronRight size={13} className="text-slate-500" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()
        ) : activeTab === 'election' ? (
          <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 font-sans text-xs scrollbar-thin">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-1 flex items-center justify-between">
              <span>All {regionSeats.length} Seats in {regionInfo.name}</span>
              <span className="text-slate-500 font-normal">Click any seat to inspect individual profile</span>
            </div>

            {regionSeats.map(seat => {
              const originalParty = PARTIES[seat.originalParty];
              const currentParty = PARTIES[seat.currentParty];
              const isOverridden = !!customOverrides[seat.id];
              const marginTier = getMarginClass(seat.margin);

              return (
                <div
                  key={seat.id}
                  onClick={() => onSelectSeat && onSelectSeat(seat.id)}
                  className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isOverridden
                      ? 'bg-amber-500/10 border-amber-500/30 hover:border-amber-500/50'
                      : 'bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10'
                  }`}
                  title={`Inspect ${seat.name}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Simulated Winner Party Indicator */}
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{
                        backgroundColor: currentParty.color,
                        border: seat.currentParty === 'VS' ? '1px solid #71717A' : undefined,
                      }}
                    />
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-xs truncate">{seat.name}</span>
                        {isOverridden && (
                          <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1 rounded font-bold">
                            Override
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 truncate">
                        MP: {seat.mp} • {baselineYear}: {originalParty.name} (+{seat.originalMargin.toFixed(1)}%)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="flex flex-col items-end">
                      <span
                        className="font-bold text-xs"
                        style={{ color: seat.currentParty === 'VS' ? '#E4E4E7' : currentParty.color }}
                      >
                        {currentParty.name} +{seat.margin.toFixed(1)}%
                      </span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded border ${marginTier.color}`}>
                        {marginTier.text.split(' ')[0]}
                      </span>
                    </div>
                    <ChevronRight size={14} className="text-slate-500" />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* TAB 2: AGGREGATED ABS CENSUS DEMOGRAPHICS FOR REGION */
          <div className="flex-1 overflow-y-auto pr-1 space-y-4 font-sans text-xs text-slate-300 scrollbar-thin">
            <div className="p-2.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[10.5px] leading-relaxed">
              Demographic figures represent population-weighted averages across all <strong>{regionSeats.length} Legislative Assembly electorates</strong> in {regionInfo.name}.
            </div>

            {/* Age & Gender */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-white/5 rounded border border-white/5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <Calendar size={12} className="text-blue-400" />
                  <span>Age Distribution</span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px]">
                    <span>Regional Median Age</span>
                    <span className="font-bold text-white">{aggregatedDemo.age.median} yrs (State Avg: 38)</span>
                  </div>
                  <StatBar label="Under 20" value={aggregatedDemo.age.under20} stateAvg={24.0} colorClass="bg-blue-500" />
                  <StatBar label="20 – 34" value={aggregatedDemo.age.twentyTo34} stateAvg={21.5} colorClass="bg-cyan-500" />
                  <StatBar label="35 – 54" value={aggregatedDemo.age.thirtyFiveTo54} stateAvg={26.5} colorClass="bg-emerald-500" />
                  <StatBar label="55+" value={aggregatedDemo.age.fiftyFivePlus} stateAvg={28.0} colorClass="bg-amber-500" />
                </div>
              </div>

              <div className="p-3 bg-white/5 rounded border border-white/5 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                    <Users size={12} className="text-pink-400" />
                    <span>Regional Gender Balance</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px]">Female</span>
                      <span className="flex items-center gap-1 text-[10px]">
                        <span className="font-bold text-white">{aggregatedDemo.gender.female}%</span>
                        <span className="text-slate-500 text-[8px]">(Avg: 50.7%)</span>
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px]">Male</span>
                      <span className="flex items-center gap-1 text-[10px]">
                        <span className="font-bold text-white">{aggregatedDemo.gender.male}%</span>
                        <span className="text-slate-500 text-[8px]">(Avg: 49.3%)</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <div className="relative mt-4">
                    <div className="h-2.5 w-full bg-sky-500 rounded-full overflow-hidden flex">
                      <div className="bg-pink-500 h-full transition-all duration-300" style={{ width: `${aggregatedDemo.gender.female}%` }} />
                    </div>
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-amber-400 z-10 cursor-help"
                      style={{ left: "50.7%" }}
                      title="Victoria State Average (Female: 50.7%, Male: 49.3%)"
                    />
                  </div>
                  <div className="text-[8px] text-slate-500 mt-1.5 text-center font-sans">ABS Census Regional Balance</div>
                </div>
              </div>
            </div>

            {/* Household Income & Education */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-white/5 rounded border border-white/5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <DollarSign size={12} className="text-emerald-400" />
                  <span>Household Income</span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px]">
                    <span>Median Weekly</span>
                    <span className="font-bold text-white">${aggregatedDemo.income.medianWeekly.toLocaleString()} (State Avg: $1,800)</span>
                  </div>
                  <StatBar label="Low (<$1k/wk)" value={aggregatedDemo.income.ranges.low} stateAvg={22.0} colorClass="bg-rose-500/80" />
                  <StatBar label="Mid ($1k–$3k/wk)" value={aggregatedDemo.income.ranges.mid} stateAvg={58.0} colorClass="bg-blue-500/80" />
                  <StatBar label="High (>$3k/wk)" value={aggregatedDemo.income.ranges.high} stateAvg={20.0} colorClass="bg-emerald-500/80" />
                </div>
              </div>

              <div className="p-3 bg-white/5 rounded border border-white/5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <GraduationCap size={12} className="text-indigo-400" />
                  <span>Education Level</span>
                </div>
                <div className="space-y-3">
                  <StatBar label="Bachelor+ Degree" value={aggregatedDemo.education.bachelorDegreeOrHigher} stateAvg={32.0} colorClass="bg-indigo-500" />
                  <StatBar label="Diploma/Cert" value={aggregatedDemo.education.diplomaCertificate} stateAvg={29.0} colorClass="bg-purple-500" />
                  <StatBar label="High School or Below" value={aggregatedDemo.education.highSchoolOrBelow} stateAvg={39.0} colorClass="bg-slate-400" />
                </div>
              </div>
            </div>

            {/* Home Ownership & Religion */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-white/5 rounded border border-white/5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <Home size={12} className="text-amber-400" />
                  <span>Home Ownership</span>
                </div>
                <div className="space-y-3">
                  <StatBar label="Owned Outright" value={aggregatedDemo.homeOwnership.ownedOutright} stateAvg={29.0} colorClass="bg-amber-500/80" />
                  <StatBar label="Mortgage" value={aggregatedDemo.homeOwnership.mortgage} stateAvg={35.0} colorClass="bg-blue-500/80" />
                  <StatBar label="Rented" value={aggregatedDemo.homeOwnership.rented} stateAvg={31.0} colorClass="bg-orange-500/80" />
                </div>
              </div>

              <div className="p-3 bg-white/5 rounded border border-white/5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <Heart size={12} className="text-red-400" />
                  <span>Religion</span>
                </div>
                <div className="space-y-3">
                  <StatBar label="No Religion" value={aggregatedDemo.religion.noReligion} stateAvg={44.0} colorClass="bg-slate-400" />
                  <StatBar label="Christianity" value={aggregatedDemo.religion.christianity} stateAvg={41.0} colorClass="bg-blue-500" />
                  <StatBar label="Islam" value={aggregatedDemo.religion.islam} stateAvg={4.2} colorClass="bg-emerald-500" />
                  <StatBar label="Hinduism" value={aggregatedDemo.religion.hinduism} stateAvg={3.8} colorClass="bg-orange-500" />
                  <StatBar label="Buddhism" value={aggregatedDemo.religion.buddhism} stateAvg={3.2} colorClass="bg-purple-500" />
                  <StatBar label="Other / Secular" value={aggregatedDemo.religion.other} stateAvg={3.8} colorClass="bg-pink-500" />
                </div>
              </div>
            </div>

            {/* Comparison Guide Legend */}
            <div className="flex items-center justify-center gap-4 bg-white/5 p-2 rounded border border-white/5 text-[9px] text-slate-400 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-1.5 bg-white/10 rounded-sm inline-block" />
                <span>Regional Proportion</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-0.5 h-3 bg-amber-400 inline-block" />
                <span>Victoria State Average</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // SCENARIO 3: Statewide Overview (neither seat nor region selected)
  const stateSeats =
    electorates.length > 0
      ? electorates
      : ELECTORATES_DATA.map((e) => ({
          ...e,
          currentParty: e.originalParty,
          margin: e.originalMargin,
        }));
  const totalStateVoters = stateSeats.reduce((sum, s) => sum + s.voters, 0);
  const stateAggDemo = aggregateRegionDemographics(stateSeats);
  const statePartySeatCounts: Record<PartyCode, number> = {
    ALP: 0,
    LIB: 0,
    NAT: 0,
    GRN: 0,
    VS: 0,
    ON: 0,
    IND: 0,
  };
  stateSeats.forEach((s) => {
    statePartySeatCounts[s.currentParty] = (statePartySeatCounts[s.currentParty] || 0) + 1;
  });

  return (
    <div id="section-electorate-profile" className="flex flex-col bg-card rounded-lg border-subtle p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3 mb-3 pb-3 border-b border-white/10">
        <h3 className="serif text-white italic text-xl">Electorate Profile</h3>
        {onOpenGuide && (
          <SectionHeaderActions
            elementId="section-electorate-profile"
            sectionTitle="Electorate Profile — Victoria Statewide"
            guideTab="seats"
            onOpenGuide={onOpenGuide}
          />
        )}
      </div>

      {/* Statewide Header */}
      <div className="flex flex-col gap-2.5 mb-4">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-400 font-sans mb-0.5">
            <Compass size={12} />
            <span>Statewide Overview · {stateSeats.length} Seats</span>
          </div>
          <h4 className="font-sans font-bold text-white text-lg tracking-tight leading-tight">
            Victoria (All Districts)
          </h4>
          <span className="text-[11px] text-slate-400 font-medium font-sans">
            Victorian Legislative Assembly · {formatNumber(totalStateVoters)} Enrolled Voters
          </span>
        </div>

        {/* Statewide Seat Tally Pills */}
        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
          {(['VS', 'GRN', 'ALP', 'IND', 'LIB', 'NAT', 'ON'] as PartyCode[]).map((pCode) => {
            const count = statePartySeatCounts[pCode];
            if (!count) return null;
            const party = PARTIES[pCode];
            const isVs = pCode === 'VS';
            return (
              <span
                key={pCode}
                className="text-[10px] font-bold px-2 py-0.5 rounded border flex items-center gap-1"
                style={{
                  backgroundColor: isVs ? 'rgba(24, 24, 27, 0.9)' : `${party.color}20`,
                  borderColor: isVs ? '#71717A' : `${party.color}50`,
                  color: isVs ? '#E4E4E7' : party.color,
                }}
              >
                <span>{party.name}</span>
                <span className="text-white font-mono bg-black/40 px-1 rounded">{count}</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Profile Navigation Tabs */}
      <div className="flex border-b border-white/10 mb-4 text-[11px] sm:text-xs font-sans shrink-0 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('demographics')}
          id="tab-state-demographics"
          className={`flex-1 pb-2 px-1.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'demographics'
              ? 'text-white border-blue-500'
              : 'text-slate-400 border-transparent hover:text-slate-200'
          }`}
        >
          Demographics
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('election')}
          id="tab-state-electoral-outcomes"
          className={`flex-1 pb-2 px-1.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'election'
              ? 'text-white border-blue-500'
              : 'text-slate-400 border-transparent hover:text-slate-200'
          }`}
        >
          Outcomes ({stateSeats.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('vec_live')}
          id="tab-state-vec-live"
          className={`flex-1 pb-2 px-1.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'vec_live'
              ? 'text-white border-emerald-500'
              : 'text-slate-400 border-transparent hover:text-slate-200'
          }`}
        >
          VEC Live
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('voting_centres')}
          id="tab-state-voting-centres"
          className={`flex-1 pb-2 px-1.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'voting_centres'
              ? 'text-white border-amber-400'
              : 'text-slate-400 border-transparent hover:text-slate-200'
          }`}
        >
          Voting Centres
        </button>
      </div>

      {activeTab === 'voting_centres' ? (
        renderVotingCentresPanel({
          scopeKey: 'state:vic',
          scopeLabel: 'Victoria',
          seatsInScope: stateSeats,
          isSeatScope: false,
        })
      ) : activeTab === 'vec_live' ? (
        (() => {
          if (!liveVecSnapshot) {
            return (
              <div className="flex flex-col items-center justify-center py-8 px-4 text-center border border-white/10 rounded bg-white/5 font-sans">
                <Radio size={22} className="text-slate-400 mb-2.5" />
                <h5 className="text-sm font-semibold text-white">No Live VEC Data Loaded Yet</h5>
                <p className="text-xs text-slate-400 max-w-[300px] mt-1 leading-relaxed">
                  Fetch the live 2026 VEC election count to view statewide vote totals and district-by-district live tallies across all {stateSeats.length} districts.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
                  {onFetchLiveVec && (
                    <button
                      type="button"
                      onClick={onFetchLiveVec}
                      disabled={liveVecFetching}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600/80 hover:bg-emerald-600 disabled:opacity-60 border border-emerald-400/30 rounded transition-colors cursor-pointer"
                    >
                      <RefreshCw size={12} className={liveVecFetching ? 'animate-spin' : ''} />
                      <span>{liveVecFetching ? 'Fetching VEC...' : 'Fetch Live VEC Data'}</span>
                    </button>
                  )}
                  <a
                    href={VEC_2026_INDEX_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded transition-colors"
                  >
                    <span>Open VEC Page</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>
            );
          }

          const stateLiveSeats = stateSeats.map((seat) => ({
            seat,
            live: liveVecSnapshot.seats[seat.id],
          }));
          const stEnrolled = stateLiveSeats.reduce(
            (sum, item) => sum + (item.live?.enrolledVoters || item.seat.voters),
            0
          );
          const stTotalVotes = stateLiveSeats.reduce(
            (sum, item) => sum + (item.live?.totalVotes || 0),
            0
          );
          const stFormalVotes = stateLiveSeats.reduce(
            (sum, item) => sum + (item.live?.formalVotes || 0),
            0
          );
          const stInformalVotes = stateLiveSeats.reduce(
            (sum, item) => sum + (item.live?.informalVotes || 0),
            0
          );
          const stCountedPct = stEnrolled > 0 ? (stTotalVotes / stEnrolled) * 100 : 0;

          return (
            <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 font-sans text-xs text-slate-300 scrollbar-thin">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10 text-[11px] text-slate-400">
                <span>
                  {liveVecSnapshot.reportingPrimaryCount}/{stateSeats.length} primaries ·{' '}
                  {liveVecSnapshot.reportingTwoCandidateCount}/{stateSeats.length} 2CP ·{' '}
                  {liveVecSnapshot.declaredCount} declared
                </span>
                {onFetchLiveVec && (
                  <button
                    type="button"
                    onClick={onFetchLiveVec}
                    disabled={liveVecFetching}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-emerald-300 hover:text-emerald-200 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 rounded transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw size={11} className={liveVecFetching ? 'animate-spin' : ''} />
                    <span>{liveVecFetching ? 'Syncing...' : 'Refresh'}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-2 rounded bg-white/5 border border-white/10">
                  <div className="text-[10px] text-slate-400">Counted</div>
                  <div className="text-xs font-bold font-mono tabular-nums text-white">
                    {stCountedPct.toFixed(1)}%
                  </div>
                </div>
                <div className="p-2 rounded bg-white/5 border border-white/10">
                  <div className="text-[10px] text-slate-400">Total Votes</div>
                  <div className="text-xs font-bold font-mono tabular-nums text-white">
                    {formatNumber(stTotalVotes)}
                  </div>
                </div>
                <div className="p-2 rounded bg-white/5 border border-white/10">
                  <div className="text-[10px] text-slate-400">Formal</div>
                  <div className="text-xs font-bold font-mono tabular-nums text-white">
                    {formatNumber(stFormalVotes)}
                  </div>
                </div>
                <div className="p-2 rounded bg-white/5 border border-white/10">
                  <div className="text-[10px] text-slate-400">Informal</div>
                  <div className="text-xs font-bold font-mono tabular-nums text-white">
                    {formatNumber(stInformalVotes)}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {stateLiveSeats.map(({ seat, live }) => {
                  const leaderParty = live?.leadingParty ? PARTIES[live.leadingParty] : null;
                  return (
                    <button
                      key={seat.id}
                      type="button"
                      onClick={() => onSelectSeat && onSelectSeat(seat.id)}
                      className="w-full p-2.5 rounded border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {leaderParty && (
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{
                              backgroundColor: leaderParty.color,
                              border: live?.leadingParty === 'VS' ? '1px solid #71717A' : undefined,
                            }}
                          />
                        )}
                        <span className="font-semibold text-white truncate">{seat.name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums text-[10px] text-slate-300">
                        <span>{live ? `${live.countedPct.toFixed(1)}%` : '—'}</span>
                        <ChevronRight size={13} className="text-slate-500" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()
      ) : activeTab === 'election' ? (
        <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 font-sans text-xs scrollbar-thin">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-1 flex items-center justify-between">
            <span>All {stateSeats.length} Victorian Districts</span>
            <span className="text-slate-500 font-normal">Click any seat to inspect</span>
          </div>
          {stateSeats.map((seat) => {
            const originalParty = PARTIES[seat.originalParty];
            const currentParty = PARTIES[seat.currentParty];
            const isOverridden = !!customOverrides[seat.id];
            const marginTier = getMarginClass(seat.margin);
            return (
              <div
                key={seat.id}
                onClick={() => onSelectSeat && onSelectSeat(seat.id)}
                className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isOverridden
                    ? 'bg-amber-500/10 border-amber-500/30 hover:border-amber-500/50'
                    : 'bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{
                      backgroundColor: currentParty.color,
                      border: seat.currentParty === 'VS' ? '1px solid #71717A' : undefined,
                    }}
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-white text-xs truncate">{seat.name}</span>
                    <span className="text-[10px] text-slate-400 truncate">
                      {REGIONS[seat.region]?.name || seat.region} · {baselineYear}: {originalParty.name} (+{seat.originalMargin.toFixed(1)}%)
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex flex-col items-end">
                    <span
                      className="font-bold text-xs"
                      style={{ color: seat.currentParty === 'VS' ? '#E4E4E7' : currentParty.color }}
                    >
                      {currentParty.name} +{seat.margin.toFixed(1)}%
                    </span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded border ${marginTier.color}`}>
                      {marginTier.text.split(' ')[0]}
                    </span>
                  </div>
                  <ChevronRight size={14} className="text-slate-500" />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto pr-1 space-y-4 font-sans text-xs text-slate-300 scrollbar-thin">
          <div className="p-2.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[10.5px] leading-relaxed">
            Statewide demographic averages weighted across all <strong>{stateSeats.length} Legislative Assembly districts</strong>. Select any seat or region on the map to inspect local profiles.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 bg-white/5 rounded border border-white/5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                <Calendar size={12} className="text-blue-400" />
                <span>Age Distribution</span>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[10px]">
                  <span>State Median Age</span>
                  <span className="font-bold text-white">{stateAggDemo.age.median} yrs</span>
                </div>
                <StatBar label="Under 20" value={stateAggDemo.age.under20} stateAvg={24.0} colorClass="bg-blue-500" />
                <StatBar label="20 – 34" value={stateAggDemo.age.twentyTo34} stateAvg={21.5} colorClass="bg-cyan-500" />
                <StatBar label="35 – 54" value={stateAggDemo.age.thirtyFiveTo54} stateAvg={26.5} colorClass="bg-emerald-500" />
                <StatBar label="55+" value={stateAggDemo.age.fiftyFivePlus} stateAvg={28.0} colorClass="bg-amber-500" />
              </div>
            </div>

            <div className="p-3 bg-white/5 rounded border border-white/5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                <DollarSign size={12} className="text-emerald-400" />
                <span>Household Income</span>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[10px]">
                  <span>Median Weekly</span>
                  <span className="font-bold text-white">${stateAggDemo.income.medianWeekly.toLocaleString()}</span>
                </div>
                <StatBar label="Low (<$1k/wk)" value={stateAggDemo.income.ranges.low} stateAvg={22.0} colorClass="bg-rose-500/80" />
                <StatBar label="Mid ($1k–$3k/wk)" value={stateAggDemo.income.ranges.mid} stateAvg={58.0} colorClass="bg-blue-500/80" />
                <StatBar label="High (>$3k/wk)" value={stateAggDemo.income.ranges.high} stateAvg={20.0} colorClass="bg-emerald-500/80" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
