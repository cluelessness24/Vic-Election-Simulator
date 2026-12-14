const fs = require('fs');

const scraped = JSON.parse(fs.readFileSync('scraped_vec_2026_data.json', 'utf8'));
const dataTs = fs.readFileSync('src/data.ts', 'utf8');

const seatRegex =
  /{\s*id:\s*['"]([^'"]+)['"],\s*name:\s*['"]([^'"]+)['"],\s*region:\s*['"]([^'"]+)['"],\s*originalParty:\s*['"]([^'"]+)['"],\s*originalMargin:\s*([0-9.]+),\s*mp:\s*['"]([^'"]*(?:\\.[^'"]*)*)['"],\s*voters:\s*(\d+)/g;
const canonicalSeats = [...dataTs.matchAll(seatRegex)].map((m) => ({
  id: m[1],
  name: m[2],
  region: m[3],
  originalParty: m[4],
  originalMargin: parseFloat(m[5]),
  mp: m[6].replace(/\\'/g, "'"),
  voters: parseInt(m[7], 10),
}));

const GROUPS = ['ALP', 'COALITION', 'GRN', 'VS', 'ON', 'OTH'];

// Compute 2026 statewide weighted-average transfer flows from all seats with official distribution
const stateCtr = {};
for (const g of GROUPS) {
  stateCtr[g] = {
    toALP: 0,
    toCoalition: 0,
    toGreens: 0,
    toVicSocialists: 0,
    toOneNation: 0,
    toOther: 0,
    total: 0,
  };
}
const minorStateCtr = {
  toALP: 0,
  toCoalition: 0,
  toGreens: 0,
  toVicSocialists: 0,
  toOneNation: 0,
  toOther: 0,
  total: 0,
};

for (const s of Object.values(scraped)) {
  if (!s.hasOfficialDistribution || !s.groupCounters) continue;
  for (const g of GROUPS) {
    const gc = s.groupCounters[g];
    if (!gc || gc.total <= 0) continue;
    for (const k of [
      'toALP',
      'toCoalition',
      'toGreens',
      'toVicSocialists',
      'toOneNation',
      'toOther',
      'total',
    ]) {
      stateCtr[g][k] += gc[k] || 0;
    }
  }
  if (s.minorOthFlow) {
    const ranked = [...s.candidates].sort((a, b) => b.votes - a.votes);
    const top5Set = new Set(ranked.slice(0, 5).map((c) => c.name));
    const minorVotes = s.candidates
      .filter((c) => c.group === 'OTH' && !top5Set.has(c.name))
      .reduce((a, b) => a + b.votes, 0);
    if (minorVotes > 0) {
      for (const k of [
        'toALP',
        'toCoalition',
        'toGreens',
        'toVicSocialists',
        'toOneNation',
        'toOther',
      ]) {
        minorStateCtr[k] += (s.minorOthFlow[k] / 100) * minorVotes;
      }
      minorStateCtr.total += minorVotes;
    }
  }
}

function toFlowObj(c) {
  if (!c || c.total <= 0) {
    return {
      toALP: 0,
      toCoalition: 0,
      toGreens: 0,
      toVicSocialists: 0,
      toOneNation: 0,
      toOther: 0,
    };
  }
  return {
    toALP: Number(((c.toALP / c.total) * 100).toFixed(1)),
    toCoalition: Number(((c.toCoalition / c.total) * 100).toFixed(1)),
    toGreens: Number(((c.toGreens / c.total) * 100).toFixed(1)),
    toVicSocialists: Number(((c.toVicSocialists / c.total) * 100).toFixed(1)),
    toOneNation: Number(((c.toOneNation / c.total) * 100).toFixed(1)),
    toOther: Number(((c.toOther / c.total) * 100).toFixed(1)),
  };
}

const STATE_DEFAULT_TRANSFERS_2026 = {};
for (const g of GROUPS) {
  STATE_DEFAULT_TRANSFERS_2026[g] = toFlowObj(stateCtr[g]);
}
const DEFAULT_MINOR_OTH_FLOW = toFlowObj(minorStateCtr);

function getFlowTargetKey(grp) {
  if (grp === 'ALP') return 'toALP';
  if (grp === 'COALITION') return 'toCoalition';
  if (grp === 'GRN') return 'toGreens';
  if (grp === 'VS') return 'toVicSocialists';
  if (grp === 'ON') return 'toOneNation';
  return 'toOther';
}

function runSimForCalibration(seat, flows, minorFlow) {
  const ranked = [...seat.candidates].sort((a, b) => b.votes - a.votes);
  const topOth = ranked.slice(0, 5).find((c) => c.group === 'OTH');
  const minorOthVotes = seat.candidates
    .filter((c) => c.group === 'OTH' && c.name !== topOth?.name)
    .reduce((a, b) => a + b.votes, 0);
  const strongOthVotes = topOth
    ? seat.candidates
        .filter((c) => c.group === 'OTH' && c.name === topOth.name)
        .reduce((a, b) => a + b.votes, 0)
    : 0;

  const tallies = { ...seat.primaryVotes };
  let active = GROUPS.filter((g) => tallies[g] > 0);

  const getWeights = (from, targets, overrideFlow) => {
    const f = overrideFlow || flows[from] || STATE_DEFAULT_TRANSFERS_2026[from];
    const w = {
      ALP: f.toALP || 0,
      COALITION: f.toCoalition || 0,
      GRN: f.toGreens || 0,
      VS: f.toVicSocialists || 0,
      ON: f.toOneNation || 0,
      OTH: f.toOther || 0,
    };
    let sum = targets.reduce((a, p) => a + w[p], 0);
    if (sum <= 0) {
      const df = STATE_DEFAULT_TRANSFERS_2026[from];
      const dw = {
        ALP: df.toALP || 0,
        COALITION: df.toCoalition || 0,
        GRN: df.toGreens || 0,
        VS: df.toVicSocialists || 0,
        ON: df.toOneNation || 0,
        OTH: df.toOther || 0,
      };
      const dsum = targets.reduce((a, p) => a + dw[p], 0);
      if (dsum > 0) return { w: dw, sum: dsum };
      targets.forEach((p) => (w[p] = 100 / targets.length));
      return { w, sum: 100 };
    }
    return { w, sum };
  };

  if (active.length > 2 && active.includes('OTH') && minorOthVotes > 0) {
    const rem = strongOthVotes > 0 ? [...active] : active.filter((p) => p !== 'OTH');
    const { w, sum } = getWeights('OTH', rem, minorFlow);
    tallies.OTH = strongOthVotes;
    for (const p of rem) tallies[p] += minorOthVotes * (w[p] / sum);
    active = rem;
  }

  while (active.length > 2) {
    active.sort((a, b) => tallies[a] - tallies[b]);
    const elim = active[0];
    const elimV = tallies[elim];
    const rem = active.slice(1);
    const { w, sum } = getWeights(elim, rem, null);
    for (const p of rem) tallies[p] += elimV * (w[p] / sum);
    tallies[elim] = 0;
    active = rem;
  }

  active.sort((a, b) => tallies[b] - tallies[a]);
  const tot = tallies[active[0]] + tallies[active[1]] || 1;
  return {
    winner: active[0],
    runnerUp: active[1],
    tallies,
    winnerPct: (tallies[active[0]] / tot) * 100,
    pairPcts: {
      [active[0]]: (tallies[active[0]] / tot) * 100,
      [active[1]]: (tallies[active[1]] / tot) * 100,
    },
  };
}

// Calibrate fallback transfer flows for seats without official full distribution yet
// so that 0-swing simulations match their official VEC 2026 2CP finalist pair & margin.
function calibrateSeatWithoutDist(seat) {
  const flows = JSON.parse(JSON.stringify(STATE_DEFAULT_TRANSFERS_2026));
  // Ensure self-transfers are 0
  for (const g of GROUPS) {
    flows[g][getFlowTargetKey(g)] = 0;
  }
  let minorFlow = { ...DEFAULT_MINOR_OTH_FLOW };

  if (!seat.finalTwo || seat.finalTwo.length < 2) {
    return { flows, minorFlow };
  }

  const targetA = seat.finalTwo[0].group;
  const targetB = seat.finalTwo[1].group;
  const targetAPct = seat.finalTwo[0].pct;

  const keyA = getFlowTargetKey(targetA);
  const keyB = getFlowTargetKey(targetB);

  // If the official 2CP finalists are known, tune transfer shares of non-finalist groups
  // toward targetA vs targetB until simulated 2CP matches official 2CP.
  const nonFinalists = GROUPS.filter((g) => g !== targetA && g !== targetB);

  // First ensure non-finalists don't accidentally beat finalists by steering cross-flows toward finalists
  // Iterative coordinate fit across alpha in [0, 1] representing tilt toward targetA vs targetB
  let bestDiff = Infinity;
  let bestAlpha = 0.5;

  const buildTiltedFlows = (alpha) => {
    const candidateFlows = JSON.parse(JSON.stringify(STATE_DEFAULT_TRANSFERS_2026));
    const candidateMinor = { ...DEFAULT_MINOR_OTH_FLOW };
    for (const g of nonFinalists) {
      const base = candidateFlows[g];
      const pool = (base[keyA] || 0) + (base[keyB] || 0);
      // Blend existing split with alpha tilt toward targetA vs targetB
      const totalShare = pool > 20 ? pool : 85;
      const otherShare = Math.max(0, 100 - totalShare);
      const scaleOther = otherShare > 0 ? otherShare / Math.max(1, 100 - pool) : 0;
      for (const k of Object.keys(base)) {
        if (k === getFlowTargetKey(g)) base[k] = 0;
        else if (k === keyA) base[k] = Number((totalShare * alpha).toFixed(1));
        else if (k === keyB) base[k] = Number((totalShare * (1 - alpha)).toFixed(1));
        else base[k] = Number(((base[k] || 0) * scaleOther).toFixed(1));
      }
    }
    const minorPool = (candidateMinor[keyA] || 0) + (candidateMinor[keyB] || 0);
    const minorTotal = minorPool > 20 ? minorPool : 80;
    candidateMinor[keyA] = Number((minorTotal * alpha).toFixed(1));
    candidateMinor[keyB] = Number((minorTotal * (1 - alpha)).toFixed(1));
    return { candidateFlows, candidateMinor };
  };

  for (let i = 0; i <= 100; i++) {
    const alpha = i / 100;
    const { candidateFlows, candidateMinor } = buildTiltedFlows(alpha);
    const sim = runSimForCalibration(seat, candidateFlows, candidateMinor);
    const hasExactPair =
      (sim.winner === targetA && sim.runnerUp === targetB) ||
      (sim.winner === targetB && sim.runnerUp === targetA);
    if (!hasExactPair) continue;
    const simAPct = sim.pairPcts[targetA] || 0;
    const diff = Math.abs(simAPct - targetAPct);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestAlpha = alpha;
    }
  }

  // If pure proportional tilt didn't keep targetA/targetB as finalists (e.g. close 3rd place),
  // steer 98% of non-finalists to {targetA, targetB} directly
  if (bestDiff > 2.5) {
    for (let i = 0; i <= 100; i++) {
      const alpha = i / 100;
      const candidateFlows = JSON.parse(JSON.stringify(STATE_DEFAULT_TRANSFERS_2026));
      for (const g of nonFinalists) {
        for (const k of Object.keys(candidateFlows[g])) candidateFlows[g][k] = 0;
        candidateFlows[g][keyA] = Number((100 * alpha).toFixed(1));
        candidateFlows[g][keyB] = Number((100 * (1 - alpha)).toFixed(1));
      }
      const candidateMinor = {
        toALP: 0,
        toCoalition: 0,
        toGreens: 0,
        toVicSocialists: 0,
        toOneNation: 0,
        toOther: 0,
      };
      candidateMinor[keyA] = Number((100 * alpha).toFixed(1));
      candidateMinor[keyB] = Number((100 * (1 - alpha)).toFixed(1));
      const sim = runSimForCalibration(seat, candidateFlows, candidateMinor);
      const hasExactPair =
        (sim.winner === targetA && sim.runnerUp === targetB) ||
        (sim.winner === targetB && sim.runnerUp === targetA);
      if (!hasExactPair) continue;
      const simAPct = sim.pairPcts[targetA] || 0;
      const diff = Math.abs(simAPct - targetAPct);
      if (diff < bestDiff) {
        bestDiff = diff;
        flows[targetA] = candidateFlows[targetA];
        for (const g of nonFinalists) flows[g] = candidateFlows[g];
        minorFlow = candidateMinor;
      }
    }
    return { flows, minorFlow };
  }

  const best = buildTiltedFlows(bestAlpha);
  return { flows: best.candidateFlows, minorFlow: best.candidateMinor };
}

function formatCandidateLabel(rawName) {
  // "IBUKI, Shima" -> "Shima Ibuki" or "Ibuki"
  const parts = String(rawName || '')
    .split(',')
    .map((s) => s.trim());
  if (parts.length >= 2) {
    const surname = parts[0]
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const given = parts[1];
    return `${given} ${surname}`.trim();
  }
  return String(rawName || '').trim();
}

let totalFormalAll = 0;
const sumsAll = { ALP: 0, LIB: 0, NAT: 0, GRN: 0, VS: 0, ON: 0, IND: 0 };

const preferenceData2026 = {};
const electorates2026Meta = {};

for (const seatMeta of canonicalSeats) {
  const s = scraped[seatMeta.id];
  if (!s) {
    throw new Error(`Missing scraped 2026 data for ${seatMeta.id}`);
  }

  totalFormalAll += s.totalFormalVotes;
  sumsAll.ALP += s.primaryVotes.ALP || 0;
  sumsAll.GRN += s.primaryVotes.GRN || 0;
  sumsAll.VS += s.primaryVotes.VS || 0;
  sumsAll.ON += s.primaryVotes.ON || 0;
  sumsAll.IND += s.primaryVotes.OTH || 0;

  let libVotes = 0;
  let natVotes = 0;
  for (const c of s.candidates) {
    if (c.group === 'COALITION') {
      if ((c.party || '').toLowerCase().includes('national')) natVotes += c.votes;
      else libVotes += c.votes;
    }
  }
  sumsAll.LIB += libVotes;
  sumsAll.NAT += natVotes;

  // Complete transfer flows (fill missing groups from STATE_DEFAULT_TRANSFERS_2026 or calibrated fallback)
  let flows = {};
  let minorOthFlow = s.minorOthFlow || { ...DEFAULT_MINOR_OTH_FLOW };
  if (s.hasOfficialDistribution) {
    for (const g of GROUPS) {
      flows[g] = s.transferFlows[g] || { ...STATE_DEFAULT_TRANSFERS_2026[g] };
    }
  } else {
    const cal = calibrateSeatWithoutDist(s);
    flows = cal.flows;
    minorOthFlow = cal.minorFlow;
  }

  // Determine 2026 winner & margin
  const sim = runSimForCalibration(s, flows, minorOthFlow);
  let winnerCode = 'ALP';
  let winnerName = seatMeta.mp;
  let margin = Number(Math.max(0.1, Math.abs(sim.winnerPct - (100 - sim.winnerPct))).toFixed(1));
  let twoPP = { alp: 0, coalition: 0, alpPercent: 50, coalitionPercent: 50 };

  if (s.finalTwo && s.finalTwo.length >= 2) {
    winnerCode = s.finalTwo[0].code;
    winnerName = formatCandidateLabel(s.finalTwo[0].name);
    margin = Number(Math.max(0.1, s.finalTwo[0].pct - s.finalTwo[1].pct).toFixed(1));

    const alpRow = s.finalTwo.find((r) => r.group === 'ALP');
    const coalRow = s.finalTwo.find((r) => r.group === 'COALITION');
    const total2cp = s.finalTwo[0].votes + s.finalTwo[1].votes || 1;
    twoPP = {
      alp: alpRow ? alpRow.votes : s.finalTwo[0].group === 'ALP' ? s.finalTwo[0].votes : s.totalFormalVotes - s.finalTwo[0].votes,
      coalition: coalRow ? coalRow.votes : s.finalTwo[0].group === 'COALITION' ? s.finalTwo[0].votes : s.totalFormalVotes - s.finalTwo[0].votes,
      alpPercent: alpRow ? alpRow.pct : Number((((s.totalFormalVotes - s.finalTwo[0].votes) / total2cp) * 100).toFixed(1)),
      coalitionPercent: coalRow ? coalRow.pct : Number(((s.finalTwo[0].votes / total2cp) * 100).toFixed(1)),
    };
  } else {
    if (sim.winner === 'ALP') winnerCode = 'ALP';
    else if (sim.winner === 'GRN') winnerCode = 'GRN';
    else if (sim.winner === 'VS') winnerCode = 'VS';
    else if (sim.winner === 'ON') winnerCode = 'ON';
    else if (sim.winner === 'OTH') winnerCode = 'IND';
    else winnerCode = natVotes > libVotes ? 'NAT' : 'LIB';

    const winCand = s.candidates.find((c) => c.group === sim.winner);
    if (winCand) winnerName = formatCandidateLabel(winCand.name);
  }

  let coalitionContest = undefined;
  if (libVotes > 0 && natVotes > 0) coalitionContest = 'BOTH';
  else if (natVotes > 0) coalitionContest = 'NAT';
  else if (libVotes > 0) coalitionContest = 'LIB';

  // Ranked candidates for exact Top-5 Other tracking
  const rankedCands = [...s.candidates]
    .sort((a, b) => b.votes - a.votes)
    .map((c) => ({
      name: formatCandidateLabel(c.name),
      rawName: c.name,
      party: c.party,
      group: c.group,
      votes: c.votes,
      pct: c.pct,
    }));

  preferenceData2026[seatMeta.id] = {
    electorateId: seatMeta.id,
    name: seatMeta.name,
    region: seatMeta.region,
    hasOfficialDistribution: s.hasOfficialDistribution,
    totalFormalVotes: s.totalFormalVotes,
    primaryVotes: s.primaryVotes,
    primaryPercentages: s.primaryPercentages,
    transferFlows: flows,
    minorOtherFlow: minorOthFlow,
    topOtherFlow: s.topOthFlow || undefined,
    twoPartyPreferred: twoPP,
    finalTwo: s.finalTwo || [],
    candidates: rankedCands,
  };

  electorates2026Meta[seatMeta.id] = {
    originalParty: winnerCode,
    originalMargin: margin,
    mp: winnerName,
    voters: seatMeta.voters,
    ...(coalitionContest ? { coalitionContest } : {}),
  };
}

const STATEWIDE_BASELINE_2026 = {
  ALP: Number(((sumsAll.ALP / totalFormalAll) * 100).toFixed(1)),
  LIB: Number(((sumsAll.LIB / totalFormalAll) * 100).toFixed(1)),
  NAT: Number(((sumsAll.NAT / totalFormalAll) * 100).toFixed(1)),
  GRN: Number(((sumsAll.GRN / totalFormalAll) * 100).toFixed(1)),
  VS: Number(((sumsAll.VS / totalFormalAll) * 100).toFixed(1)),
  ON: Number(((sumsAll.ON / totalFormalAll) * 100).toFixed(1)),
  IND: Number(((sumsAll.IND / totalFormalAll) * 100).toFixed(1)),
};

const officialDistCount = Object.values(preferenceData2026).filter(
  (d) => d.hasOfficialDistribution
).length;
const provisionalCount = Object.values(preferenceData2026).length - officialDistCount;

const outContent = `// Generated 2026 Victorian State Election Full Preference & Primary Vote Baseline
// Sources: Victorian Electoral Commission (VEC) 2026 official distribution & district results tables
// Extracted statically for full offline / GitHub-hosted operation (${officialDistCount} official full distributions + ${provisionalCount} provisional/2CP-calibrated districts)

import type {
  ElectoratePreferenceData,
  PartyGroup,
  PartyTransferFlow,
} from './preferenceData';
import type { PartyCode } from './data';
import type { SliderPartyCode } from './types/simulator';

export const STATEWIDE_BASELINE_2026: Record<SliderPartyCode, number> = ${JSON.stringify(
  STATEWIDE_BASELINE_2026,
  null,
  2
)};

export const STATE_DEFAULT_TRANSFERS_2026: Record<PartyGroup, PartyTransferFlow> = ${JSON.stringify(
  STATE_DEFAULT_TRANSFERS_2026,
  null,
  2
)};

export interface ElectorateBaselineMeta {
  originalParty: PartyCode;
  originalMargin: number;
  mp: string;
  voters: number;
  coalitionContest?: 'LIB' | 'NAT' | 'BOTH';
}

export const ELECTORATES_2026_META: Record<string, ElectorateBaselineMeta> = ${JSON.stringify(
  electorates2026Meta,
  null,
  2
)};

export const PREFERENCE_DATA_2026: Record<string, ElectoratePreferenceData> = ${JSON.stringify(
  preferenceData2026,
  null,
  2
)};
`;

fs.writeFileSync('src/preferenceData2026.ts', outContent);
console.log('Generated src/preferenceData2026.ts successfully!');
console.log('STATEWIDE_BASELINE_2026:', STATEWIDE_BASELINE_2026);
