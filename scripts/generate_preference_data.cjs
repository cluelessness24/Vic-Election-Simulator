const fs = require("fs");

const scraped = JSON.parse(fs.readFileSync("scraped_vec_data.json", "utf8"));
const dataContent = fs.readFileSync("src/data.ts", "utf8");

const regex = /{\s*id:\s*[\x27"]([^\x27"]+)[\x27"],\s*name:\s*[\x27"]([^\x27"]+)[\x27"],\s*region:\s*[\x27"]([^\x27"]+)[\x27"]/g;
const appSeats = [...dataContent.matchAll(regex)].map(m => ({ id: m[1], name: m[2], region: m[3] }));

const aliasMap = {
  "sw_coast": "south-west-coast",
  "narre_warren_n": "narre-warren-north",
  "narre_warren_s": "narre-warren-south",
};

// Post-November 2022 supplementary/by-election data and 5-bucket IRV baseline calibrations
// so that 0-swing simulations match official 2PP/2CP outcomes and margins.
const seatOverrides = {
  narracan: {
    hasOfficialDistribution: false,
    totalFormalVotes: 37205,
    primaryVotes: { ALP: 0, COALITION: 16741, GRN: 4132, ON: 2246, OTH: 14086 },
    primaryPercentages: { ALP: 0, COALITION: 45.0, GRN: 11.1, ON: 6.0, OTH: 37.9 },
    twoPartyPreferred: { alp: 13766, coalition: 23439, alpPercent: 37.0, coalitionPercent: 63.0 },
    transferFlowPatches: {
      GRN: { toALP: 0, toCoalition: 25.0, toGreens: 0, toOneNation: 0, toOther: 75.0 },
      ON: { toALP: 0, toCoalition: 88.0, toGreens: 0, toOneNation: 0, toOther: 12.0 },
    },
  },
  warrandyte: {
    hasOfficialDistribution: true,
    totalFormalVotes: 38279,
    primaryVotes: { ALP: 0, COALITION: 21921, GRN: 7130, ON: 0, OTH: 9228 },
    primaryPercentages: { ALP: 0, COALITION: 57.3, GRN: 18.6, ON: 0, OTH: 24.1 },
    twoPartyPreferred: { alp: 11101, coalition: 27178, alpPercent: 29.0, coalitionPercent: 71.0 },
    transferFlowPatches: {
      OTH: { toALP: 0, toCoalition: 57.0, toGreens: 43.0, toOneNation: 0, toOther: 0 },
    },
  },
  mulgrave: {
    hasOfficialDistribution: true,
    totalFormalVotes: 36044,
    primaryVotes: { ALP: 14481, COALITION: 7817, GRN: 2153, ON: 0, OTH: 11593 },
    primaryPercentages: { ALP: 40.2, COALITION: 21.7, GRN: 6.0, ON: 0, OTH: 32.2 },
    twoPartyPreferred: { alp: 20363, coalition: 15681, alpPercent: 56.5, coalitionPercent: 43.5 },
    transferFlowPatches: {
      GRN: { toALP: 67.2, toCoalition: 10.0, toGreens: 0, toOneNation: 0, toOther: 22.8 },
      COALITION: { toALP: 55.2, toCoalition: 0, toGreens: 0, toOneNation: 0, toOther: 44.8 },
    },
  },
  werribee: {
    hasOfficialDistribution: true,
    totalFormalVotes: 42117,
    primaryVotes: { ALP: 12168, COALITION: 12207, GRN: 3190, ON: 0, OTH: 14552 },
    primaryPercentages: { ALP: 28.9, COALITION: 29.0, GRN: 7.6, ON: 0, OTH: 34.6 },
    twoPartyPreferred: { alp: 21405, coalition: 20712, alpPercent: 50.8, coalitionPercent: 49.2 },
    transferFlowPatches: {
      GRN: { toALP: 78.0, toCoalition: 22.0, toGreens: 0, toOneNation: 0, toOther: 0 },
      COALITION: { toALP: 52.3, toCoalition: 0, toGreens: 0, toOneNation: 0, toOther: 47.7 },
    },
  },
  prahran: {
    hasOfficialDistribution: true,
    totalFormalVotes: 31615,
    primaryVotes: { ALP: 0, COALITION: 11443, GRN: 11442, ON: 0, OTH: 8730 },
    primaryPercentages: { ALP: 0, COALITION: 36.2, GRN: 36.2, ON: 0, OTH: 27.6 },
    twoPartyPreferred: { alp: 15381, coalition: 16234, alpPercent: 48.6, coalitionPercent: 51.4 },
    transferFlowPatches: {
      OTH: { toALP: 0, toCoalition: 54.9, toGreens: 45.1, toOneNation: 0, toOther: 0 },
    },
  },
  nepean: {
    hasOfficialDistribution: true,
    totalFormalVotes: 40545,
    primaryVotes: { ALP: 0, COALITION: 15682, GRN: 3805, ON: 9941, OTH: 11117 },
    primaryPercentages: { ALP: 0, COALITION: 38.7, GRN: 9.4, ON: 24.5, OTH: 27.4 },
    twoPartyPreferred: { alp: 14903, coalition: 25642, alpPercent: 36.8, coalitionPercent: 63.2 },
    transferFlowPatches: {
      GRN: { toALP: 0, toCoalition: 15.0, toGreens: 0, toOneNation: 5.0, toOther: 80.0 },
      ON: { toALP: 0, toCoalition: 92.6, toGreens: 0, toOneNation: 0, toOther: 7.4 },
    },
  },
  bass: {
    transferFlowPatches: {
      GRN: { toALP: 78.0, toCoalition: 22.0, toGreens: 0, toOneNation: 0, toOther: 0 },
      OTH: { toALP: 71.5, toCoalition: 28.5, toGreens: 0, toOneNation: 0, toOther: 0 },
    },
  },
  hastings: {
    transferFlowPatches: {
      OTH: { toALP: 48.9, toCoalition: 51.1, toGreens: 0, toOneNation: 0, toOther: 0 },
    },
  },
  pakenham: {
    transferFlowPatches: {
      OTH: { toALP: 47.4, toCoalition: 52.6, toGreens: 0, toOneNation: 0, toOther: 0 },
    },
  },
  northcote: {
    transferFlowPatches: {
      OTH: { toALP: 28.3, toCoalition: 0, toGreens: 71.7, toOneNation: 0, toOther: 0 },
    },
  },
  benambra: {
    transferFlowPatches: {
      ALP: { toALP: 0, toCoalition: 53.1, toGreens: 0, toOneNation: 0, toOther: 46.9 },
    },
  },
  mildura: {
    transferFlowPatches: {
      ALP: { toALP: 0, toCoalition: 80.5, toGreens: 0, toOneNation: 0, toOther: 19.5 },
    },
  },
  mornington: {
    transferFlowPatches: {
      ALP: { toALP: 0, toCoalition: 30.3, toGreens: 0, toOneNation: 0, toOther: 69.7 },
    },
  },
};

// Calculate state baseline transfers
const stateTransfers = {
  ALP: { toALP: 0, toCoalition: 0, toGreens: 0, toVicSocialists: 0, toOneNation: 0, toOther: 0, total: 0 },
  COALITION: { toALP: 0, toCoalition: 0, toGreens: 0, toVicSocialists: 0, toOneNation: 0, toOther: 0, total: 0 },
  GRN: { toALP: 0, toCoalition: 0, toGreens: 0, toVicSocialists: 0, toOneNation: 0, toOther: 0, total: 0 },
  VS: { toALP: 0, toCoalition: 0, toGreens: 0, toVicSocialists: 0, toOneNation: 0, toOther: 0, total: 0 },
  ON: { toALP: 0, toCoalition: 0, toGreens: 0, toVicSocialists: 0, toOneNation: 0, toOther: 0, total: 0 },
  OTH: { toALP: 0, toCoalition: 0, toGreens: 0, toVicSocialists: 0, toOneNation: 0, toOther: 0, total: 0 },
};

const GROUPS = ["ALP", "COALITION", "GRN", "VS", "ON", "OTH"];

for (const d of Object.values(scraped)) {
  if (!d.hasOfficialDistribution) continue;
  for (const grp of ["ALP", "COALITION", "GRN", "ON", "OTH"]) {
    const flow = d.transferFlows[grp];
    const weight = d.primaryVotes[grp] || 0;
    if (weight > 0 && flow) {
      stateTransfers[grp].toALP += (flow.toALP / 100) * weight;
      stateTransfers[grp].toCoalition += (flow.toCoalition / 100) * weight;
      stateTransfers[grp].toGreens += (flow.toGreens / 100) * weight;
      stateTransfers[grp].toVicSocialists += ((flow.toVicSocialists || 0) / 100) * weight;
      stateTransfers[grp].toOneNation += (flow.toOneNation / 100) * weight;
      stateTransfers[grp].toOther += (flow.toOther / 100) * weight;
      stateTransfers[grp].total += weight;
    }
  }
}

const finalBaseline = {};
for (const grp of GROUPS) {
  const t = stateTransfers[grp];
  if (t.total > 0) {
    finalBaseline[grp] = {
      toALP: Number(((t.toALP / t.total) * 100).toFixed(1)),
      toCoalition: Number(((t.toCoalition / t.total) * 100).toFixed(1)),
      toGreens: Number(((t.toGreens / t.total) * 100).toFixed(1)),
      toVicSocialists: Number(((t.toVicSocialists / t.total) * 100).toFixed(1)),
      toOneNation: Number(((t.toOneNation / t.total) * 100).toFixed(1)),
      toOther: Number(((t.toOther / t.total) * 100).toFixed(1)),
    };
  }
}
// Benchmark fallback for Vic Socialists based on 2026 VEC statewide distribution
finalBaseline.VS = {
  toALP: 11.0,
  toCoalition: 6.0,
  toGreens: 74.0,
  toVicSocialists: 0,
  toOneNation: 3.5,
  toOther: 5.5,
};

function normalizeFlowWithVS(flow) {
  return {
    toALP: flow?.toALP ?? 0,
    toCoalition: flow?.toCoalition ?? 0,
    toGreens: flow?.toGreens ?? 0,
    toVicSocialists: flow?.toVicSocialists ?? 0,
    toOneNation: flow?.toOneNation ?? 0,
    toOther: flow?.toOther ?? 0,
  };
}

let fileContent = `// Generated 2022 Victorian Election + 2023-2026 By-Elections Full Preference & Primary Vote Dataset
// Sources: Victorian Electoral Commission (VEC) official distribution & results tables

export type PartyGroup = 'ALP' | 'COALITION' | 'GRN' | 'VS' | 'ON' | 'OTH';

export interface PartyTransferFlow {
  toALP: number;
  toCoalition: number;
  toGreens: number;
  toVicSocialists: number;
  toOneNation: number;
  toOther: number;
}

export interface ElectorateCandidateRow {
  name: string;
  rawName?: string;
  party: string;
  group: PartyGroup;
  votes: number;
  pct: number;
}

export interface ElectorateFinalTwoRow {
  name: string;
  party: string;
  code: string;
  group: PartyGroup;
  votes: number;
  pct: number;
}

export interface ElectoratePreferenceData {
  electorateId: string;
  name: string;
  region: string;
  hasOfficialDistribution: boolean;
  totalFormalVotes: number;
  primaryVotes: Record<PartyGroup, number>;
  primaryPercentages: Record<PartyGroup, number>;
  transferFlows: Record<PartyGroup, PartyTransferFlow>;
  minorOtherFlow?: PartyTransferFlow;
  topOtherFlow?: PartyTransferFlow;
  finalTwo?: ElectorateFinalTwoRow[];
  candidates?: ElectorateCandidateRow[];
  twoPartyPreferred: {
    alp: number;
    coalition: number;
    alpPercent: number;
    coalitionPercent: number;
  };
}

export const STATE_DEFAULT_TRANSFERS: Record<PartyGroup, PartyTransferFlow> = ${JSON.stringify(finalBaseline, null, 2)};

export const PREFERENCE_DATA: Record<string, ElectoratePreferenceData> = {
`;

// Add each of the 88 canonical seats
for (const seat of appSeats) {
  const slug = aliasMap[seat.id] || seat.id.replace(/_/g, "-");
  const raw = scraped[slug];
  if (!raw) {
    console.error("Missing data for seat:", seat.id, slug);
    continue;
  }

  const d = JSON.parse(JSON.stringify(raw));
  const ov = seatOverrides[seat.id];
  if (ov) {
    if (ov.hasOfficialDistribution !== undefined) d.hasOfficialDistribution = ov.hasOfficialDistribution;
    if (ov.totalFormalVotes !== undefined) d.totalFormalVotes = ov.totalFormalVotes;
    if (ov.primaryVotes) d.primaryVotes = ov.primaryVotes;
    if (ov.primaryPercentages) d.primaryPercentages = ov.primaryPercentages;
    if (ov.twoPartyPreferred) d.twoPartyPreferred = ov.twoPartyPreferred;
    if (ov.transferFlowPatches) Object.assign(d.transferFlows, ov.transferFlowPatches);
  }

  const primaryVotes = {
    ALP: d.primaryVotes.ALP || 0,
    COALITION: d.primaryVotes.COALITION || 0,
    GRN: d.primaryVotes.GRN || 0,
    VS: d.primaryVotes.VS || 0,
    ON: d.primaryVotes.ON || 0,
    OTH: d.primaryVotes.OTH || 0,
  };
  const primaryPercentages = {
    ALP: d.primaryPercentages.ALP || 0,
    COALITION: d.primaryPercentages.COALITION || 0,
    GRN: d.primaryPercentages.GRN || 0,
    VS: d.primaryPercentages.VS || 0,
    ON: d.primaryPercentages.ON || 0,
    OTH: d.primaryPercentages.OTH || 0,
  };
  const transferFlows = {
    ALP: normalizeFlowWithVS(d.transferFlows.ALP),
    COALITION: normalizeFlowWithVS(d.transferFlows.COALITION),
    GRN: normalizeFlowWithVS(d.transferFlows.GRN),
    VS: { ...finalBaseline.VS },
    ON: normalizeFlowWithVS(d.transferFlows.ON),
    OTH: normalizeFlowWithVS(d.transferFlows.OTH),
  };

  const record = {
    electorateId: seat.id,
    name: seat.name,
    region: seat.region,
    hasOfficialDistribution: d.hasOfficialDistribution,
    totalFormalVotes: d.totalFormalVotes,
    primaryVotes,
    primaryPercentages,
    transferFlows,
    twoPartyPreferred: d.twoPartyPreferred,
  };

  fileContent += `  "${seat.id}": ${JSON.stringify(record, null, 4)},\n`;
}

fileContent += `};\n`;

fs.writeFileSync("src/preferenceData.ts", fileContent);
console.log("Successfully wrote src/preferenceData.ts with", appSeats.length, "seats!");
