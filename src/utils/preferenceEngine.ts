import {
  PREFERENCE_DATA,
  PartyGroup,
  PartyTransferFlow,
  STATE_DEFAULT_TRANSFERS,
  ElectoratePreferenceData,
  ElectorateCandidateRow,
} from '../preferenceData';
import {
  PREFERENCE_DATA_2026,
  STATE_DEFAULT_TRANSFERS_2026,
  ELECTORATES_2026_META,
  STATEWIDE_BASELINE_2026,
} from '../preferenceData2026';
import { ELECTORATES_DATA, Electorate, PartyCode, getCoalitionPartyForSeat } from '../data';
import { BaselineYear, SliderPartyCode, STATEWIDE_BASELINE } from '../types/simulator';

export type { PartyGroup, PartyTransferFlow, ElectoratePreferenceData, ElectorateCandidateRow };

export const ALL_PARTY_GROUPS: PartyGroup[] = ['VS', 'GRN', 'ALP', 'OTH', 'COALITION', 'ON'];

export function getBaselinePreferenceMap(
  baselineYear: BaselineYear = '2022'
): Record<string, ElectoratePreferenceData> {
  return baselineYear === '2026' ? PREFERENCE_DATA_2026 : PREFERENCE_DATA;
}

export function getBaselineDefaultTransfers(
  baselineYear: BaselineYear = '2022'
): Record<PartyGroup, PartyTransferFlow> {
  return baselineYear === '2026' ? STATE_DEFAULT_TRANSFERS_2026 : STATE_DEFAULT_TRANSFERS;
}

export function getBaselineStatewideShares(
  baselineYear: BaselineYear = '2022'
): Record<SliderPartyCode, number> {
  return baselineYear === '2026' ? STATEWIDE_BASELINE_2026 : STATEWIDE_BASELINE;
}

export function getBaselineElectorates(baselineYear: BaselineYear = '2022'): Electorate[] {
  if (baselineYear !== '2026') {
    return ELECTORATES_DATA;
  }
  return ELECTORATES_DATA.map((seat) => {
    const meta = ELECTORATES_2026_META[seat.id];
    if (!meta) return seat;
    return {
      ...seat,
      originalParty: meta.originalParty,
      originalMargin: meta.originalMargin,
      mp: meta.mp,
      voters: meta.voters,
      coalitionContest: meta.coalitionContest,
    };
  });
}

export interface StageCandidate {
  party: PartyGroup;
  votes: number;
  percentage: number;
  candidateName?: string;
}

export interface TransferRibbon {
  fromParty: PartyGroup;
  toParty: PartyGroup;
  votes: number;
  percentageOfTransfer: number; // % of eliminated party's votes
  isRetained: boolean; // true if continuing candidate retaining their votes
}

export interface EliminationStage {
  stageIndex: number;
  stageName: string;
  eliminatedParty?: PartyGroup;
  exclusionLabel?: string;
  isPartialExclusion?: boolean;
  candidates: StageCandidate[];
  transfers: TransferRibbon[];
  totalVotes: number;
}

export interface InstantRunoffOptions {
  excludeOtherFirst?: boolean;
  splitMinorOther?: boolean;
  minorOtherVotes?: number;
  strongOtherCandidateName?: string | null;
  minorOtherFlow?: PartyTransferFlow;
  topOtherFlow?: PartyTransferFlow;
  defaultTransfers?: Record<PartyGroup, PartyTransferFlow>;
  candidates?: ElectorateCandidateRow[];
}

export interface LiveOtherSplitResult {
  minorVotes: number;
  strongVotes: number;
  strongCandidateName: string | null;
}

export interface PreferenceSimulationResult {
  stages: EliminationStage[];
  winner: PartyGroup;
  runnerUp: PartyGroup;
  winningMargin: number; // percentage lead
  finalTwoCandidatePreferred: Record<PartyGroup, number>; // votes
  finalPercentages: Record<PartyGroup, number>; // percentages
  topOtherCandidateName?: string | null;
}

export interface PreferenceModelDeltas {
  // Primary vote adjustments (in percentage points, e.g. +2.5% for GRN)
  primaryDeltas: Record<PartyGroup, number>;
  // Transfer flow overrides (target percentages 0-100)
  transferOverrides: Partial<Record<PartyGroup, Partial<PartyTransferFlow>>>;
}

export const INITIAL_PREFERENCE_DELTAS: PreferenceModelDeltas = {
  primaryDeltas: {
    ALP: 0,
    COALITION: 0,
    GRN: 0,
    VS: 0,
    ON: 0,
    OTH: 0,
  },
  transferOverrides: {},
};

export function deriveLiveCandidateMinorOtherVotes(
  candidates: Array<{ partyCode: PartyCode; votes: number; candidate?: string; partyName?: string }>,
  currentOthVotes: number,
  currentGroupTallies?: Partial<Record<PartyGroup, number>>
): LiveOtherSplitResult | undefined {
  if (!candidates || candidates.length === 0 || currentOthVotes <= 0) return undefined;

  const baseGroupTotals: Record<PartyGroup, number> = {
    ALP: 0,
    COALITION: 0,
    GRN: 0,
    VS: 0,
    ON: 0,
    OTH: 0,
  };
  candidates.forEach((c) => {
    const grp = mapPartyCodeToGroup(c.partyCode);
    baseGroupTotals[grp] += Math.max(0, c.votes);
  });

  const totalLiveOth = baseGroupTotals.OTH;
  if (totalLiveOth <= 0) return undefined;

  const ranked = candidates
    .map((c) => {
      const grp = mapPartyCodeToGroup(c.partyCode);
      const baseTot = baseGroupTotals[grp];
      const targetTot = currentGroupTallies?.[grp];
      const scaledVotes =
        grp === 'OTH'
          ? (Math.max(0, c.votes) / totalLiveOth) * currentOthVotes
          : targetTot !== undefined && baseTot > 0
          ? (Math.max(0, c.votes) / baseTot) * targetTot
          : Math.max(0, c.votes);
      return { ...c, grp, scaledVotes };
    })
    .sort((a, b) => b.scaledVotes - a.scaledVotes);

  const top5 = ranked.slice(0, 5);
  const strongOth = top5.find((c) => c.grp === 'OTH');
  if (!strongOth) {
    return {
      minorVotes: Math.round(currentOthVotes),
      strongVotes: 0,
      strongCandidateName: null,
    };
  }

  const strongRatio = Math.min(1, Math.max(0, strongOth.votes / totalLiveOth));
  const strongVotes = Math.round(currentOthVotes * strongRatio);
  const minorVotes = Math.max(0, Math.round(currentOthVotes) - strongVotes);

  return {
    minorVotes,
    strongVotes,
    strongCandidateName: strongOth.candidate || strongOth.partyName || 'OTH Candidate',
  };
}

export function deriveBundledCandidateMinorOtherVotes(
  candidates: ElectorateCandidateRow[] | undefined,
  currentTallies: Record<PartyGroup, number>
): LiveOtherSplitResult | undefined {
  if (!candidates || candidates.length === 0 || (currentTallies.OTH || 0) <= 0) return undefined;

  const baseGroupTotals: Record<PartyGroup, number> = {
    ALP: 0,
    COALITION: 0,
    GRN: 0,
    VS: 0,
    ON: 0,
    OTH: 0,
  };
  candidates.forEach((c) => {
    baseGroupTotals[c.group] += Math.max(0, c.votes);
  });

  const baseOthTotal = baseGroupTotals.OTH;
  if (baseOthTotal <= 0) return undefined;

  const scaledEntries: Array<{ name: string; group: PartyGroup; votes: number; baseVotes: number }> =
    candidates.map((c) => {
      const baseTot = baseGroupTotals[c.group];
      const currTot = currentTallies[c.group] || 0;
      const scaled = baseTot > 0 ? (Math.max(0, c.votes) / baseTot) * currTot : 0;
      return {
        name: c.name,
        group: c.group,
        votes: scaled,
        baseVotes: Math.max(0, c.votes),
      };
    });

  // Include any synthetic party entry introduced via swings (0 votes in baseline)
  ALL_PARTY_GROUPS.forEach((grp) => {
    if (grp !== 'OTH' && baseGroupTotals[grp] === 0 && (currentTallies[grp] || 0) > 0) {
      scaledEntries.push({
        name: getPartyLabel(grp),
        group: grp,
        votes: currentTallies[grp],
        baseVotes: 0,
      });
    }
  });

  scaledEntries.sort((a, b) => b.votes - a.votes);
  const top5 = scaledEntries.slice(0, 5);
  const strongOth = top5.find((c) => c.group === 'OTH');

  const currentOth = Math.max(0, currentTallies.OTH || 0);
  if (!strongOth) {
    return {
      minorVotes: Math.round(currentOth),
      strongVotes: 0,
      strongCandidateName: null,
    };
  }

  const strongRatio = Math.min(1, Math.max(0, strongOth.baseVotes / baseOthTotal));
  const strongVotes = Math.round(currentOth * strongRatio);
  const minorVotes = Math.max(0, Math.round(currentOth) - strongVotes);

  return {
    minorVotes,
    strongVotes,
    strongCandidateName: strongOth.name,
  };
}

function resolveMinorOtherSplit(
  initialVotes: Record<PartyGroup, number>,
  totalVotes: number,
  options?: InstantRunoffOptions
): { minorVotes: number; strongVotes: number; strongCandidateName: string | null } {
  const othVotes = Math.max(0, initialVotes.OTH || 0);
  if (othVotes <= 0) return { minorVotes: 0, strongVotes: 0, strongCandidateName: null };

  if (options?.excludeOtherFirst) {
    return { minorVotes: othVotes, strongVotes: 0, strongCandidateName: null };
  }

  if (options?.splitMinorOther === false) {
    return {
      minorVotes: 0,
      strongVotes: othVotes,
      strongCandidateName: options?.strongOtherCandidateName || null,
    };
  }

  if (options?.minorOtherVotes !== undefined) {
    const minor = Math.max(0, Math.min(othVotes, Math.round(options.minorOtherVotes)));
    return {
      minorVotes: minor,
      strongVotes: Math.max(0, othVotes - minor),
      strongCandidateName: options?.strongOtherCandidateName || null,
    };
  }

  if (options?.candidates && options.candidates.length > 0) {
    const derived = deriveBundledCandidateMinorOtherVotes(options.candidates, initialVotes);
    if (derived) {
      return derived;
    }
  }

  // Baseline/aggregate estimation when individual candidate tallies are unavailable:
  // Separate fragmented micro-party tail from any single Top-5 Independent/Other candidate
  const minorEst = Math.min(othVotes, Math.max(totalVotes * 0.14, othVotes * 0.55));
  const candidateStrong = Math.max(0, othVotes - minorEst);

  const majorTallies = [
    initialVotes.ALP || 0,
    initialVotes.COALITION || 0,
    initialVotes.GRN || 0,
    initialVotes.VS || 0,
    initialVotes.ON || 0,
  ]
    .filter((v) => v > 0)
    .sort((a, b) => b - a);
  const fifthCutoff = majorTallies.length >= 5 ? majorTallies[4] : 0;

  if (candidateStrong <= fifthCutoff || candidateStrong < totalVotes * 0.06) {
    return { minorVotes: othVotes, strongVotes: 0, strongCandidateName: null };
  }

  const strongVotes = Math.round(candidateStrong);
  return {
    minorVotes: Math.max(0, othVotes - strongVotes),
    strongVotes,
    strongCandidateName: options?.strongOtherCandidateName || null,
  };
}

// Calculate preference distribution for a given set of initial primary votes and transfer flows
export function runInstantRunoff(
  initialVotes: Record<PartyGroup, number>,
  transferFlows: Record<PartyGroup, PartyTransferFlow>,
  options?: InstantRunoffOptions
): PreferenceSimulationResult {
  const stages: EliminationStage[] = [];
  const parties: PartyGroup[] = [...ALL_PARTY_GROUPS];
  const fallbackTransfers = options?.defaultTransfers || STATE_DEFAULT_TRANSFERS;

  let totalVotes = Object.values(initialVotes).reduce((a, b) => a + b, 0);
  if (totalVotes <= 0) totalVotes = 1;

  // Determine Top-5 OTH vs Minor OTH split upfront so Stage 0 and continuing stages can display candidate names
  const othSplit = resolveMinorOtherSplit(initialVotes, totalVotes, options);
  const topOthName = othSplit.strongVotes > 0 ? othSplit.strongCandidateName : null;

  // Active candidates and their progressive vote tallies
  let currentTallies: Record<PartyGroup, number> = {
    ALP: initialVotes.ALP || 0,
    COALITION: initialVotes.COALITION || 0,
    GRN: initialVotes.GRN || 0,
    VS: initialVotes.VS || 0,
    ON: initialVotes.ON || 0,
    OTH: initialVotes.OTH || 0,
  };
  let activeParties: PartyGroup[] = parties.filter((p) => (currentTallies[p] || 0) > 0);
  if (activeParties.length < 2) {
    activeParties = ['ALP', 'COALITION'];
  }

  // Stage 0: First Preferences (Primary)
  stages.push({
    stageIndex: 0,
    stageName: '1st Preferences',
    candidates: activeParties.map((p) => ({
      party: p,
      votes: Math.round(currentTallies[p]),
      percentage: Number(((currentTallies[p] / totalVotes) * 100).toFixed(1)),
      ...(p === 'OTH' && topOthName ? { candidateName: topOthName } : {}),
    })),
    transfers: [],
    totalVotes,
  });

  let round = 1;

  const resolveFlowWeights = (
    fromParty: PartyGroup,
    targetParties: PartyGroup[],
    explicitFlow?: PartyTransferFlow
  ): { weights: Record<PartyGroup, number>; totalWeight: number } => {
    let flowConfig = explicitFlow || transferFlows[fromParty] || fallbackTransfers[fromParty];
    const totalFlowSum =
      (flowConfig.toALP || 0) +
      (flowConfig.toCoalition || 0) +
      (flowConfig.toGreens || 0) +
      (flowConfig.toVicSocialists || 0) +
      (flowConfig.toOneNation || 0) +
      (flowConfig.toOther || 0);
    if (totalFlowSum <= 0 && fallbackTransfers[fromParty]) {
      flowConfig = fallbackTransfers[fromParty];
    }

    const weights: Record<PartyGroup, number> = {
      ALP: flowConfig.toALP || 0,
      COALITION: flowConfig.toCoalition || 0,
      GRN: flowConfig.toGreens || 0,
      VS: flowConfig.toVicSocialists || 0,
      ON: flowConfig.toOneNation || 0,
      OTH: flowConfig.toOther || 0,
    };

    let totalWeight = targetParties.reduce((sum, p) => sum + (weights[p] || 0), 0);
    if (totalWeight <= 0) {
      const nonSelfTargets = targetParties.filter((p) => p !== fromParty);
      const fallbackTargets = nonSelfTargets.length > 0 ? nonSelfTargets : targetParties;
      fallbackTargets.forEach((p) => {
        weights[p] = 100 / fallbackTargets.length;
      });
      totalWeight = 100;
    }

    return { weights, totalWeight };
  };

  // First-exclusion handling for Minor Other candidates outside Top 5 (or forced full OTH exclusion)
  if (activeParties.length > 2 && activeParties.includes('OTH')) {
    const { minorVotes, strongVotes } = othSplit;
    const excludeAllOther = Boolean(options?.excludeOtherFirst);

    if (excludeAllOther || minorVotes > 0) {
      const remainingParties =
        excludeAllOther || strongVotes <= 0
          ? activeParties.filter((p) => p !== 'OTH')
          : [...activeParties];

      const { weights, totalWeight } = resolveFlowWeights(
        'OTH',
        remainingParties,
        excludeAllOther ? undefined : options?.minorOtherFlow
      );
      const stageTransfers: TransferRibbon[] = [];
      const nextTallies: Record<PartyGroup, number> = { ...currentTallies };

      // Retained flows
      remainingParties.forEach((p) => {
        if (p === 'OTH') {
          stageTransfers.push({
            fromParty: 'OTH',
            toParty: 'OTH',
            votes: Math.round(strongVotes),
            percentageOfTransfer: Number(((strongVotes / (currentTallies.OTH || 1)) * 100).toFixed(1)),
            isRetained: true,
          });
          nextTallies.OTH = strongVotes;
        } else {
          stageTransfers.push({
            fromParty: p,
            toParty: p,
            votes: Math.round(currentTallies[p]),
            percentageOfTransfer: 100,
            isRetained: true,
          });
          nextTallies[p] = currentTallies[p];
        }
      });

      if (excludeAllOther || strongVotes <= 0) {
        nextTallies.OTH = 0;
      }

      // Distributed minor OTH (or full OTH) flows
      const amountToDistribute = excludeAllOther || strongVotes <= 0 ? currentTallies.OTH : minorVotes;
      remainingParties.forEach((p) => {
        const transferRate = (weights[p] || 0) / totalWeight;
        const transferAmount = amountToDistribute * transferRate;
        nextTallies[p] += transferAmount;

        stageTransfers.push({
          fromParty: 'OTH',
          toParty: p,
          votes: Math.round(transferAmount),
          percentageOfTransfer: Number((transferRate * 100).toFixed(1)),
          isRetained: false,
        });
      });

      const isPartial = !excludeAllOther && strongVotes > 0;
      stages.push({
        stageIndex: round,
        stageName: excludeAllOther ? 'Exclude OTH' : 'Excl. Minor OTH (< Top 5)',
        eliminatedParty: 'OTH',
        exclusionLabel: excludeAllOther ? 'Excl: OTH' : 'Excl: Minor OTH',
        isPartialExclusion: isPartial,
        candidates: remainingParties.map((p) => ({
          party: p,
          votes: Math.round(nextTallies[p]),
          percentage: Number(((nextTallies[p] / totalVotes) * 100).toFixed(1)),
          ...(p === 'OTH' && topOthName ? { candidateName: topOthName } : {}),
        })),
        transfers: stageTransfers,
        totalVotes,
      });

      activeParties = remainingParties;
      currentTallies = nextTallies;
      round++;
    }
  }

  // Continue eliminating lowest-tally candidate until only 2 candidates remain
  while (activeParties.length > 2) {
    // Find candidate with lowest votes among active candidates
    activeParties.sort((a, b) => currentTallies[a] - currentTallies[b]);
    const eliminated = activeParties[0];
    const eliminatedVotes = currentTallies[eliminated];

    const remainingParties = activeParties.slice(1);
    const { weights, totalWeight: totalWeightToRemaining } = resolveFlowWeights(
      eliminated,
      remainingParties,
      eliminated === 'OTH' ? options?.topOtherFlow : undefined
    );

    const stageTransfers: TransferRibbon[] = [];
    const nextTallies: Record<PartyGroup, number> = { ...currentTallies };

    // 1. Retained votes for continuing candidates
    remainingParties.forEach((p) => {
      stageTransfers.push({
        fromParty: p,
        toParty: p,
        votes: Math.round(currentTallies[p]),
        percentageOfTransfer: 100,
        isRetained: true,
      });
      nextTallies[p] = currentTallies[p];
    });

    // 2. Transferred votes from eliminated candidate
    remainingParties.forEach((p) => {
      const transferRate = (weights[p] || 0) / totalWeightToRemaining;
      const transferAmount = eliminatedVotes * transferRate;
      nextTallies[p] += transferAmount;

      stageTransfers.push({
        fromParty: eliminated,
        toParty: p,
        votes: Math.round(transferAmount),
        percentageOfTransfer: Number((transferRate * 100).toFixed(1)),
        isRetained: false,
      });
    });

    const elimLabel =
      eliminated === 'OTH' && topOthName ? topOthName : getPartyLabel(eliminated);

    // Save stage
    stages.push({
      stageIndex: round,
      stageName: `Exclude ${elimLabel}`,
      eliminatedParty: eliminated,
      exclusionLabel: `Excl: ${elimLabel}`,
      candidates: remainingParties.map((p) => ({
        party: p,
        votes: Math.round(nextTallies[p]),
        percentage: Number(((nextTallies[p] / totalVotes) * 100).toFixed(1)),
        ...(p === 'OTH' && topOthName ? { candidateName: topOthName } : {}),
      })),
      transfers: stageTransfers,
      totalVotes,
    });

    activeParties = remainingParties;
    currentTallies = nextTallies;
    round++;
  }

  // Final 2 candidates
  activeParties.sort((a, b) => currentTallies[b] - currentTallies[a]);
  const winner = activeParties[0];
  const runnerUp = activeParties[1];
  const totalFinal = currentTallies[winner] + currentTallies[runnerUp] || 1;
  const margin = Number((((currentTallies[winner] - currentTallies[runnerUp]) / totalFinal) * 100).toFixed(1));

  const finalPercentages: Record<PartyGroup, number> = {
    ALP: 0,
    COALITION: 0,
    GRN: 0,
    VS: 0,
    ON: 0,
    OTH: 0,
  };
  finalPercentages[winner] = Number(((currentTallies[winner] / totalFinal) * 100).toFixed(1));
  finalPercentages[runnerUp] = Number(((currentTallies[runnerUp] / totalFinal) * 100).toFixed(1));

  return {
    stages,
    winner,
    runnerUp,
    winningMargin: Math.max(0.1, margin),
    finalTwoCandidatePreferred: currentTallies,
    finalPercentages,
    topOtherCandidateName: topOthName,
  };
}

export function getPartyLabel(party: PartyGroup): string {
  switch (party) {
    case 'ALP':
      return 'Labor';
    case 'COALITION':
      return 'LNP';
    case 'GRN':
      return 'Greens';
    case 'VS':
      return 'Vic Socialists';
    case 'ON':
      return 'One Nation';
    case 'OTH':
      return 'OTH';
  }
}

export function getPartyColor(party: PartyGroup): string {
  switch (party) {
    case 'ALP':
      return '#E61E2B';
    case 'COALITION':
      return '#0047AB';
    case 'GRN':
      return '#10C25B';
    case 'VS':
      return '#18181B';
    case 'ON':
      return '#FF6600';
    case 'OTH':
      return '#94A3B8';
  }
}

export function getPartyCode(party: PartyGroup): string {
  switch (party) {
    case 'ALP':
      return 'ALP';
    case 'COALITION':
      return 'LNP';
    case 'GRN':
      return 'GRN';
    case 'VS':
      return 'VS';
    case 'ON':
      return 'ON';
    case 'OTH':
      return 'OTH';
  }
}

function getTransferFlowSum(flow?: PartyTransferFlow): number {
  if (!flow) return 0;
  return (
    (flow.toALP || 0) +
    (flow.toCoalition || 0) +
    (flow.toGreens || 0) +
    (flow.toVicSocialists || 0) +
    (flow.toOneNation || 0) +
    (flow.toOther || 0)
  );
}

// Get aggregate primary votes and transfer flows for:
// - Whole State (if scope === null)
// - A specific region (if scope in REGIONS)
// - A specific seat (if scope in ELECTORATES)
export function getScopeBaselineData(
  scopeId: string | null,
  baselineYear: BaselineYear = '2022'
): {
  totalFormalVotes: number;
  primaryVotes: Record<PartyGroup, number>;
  primaryPercentages: Record<PartyGroup, number>;
  transferFlows: Record<PartyGroup, PartyTransferFlow>;
  seatCount: number;
  officialDistributionSeatCount: number;
  observedPartyCounts: Record<PartyGroup, number>;
  seatData?: ElectoratePreferenceData;
} {
  const parties: PartyGroup[] = [...ALL_PARTY_GROUPS];
  const preferenceMap = getBaselinePreferenceMap(baselineYear);
  const defaultTransfers = getBaselineDefaultTransfers(baselineYear);

  if (scopeId && preferenceMap[scopeId]) {
    // Single Seat
    const seat = preferenceMap[scopeId];
    const flows: Record<PartyGroup, PartyTransferFlow> = JSON.parse(JSON.stringify(seat.transferFlows));
    parties.forEach((p) => {
      if (getTransferFlowSum(flows[p]) <= 0 && defaultTransfers[p]) {
        flows[p] = { ...defaultTransfers[p] };
      }
    });
    const singleObserved: Record<PartyGroup, number> = {
      VS: seat.hasOfficialDistribution ? 1 : 0,
      GRN: seat.hasOfficialDistribution ? 1 : 0,
      ALP: seat.hasOfficialDistribution ? 1 : 0,
      OTH: seat.hasOfficialDistribution ? 1 : 0,
      COALITION: seat.hasOfficialDistribution ? 1 : 0,
      ON: seat.hasOfficialDistribution ? 1 : 0,
    };
    return {
      totalFormalVotes: seat.totalFormalVotes,
      primaryVotes: {
        ALP: seat.primaryVotes.ALP || 0,
        COALITION: seat.primaryVotes.COALITION || 0,
        GRN: seat.primaryVotes.GRN || 0,
        VS: seat.primaryVotes.VS || 0,
        ON: seat.primaryVotes.ON || 0,
        OTH: seat.primaryVotes.OTH || 0,
      },
      primaryPercentages: {
        ALP: seat.primaryPercentages.ALP || 0,
        COALITION: seat.primaryPercentages.COALITION || 0,
        GRN: seat.primaryPercentages.GRN || 0,
        VS: seat.primaryPercentages.VS || 0,
        ON: seat.primaryPercentages.ON || 0,
        OTH: seat.primaryPercentages.OTH || 0,
      },
      transferFlows: flows,
      seatCount: 1,
      officialDistributionSeatCount: seat.hasOfficialDistribution ? 1 : 0,
      observedPartyCounts: singleObserved,
      seatData: seat,
    };
  }

  // Aggregate across region or entire state using only the 88 canonical Legislative Assembly electorates
  let targetElectorates = getBaselineElectorates(baselineYear);
  if (scopeId) {
    targetElectorates = targetElectorates.filter((e) => e.region === scopeId);
  }
  const seatsToInclude = targetElectorates.map((e) => preferenceMap[e.id]).filter(Boolean);

  const seatCount = targetElectorates.length;
  let totalFormal = 0;
  const aggPrimaries: Record<PartyGroup, number> = {
    ALP: 0,
    COALITION: 0,
    GRN: 0,
    VS: 0,
    ON: 0,
    OTH: 0,
  };

  seatsToInclude.forEach((s) => {
    totalFormal += s.totalFormalVotes;
    parties.forEach((p) => {
      aggPrimaries[p] += s.primaryVotes[p] || 0;
    });
  });

  const aggPercentages: Record<PartyGroup, number> = {
    ALP: Number(((aggPrimaries.ALP / (totalFormal || 1)) * 100).toFixed(1)),
    COALITION: Number(((aggPrimaries.COALITION / (totalFormal || 1)) * 100).toFixed(1)),
    GRN: Number(((aggPrimaries.GRN / (totalFormal || 1)) * 100).toFixed(1)),
    VS: Number(((aggPrimaries.VS / (totalFormal || 1)) * 100).toFixed(1)),
    ON: Number(((aggPrimaries.ON / (totalFormal || 1)) * 100).toFixed(1)),
    OTH: Number(((aggPrimaries.OTH / (totalFormal || 1)) * 100).toFixed(1)),
  };

  // Compute average transfer flows from available official preference distributions in the scope
  const emptyFlow = (): PartyTransferFlow => ({
    toALP: 0,
    toCoalition: 0,
    toGreens: 0,
    toVicSocialists: 0,
    toOneNation: 0,
    toOther: 0,
  });

  const aggTransferFlows: Record<PartyGroup, PartyTransferFlow> = {
    ALP: emptyFlow(),
    COALITION: emptyFlow(),
    GRN: emptyFlow(),
    VS: emptyFlow(),
    ON: emptyFlow(),
    OTH: emptyFlow(),
  };

  const officialSeats = seatsToInclude.filter((s) => s.hasOfficialDistribution);
  const transferSourceSeats = officialSeats.length > 0 ? officialSeats : seatsToInclude;
  const officialDistributionSeatCount = officialSeats.length;

  const areFlowsEqual = (a: PartyTransferFlow, b?: PartyTransferFlow): boolean => {
    if (!b) return false;
    return (
      Math.abs((a.toALP || 0) - (b.toALP || 0)) < 0.05 &&
      Math.abs((a.toCoalition || 0) - (b.toCoalition || 0)) < 0.05 &&
      Math.abs((a.toGreens || 0) - (b.toGreens || 0)) < 0.05 &&
      Math.abs((a.toVicSocialists || 0) - (b.toVicSocialists || 0)) < 0.05 &&
      Math.abs((a.toOneNation || 0) - (b.toOneNation || 0)) < 0.05 &&
      Math.abs((a.toOther || 0) - (b.toOther || 0)) < 0.05
    );
  };

  const observedPartyCounts: Record<PartyGroup, number> = {
    VS: 0,
    GRN: 0,
    ALP: 0,
    OTH: 0,
    COALITION: 0,
    ON: 0,
  };

  parties.forEach((src) => {
    let count = 0;
    transferSourceSeats.forEach((s) => {
      const f = s.transferFlows[src];
      if (!f || getTransferFlowSum(f) <= 0) return;
      // In 2026 baseline, official seats where a party was not excluded are padded with STATE_DEFAULT_TRANSFERS_2026;
      // exclude those padded defaults so the scope matrix reflects the true average of observed exclusions.
      if (baselineYear === '2026' && areFlowsEqual(f, defaultTransfers[src])) {
        return;
      }
      aggTransferFlows[src].toALP += f.toALP || 0;
      aggTransferFlows[src].toCoalition += f.toCoalition || 0;
      aggTransferFlows[src].toGreens += f.toGreens || 0;
      aggTransferFlows[src].toVicSocialists += f.toVicSocialists || 0;
      aggTransferFlows[src].toOneNation += f.toOneNation || 0;
      aggTransferFlows[src].toOther += f.toOther || 0;
      count++;
    });
    observedPartyCounts[src] = count;
    if (count > 0) {
      aggTransferFlows[src].toALP = Number((aggTransferFlows[src].toALP / count).toFixed(1));
      aggTransferFlows[src].toCoalition = Number((aggTransferFlows[src].toCoalition / count).toFixed(1));
      aggTransferFlows[src].toGreens = Number((aggTransferFlows[src].toGreens / count).toFixed(1));
      aggTransferFlows[src].toVicSocialists = Number(
        (aggTransferFlows[src].toVicSocialists / count).toFixed(1)
      );
      aggTransferFlows[src].toOneNation = Number((aggTransferFlows[src].toOneNation / count).toFixed(1));
      aggTransferFlows[src].toOther = Number((aggTransferFlows[src].toOther / count).toFixed(1));
    } else {
      aggTransferFlows[src] = { ...defaultTransfers[src] };
    }
  });

  return {
    totalFormalVotes: totalFormal,
    primaryVotes: aggPrimaries,
    primaryPercentages: aggPercentages,
    transferFlows: aggTransferFlows,
    seatCount,
    officialDistributionSeatCount,
    observedPartyCounts,
  };
}

// Compute adjusted transfer flows taking into account One Nation / Vic Socialists presence in seats without history
export function computeAdjustedTransferFlows(
  baselineFlows: Record<PartyGroup, PartyTransferFlow>,
  isOnActiveInSeat: boolean,
  transferOverrides: Partial<Record<PartyGroup, Partial<PartyTransferFlow>>> = {},
  hasHistoricalOn: boolean = true,
  baselineYear: BaselineYear = '2022'
): Record<PartyGroup, PartyTransferFlow> {
  const parties: PartyGroup[] = [...ALL_PARTY_GROUPS];
  const defaultTransfers = getBaselineDefaultTransfers(baselineYear);
  const adjustedFlows: Record<PartyGroup, PartyTransferFlow> = JSON.parse(JSON.stringify(baselineFlows));

  parties.forEach((p) => {
    const sum = getTransferFlowSum(adjustedFlows[p]);
    if (sum <= 0 && defaultTransfers[p]) {
      adjustedFlows[p] = { ...defaultTransfers[p] };
    } else if (
      isOnActiveInSeat &&
      p !== 'ON' &&
      (!hasHistoricalOn || (baselineYear !== '2026' && (adjustedFlows[p]?.toOneNation || 0) <= 0.2))
    ) {
      const aecTransferRate = defaultTransfers[p]?.toOneNation || 0;
      if (aecTransferRate > 0) {
        const currentNonOnSum =
          (adjustedFlows[p]?.toALP || 0) +
          (adjustedFlows[p]?.toCoalition || 0) +
          (adjustedFlows[p]?.toGreens || 0) +
          (adjustedFlows[p]?.toVicSocialists || 0) +
          (adjustedFlows[p]?.toOther || 0);
        if (currentNonOnSum > 0) {
          const factor = (100 - aecTransferRate) / currentNonOnSum;
          adjustedFlows[p] = {
            toALP: Number(((adjustedFlows[p]?.toALP || 0) * factor).toFixed(1)),
            toCoalition: Number(((adjustedFlows[p]?.toCoalition || 0) * factor).toFixed(1)),
            toGreens: Number(((adjustedFlows[p]?.toGreens || 0) * factor).toFixed(1)),
            toVicSocialists: Number(((adjustedFlows[p]?.toVicSocialists || 0) * factor).toFixed(1)),
            toOneNation: aecTransferRate,
            toOther: Number(((adjustedFlows[p]?.toOther || 0) * factor).toFixed(1)),
          };
        } else {
          adjustedFlows[p] = { ...defaultTransfers[p] };
        }
      }
    }
  });

  // Ensure One Nation's own outgoing transfers use benchmark if seat had no ON history
  if (isOnActiveInSeat) {
    const onSum = getTransferFlowSum(adjustedFlows.ON);
    if (onSum <= 0 && defaultTransfers.ON) {
      adjustedFlows.ON = { ...defaultTransfers.ON };
    }
  }

  // Apply user transfer overrides
  parties.forEach((src) => {
    const overrides = transferOverrides[src];
    if (overrides) {
      if (overrides.toALP !== undefined) adjustedFlows[src].toALP = overrides.toALP;
      if (overrides.toCoalition !== undefined) adjustedFlows[src].toCoalition = overrides.toCoalition;
      if (overrides.toGreens !== undefined) adjustedFlows[src].toGreens = overrides.toGreens;
      if (overrides.toVicSocialists !== undefined)
        adjustedFlows[src].toVicSocialists = overrides.toVicSocialists;
      if (overrides.toOneNation !== undefined) adjustedFlows[src].toOneNation = overrides.toOneNation;
      if (overrides.toOther !== undefined) adjustedFlows[src].toOther = overrides.toOther;
    }
  });

  return adjustedFlows;
}

// Compute normalized primary vote percentages (0-100) for an electorate under model deltas
export function computeAdjustedPrimaryShares(
  electorate: Electorate,
  globalDeltas: PreferenceModelDeltas,
  regionalDeltas: Record<string, PreferenceModelDeltas> = {},
  seatDeltas: Record<string, PreferenceModelDeltas> = {},
  baselineYear: BaselineYear = '2022'
): Record<PartyCode, number> {
  const baseline = getBaselinePreferenceMap(baselineYear)[electorate.id];
  const coalitionCode: PartyCode = getCoalitionPartyForSeat(electorate);

  if (!baseline) {
    return {
      GRN: electorate.originalParty === 'GRN' ? 100 : 0,
      VS: electorate.originalParty === 'VS' ? 100 : 0,
      ALP: electorate.originalParty === 'ALP' ? 100 : 0,
      IND: electorate.originalParty === 'IND' ? 100 : 0,
      LIB: electorate.originalParty === 'LIB' ? 100 : 0,
      NAT: electorate.originalParty === 'NAT' ? 100 : 0,
      ON: electorate.originalParty === 'ON' ? 100 : 0,
    };
  }

  const hasSeatDeltas = !!seatDeltas[electorate.id];
  const hasRegDeltas = !!regionalDeltas[electorate.region];
  const activeRegDeltas = regionalDeltas[electorate.region] || INITIAL_PREFERENCE_DELTAS;
  const activeSeatDeltas = seatDeltas[electorate.id] || INITIAL_PREFERENCE_DELTAS;

  const parties: PartyGroup[] = [...ALL_PARTY_GROUPS];
  const totalFormal = baseline.totalFormalVotes;
  const adjustedPrimaries: Record<PartyGroup, number> = {
    ALP: baseline.primaryVotes.ALP || 0,
    COALITION: baseline.primaryVotes.COALITION || 0,
    GRN: baseline.primaryVotes.GRN || 0,
    VS: baseline.primaryVotes.VS || 0,
    ON: baseline.primaryVotes.ON || 0,
    OTH: baseline.primaryVotes.OTH || 0,
  };

  parties.forEach((p) => {
    const deltaPct = hasSeatDeltas
      ? activeSeatDeltas.primaryDeltas[p] ?? globalDeltas.primaryDeltas[p] ?? 0
      : hasRegDeltas
      ? activeRegDeltas.primaryDeltas[p] ?? globalDeltas.primaryDeltas[p] ?? 0
      : globalDeltas.primaryDeltas[p] || 0;

    if (deltaPct !== 0) {
      adjustedPrimaries[p] = Math.max(
        0,
        adjustedPrimaries[p] + Math.round((deltaPct / 100) * totalFormal)
      );
    }
  });

  const totalAdjusted = Object.values(adjustedPrimaries).reduce((a, b) => a + b, 0) || 1;

  return {
    GRN: Number(((adjustedPrimaries.GRN / totalAdjusted) * 100).toFixed(1)),
    VS: Number(((adjustedPrimaries.VS / totalAdjusted) * 100).toFixed(1)),
    ALP: Number(((adjustedPrimaries.ALP / totalAdjusted) * 100).toFixed(1)),
    IND: Number(((adjustedPrimaries.OTH / totalAdjusted) * 100).toFixed(1)),
    LIB:
      coalitionCode === 'LIB'
        ? Number(((adjustedPrimaries.COALITION / totalAdjusted) * 100).toFixed(1))
        : 0,
    NAT:
      coalitionCode === 'NAT'
        ? Number(((adjustedPrimaries.COALITION / totalAdjusted) * 100).toFixed(1))
        : 0,
    ON: Number(((adjustedPrimaries.ON / totalAdjusted) * 100).toFixed(1)),
  };
}

export function mapPartyGroupToCode(group: PartyGroup, electorate: Electorate): PartyCode {
  if (group === 'ALP') return 'ALP';
  if (group === 'COALITION') return getCoalitionPartyForSeat(electorate);
  if (group === 'GRN') return 'GRN';
  if (group === 'VS') return 'VS';
  if (group === 'ON') return 'ON';
  return 'IND';
}

export function mapPartyCodeToGroup(code: PartyCode): PartyGroup {
  if (code === 'ALP') return 'ALP';
  if (code === 'LIB' || code === 'NAT') return 'COALITION';
  if (code === 'GRN') return 'GRN';
  if (code === 'VS') return 'VS';
  if (code === 'ON') return 'ON';
  return 'OTH';
}

export interface TwoCandidateShareItem {
  party: PartyCode;
  pct: number;
}

// Apply user deltas to an electorate and simulate its winner, margin, primary shares, and 2CP shares
export function simulateElectorateWithPreferences(
  electorate: Electorate,
  globalDeltas: PreferenceModelDeltas,
  regionalDeltas: Record<string, PreferenceModelDeltas> = {},
  seatDeltas: Record<string, PreferenceModelDeltas> = {},
  customOverrides: Record<string, PartyCode> = {},
  options?: InstantRunoffOptions,
  baselineYear: BaselineYear = '2022'
): {
  party: PartyCode;
  margin: number;
  primaryShares: Record<PartyCode, number>;
  twoCandidateShares: TwoCandidateShareItem[];
  usedFlows: string[];
} {
  const primaryShares = computeAdjustedPrimaryShares(
    electorate,
    globalDeltas,
    regionalDeltas,
    seatDeltas,
    baselineYear
  );

  const baseline = getBaselinePreferenceMap(baselineYear)[electorate.id];
  const defaultTransfers = getBaselineDefaultTransfers(baselineYear);

  // Fallback if seat not found in preference data
  if (!baseline) {
    const fallbackWinner = customOverrides[electorate.id] || electorate.originalParty;
    const winnerPct = Number((50 + electorate.originalMargin / 2).toFixed(1));
    const runnerUpParty: PartyCode =
      fallbackWinner === 'ALP' ? getCoalitionPartyForSeat(electorate) : 'ALP';
    return {
      party: fallbackWinner,
      margin: electorate.originalMargin,
      primaryShares,
      twoCandidateShares: [
        { party: fallbackWinner, pct: winnerPct },
        { party: runnerUpParty, pct: Number((100 - winnerPct).toFixed(1)) },
      ],
      usedFlows: [],
    };
  }

  // Hierarchy: seat-level overrides region-level, which overrides global
  const hasSeatDeltas = !!seatDeltas[electorate.id];
  const hasRegDeltas = !!regionalDeltas[electorate.region];
  const activeRegDeltas = regionalDeltas[electorate.region] || INITIAL_PREFERENCE_DELTAS;
  const activeSeatDeltas = seatDeltas[electorate.id] || INITIAL_PREFERENCE_DELTAS;

  const parties: PartyGroup[] = [...ALL_PARTY_GROUPS];
  const totalFormal = baseline.totalFormalVotes;

  // Calculate adjusted primary votes
  const adjustedPrimaries: Record<PartyGroup, number> = {
    ALP: baseline.primaryVotes.ALP || 0,
    COALITION: baseline.primaryVotes.COALITION || 0,
    GRN: baseline.primaryVotes.GRN || 0,
    VS: baseline.primaryVotes.VS || 0,
    ON: baseline.primaryVotes.ON || 0,
    OTH: baseline.primaryVotes.OTH || 0,
  };

  parties.forEach((p) => {
    const deltaPct = hasSeatDeltas
      ? activeSeatDeltas.primaryDeltas[p] ?? globalDeltas.primaryDeltas[p] ?? 0
      : hasRegDeltas
      ? activeRegDeltas.primaryDeltas[p] ?? globalDeltas.primaryDeltas[p] ?? 0
      : globalDeltas.primaryDeltas[p] || 0;

    if (deltaPct !== 0) {
      adjustedPrimaries[p] = Math.max(
        0,
        adjustedPrimaries[p] + Math.round((deltaPct / 100) * totalFormal)
      );
    }
  });

  const isOnActiveInSeat = (adjustedPrimaries.ON || 0) > 0;
  const combinedOverrides: Partial<Record<PartyGroup, Partial<PartyTransferFlow>>> = {
    ...globalDeltas.transferOverrides,
    ...activeRegDeltas.transferOverrides,
    ...activeSeatDeltas.transferOverrides,
  };

  const hasHistoricalOn = (baseline.primaryVotes.ON || 0) > 0;
  const adjustedFlows = computeAdjustedTransferFlows(
    baseline.transferFlows,
    isOnActiveInSeat,
    combinedOverrides,
    hasHistoricalOn,
    baselineYear
  );

  const hasUserOtherOverride = Boolean(
    combinedOverrides.OTH && Object.keys(combinedOverrides.OTH).length > 0
  );

  // Run instant-runoff (passing bundled 2026 candidate list & minor/top OTH splits when present)
  const simResult = runInstantRunoff(adjustedPrimaries, adjustedFlows, {
    ...options,
    defaultTransfers: options?.defaultTransfers || defaultTransfers,
    candidates: options?.candidates || baseline.candidates,
    minorOtherFlow:
      options?.minorOtherFlow || (hasUserOtherOverride ? undefined : baseline.minorOtherFlow),
    topOtherFlow:
      options?.topOtherFlow || (hasUserOtherOverride ? undefined : baseline.topOtherFlow),
  });

  const usedFlowsSet = new Set<string>();
  simResult.stages.forEach((stage, idx) => {
    if (idx === 0) return;
    stage.transfers.forEach((t) => {
      if (!t.isRetained && t.fromParty !== t.toParty && t.votes > 0) {
        usedFlowsSet.add(`${t.fromParty}->${t.toParty}`);
      }
    });
  });
  const usedFlows = Array.from(usedFlowsSet);

  const simWinnerCode = mapPartyGroupToCode(simResult.winner, electorate);
  const simRunnerUpCode = mapPartyGroupToCode(simResult.runnerUp, electorate);
  const simTwoCandidateShares: TwoCandidateShareItem[] = [
    {
      party: simWinnerCode,
      pct: simResult.finalPercentages[simResult.winner] || 50,
    },
    {
      party: simRunnerUpCode,
      pct: simResult.finalPercentages[simResult.runnerUp] || 50,
    },
  ];

  // Manual override takes precedence for seat winner
  if (customOverrides[electorate.id]) {
    const overrideParty = customOverrides[electorate.id];
    const twoCandidateShares =
      overrideParty === simWinnerCode
        ? simTwoCandidateShares
        : overrideParty === simRunnerUpCode
        ? [simTwoCandidateShares[1], simTwoCandidateShares[0]]
        : [
            { party: overrideParty, pct: Number((50 + electorate.originalMargin / 2).toFixed(1)) },
            {
              party: simWinnerCode === overrideParty ? simRunnerUpCode : simWinnerCode,
              pct: Number((50 - electorate.originalMargin / 2).toFixed(1)),
            },
          ];

    return {
      party: overrideParty,
      margin:
        overrideParty === simWinnerCode ? simResult.winningMargin : electorate.originalMargin,
      primaryShares,
      twoCandidateShares,
      usedFlows,
    };
  }

  return {
    party: simWinnerCode,
    margin: simResult.winningMargin,
    primaryShares,
    twoCandidateShares: simTwoCandidateShares,
    usedFlows,
  };
}
