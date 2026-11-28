import { PREFERENCE_DATA, PartyGroup, PartyTransferFlow, STATE_DEFAULT_TRANSFERS, ElectoratePreferenceData } from '../preferenceData';
import { ELECTORATES_DATA, Electorate, PartyCode, getCoalitionPartyForSeat } from '../data';

export type { PartyGroup, PartyTransferFlow, ElectoratePreferenceData };

export interface StageCandidate {
  party: PartyGroup;
  votes: number;
  percentage: number;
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
  candidates: StageCandidate[];
  transfers: TransferRibbon[];
  totalVotes: number;
}

export interface PreferenceSimulationResult {
  stages: EliminationStage[];
  winner: PartyGroup;
  runnerUp: PartyGroup;
  winningMargin: number; // percentage lead
  finalTwoCandidatePreferred: Record<PartyGroup, number>; // votes
  finalPercentages: Record<PartyGroup, number>; // percentages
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
    ON: 0,
    OTH: 0,
  },
  transferOverrides: {},
};

// Calculate preference distribution for a given set of initial primary votes and transfer flows
export function runInstantRunoff(
  initialVotes: Record<PartyGroup, number>,
  transferFlows: Record<PartyGroup, PartyTransferFlow>
): PreferenceSimulationResult {
  const stages: EliminationStage[] = [];
  const parties: PartyGroup[] = ['ALP', 'COALITION', 'GRN', 'ON', 'OTH'];

  let totalVotes = Object.values(initialVotes).reduce((a, b) => a + b, 0);
  if (totalVotes <= 0) totalVotes = 1;

  // Active candidates and their progressive vote tallies
  let currentTallies: Record<PartyGroup, number> = { ...initialVotes };
  let activeParties: PartyGroup[] = parties.filter(p => (currentTallies[p] || 0) > 0);
  if (activeParties.length < 2) {
    activeParties = ['ALP', 'COALITION'];
  }

  // Stage 0: First Preferences (Primary)
  stages.push({
    stageIndex: 0,
    stageName: '1st Preferences',
    candidates: activeParties.map(p => ({
      party: p,
      votes: Math.round(currentTallies[p]),
      percentage: Number(((currentTallies[p] / totalVotes) * 100).toFixed(1)),
    })),
    transfers: [],
    totalVotes,
  });

  let round = 1;

  // Continue eliminating until only 2 candidates remain
  while (activeParties.length > 2) {
    // Find candidate with lowest votes among active candidates
    activeParties.sort((a, b) => currentTallies[a] - currentTallies[b]);
    const eliminated = activeParties[0];
    const eliminatedVotes = currentTallies[eliminated];

    const remainingParties = activeParties.slice(1);
    let flowConfig = transferFlows[eliminated] || STATE_DEFAULT_TRANSFERS[eliminated];
    const totalFlowSum = (flowConfig.toALP || 0) + (flowConfig.toCoalition || 0) + (flowConfig.toGreens || 0) + (flowConfig.toOneNation || 0) + (flowConfig.toOther || 0);
    if (totalFlowSum <= 0 && STATE_DEFAULT_TRANSFERS[eliminated]) {
      flowConfig = STATE_DEFAULT_TRANSFERS[eliminated];
    }

    // Calculate raw transfer weights to remaining parties
    const weights: Record<PartyGroup, number> = {
      ALP: flowConfig.toALP || 0,
      COALITION: flowConfig.toCoalition || 0,
      GRN: flowConfig.toGreens || 0,
      ON: flowConfig.toOneNation || 0,
      OTH: flowConfig.toOther || 0,
    };

    // Filter to only remaining parties and normalize weights to 100%
    let totalWeightToRemaining = remainingParties.reduce((sum, p) => sum + (weights[p] || 0), 0);
    if (totalWeightToRemaining <= 0) {
      // Equal fallback split
      remainingParties.forEach(p => {
        weights[p] = 100 / remainingParties.length;
      });
      totalWeightToRemaining = 100;
    }

    const stageTransfers: TransferRibbon[] = [];
    const nextTallies: Record<PartyGroup, number> = { ...currentTallies };

    // 1. Retained votes for continuing candidates
    remainingParties.forEach(p => {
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
    remainingParties.forEach(p => {
      const transferRate = weights[p] / totalWeightToRemaining;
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

    // Save stage
    stages.push({
      stageIndex: round,
      stageName: `Exclude ${getPartyLabel(eliminated)}`,
      eliminatedParty: eliminated,
      candidates: remainingParties.map(p => ({
        party: p,
        votes: Math.round(nextTallies[p]),
        percentage: Number(((nextTallies[p] / totalVotes) * 100).toFixed(1)),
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
  };
}

export function getPartyLabel(party: PartyGroup): string {
  switch (party) {
    case 'ALP':
      return 'Labor';
    case 'COALITION':
      return 'Coalition';
    case 'GRN':
      return 'Greens';
    case 'ON':
      return 'One Nation';
    case 'OTH':
      return 'Ind / Other';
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
      return 'LIB/NAT';
    case 'GRN':
      return 'GRN';
    case 'ON':
      return 'ON';
    case 'OTH':
      return 'OTH';
  }
}

// Get aggregate primary votes and transfer flows for:
// - Whole State (if scope === null)
// - A specific region (if scope in REGIONS)
// - A specific seat (if scope in ELECTORATES)
export function getScopeBaselineData(scopeId: string | null): {
  totalFormalVotes: number;
  primaryVotes: Record<PartyGroup, number>;
  primaryPercentages: Record<PartyGroup, number>;
  transferFlows: Record<PartyGroup, PartyTransferFlow>;
  seatCount: number;
} {
  const parties: PartyGroup[] = ['ALP', 'COALITION', 'GRN', 'ON', 'OTH'];

  if (scopeId && PREFERENCE_DATA[scopeId]) {
    // Single Seat
    const seat = PREFERENCE_DATA[scopeId];
    const flows: Record<PartyGroup, PartyTransferFlow> = JSON.parse(JSON.stringify(seat.transferFlows));
    parties.forEach(p => {
      const sum = (flows[p]?.toALP || 0) + (flows[p]?.toCoalition || 0) + (flows[p]?.toGreens || 0) + (flows[p]?.toOneNation || 0) + (flows[p]?.toOther || 0);
      if (sum <= 0 && STATE_DEFAULT_TRANSFERS[p]) {
        flows[p] = { ...STATE_DEFAULT_TRANSFERS[p] };
      }
    });
    return {
      totalFormalVotes: seat.totalFormalVotes,
      primaryVotes: { ...seat.primaryVotes },
      primaryPercentages: { ...seat.primaryPercentages },
      transferFlows: flows,
      seatCount: 1,
    };
  }

  // Aggregate across region or entire state using only the 88 canonical Legislative Assembly electorates
  let targetElectorates = ELECTORATES_DATA;
  if (scopeId) {
    targetElectorates = targetElectorates.filter(e => e.region === scopeId);
  }
  const seatsToInclude = targetElectorates
    .map(e => PREFERENCE_DATA[e.id])
    .filter(Boolean);

  const seatCount = targetElectorates.length;
  let totalFormal = 0;
  const aggPrimaries: Record<PartyGroup, number> = {
    ALP: 0,
    COALITION: 0,
    GRN: 0,
    ON: 0,
    OTH: 0,
  };

  seatsToInclude.forEach(s => {
    totalFormal += s.totalFormalVotes;
    parties.forEach(p => {
      aggPrimaries[p] += s.primaryVotes[p] || 0;
    });
  });

  const aggPercentages: Record<PartyGroup, number> = {
    ALP: Number(((aggPrimaries.ALP / (totalFormal || 1)) * 100).toFixed(1)),
    COALITION: Number(((aggPrimaries.COALITION / (totalFormal || 1)) * 100).toFixed(1)),
    GRN: Number(((aggPrimaries.GRN / (totalFormal || 1)) * 100).toFixed(1)),
    ON: Number(((aggPrimaries.ON / (totalFormal || 1)) * 100).toFixed(1)),
    OTH: Number(((aggPrimaries.OTH / (totalFormal || 1)) * 100).toFixed(1)),
  };

  // Compute average transfer flows
  const aggTransferFlows: Record<PartyGroup, PartyTransferFlow> = {
    ALP: { toALP: 0, toCoalition: 0, toGreens: 0, toOneNation: 0, toOther: 0 },
    COALITION: { toALP: 0, toCoalition: 0, toGreens: 0, toOneNation: 0, toOther: 0 },
    GRN: { toALP: 0, toCoalition: 0, toGreens: 0, toOneNation: 0, toOther: 0 },
    ON: { toALP: 0, toCoalition: 0, toGreens: 0, toOneNation: 0, toOther: 0 },
    OTH: { toALP: 0, toCoalition: 0, toGreens: 0, toOneNation: 0, toOther: 0 },
  };

  parties.forEach(src => {
    let count = 0;
    seatsToInclude.forEach(s => {
      const f = s.transferFlows[src];
      if (f) {
        aggTransferFlows[src].toALP += f.toALP;
        aggTransferFlows[src].toCoalition += f.toCoalition;
        aggTransferFlows[src].toGreens += f.toGreens;
        aggTransferFlows[src].toOneNation += f.toOneNation;
        aggTransferFlows[src].toOther += f.toOther;
        count++;
      }
    });
    if (count > 0) {
      aggTransferFlows[src].toALP = Number((aggTransferFlows[src].toALP / count).toFixed(1));
      aggTransferFlows[src].toCoalition = Number((aggTransferFlows[src].toCoalition / count).toFixed(1));
      aggTransferFlows[src].toGreens = Number((aggTransferFlows[src].toGreens / count).toFixed(1));
      aggTransferFlows[src].toOneNation = Number((aggTransferFlows[src].toOneNation / count).toFixed(1));
      aggTransferFlows[src].toOther = Number((aggTransferFlows[src].toOther / count).toFixed(1));
    } else {
      aggTransferFlows[src] = { ...STATE_DEFAULT_TRANSFERS[src] };
    }
  });

  return {
    totalFormalVotes: totalFormal,
    primaryVotes: aggPrimaries,
    primaryPercentages: aggPercentages,
    transferFlows: aggTransferFlows,
    seatCount,
  };
}

// Compute adjusted transfer flows taking into account One Nation presence in seats without ON history
export function computeAdjustedTransferFlows(
  baselineFlows: Record<PartyGroup, PartyTransferFlow>,
  isOnActiveInSeat: boolean,
  transferOverrides: Partial<Record<PartyGroup, Partial<PartyTransferFlow>>> = {},
  hasHistoricalOn: boolean = true
): Record<PartyGroup, PartyTransferFlow> {
  const parties: PartyGroup[] = ['ALP', 'COALITION', 'GRN', 'ON', 'OTH'];
  const adjustedFlows: Record<PartyGroup, PartyTransferFlow> = JSON.parse(JSON.stringify(baselineFlows));

  parties.forEach(p => {
    const sum = (adjustedFlows[p]?.toALP || 0) + (adjustedFlows[p]?.toCoalition || 0) + (adjustedFlows[p]?.toGreens || 0) + (adjustedFlows[p]?.toOneNation || 0) + (adjustedFlows[p]?.toOther || 0);
    if (sum <= 0 && STATE_DEFAULT_TRANSFERS[p]) {
      adjustedFlows[p] = { ...STATE_DEFAULT_TRANSFERS[p] };
    } else if (isOnActiveInSeat && p !== 'ON' && (!hasHistoricalOn || (adjustedFlows[p]?.toOneNation || 0) <= 0.2)) {
      // If One Nation is active in this scope and either the scope has no historical ON ballot count
      // or this party's historical flow has no meaningful ON transfer,
      // inject the AEC Victorian Senate benchmark transfer rate to One Nation
      const aecTransferRate = STATE_DEFAULT_TRANSFERS[p]?.toOneNation || 0;
      if (aecTransferRate > 0) {
        const currentSum = (adjustedFlows[p]?.toALP || 0) + (adjustedFlows[p]?.toCoalition || 0) + (adjustedFlows[p]?.toGreens || 0) + (adjustedFlows[p]?.toOther || 0);
        if (currentSum > 0) {
          const factor = (100 - aecTransferRate) / currentSum;
          adjustedFlows[p] = {
            toALP: Number(((adjustedFlows[p]?.toALP || 0) * factor).toFixed(1)),
            toCoalition: Number(((adjustedFlows[p]?.toCoalition || 0) * factor).toFixed(1)),
            toGreens: Number(((adjustedFlows[p]?.toGreens || 0) * factor).toFixed(1)),
            toOneNation: aecTransferRate,
            toOther: Number(((adjustedFlows[p]?.toOther || 0) * factor).toFixed(1)),
          };
        } else {
          adjustedFlows[p] = { ...STATE_DEFAULT_TRANSFERS[p] };
        }
      }
    }
  });

  // Ensure One Nation's own outgoing transfers use AEC benchmark if seat had no ON history
  if (isOnActiveInSeat) {
    const onSum = (adjustedFlows.ON?.toALP || 0) + (adjustedFlows.ON?.toCoalition || 0) + (adjustedFlows.ON?.toGreens || 0) + (adjustedFlows.ON?.toOther || 0);
    if (onSum <= 0 && STATE_DEFAULT_TRANSFERS.ON) {
      adjustedFlows.ON = { ...STATE_DEFAULT_TRANSFERS.ON };
    }
  }

  // Apply user transfer overrides
  parties.forEach(src => {
    const overrides = transferOverrides[src];
    if (overrides) {
      if (overrides.toALP !== undefined) adjustedFlows[src].toALP = overrides.toALP;
      if (overrides.toCoalition !== undefined) adjustedFlows[src].toCoalition = overrides.toCoalition;
      if (overrides.toGreens !== undefined) adjustedFlows[src].toGreens = overrides.toGreens;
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
  seatDeltas: Record<string, PreferenceModelDeltas> = {}
): Record<PartyCode, number> {
  const baseline = PREFERENCE_DATA[electorate.id];
  const coalitionCode: PartyCode = getCoalitionPartyForSeat(electorate);

  if (!baseline) {
    return {
      GRN: electorate.originalParty === 'GRN' ? 100 : 0,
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

  const parties: PartyGroup[] = ['ALP', 'COALITION', 'GRN', 'ON', 'OTH'];
  const totalFormal = baseline.totalFormalVotes;
  const adjustedPrimaries: Record<PartyGroup, number> = { ...baseline.primaryVotes };

  parties.forEach(p => {
    const deltaPct = hasSeatDeltas
      ? (activeSeatDeltas.primaryDeltas[p] ?? globalDeltas.primaryDeltas[p] ?? 0)
      : hasRegDeltas
      ? (activeRegDeltas.primaryDeltas[p] ?? globalDeltas.primaryDeltas[p] ?? 0)
      : (globalDeltas.primaryDeltas[p] || 0);

    if (deltaPct !== 0) {
      adjustedPrimaries[p] = Math.max(0, adjustedPrimaries[p] + Math.round((deltaPct / 100) * totalFormal));
    }
  });

  const totalAdjusted = Object.values(adjustedPrimaries).reduce((a, b) => a + b, 0) || 1;

  return {
    GRN: Number(((adjustedPrimaries.GRN / totalAdjusted) * 100).toFixed(1)),
    ALP: Number(((adjustedPrimaries.ALP / totalAdjusted) * 100).toFixed(1)),
    IND: Number(((adjustedPrimaries.OTH / totalAdjusted) * 100).toFixed(1)),
    LIB: coalitionCode === 'LIB' ? Number(((adjustedPrimaries.COALITION / totalAdjusted) * 100).toFixed(1)) : 0,
    NAT: coalitionCode === 'NAT' ? Number(((adjustedPrimaries.COALITION / totalAdjusted) * 100).toFixed(1)) : 0,
    ON: Number(((adjustedPrimaries.ON / totalAdjusted) * 100).toFixed(1)),
  };
}

export function mapPartyGroupToCode(group: PartyGroup, electorate: Electorate): PartyCode {
  if (group === 'ALP') return 'ALP';
  if (group === 'COALITION') return getCoalitionPartyForSeat(electorate);
  if (group === 'GRN') return 'GRN';
  if (group === 'ON') return 'ON';
  return 'IND';
}

export function mapPartyCodeToGroup(code: PartyCode): PartyGroup {
  if (code === 'ALP') return 'ALP';
  if (code === 'LIB' || code === 'NAT') return 'COALITION';
  if (code === 'GRN') return 'GRN';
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
  customOverrides: Record<string, PartyCode> = {}
): {
  party: PartyCode;
  margin: number;
  primaryShares: Record<PartyCode, number>;
  twoCandidateShares: TwoCandidateShareItem[];
} {
  const primaryShares = computeAdjustedPrimaryShares(
    electorate,
    globalDeltas,
    regionalDeltas,
    seatDeltas
  );

  const baseline = PREFERENCE_DATA[electorate.id];

  // Fallback if seat not found in preference data
  if (!baseline) {
    const fallbackWinner = customOverrides[electorate.id] || electorate.originalParty;
    const winnerPct = Number((50 + electorate.originalMargin / 2).toFixed(1));
    const runnerUpParty: PartyCode = fallbackWinner === 'ALP' ? getCoalitionPartyForSeat(electorate) : 'ALP';
    return {
      party: fallbackWinner,
      margin: electorate.originalMargin,
      primaryShares,
      twoCandidateShares: [
        { party: fallbackWinner, pct: winnerPct },
        { party: runnerUpParty, pct: Number((100 - winnerPct).toFixed(1)) },
      ],
    };
  }

  // Hierarchy: seat-level overrides region-level, which overrides global
  const hasSeatDeltas = !!seatDeltas[electorate.id];
  const hasRegDeltas = !!regionalDeltas[electorate.region];
  const activeRegDeltas = regionalDeltas[electorate.region] || INITIAL_PREFERENCE_DELTAS;
  const activeSeatDeltas = seatDeltas[electorate.id] || INITIAL_PREFERENCE_DELTAS;

  const parties: PartyGroup[] = ['ALP', 'COALITION', 'GRN', 'ON', 'OTH'];
  const totalFormal = baseline.totalFormalVotes;

  // Calculate adjusted primary votes
  const adjustedPrimaries: Record<PartyGroup, number> = { ...baseline.primaryVotes };

  parties.forEach(p => {
    // Delta in percentage points: Seat overrides Region overrides Global
    const deltaPct = hasSeatDeltas
      ? (activeSeatDeltas.primaryDeltas[p] ?? globalDeltas.primaryDeltas[p] ?? 0)
      : hasRegDeltas
      ? (activeRegDeltas.primaryDeltas[p] ?? globalDeltas.primaryDeltas[p] ?? 0)
      : (globalDeltas.primaryDeltas[p] || 0);

    if (deltaPct !== 0) {
      adjustedPrimaries[p] = Math.max(0, adjustedPrimaries[p] + Math.round((deltaPct / 100) * totalFormal));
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
    hasHistoricalOn
  );

  // Run instant-runoff
  const simResult = runInstantRunoff(adjustedPrimaries, adjustedFlows);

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
    };
  }

  return {
    party: simWinnerCode,
    margin: simResult.winningMargin,
    primaryShares,
    twoCandidateShares: simTwoCandidateShares,
  };
}
