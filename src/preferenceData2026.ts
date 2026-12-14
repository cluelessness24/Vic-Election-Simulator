// Generated 2026 Victorian State Election Full Preference & Primary Vote Baseline
// Sources: Victorian Electoral Commission (VEC) 2026 official distribution & district results tables
// Extracted statically for full offline / GitHub-hosted operation (85 official full distributions + 3 provisional/2CP-calibrated districts)

import type {
  ElectoratePreferenceData,
  PartyGroup,
  PartyTransferFlow,
} from './preferenceData';
import type { PartyCode } from './data';
import type { SliderPartyCode } from './types/simulator';

export const STATEWIDE_BASELINE_2026: Record<SliderPartyCode, number> = {
  "ALP": 17.9,
  "LIB": 30.6,
  "NAT": 4.6,
  "GRN": 15,
  "VS": 4,
  "ON": 20.5,
  "IND": 7.3
};

export const STATE_DEFAULT_TRANSFERS_2026: Record<PartyGroup, PartyTransferFlow> = {
  "ALP": {
    "toALP": 0,
    "toCoalition": 32,
    "toGreens": 61,
    "toVicSocialists": 0.9,
    "toOneNation": 5,
    "toOther": 1.2
  },
  "COALITION": {
    "toALP": 19.8,
    "toCoalition": 5.9,
    "toGreens": 28.1,
    "toVicSocialists": 6.9,
    "toOneNation": 39.4,
    "toOther": 0
  },
  "GRN": {
    "toALP": 52.5,
    "toCoalition": 35.8,
    "toGreens": 0,
    "toVicSocialists": 0,
    "toOneNation": 7.3,
    "toOther": 4.4
  },
  "VS": {
    "toALP": 10.7,
    "toCoalition": 6.5,
    "toGreens": 74.3,
    "toVicSocialists": 0,
    "toOneNation": 3.3,
    "toOther": 5.2
  },
  "ON": {
    "toALP": 8.3,
    "toCoalition": 83.3,
    "toGreens": 7.2,
    "toVicSocialists": 0.4,
    "toOneNation": 0,
    "toOther": 0.9
  },
  "OTH": {
    "toALP": 14.6,
    "toCoalition": 25.5,
    "toGreens": 29.6,
    "toVicSocialists": 6.8,
    "toOneNation": 18.9,
    "toOther": 4.6
  }
};

export interface ElectorateBaselineMeta {
  originalParty: PartyCode;
  originalMargin: number;
  mp: string;
  voters: number;
  coalitionContest?: 'LIB' | 'NAT' | 'BOTH';
}

export const ELECTORATES_2026_META: Record<string, ElectorateBaselineMeta> = {
  "melbourne": {
    "originalParty": "GRN",
    "originalMargin": 35.2,
    "mp": "Ellen Sandell",
    "voters": 54100,
    "coalitionContest": "LIB"
  },
  "brunswick": {
    "originalParty": "GRN",
    "originalMargin": 31.2,
    "mp": "Adam Pulford",
    "voters": 55400,
    "coalitionContest": "LIB"
  },
  "richmond": {
    "originalParty": "GRN",
    "originalMargin": 33.2,
    "mp": "Gabrielle De Vietri",
    "voters": 53900,
    "coalitionContest": "LIB"
  },
  "northcote": {
    "originalParty": "GRN",
    "originalMargin": 20.8,
    "mp": "Campbell Gome",
    "voters": 52100,
    "coalitionContest": "LIB"
  },
  "preston": {
    "originalParty": "GRN",
    "originalMargin": 22.6,
    "mp": "Loki Sangarya",
    "voters": 51200,
    "coalitionContest": "LIB"
  },
  "pascoe_vale": {
    "originalParty": "GRN",
    "originalMargin": 30.2,
    "mp": "Angelica Panopoulos",
    "voters": 50800,
    "coalitionContest": "LIB"
  },
  "broadmeadows": {
    "originalParty": "GRN",
    "originalMargin": 11,
    "mp": "Maryam Nasim",
    "voters": 49500,
    "coalitionContest": "LIB"
  },
  "thomastown": {
    "originalParty": "LIB",
    "originalMargin": 8.2,
    "mp": "Belinda Stojcevski",
    "voters": 52300,
    "coalitionContest": "LIB"
  },
  "greenvale": {
    "originalParty": "LIB",
    "originalMargin": 12.4,
    "mp": "Jim Overend",
    "voters": 48900,
    "coalitionContest": "LIB"
  },
  "essendon": {
    "originalParty": "LIB",
    "originalMargin": 3.6,
    "mp": "Tommy Le Deux",
    "voters": 51400,
    "coalitionContest": "LIB"
  },
  "kalkallo": {
    "originalParty": "LIB",
    "originalMargin": 23,
    "mp": "Eddie Dadisho",
    "voters": 52600,
    "coalitionContest": "LIB"
  },
  "bulleen": {
    "originalParty": "LIB",
    "originalMargin": 40.8,
    "mp": "Matthew Guy",
    "voters": 51200,
    "coalitionContest": "LIB"
  },
  "croydon": {
    "originalParty": "LIB",
    "originalMargin": 28.8,
    "mp": "Toby Wooldridge",
    "voters": 52400,
    "coalitionContest": "LIB"
  },
  "warrandyte": {
    "originalParty": "LIB",
    "originalMargin": 42.2,
    "mp": "Nicole Werner",
    "voters": 51800,
    "coalitionContest": "LIB"
  },
  "box_hill": {
    "originalParty": "LIB",
    "originalMargin": 15,
    "mp": "Sally Houguet",
    "voters": 53100,
    "coalitionContest": "LIB"
  },
  "ringwood": {
    "originalParty": "LIB",
    "originalMargin": 18,
    "mp": "Nick Mcgowan",
    "voters": 52600,
    "coalitionContest": "LIB"
  },
  "bayswater": {
    "originalParty": "LIB",
    "originalMargin": 25.4,
    "mp": "David Kitchen",
    "voters": 51900,
    "coalitionContest": "LIB"
  },
  "glen_waverley": {
    "originalParty": "LIB",
    "originalMargin": 27,
    "mp": "Jacky Sun",
    "voters": 52800,
    "coalitionContest": "LIB"
  },
  "eltham": {
    "originalParty": "LIB",
    "originalMargin": 16.2,
    "mp": "Paul Byrnes",
    "voters": 53400,
    "coalitionContest": "LIB"
  },
  "ivanhoe": {
    "originalParty": "LIB",
    "originalMargin": 2.4,
    "mp": "Oscar Lopez Rios",
    "voters": 52100,
    "coalitionContest": "LIB"
  },
  "bundoora": {
    "originalParty": "LIB",
    "originalMargin": 11,
    "mp": "Chris Parr",
    "voters": 50200,
    "coalitionContest": "LIB"
  },
  "mill_park": {
    "originalParty": "LIB",
    "originalMargin": 20.8,
    "mp": "Joel Drysdale",
    "voters": 53100,
    "coalitionContest": "LIB"
  },
  "brighton": {
    "originalParty": "LIB",
    "originalMargin": 36.6,
    "mp": "James Newbury",
    "voters": 52200,
    "coalitionContest": "LIB"
  },
  "caulfield": {
    "originalParty": "LIB",
    "originalMargin": 29.2,
    "mp": "David Southwick",
    "voters": 51900,
    "coalitionContest": "LIB"
  },
  "hawthorn": {
    "originalParty": "LIB",
    "originalMargin": 14.6,
    "mp": "John Pesutto",
    "voters": 53800,
    "coalitionContest": "LIB"
  },
  "kew": {
    "originalParty": "LIB",
    "originalMargin": 27.4,
    "mp": "Jess Wilson",
    "voters": 52500,
    "coalitionContest": "LIB"
  },
  "malvern": {
    "originalParty": "LIB",
    "originalMargin": 39,
    "mp": "Amelia Hamer",
    "voters": 51100,
    "coalitionContest": "LIB"
  },
  "sandringham": {
    "originalParty": "LIB",
    "originalMargin": 33.2,
    "mp": "Brad Rowswell",
    "voters": 52400,
    "coalitionContest": "LIB"
  },
  "prahran": {
    "originalParty": "LIB",
    "originalMargin": 1.8,
    "mp": "Rachel Westaway",
    "voters": 50500,
    "coalitionContest": "LIB"
  },
  "albert_park": {
    "originalParty": "LIB",
    "originalMargin": 4.2,
    "mp": "Andrew Cook",
    "voters": 54900,
    "coalitionContest": "LIB"
  },
  "ashwood": {
    "originalParty": "LIB",
    "originalMargin": 21.2,
    "mp": "Theo Zographos",
    "voters": 51500,
    "coalitionContest": "LIB"
  },
  "bentleigh": {
    "originalParty": "LIB",
    "originalMargin": 23.8,
    "mp": "Tynan Putt",
    "voters": 51600,
    "coalitionContest": "LIB"
  },
  "oakleigh": {
    "originalParty": "LIB",
    "originalMargin": 4.4,
    "mp": "Martin Jung",
    "voters": 52200,
    "coalitionContest": "LIB"
  },
  "footscray": {
    "originalParty": "GRN",
    "originalMargin": 31.2,
    "mp": "Elena Pereyra",
    "voters": 55100,
    "coalitionContest": "LIB"
  },
  "kororoit": {
    "originalParty": "LIB",
    "originalMargin": 12.4,
    "mp": "Jack Chakoma",
    "voters": 54200,
    "coalitionContest": "LIB"
  },
  "laverton": {
    "originalParty": "ALP",
    "originalMargin": 6.6,
    "mp": "Sarah Connolly",
    "voters": 53600,
    "coalitionContest": "LIB"
  },
  "st_albans": {
    "originalParty": "ALP",
    "originalMargin": 2,
    "mp": "Natalie Suleyman",
    "voters": 51400,
    "coalitionContest": "LIB"
  },
  "sydenham": {
    "originalParty": "LIB",
    "originalMargin": 24.8,
    "mp": "Nathalie Moussi",
    "voters": 54800,
    "coalitionContest": "LIB"
  },
  "tarneit": {
    "originalParty": "LIB",
    "originalMargin": 9.2,
    "mp": "Venkat Ram Upparlapalle",
    "voters": 55900,
    "coalitionContest": "LIB"
  },
  "williamstown": {
    "originalParty": "GRN",
    "originalMargin": 14,
    "mp": "Ben Hocking",
    "voters": 52300,
    "coalitionContest": "LIB"
  },
  "point_cook": {
    "originalParty": "LIB",
    "originalMargin": 11,
    "mp": "Raja Reddy",
    "voters": 53200,
    "coalitionContest": "LIB"
  },
  "werribee": {
    "originalParty": "LIB",
    "originalMargin": 15,
    "mp": "Reece Clark",
    "voters": 54600,
    "coalitionContest": "LIB"
  },
  "niddrie": {
    "originalParty": "LIB",
    "originalMargin": 27.4,
    "mp": "Samantha Byrne",
    "voters": 51800,
    "coalitionContest": "LIB"
  },
  "sunbury": {
    "originalParty": "LIB",
    "originalMargin": 22.8,
    "mp": "Simmone Cottom",
    "voters": 49800,
    "coalitionContest": "LIB"
  },
  "rowville": {
    "originalParty": "LIB",
    "originalMargin": 44.6,
    "mp": "Max Williams",
    "voters": 51900,
    "coalitionContest": "LIB"
  },
  "berwick": {
    "originalParty": "LIB",
    "originalMargin": 43,
    "mp": "Brad Battin",
    "voters": 53400,
    "coalitionContest": "LIB"
  },
  "carrum": {
    "originalParty": "LIB",
    "originalMargin": 21.2,
    "mp": "Jeff Shelley",
    "voters": 52600,
    "coalitionContest": "LIB"
  },
  "cranbourne": {
    "originalParty": "LIB",
    "originalMargin": 19.2,
    "mp": "Gino Tripodi",
    "voters": 55800,
    "coalitionContest": "LIB"
  },
  "dandenong": {
    "originalParty": "ALP",
    "originalMargin": 6.4,
    "mp": "Gabrielle Williams",
    "voters": 50400,
    "coalitionContest": "LIB"
  },
  "frankston": {
    "originalParty": "LIB",
    "originalMargin": 11.2,
    "mp": "Bree Ambry",
    "voters": 51200,
    "coalitionContest": "LIB"
  },
  "mordialloc": {
    "originalParty": "LIB",
    "originalMargin": 23.4,
    "mp": "Paul O'Halloran",
    "voters": 53100,
    "coalitionContest": "LIB"
  },
  "mulgrave": {
    "originalParty": "LIB",
    "originalMargin": 13.4,
    "mp": "Charles Tran",
    "voters": 53100,
    "coalitionContest": "LIB"
  },
  "narre_warren_n": {
    "originalParty": "LIB",
    "originalMargin": 16,
    "mp": "Shemane Nathanielsz",
    "voters": 52900,
    "coalitionContest": "LIB"
  },
  "narre_warren_s": {
    "originalParty": "LIB",
    "originalMargin": 4.8,
    "mp": "Norliah Peterson",
    "voters": 54100,
    "coalitionContest": "LIB"
  },
  "clarinda": {
    "originalParty": "LIB",
    "originalMargin": 6.8,
    "mp": "John Paganis",
    "voters": 52000,
    "coalitionContest": "LIB"
  },
  "benambra": {
    "originalParty": "LIB",
    "originalMargin": 0.2,
    "mp": "Steve Martin",
    "voters": 50100,
    "coalitionContest": "LIB"
  },
  "eildon": {
    "originalParty": "LIB",
    "originalMargin": 27,
    "mp": "Cindy Mcleish",
    "voters": 49200,
    "coalitionContest": "LIB"
  },
  "euroa": {
    "originalParty": "NAT",
    "originalMargin": 25.2,
    "mp": "Annabelle Cleeland",
    "voters": 49200,
    "coalitionContest": "NAT"
  },
  "mildura": {
    "originalParty": "NAT",
    "originalMargin": 14,
    "mp": "Jade Benham",
    "voters": 47800,
    "coalitionContest": "NAT"
  },
  "murray_plains": {
    "originalParty": "NAT",
    "originalMargin": 5,
    "mp": "Brett Hosking",
    "voters": 51300,
    "coalitionContest": "NAT"
  },
  "ovens_valley": {
    "originalParty": "NAT",
    "originalMargin": 27.4,
    "mp": "Tim Mccurdy",
    "voters": 49900,
    "coalitionContest": "NAT"
  },
  "shepparton": {
    "originalParty": "NAT",
    "originalMargin": 28.8,
    "mp": "Shane Sali",
    "voters": 50400,
    "coalitionContest": "NAT"
  },
  "bendigo_east": {
    "originalParty": "NAT",
    "originalMargin": 33.4,
    "mp": "Andrew Lethlean",
    "voters": 54500,
    "coalitionContest": "NAT"
  },
  "bendigo_west": {
    "originalParty": "NAT",
    "originalMargin": 9,
    "mp": "David Hutchings",
    "voters": 53900,
    "coalitionContest": "NAT"
  },
  "macedon": {
    "originalParty": "LIB",
    "originalMargin": 17.2,
    "mp": "Kate Kendall",
    "voters": 51800,
    "coalitionContest": "LIB"
  },
  "yan_yean": {
    "originalParty": "LIB",
    "originalMargin": 27.8,
    "mp": "Amanda Dow",
    "voters": 53200,
    "coalitionContest": "LIB"
  },
  "lowan": {
    "originalParty": "NAT",
    "originalMargin": 23,
    "mp": "Emma Kealy",
    "voters": 48200,
    "coalitionContest": "NAT"
  },
  "polwarth": {
    "originalParty": "LIB",
    "originalMargin": 26.8,
    "mp": "Richard Riordan",
    "voters": 51400,
    "coalitionContest": "LIB"
  },
  "sw_coast": {
    "originalParty": "LIB",
    "originalMargin": 32.8,
    "mp": "Roma Britnell",
    "voters": 52100,
    "coalitionContest": "LIB"
  },
  "eureka": {
    "originalParty": "ON",
    "originalMargin": 14.4,
    "mp": "Paul Ballinger",
    "voters": 53900,
    "coalitionContest": "LIB"
  },
  "wendouree": {
    "originalParty": "LIB",
    "originalMargin": 10,
    "mp": "Gav Ronan",
    "voters": 55400,
    "coalitionContest": "LIB"
  },
  "bellarine": {
    "originalParty": "LIB",
    "originalMargin": 18.4,
    "mp": "Callum Whitehead",
    "voters": 53800,
    "coalitionContest": "LIB"
  },
  "geelong": {
    "originalParty": "LIB",
    "originalMargin": 9.2,
    "mp": "Andy Pobjoy",
    "voters": 54200,
    "coalitionContest": "LIB"
  },
  "lara": {
    "originalParty": "ON",
    "originalMargin": 6,
    "mp": "Steven Spyros",
    "voters": 52700,
    "coalitionContest": "LIB"
  },
  "south_barwon": {
    "originalParty": "LIB",
    "originalMargin": 15.8,
    "mp": "Libby Pettit",
    "voters": 54600,
    "coalitionContest": "LIB"
  },
  "ripon": {
    "originalParty": "LIB",
    "originalMargin": 15.2,
    "mp": "Megan Read",
    "voters": 50100,
    "coalitionContest": "BOTH"
  },
  "melton": {
    "originalParty": "LIB",
    "originalMargin": 21.4,
    "mp": "Jarrod Bingham",
    "voters": 56200,
    "coalitionContest": "LIB"
  },
  "evelyn": {
    "originalParty": "LIB",
    "originalMargin": 39.4,
    "mp": "Bridget Vallence",
    "voters": 51900,
    "coalitionContest": "LIB"
  },
  "narracan": {
    "originalParty": "LIB",
    "originalMargin": 11.6,
    "mp": "Wayne Farnham",
    "voters": 53600,
    "coalitionContest": "LIB"
  },
  "nepean": {
    "originalParty": "LIB",
    "originalMargin": 34.4,
    "mp": "Anthony Marsh",
    "voters": 52800,
    "coalitionContest": "LIB"
  },
  "mornington": {
    "originalParty": "LIB",
    "originalMargin": 42.8,
    "mp": "Chris Crewther",
    "voters": 51200,
    "coalitionContest": "LIB"
  },
  "gippsland_east": {
    "originalParty": "NAT",
    "originalMargin": 18,
    "mp": "Gemma Rendell",
    "voters": 49400,
    "coalitionContest": "NAT"
  },
  "gippsland_south": {
    "originalParty": "NAT",
    "originalMargin": 23.4,
    "mp": "Danny O'Brien",
    "voters": 48700,
    "coalitionContest": "NAT"
  },
  "morwell": {
    "originalParty": "NAT",
    "originalMargin": 10.2,
    "mp": "Martin Cameron",
    "voters": 50800,
    "coalitionContest": "NAT"
  },
  "bass": {
    "originalParty": "LIB",
    "originalMargin": 25,
    "mp": "Rochelle Halstead",
    "voters": 54100,
    "coalitionContest": "LIB"
  },
  "hastings": {
    "originalParty": "LIB",
    "originalMargin": 29.8,
    "mp": "Frank Schiefler",
    "voters": 52900,
    "coalitionContest": "LIB"
  },
  "monbulk": {
    "originalParty": "LIB",
    "originalMargin": 7.8,
    "mp": "Clare Fitzmaurice",
    "voters": 51700,
    "coalitionContest": "LIB"
  },
  "pakenham": {
    "originalParty": "LIB",
    "originalMargin": 23.8,
    "mp": "Radmila Dyson",
    "voters": 53500,
    "coalitionContest": "LIB"
  }
};

export const PREFERENCE_DATA_2026: Record<string, ElectoratePreferenceData> = {
  "melbourne": {
    "electorateId": "melbourne",
    "name": "Melbourne",
    "region": "northern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 47176,
    "primaryVotes": {
      "ALP": 7733,
      "COALITION": 10390,
      "GRN": 17969,
      "VS": 5580,
      "ON": 3231,
      "OTH": 2273
    },
    "primaryPercentages": {
      "ALP": 16.4,
      "COALITION": 22,
      "GRN": 38.1,
      "VS": 11.8,
      "ON": 6.8,
      "OTH": 4.8
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 17.8,
        "toGreens": 82.2,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 7.7,
        "toCoalition": 5.6,
        "toGreens": 86.7,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "ON": {
        "toALP": 5.4,
        "toCoalition": 75.6,
        "toGreens": 10,
        "toVicSocialists": 9.1,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 19,
        "toCoalition": 17,
        "toGreens": 40.7,
        "toVicSocialists": 15.9,
        "toOneNation": 7.4,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 19,
      "toCoalition": 17,
      "toGreens": 40.7,
      "toVicSocialists": 15.9,
      "toOneNation": 7.4,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 15269,
      "coalition": 15269,
      "alpPercent": 32.4,
      "coalitionPercent": 32.4
    },
    "finalTwo": [
      {
        "name": "SANDELL, Ellen",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 31907,
        "pct": 67.6
      },
      {
        "name": "CAMILLO, Rafael",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 15269,
        "pct": 32.4
      }
    ],
    "candidates": [
      {
        "name": "Ellen Sandell",
        "rawName": "SANDELL, Ellen",
        "party": "The Greens",
        "group": "GRN",
        "votes": 17969,
        "pct": 38.09
      },
      {
        "name": "Rafael Camillo",
        "rawName": "CAMILLO, Rafael",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 10390,
        "pct": 22.02
      },
      {
        "name": "Davydd Griffiths",
        "rawName": "GRIFFITHS, Davydd",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 7733,
        "pct": 16.39
      },
      {
        "name": "Jordan Van Den Lamb",
        "rawName": "VAN DEN LAMB, Jordan",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 5580,
        "pct": 11.83
      },
      {
        "name": "Phillip Courtis",
        "rawName": "COURTIS, Phillip",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 3231,
        "pct": 6.85
      },
      {
        "name": "Naomi Jones",
        "rawName": "JONES, Naomi",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 780,
        "pct": 1.65
      },
      {
        "name": "Mohamed Yusuf",
        "rawName": "YUSUF, Mohamed",
        "party": "Independent",
        "group": "OTH",
        "votes": 611,
        "pct": 1.3
      },
      {
        "name": "Rowan Tuckfield",
        "rawName": "TUCKFIELD, Rowan",
        "party": "Independent",
        "group": "OTH",
        "votes": 518,
        "pct": 1.1
      },
      {
        "name": "Rob Mccathie",
        "rawName": "MCCATHIE, Rob",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 364,
        "pct": 0.77
      }
    ]
  },
  "brunswick": {
    "electorateId": "brunswick",
    "name": "Brunswick",
    "region": "northern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 48192,
    "primaryVotes": {
      "ALP": 7682,
      "COALITION": 6310,
      "GRN": 21312,
      "VS": 8645,
      "ON": 2383,
      "OTH": 1860
    },
    "primaryPercentages": {
      "ALP": 15.9,
      "COALITION": 13.1,
      "GRN": 44.2,
      "VS": 17.9,
      "ON": 4.9,
      "OTH": 3.9
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 10.7,
        "toGreens": 43.2,
        "toVicSocialists": 46,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 0,
        "toCoalition": 0,
        "toGreens": 62.6,
        "toVicSocialists": 37.4,
        "toOneNation": 0,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 10.7,
        "toCoalition": 6.5,
        "toGreens": 74.3,
        "toVicSocialists": 0,
        "toOneNation": 3.3,
        "toOther": 5.2
      },
      "ON": {
        "toALP": 5.8,
        "toCoalition": 77.4,
        "toGreens": 8.1,
        "toVicSocialists": 8.7,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 19.1,
        "toCoalition": 12.4,
        "toGreens": 38.2,
        "toVicSocialists": 23.9,
        "toOneNation": 6.5,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 19.1,
      "toCoalition": 12.4,
      "toGreens": 38.2,
      "toVicSocialists": 23.9,
      "toOneNation": 6.5,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 16572,
      "coalition": 16572,
      "alpPercent": 34.4,
      "coalitionPercent": 65.6
    },
    "finalTwo": [
      {
        "name": "PULFORD, Adam",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 31620,
        "pct": 65.6
      },
      {
        "name": "FARMER, Naomi",
        "party": "Victorian Socialists",
        "group": "VS",
        "code": "VS",
        "votes": 16572,
        "pct": 34.4
      }
    ],
    "candidates": [
      {
        "name": "Adam Pulford",
        "rawName": "PULFORD, Adam",
        "party": "The Greens",
        "group": "GRN",
        "votes": 21312,
        "pct": 44.22
      },
      {
        "name": "Naomi Farmer",
        "rawName": "FARMER, Naomi",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 8645,
        "pct": 17.94
      },
      {
        "name": "Gabe Steger",
        "rawName": "STEGER, Gabe",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 7682,
        "pct": 15.94
      },
      {
        "name": "John Margelis",
        "rawName": "MARGELIS, John",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 6310,
        "pct": 13.09
      },
      {
        "name": "Adam Helman",
        "rawName": "HELMAN, Adam",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 2383,
        "pct": 4.94
      },
      {
        "name": "India Rose",
        "rawName": "ROSE, India",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 850,
        "pct": 1.76
      },
      {
        "name": "Melissa Yuan",
        "rawName": "YUAN, Melissa",
        "party": "Independent",
        "group": "OTH",
        "votes": 761,
        "pct": 1.58
      },
      {
        "name": "Jack Amanatidis",
        "rawName": "AMANATIDIS, Jack",
        "party": "Independent",
        "group": "OTH",
        "votes": 249,
        "pct": 0.52
      }
    ]
  },
  "richmond": {
    "electorateId": "richmond",
    "name": "Richmond",
    "region": "northern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 41876,
    "primaryVotes": {
      "ALP": 7668,
      "COALITION": 9563,
      "GRN": 15981,
      "VS": 4318,
      "ON": 2532,
      "OTH": 1814
    },
    "primaryPercentages": {
      "ALP": 18.3,
      "COALITION": 22.8,
      "GRN": 38.2,
      "VS": 10.3,
      "ON": 6,
      "OTH": 4.3
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 17.5,
        "toGreens": 82.5,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 11.1,
        "toCoalition": 5.7,
        "toGreens": 83.2,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "ON": {
        "toALP": 4.5,
        "toCoalition": 81,
        "toGreens": 6.6,
        "toVicSocialists": 7.9,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 19.8,
        "toCoalition": 24.5,
        "toGreens": 30.6,
        "toVicSocialists": 14.7,
        "toOneNation": 10.4,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 19.8,
      "toCoalition": 24.5,
      "toGreens": 30.6,
      "toVicSocialists": 14.7,
      "toOneNation": 10.4,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 14006,
      "coalition": 14006,
      "alpPercent": 33.4,
      "coalitionPercent": 33.4
    },
    "finalTwo": [
      {
        "name": "de VIETRI, Gabrielle",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 27870,
        "pct": 66.6
      },
      {
        "name": "APONSO, Charles",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 14006,
        "pct": 33.4
      }
    ],
    "candidates": [
      {
        "name": "Gabrielle De Vietri",
        "rawName": "de VIETRI, Gabrielle",
        "party": "The Greens",
        "group": "GRN",
        "votes": 15981,
        "pct": 38.16
      },
      {
        "name": "Charles Aponso",
        "rawName": "APONSO, Charles",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 9563,
        "pct": 22.84
      },
      {
        "name": "Sarah Mckenzie",
        "rawName": "MCKENZIE, Sarah",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 7668,
        "pct": 18.31
      },
      {
        "name": "Chris Dite",
        "rawName": "DITE, Chris",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 4318,
        "pct": 10.31
      },
      {
        "name": "Harrison Rindfleish",
        "rawName": "RINDFLEISH, Harrison",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 2532,
        "pct": 6.05
      },
      {
        "name": "David Meyer",
        "rawName": "MEYER, David",
        "party": "Independent",
        "group": "OTH",
        "votes": 779,
        "pct": 1.86
      },
      {
        "name": "Jack Pead-Philipson",
        "rawName": "PEAD-PHILIPSON, Jack",
        "party": "Australian Democrats",
        "group": "OTH",
        "votes": 629,
        "pct": 1.5
      },
      {
        "name": "Christine Maynard",
        "rawName": "MAYNARD, Christine",
        "party": "Independent",
        "group": "OTH",
        "votes": 215,
        "pct": 0.51
      },
      {
        "name": "Bernadette Gray",
        "rawName": "GRAY, Bernadette",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 191,
        "pct": 0.46
      }
    ]
  },
  "northcote": {
    "electorateId": "northcote",
    "name": "Northcote",
    "region": "northern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 47228,
    "primaryVotes": {
      "ALP": 10885,
      "COALITION": 7503,
      "GRN": 17445,
      "VS": 6871,
      "ON": 2983,
      "OTH": 1541
    },
    "primaryPercentages": {
      "ALP": 23,
      "COALITION": 15.9,
      "GRN": 36.9,
      "VS": 14.5,
      "ON": 6.3,
      "OTH": 3.3
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 62.8,
        "toCoalition": 0,
        "toGreens": 37.2,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 7.9,
        "toCoalition": 6.5,
        "toGreens": 85.6,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "ON": {
        "toALP": 4.9,
        "toCoalition": 79.9,
        "toGreens": 6.1,
        "toVicSocialists": 9.1,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 12.6,
        "toCoalition": 18.6,
        "toGreens": 20.2,
        "toVicSocialists": 25.6,
        "toOneNation": 23.1,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 12.6,
      "toCoalition": 18.6,
      "toGreens": 20.2,
      "toVicSocialists": 25.6,
      "toOneNation": 23.1,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18718,
      "coalition": 18718,
      "alpPercent": 39.6,
      "coalitionPercent": 60.4
    },
    "finalTwo": [
      {
        "name": "GOME, Campbell",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 28510,
        "pct": 60.4
      },
      {
        "name": "THEOPHANOUS, Kat",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 18718,
        "pct": 39.6
      }
    ],
    "candidates": [
      {
        "name": "Campbell Gome",
        "rawName": "GOME, Campbell",
        "party": "The Greens",
        "group": "GRN",
        "votes": 17445,
        "pct": 36.94
      },
      {
        "name": "Kat Theophanous",
        "rawName": "THEOPHANOUS, Kat",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 10885,
        "pct": 23.05
      },
      {
        "name": "Lynda Awad",
        "rawName": "AWAD, Lynda",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 7503,
        "pct": 15.89
      },
      {
        "name": "Kath Larkin",
        "rawName": "LARKIN, Kath",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 6871,
        "pct": 14.55
      },
      {
        "name": "Christopher Bradbury",
        "rawName": "BRADBURY, Christopher",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 2983,
        "pct": 6.32
      },
      {
        "name": "Richard Cimbaro",
        "rawName": "CIMBARO, Richard",
        "party": "Family First",
        "group": "OTH",
        "votes": 440,
        "pct": 0.93
      },
      {
        "name": "Jim Penman",
        "rawName": "PENMAN, Jim",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 403,
        "pct": 0.85
      },
      {
        "name": "Ian Hillman",
        "rawName": "HILLMAN, Ian",
        "party": "Independent",
        "group": "OTH",
        "votes": 362,
        "pct": 0.77
      },
      {
        "name": "Clive Pilley",
        "rawName": "PILLEY, Clive",
        "party": "I'm Voting to Avoid the Fine",
        "group": "OTH",
        "votes": 168,
        "pct": 0.36
      },
      {
        "name": "Hannah Kafel",
        "rawName": "KAFEL, Hannah",
        "party": "Free Palestine",
        "group": "OTH",
        "votes": 168,
        "pct": 0.36
      }
    ]
  },
  "preston": {
    "electorateId": "preston",
    "name": "Preston",
    "region": "northern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 43846,
    "primaryVotes": {
      "ALP": 9960,
      "COALITION": 8833,
      "GRN": 9050,
      "VS": 6098,
      "ON": 5780,
      "OTH": 4125
    },
    "primaryPercentages": {
      "ALP": 22.7,
      "COALITION": 20.1,
      "GRN": 20.6,
      "VS": 13.9,
      "ON": 13.2,
      "OTH": 9.4
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 19.7,
        "toGreens": 80.3,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 8.3,
        "toCoalition": 6.6,
        "toGreens": 85.1,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "ON": {
        "toALP": 9.3,
        "toCoalition": 69.7,
        "toGreens": 9.3,
        "toVicSocialists": 11.7,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 12.6,
        "toCoalition": 23.8,
        "toGreens": 24.6,
        "toVicSocialists": 29.9,
        "toOneNation": 9.2,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 12.6,
      "toCoalition": 23.8,
      "toGreens": 24.6,
      "toVicSocialists": 29.9,
      "toOneNation": 9.2,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 16953,
      "coalition": 16953,
      "alpPercent": 38.7,
      "coalitionPercent": 38.7
    },
    "finalTwo": [
      {
        "name": "SANGARYA, Loki",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 26893,
        "pct": 61.3
      },
      {
        "name": "AL KATRANJI, Hamza",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 16953,
        "pct": 38.7
      }
    ],
    "candidates": [
      {
        "name": "Nathan Lambert",
        "rawName": "LAMBERT, Nathan",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 9960,
        "pct": 22.72
      },
      {
        "name": "Loki Sangarya",
        "rawName": "SANGARYA, Loki",
        "party": "The Greens",
        "group": "GRN",
        "votes": 9050,
        "pct": 20.64
      },
      {
        "name": "Hamza Al Katranji",
        "rawName": "AL KATRANJI, Hamza",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 8833,
        "pct": 20.15
      },
      {
        "name": "Serena Ashmore",
        "rawName": "ASHMORE, Serena",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 6098,
        "pct": 13.91
      },
      {
        "name": "Franco Guardiani",
        "rawName": "GUARDIANI, Franco",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 5780,
        "pct": 13.18
      },
      {
        "name": "Zheng Chin",
        "rawName": "CHIN, Zheng",
        "party": "Independent",
        "group": "OTH",
        "votes": 2228,
        "pct": 5.08
      },
      {
        "name": "Tim Date",
        "rawName": "DATE, Tim",
        "party": "I'm Voting to Avoid the Fine",
        "group": "OTH",
        "votes": 730,
        "pct": 1.66
      },
      {
        "name": "Julio Valencia",
        "rawName": "VALENCIA, Julio",
        "party": "Family First",
        "group": "OTH",
        "votes": 618,
        "pct": 1.41
      },
      {
        "name": "Mark Bryant",
        "rawName": "BRYANT, Mark",
        "party": "Free Palestine",
        "group": "OTH",
        "votes": 271,
        "pct": 0.62
      },
      {
        "name": "Simon Dower",
        "rawName": "DOWER, Simon",
        "party": "Climate Action Now",
        "group": "OTH",
        "votes": 156,
        "pct": 0.36
      },
      {
        "name": "William Fowles",
        "rawName": "FOWLES, William",
        "party": "Independent",
        "group": "OTH",
        "votes": 122,
        "pct": 0.28
      }
    ]
  },
  "pascoe_vale": {
    "electorateId": "pascoe_vale",
    "name": "Pascoe Vale",
    "region": "northern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44831,
    "primaryVotes": {
      "ALP": 10096,
      "COALITION": 8588,
      "GRN": 13223,
      "VS": 5172,
      "ON": 5649,
      "OTH": 2103
    },
    "primaryPercentages": {
      "ALP": 22.5,
      "COALITION": 19.2,
      "GRN": 29.5,
      "VS": 11.5,
      "ON": 12.6,
      "OTH": 4.7
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 16.6,
        "toGreens": 83.4,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 6.2,
        "toCoalition": 2.8,
        "toGreens": 89.9,
        "toVicSocialists": 0,
        "toOneNation": 1.1,
        "toOther": 0
      },
      "ON": {
        "toALP": 8.5,
        "toCoalition": 80,
        "toGreens": 11.4,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 21.7,
        "toCoalition": 10.6,
        "toGreens": 28.3,
        "toVicSocialists": 26.6,
        "toOneNation": 12.8,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 21.7,
      "toCoalition": 10.6,
      "toGreens": 28.3,
      "toVicSocialists": 26.6,
      "toOneNation": 12.8,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 15654,
      "coalition": 15654,
      "alpPercent": 34.9,
      "coalitionPercent": 34.9
    },
    "finalTwo": [
      {
        "name": "PANOPOULOS, Angelica",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 29177,
        "pct": 65.1
      },
      {
        "name": "TAGGAR, Rohit",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 15654,
        "pct": 34.9
      }
    ],
    "candidates": [
      {
        "name": "Angelica Panopoulos",
        "rawName": "PANOPOULOS, Angelica",
        "party": "The Greens",
        "group": "GRN",
        "votes": 13223,
        "pct": 29.5
      },
      {
        "name": "Anthony Cianflone",
        "rawName": "CIANFLONE, Anthony",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 10096,
        "pct": 22.52
      },
      {
        "name": "Rohit Taggar",
        "rawName": "TAGGAR, Rohit",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 8588,
        "pct": 19.16
      },
      {
        "name": "Rosemarie Pauline Ganci",
        "rawName": "GANCI, Rosemarie Pauline",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 5649,
        "pct": 12.6
      },
      {
        "name": "Yasemin Shamsili",
        "rawName": "SHAMSILI, Yasemin",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 5172,
        "pct": 11.54
      },
      {
        "name": "Jacob Andrewartha",
        "rawName": "ANDREWARTHA, Jacob",
        "party": "Socialist Alliance",
        "group": "OTH",
        "votes": 706,
        "pct": 1.57
      },
      {
        "name": "Amanda Hickey",
        "rawName": "HICKEY, Amanda",
        "party": "Free Palestine",
        "group": "OTH",
        "votes": 490,
        "pct": 1.09
      },
      {
        "name": "Kathrine Ashton",
        "rawName": "ASHTON, Kathrine",
        "party": "Family First",
        "group": "OTH",
        "votes": 430,
        "pct": 0.96
      },
      {
        "name": "Kerry Haupt",
        "rawName": "HAUPT, Kerry",
        "party": "I'm Voting to Avoid the Fine",
        "group": "OTH",
        "votes": 287,
        "pct": 0.64
      },
      {
        "name": "Stuart Lawrence",
        "rawName": "LAWRENCE, Stuart",
        "party": "Climate Action Now",
        "group": "OTH",
        "votes": 190,
        "pct": 0.42
      }
    ]
  },
  "broadmeadows": {
    "electorateId": "broadmeadows",
    "name": "Broadmeadows",
    "region": "northern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 39505,
    "primaryVotes": {
      "ALP": 9997,
      "COALITION": 7596,
      "GRN": 6957,
      "VS": 2881,
      "ON": 7073,
      "OTH": 5001
    },
    "primaryPercentages": {
      "ALP": 25.3,
      "COALITION": 19.2,
      "GRN": 17.6,
      "VS": 7.3,
      "ON": 17.9,
      "OTH": 12.7
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 25.4,
        "toGreens": 74.6,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 8.4,
        "toCoalition": 16.2,
        "toGreens": 72.8,
        "toVicSocialists": 0,
        "toOneNation": 2.6,
        "toOther": 0
      },
      "ON": {
        "toALP": 12.9,
        "toCoalition": 75.6,
        "toGreens": 11.5,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 13.1,
        "toCoalition": 7,
        "toGreens": 42.7,
        "toVicSocialists": 24.4,
        "toOneNation": 12.8,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 13.1,
      "toCoalition": 7,
      "toGreens": 42.7,
      "toVicSocialists": 24.4,
      "toOneNation": 12.8,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 17576,
      "coalition": 17576,
      "alpPercent": 44.5,
      "coalitionPercent": 44.5
    },
    "finalTwo": [
      {
        "name": "NASIM, Maryam",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 21929,
        "pct": 55.5
      },
      {
        "name": "DUZOVA, Baris",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 17576,
        "pct": 44.5
      }
    ],
    "candidates": [
      {
        "name": "Kathleen Matthews-Ward",
        "rawName": "MATTHEWS-WARD, Kathleen",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 9997,
        "pct": 25.31
      },
      {
        "name": "Baris Duzova",
        "rawName": "DUZOVA, Baris",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 7596,
        "pct": 19.23
      },
      {
        "name": "Ethan Keirs",
        "rawName": "KEIRS, Ethan",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 7073,
        "pct": 17.9
      },
      {
        "name": "Maryam Nasim",
        "rawName": "NASIM, Maryam",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6957,
        "pct": 17.61
      },
      {
        "name": "Mutullah Can Yolbulan",
        "rawName": "YOLBULAN, Mutullah Can",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 2881,
        "pct": 7.29
      },
      {
        "name": "Sue Bolton",
        "rawName": "BOLTON, Sue",
        "party": "Socialist Alliance",
        "group": "OTH",
        "votes": 2074,
        "pct": 5.25
      },
      {
        "name": "Mohamad Elmustapha",
        "rawName": "ELMUSTAPHA, Mohamad",
        "party": "Independent",
        "group": "OTH",
        "votes": 892,
        "pct": 2.26
      },
      {
        "name": "Russell Wilson",
        "rawName": "WILSON, Russell",
        "party": "Family First",
        "group": "OTH",
        "votes": 731,
        "pct": 1.85
      },
      {
        "name": "Mohamad El Youssef",
        "rawName": "EL YOUSSEF, Mohamad",
        "party": "Independent",
        "group": "OTH",
        "votes": 696,
        "pct": 1.76
      },
      {
        "name": "Rachel Unicomb",
        "rawName": "UNICOMB, Rachel",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 608,
        "pct": 1.54
      }
    ]
  },
  "thomastown": {
    "electorateId": "thomastown",
    "name": "Thomastown",
    "region": "northern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 47366,
    "primaryVotes": {
      "ALP": 12387,
      "COALITION": 13217,
      "GRN": 5104,
      "VS": 4611,
      "ON": 10043,
      "OTH": 2004
    },
    "primaryPercentages": {
      "ALP": 26.2,
      "COALITION": 27.9,
      "GRN": 10.8,
      "VS": 9.7,
      "ON": 21.2,
      "OTH": 4.2
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 75.8,
        "toCoalition": 16.4,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.9,
        "toOther": 0
      },
      "VS": {
        "toALP": 18.4,
        "toCoalition": 12.4,
        "toGreens": 62.2,
        "toVicSocialists": 0,
        "toOneNation": 7,
        "toOther": 0
      },
      "ON": {
        "toALP": 15.9,
        "toCoalition": 84.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 12.1,
        "toCoalition": 35.4,
        "toGreens": 14.5,
        "toVicSocialists": 12.5,
        "toOneNation": 25.4,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 12.1,
      "toCoalition": 35.4,
      "toGreens": 14.5,
      "toVicSocialists": 12.5,
      "toOneNation": 25.4,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 21739,
      "coalition": 25627,
      "alpPercent": 45.9,
      "coalitionPercent": 54.1
    },
    "finalTwo": [
      {
        "name": "STOJCEVSKI, Belinda",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 25627,
        "pct": 54.1
      },
      {
        "name": "HALFPENNY, Bronwyn",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 21739,
        "pct": 45.9
      }
    ],
    "candidates": [
      {
        "name": "Belinda Stojcevski",
        "rawName": "STOJCEVSKI, Belinda",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 13217,
        "pct": 27.9
      },
      {
        "name": "Bronwyn Halfpenny",
        "rawName": "HALFPENNY, Bronwyn",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 12387,
        "pct": 26.15
      },
      {
        "name": "Nadia Anthony",
        "rawName": "ANTHONY, Nadia",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10043,
        "pct": 21.2
      },
      {
        "name": "Gavin Trewella",
        "rawName": "TREWELLA, Gavin",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5104,
        "pct": 10.78
      },
      {
        "name": "Priya Reddy",
        "rawName": "REDDY, Priya",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 4611,
        "pct": 9.73
      },
      {
        "name": "Rob Rancie",
        "rawName": "RANCIE, Rob",
        "party": "Family First",
        "group": "OTH",
        "votes": 2004,
        "pct": 4.23
      }
    ]
  },
  "greenvale": {
    "electorateId": "greenvale",
    "name": "Greenvale",
    "region": "northern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 43081,
    "primaryVotes": {
      "ALP": 10084,
      "COALITION": 10697,
      "GRN": 4660,
      "VS": 2067,
      "ON": 10029,
      "OTH": 5544
    },
    "primaryPercentages": {
      "ALP": 23.4,
      "COALITION": 24.8,
      "GRN": 10.8,
      "VS": 4.8,
      "ON": 23.3,
      "OTH": 12.9
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 67.1,
        "toCoalition": 16.9,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 16,
        "toOther": 0
      },
      "VS": {
        "toALP": 11.8,
        "toCoalition": 5.2,
        "toGreens": 63.5,
        "toVicSocialists": 0,
        "toOneNation": 4.9,
        "toOther": 14.6
      },
      "ON": {
        "toALP": 12.5,
        "toCoalition": 87.5,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 16.5,
        "toCoalition": 15.7,
        "toGreens": 41.8,
        "toVicSocialists": 3.1,
        "toOneNation": 14.3,
        "toOther": 8.6
      }
    },
    "minorOtherFlow": {
      "toALP": 16.5,
      "toCoalition": 21.6,
      "toGreens": 13.9,
      "toVicSocialists": 6.8,
      "toOneNation": 22,
      "toOther": 19.1
    },
    "topOtherFlow": {
      "toALP": 16.4,
      "toCoalition": 10.9,
      "toGreens": 64.7,
      "toVicSocialists": 0,
      "toOneNation": 8,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18863,
      "coalition": 24218,
      "alpPercent": 43.8,
      "coalitionPercent": 56.2
    },
    "finalTwo": [
      {
        "name": "OVEREND, Jim",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 24218,
        "pct": 56.2
      },
      {
        "name": "WALTERS, Iwan",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 18863,
        "pct": 43.8
      }
    ],
    "candidates": [
      {
        "name": "Jim Overend",
        "rawName": "OVEREND, Jim",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 10697,
        "pct": 24.83
      },
      {
        "name": "Iwan Walters",
        "rawName": "WALTERS, Iwan",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 10084,
        "pct": 23.41
      },
      {
        "name": "Chris Moore",
        "rawName": "MOORE, Chris",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10029,
        "pct": 23.28
      },
      {
        "name": "Declan Mcginness",
        "rawName": "MCGINNESS, Declan",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4660,
        "pct": 10.82
      },
      {
        "name": "Hassan Said",
        "rawName": "SAID, Hassan",
        "party": "Independent",
        "group": "OTH",
        "votes": 2652,
        "pct": 6.16
      },
      {
        "name": "Kirill Smelov",
        "rawName": "SMELOV, Kirill",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 2067,
        "pct": 4.8
      },
      {
        "name": "Mazen Yohanna",
        "rawName": "YOHANNA, Mazen",
        "party": "Citizens Party",
        "group": "OTH",
        "votes": 1016,
        "pct": 2.36
      },
      {
        "name": "Michael Titheridge",
        "rawName": "TITHERIDGE, Michael",
        "party": "Family First",
        "group": "OTH",
        "votes": 783,
        "pct": 1.82
      },
      {
        "name": "Yehya Zoughaib",
        "rawName": "ZOUGHAIB, Yehya",
        "party": "Independent",
        "group": "OTH",
        "votes": 614,
        "pct": 1.43
      },
      {
        "name": "Rosanna Furina",
        "rawName": "FURINA, Rosanna",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 479,
        "pct": 1.11
      }
    ]
  },
  "essendon": {
    "electorateId": "essendon",
    "name": "Essendon",
    "region": "northern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 46486,
    "primaryVotes": {
      "ALP": 8490,
      "COALITION": 13916,
      "GRN": 7914,
      "VS": 3727,
      "ON": 5616,
      "OTH": 6823
    },
    "primaryPercentages": {
      "ALP": 18.3,
      "COALITION": 29.9,
      "GRN": 17,
      "VS": 8,
      "ON": 12.1,
      "OTH": 14.7
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 18.3,
        "toGreens": 81.7,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 7.2,
        "toCoalition": 1.2,
        "toGreens": 85.2,
        "toVicSocialists": 0,
        "toOneNation": 1.1,
        "toOther": 5.4
      },
      "ON": {
        "toALP": 5.3,
        "toCoalition": 84.9,
        "toGreens": 9.8,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 15.8,
        "toCoalition": 34,
        "toGreens": 26.4,
        "toVicSocialists": 1.9,
        "toOneNation": 10.3,
        "toOther": 11.7
      }
    },
    "minorOtherFlow": {
      "toALP": 17.5,
      "toCoalition": 12.4,
      "toGreens": 21.3,
      "toVicSocialists": 5.8,
      "toOneNation": 6.7,
      "toOther": 36.3
    },
    "topOtherFlow": {
      "toALP": 14.9,
      "toCoalition": 44.2,
      "toGreens": 28.8,
      "toVicSocialists": 0,
      "toOneNation": 12,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 22429,
      "coalition": 24057,
      "alpPercent": 48.2,
      "coalitionPercent": 51.8
    },
    "finalTwo": [
      {
        "name": "LE DEUX, Tommy",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 24057,
        "pct": 51.8
      },
      {
        "name": "WILLIAMS, James",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 22429,
        "pct": 48.2
      }
    ],
    "candidates": [
      {
        "name": "Tommy Le Deux",
        "rawName": "LE DEUX, Tommy",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 13916,
        "pct": 29.94
      },
      {
        "name": "Kat Theodosis",
        "rawName": "THEODOSIS, Kat",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 8490,
        "pct": 18.26
      },
      {
        "name": "James Williams",
        "rawName": "WILLIAMS, James",
        "party": "The Greens",
        "group": "GRN",
        "votes": 7914,
        "pct": 17.02
      },
      {
        "name": "John Barnes",
        "rawName": "BARNES, John",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 5616,
        "pct": 12.08
      },
      {
        "name": "Oscar Yildiz",
        "rawName": "YILDIZ, Oscar",
        "party": "Independent",
        "group": "OTH",
        "votes": 4266,
        "pct": 9.18
      },
      {
        "name": "Michal Kedem",
        "rawName": "KEDEM, Michal",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 3727,
        "pct": 8.02
      },
      {
        "name": "Ava Adams",
        "rawName": "ADAMS, Ava",
        "party": "Independent",
        "group": "OTH",
        "votes": 2295,
        "pct": 4.94
      },
      {
        "name": "Anab Mohamud",
        "rawName": "MOHAMUD, Anab",
        "party": "Independent",
        "group": "OTH",
        "votes": 262,
        "pct": 0.56
      }
    ]
  },
  "kalkallo": {
    "electorateId": "kalkallo",
    "name": "Kalkallo",
    "region": "northern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 57286,
    "primaryVotes": {
      "ALP": 12179,
      "COALITION": 18602,
      "GRN": 6079,
      "VS": 2476,
      "ON": 14050,
      "OTH": 3900
    },
    "primaryPercentages": {
      "ALP": 21.3,
      "COALITION": 32.5,
      "GRN": 10.6,
      "VS": 4.3,
      "ON": 24.5,
      "OTH": 6.8
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 66.8,
        "toCoalition": 22.2,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 11,
        "toOther": 0
      },
      "VS": {
        "toALP": 16.8,
        "toCoalition": 10.1,
        "toGreens": 65.7,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 0
      },
      "ON": {
        "toALP": 15.4,
        "toCoalition": 84.6,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 14.9,
        "toCoalition": 16.6,
        "toGreens": 36.2,
        "toVicSocialists": 13.9,
        "toOneNation": 18.5,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 14.9,
      "toCoalition": 16.6,
      "toGreens": 36.2,
      "toVicSocialists": 13.9,
      "toOneNation": 18.5,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 22071,
      "coalition": 35215,
      "alpPercent": 38.5,
      "coalitionPercent": 61.5
    },
    "finalTwo": [
      {
        "name": "DADISHO, Eddie",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 35215,
        "pct": 61.5
      },
      {
        "name": "SPENCE, Ros",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 22071,
        "pct": 38.5
      }
    ],
    "candidates": [
      {
        "name": "Eddie Dadisho",
        "rawName": "DADISHO, Eddie",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 18602,
        "pct": 32.47
      },
      {
        "name": "Troy Steans",
        "rawName": "STEANS, Troy",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 14050,
        "pct": 24.53
      },
      {
        "name": "Ros Spence",
        "rawName": "SPENCE, Ros",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 12179,
        "pct": 21.26
      },
      {
        "name": "Payal Tiwari",
        "rawName": "TIWARI, Payal",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6079,
        "pct": 10.61
      },
      {
        "name": "Courtney Millett",
        "rawName": "MILLETT, Courtney",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 2476,
        "pct": 4.32
      },
      {
        "name": "Rebeca Islam",
        "rawName": "ISLAM, Rebeca",
        "party": "Independent",
        "group": "OTH",
        "votes": 1579,
        "pct": 2.76
      },
      {
        "name": "Jeanette Dobson",
        "rawName": "DOBSON, Jeanette",
        "party": "Family First",
        "group": "OTH",
        "votes": 1530,
        "pct": 2.67
      },
      {
        "name": "Matthew Lynch",
        "rawName": "LYNCH, Matthew",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 791,
        "pct": 1.38
      }
    ]
  },
  "bulleen": {
    "electorateId": "bulleen",
    "name": "Bulleen",
    "region": "eastern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44499,
    "primaryVotes": {
      "ALP": 6538,
      "COALITION": 23852,
      "GRN": 5456,
      "VS": 1058,
      "ON": 5606,
      "OTH": 1989
    },
    "primaryPercentages": {
      "ALP": 14.7,
      "COALITION": 53.6,
      "GRN": 12.3,
      "VS": 2.4,
      "ON": 12.6,
      "OTH": 4.5
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 23.7,
        "toGreens": 76.3,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 11.1,
        "toCoalition": 9.4,
        "toGreens": 65.8,
        "toVicSocialists": 0,
        "toOneNation": 3.2,
        "toOther": 10.5
      },
      "ON": {
        "toALP": 5.2,
        "toCoalition": 85.2,
        "toGreens": 9.6,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 12.7,
        "toCoalition": 28,
        "toGreens": 41.8,
        "toVicSocialists": 3.8,
        "toOneNation": 13.7,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 12.7,
      "toCoalition": 28,
      "toGreens": 41.8,
      "toVicSocialists": 3.8,
      "toOneNation": 13.7,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 13179,
      "coalition": 31320,
      "alpPercent": 29.6,
      "coalitionPercent": 70.4
    },
    "finalTwo": [
      {
        "name": "GUY, Matthew",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 31320,
        "pct": 70.4
      },
      {
        "name": "LIGHTBODY, Tomas",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 13179,
        "pct": 29.6
      }
    ],
    "candidates": [
      {
        "name": "Matthew Guy",
        "rawName": "GUY, Matthew",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 23852,
        "pct": 53.6
      },
      {
        "name": "Tim Dale",
        "rawName": "DALE, Tim",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 6538,
        "pct": 14.69
      },
      {
        "name": "Mahdi Athari",
        "rawName": "ATHARI, Mahdi",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 5606,
        "pct": 12.6
      },
      {
        "name": "Tomas Lightbody",
        "rawName": "LIGHTBODY, Tomas",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5456,
        "pct": 12.26
      },
      {
        "name": "Dimitrios Tafidis",
        "rawName": "TAFIDIS, Dimitrios",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1058,
        "pct": 2.38
      },
      {
        "name": "Greg Rublee",
        "rawName": "RUBLEE, Greg",
        "party": "Independent",
        "group": "OTH",
        "votes": 927,
        "pct": 2.08
      },
      {
        "name": "Bradley Harvey",
        "rawName": "HARVEY, Bradley",
        "party": "Family First",
        "group": "OTH",
        "votes": 656,
        "pct": 1.47
      },
      {
        "name": "Amanda Paliouras",
        "rawName": "PALIOURAS, Amanda",
        "party": "Independent",
        "group": "OTH",
        "votes": 406,
        "pct": 0.91
      }
    ]
  },
  "croydon": {
    "electorateId": "croydon",
    "name": "Croydon",
    "region": "eastern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 49151,
    "primaryVotes": {
      "ALP": 7697,
      "COALITION": 19681,
      "GRN": 7494,
      "VS": 1464,
      "ON": 9108,
      "OTH": 3707
    },
    "primaryPercentages": {
      "ALP": 15.7,
      "COALITION": 40,
      "GRN": 15.2,
      "VS": 3,
      "ON": 18.5,
      "OTH": 7.5
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 26.2,
        "toGreens": 63,
        "toVicSocialists": 0,
        "toOneNation": 10.8,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 6.4,
        "toCoalition": 4.6,
        "toGreens": 70.8,
        "toVicSocialists": 0,
        "toOneNation": 2.7,
        "toOther": 15.5
      },
      "ON": {
        "toALP": 0,
        "toCoalition": 79.6,
        "toGreens": 20.4,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 17,
        "toCoalition": 24.3,
        "toGreens": 32.4,
        "toVicSocialists": 2.3,
        "toOneNation": 19.4,
        "toOther": 4.6
      }
    },
    "minorOtherFlow": {
      "toALP": 7.3,
      "toCoalition": 29,
      "toGreens": 10.9,
      "toVicSocialists": 5.6,
      "toOneNation": 35.9,
      "toOther": 11.3
    },
    "topOtherFlow": {
      "toALP": 23.6,
      "toCoalition": 21.1,
      "toGreens": 47.2,
      "toVicSocialists": 0,
      "toOneNation": 8.1,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 17511,
      "coalition": 31640,
      "alpPercent": 35.6,
      "coalitionPercent": 64.4
    },
    "finalTwo": [
      {
        "name": "WOOLDRIDGE, Toby",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 31640,
        "pct": 64.4
      },
      {
        "name": "FERNANDO, Lini",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 17511,
        "pct": 35.6
      }
    ],
    "candidates": [
      {
        "name": "Toby Wooldridge",
        "rawName": "WOOLDRIDGE, Toby",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 19681,
        "pct": 40.04
      },
      {
        "name": "Glenn Brindley",
        "rawName": "BRINDLEY, Glenn",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 9108,
        "pct": 18.53
      },
      {
        "name": "Richard Farr",
        "rawName": "FARR, Richard",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 7697,
        "pct": 15.66
      },
      {
        "name": "Lini Fernando",
        "rawName": "FERNANDO, Lini",
        "party": "The Greens",
        "group": "GRN",
        "votes": 7494,
        "pct": 15.25
      },
      {
        "name": "David Vanderwolf",
        "rawName": "VANDERWOLF, David",
        "party": "Independent",
        "group": "OTH",
        "votes": 2025,
        "pct": 4.12
      },
      {
        "name": "Beth Grimshaw",
        "rawName": "GRIMSHAW, Beth",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1464,
        "pct": 2.98
      },
      {
        "name": "Nofoao Thomas",
        "rawName": "THOMAS, Nofoao",
        "party": "Family First",
        "group": "OTH",
        "votes": 1222,
        "pct": 2.49
      },
      {
        "name": "Nathan Schwab",
        "rawName": "SCHWAB, Nathan",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 460,
        "pct": 0.94
      }
    ]
  },
  "warrandyte": {
    "electorateId": "warrandyte",
    "name": "Warrandyte",
    "region": "eastern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 47413,
    "primaryVotes": {
      "ALP": 6588,
      "COALITION": 26146,
      "GRN": 6539,
      "VS": 1500,
      "ON": 6207,
      "OTH": 433
    },
    "primaryPercentages": {
      "ALP": 13.9,
      "COALITION": 55.1,
      "GRN": 13.8,
      "VS": 3.2,
      "ON": 13.1,
      "OTH": 0.9
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 24.3,
        "toGreens": 75.7,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 10.6,
        "toCoalition": 13.2,
        "toGreens": 73.4,
        "toVicSocialists": 0,
        "toOneNation": 2.8,
        "toOther": 0
      },
      "ON": {
        "toALP": 3.9,
        "toCoalition": 86,
        "toGreens": 10.1,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 6.2,
        "toCoalition": 35.6,
        "toGreens": 15.2,
        "toVicSocialists": 11.8,
        "toOneNation": 31.2,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 6.2,
      "toCoalition": 35.6,
      "toGreens": 15.2,
      "toVicSocialists": 11.8,
      "toOneNation": 31.2,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 13708,
      "coalition": 33705,
      "alpPercent": 28.9,
      "coalitionPercent": 71.1
    },
    "finalTwo": [
      {
        "name": "WERNER, Nicole",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 33705,
        "pct": 71.1
      },
      {
        "name": "MURADIAN, Vanessa",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 13708,
        "pct": 28.9
      }
    ],
    "candidates": [
      {
        "name": "Nicole Werner",
        "rawName": "WERNER, Nicole",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 26146,
        "pct": 55.15
      },
      {
        "name": "Rebecca Paterson",
        "rawName": "PATERSON, Rebecca",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 6588,
        "pct": 13.89
      },
      {
        "name": "Vanessa Muradian",
        "rawName": "MURADIAN, Vanessa",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6539,
        "pct": 13.79
      },
      {
        "name": "Mark Burnside",
        "rawName": "BURNSIDE, Mark",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 6207,
        "pct": 13.09
      },
      {
        "name": "John Stanley",
        "rawName": "STANLEY, John",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1500,
        "pct": 3.16
      },
      {
        "name": "Caleb Schwab",
        "rawName": "SCHWAB, Caleb",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 433,
        "pct": 0.91
      }
    ]
  },
  "box_hill": {
    "electorateId": "box_hill",
    "name": "Box Hill",
    "region": "eastern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 47031,
    "primaryVotes": {
      "ALP": 9877,
      "COALITION": 20375,
      "GRN": 8083,
      "VS": 1455,
      "ON": 3971,
      "OTH": 3270
    },
    "primaryPercentages": {
      "ALP": 21,
      "COALITION": 43.3,
      "GRN": 17.2,
      "VS": 3.1,
      "ON": 8.4,
      "OTH": 7
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 20.5,
        "toGreens": 79.5,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 9.5,
        "toCoalition": 2.8,
        "toGreens": 70.8,
        "toVicSocialists": 0,
        "toOneNation": 1.1,
        "toOther": 15.9
      },
      "ON": {
        "toALP": 5.3,
        "toCoalition": 84.1,
        "toGreens": 10.5,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 16.1,
        "toCoalition": 17.8,
        "toGreens": 47.6,
        "toVicSocialists": 1.9,
        "toOneNation": 12.7,
        "toOther": 3.9
      }
    },
    "minorOtherFlow": {
      "toALP": 16.6,
      "toCoalition": 26,
      "toGreens": 12.4,
      "toVicSocialists": 5.7,
      "toOneNation": 27.2,
      "toOther": 12.1
    },
    "topOtherFlow": {
      "toALP": 15.8,
      "toCoalition": 13.8,
      "toGreens": 64.7,
      "toVicSocialists": 0,
      "toOneNation": 5.7,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 19989,
      "coalition": 27042,
      "alpPercent": 42.5,
      "coalitionPercent": 57.5
    },
    "finalTwo": [
      {
        "name": "HOUGUET, Sally",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 27042,
        "pct": 57.5
      },
      {
        "name": "QIN, Aaron",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 19989,
        "pct": 42.5
      }
    ],
    "candidates": [
      {
        "name": "Sally Houguet",
        "rawName": "HOUGUET, Sally",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 20375,
        "pct": 43.32
      },
      {
        "name": "Paul Hamer",
        "rawName": "HAMER, Paul",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 9877,
        "pct": 21
      },
      {
        "name": "Aaron Qin",
        "rawName": "QIN, Aaron",
        "party": "The Greens",
        "group": "GRN",
        "votes": 8083,
        "pct": 17.19
      },
      {
        "name": "Jamie Baker",
        "rawName": "BAKER, Jamie",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 3971,
        "pct": 8.44
      },
      {
        "name": "Heena Cheung",
        "rawName": "CHEUNG, Heena",
        "party": "Independent",
        "group": "OTH",
        "votes": 2077,
        "pct": 4.42
      },
      {
        "name": "Saravina Afaj",
        "rawName": "AFAJ, Saravina",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1455,
        "pct": 3.09
      },
      {
        "name": "Peter Fagg",
        "rawName": "FAGG, Peter",
        "party": "Family First",
        "group": "OTH",
        "votes": 838,
        "pct": 1.78
      },
      {
        "name": "Sue-Ellen Mcgrath",
        "rawName": "McGRATH, Sue-Ellen",
        "party": "Labour DLP",
        "group": "OTH",
        "votes": 355,
        "pct": 0.75
      }
    ]
  },
  "ringwood": {
    "electorateId": "ringwood",
    "name": "Ringwood",
    "region": "eastern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 48984,
    "primaryVotes": {
      "ALP": 8838,
      "COALITION": 20016,
      "GRN": 8061,
      "VS": 1723,
      "ON": 5430,
      "OTH": 4916
    },
    "primaryPercentages": {
      "ALP": 18,
      "COALITION": 40.9,
      "GRN": 16.5,
      "VS": 3.5,
      "ON": 11.1,
      "OTH": 10
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 24.8,
        "toGreens": 75.2,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 6.7,
        "toCoalition": 2.8,
        "toGreens": 77.6,
        "toVicSocialists": 0,
        "toOneNation": 2.8,
        "toOther": 10.1
      },
      "ON": {
        "toALP": 4.7,
        "toCoalition": 82.4,
        "toGreens": 12.9,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 17.9,
        "toCoalition": 23.4,
        "toGreens": 39.2,
        "toVicSocialists": 3,
        "toOneNation": 11.9,
        "toOther": 4.6
      }
    },
    "minorOtherFlow": {
      "toALP": 11.6,
      "toCoalition": 21,
      "toGreens": 21.5,
      "toVicSocialists": 8.7,
      "toOneNation": 24.2,
      "toOther": 13
    },
    "topOtherFlow": {
      "toALP": 21.3,
      "toCoalition": 24.7,
      "toGreens": 48.7,
      "toVicSocialists": 0,
      "toOneNation": 5.2,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 20087,
      "coalition": 28897,
      "alpPercent": 41,
      "coalitionPercent": 59
    },
    "finalTwo": [
      {
        "name": "McGOWAN, Nick",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 28897,
        "pct": 59
      },
      {
        "name": "MILLS, Amy",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 20087,
        "pct": 41
      }
    ],
    "candidates": [
      {
        "name": "Nick Mcgowan",
        "rawName": "McGOWAN, Nick",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 20016,
        "pct": 40.86
      },
      {
        "name": "Rachel Halse",
        "rawName": "HALSE, Rachel",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 8838,
        "pct": 18.04
      },
      {
        "name": "Amy Mills",
        "rawName": "MILLS, Amy",
        "party": "The Greens",
        "group": "GRN",
        "votes": 8061,
        "pct": 16.46
      },
      {
        "name": "John O'Connor",
        "rawName": "O'CONNOR, John",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 5430,
        "pct": 11.09
      },
      {
        "name": "Prue Cutts",
        "rawName": "CUTTS, Prue",
        "party": "Independent",
        "group": "OTH",
        "votes": 3038,
        "pct": 6.2
      },
      {
        "name": "Jack Gardner",
        "rawName": "GARDNER, Jack",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1723,
        "pct": 3.52
      },
      {
        "name": "Elaine Huang",
        "rawName": "HUANG, Elaine",
        "party": "Family First",
        "group": "OTH",
        "votes": 980,
        "pct": 2
      },
      {
        "name": "Lyndon Walker",
        "rawName": "WALKER, Lyndon",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 639,
        "pct": 1.3
      },
      {
        "name": "Christopher William Norton",
        "rawName": "NORTON, Christopher William",
        "party": "Labour DLP",
        "group": "OTH",
        "votes": 259,
        "pct": 0.53
      }
    ]
  },
  "bayswater": {
    "electorateId": "bayswater",
    "name": "Bayswater",
    "region": "eastern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44944,
    "primaryVotes": {
      "ALP": 8306,
      "COALITION": 17049,
      "GRN": 6655,
      "VS": 1585,
      "ON": 9100,
      "OTH": 2249
    },
    "primaryPercentages": {
      "ALP": 18.5,
      "COALITION": 37.9,
      "GRN": 14.8,
      "VS": 3.5,
      "ON": 20.2,
      "OTH": 5
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 76.7,
        "toCoalition": 16.9,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 6.4,
        "toOther": 0
      },
      "VS": {
        "toALP": 9,
        "toCoalition": 10.3,
        "toGreens": 74.7,
        "toVicSocialists": 0,
        "toOneNation": 6.1,
        "toOther": 0
      },
      "ON": {
        "toALP": 13.7,
        "toCoalition": 86.3,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 13.3,
        "toCoalition": 24.1,
        "toGreens": 18.2,
        "toVicSocialists": 18.1,
        "toOneNation": 26.3,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 13.3,
      "toCoalition": 24.1,
      "toGreens": 18.2,
      "toVicSocialists": 18.1,
      "toOneNation": 26.3,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 16760,
      "coalition": 28184,
      "alpPercent": 37.3,
      "coalitionPercent": 62.7
    },
    "finalTwo": [
      {
        "name": "KITCHEN, David",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 28184,
        "pct": 62.7
      },
      {
        "name": "BUXTON, Julie",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 16760,
        "pct": 37.3
      }
    ],
    "candidates": [
      {
        "name": "David Kitchen",
        "rawName": "KITCHEN, David",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 17049,
        "pct": 37.93
      },
      {
        "name": "Kayte Bleakney",
        "rawName": "BLEAKNEY, Kayte",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 9100,
        "pct": 20.25
      },
      {
        "name": "Julie Buxton",
        "rawName": "BUXTON, Julie",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 8306,
        "pct": 18.48
      },
      {
        "name": "Jess Kennedy",
        "rawName": "KENNEDY, Jess",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6655,
        "pct": 14.81
      },
      {
        "name": "Alec Ferguson",
        "rawName": "FERGUSON, Alec",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1585,
        "pct": 3.53
      },
      {
        "name": "Gary Coombes",
        "rawName": "COOMBES, Gary",
        "party": "Family First",
        "group": "OTH",
        "votes": 1289,
        "pct": 2.87
      },
      {
        "name": "Mathew Clarke",
        "rawName": "CLARKE, Mathew",
        "party": "Independent",
        "group": "OTH",
        "votes": 671,
        "pct": 1.49
      },
      {
        "name": "Naomi Hubbard",
        "rawName": "HUBBARD, Naomi",
        "party": "Labour DLP",
        "group": "OTH",
        "votes": 289,
        "pct": 0.64
      }
    ]
  },
  "glen_waverley": {
    "electorateId": "glen_waverley",
    "name": "Glen Waverley",
    "region": "eastern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44959,
    "primaryVotes": {
      "ALP": 10219,
      "COALITION": 21981,
      "GRN": 5728,
      "VS": 1137,
      "ON": 4522,
      "OTH": 1372
    },
    "primaryPercentages": {
      "ALP": 22.7,
      "COALITION": 48.9,
      "GRN": 12.7,
      "VS": 2.5,
      "ON": 10.1,
      "OTH": 3.1
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 73.9,
        "toCoalition": 26.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "VS": {
        "toALP": 13.1,
        "toCoalition": 6.4,
        "toGreens": 74.5,
        "toVicSocialists": 0,
        "toOneNation": 5.9,
        "toOther": 0
      },
      "ON": {
        "toALP": 5.1,
        "toCoalition": 83.8,
        "toGreens": 11.1,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 15.3,
        "toCoalition": 26.2,
        "toGreens": 19.7,
        "toVicSocialists": 10.9,
        "toOneNation": 27.9,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 15.3,
      "toCoalition": 26.2,
      "toGreens": 19.7,
      "toVicSocialists": 10.9,
      "toOneNation": 27.9,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 16405,
      "coalition": 28554,
      "alpPercent": 36.5,
      "coalitionPercent": 63.5
    },
    "finalTwo": [
      {
        "name": "SUN, Jacky",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 28554,
        "pct": 63.5
      },
      {
        "name": "MULLAHY, John",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 16405,
        "pct": 36.5
      }
    ],
    "candidates": [
      {
        "name": "Jacky Sun",
        "rawName": "SUN, Jacky",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 21981,
        "pct": 48.89
      },
      {
        "name": "John Mullahy",
        "rawName": "MULLAHY, John",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 10219,
        "pct": 22.73
      },
      {
        "name": "Toyo White",
        "rawName": "WHITE, Toyo",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5728,
        "pct": 12.74
      },
      {
        "name": "Brad Cox",
        "rawName": "COX, Brad",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 4522,
        "pct": 10.06
      },
      {
        "name": "Nicholas Siow",
        "rawName": "SIOW, Nicholas",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1137,
        "pct": 2.53
      },
      {
        "name": "Anna Dobie",
        "rawName": "DOBIE, Anna",
        "party": "Family First",
        "group": "OTH",
        "votes": 876,
        "pct": 1.95
      },
      {
        "name": "Segar Nadarajah",
        "rawName": "NADARAJAH, Segar",
        "party": "Labour DLP",
        "group": "OTH",
        "votes": 496,
        "pct": 1.1
      }
    ]
  },
  "eltham": {
    "electorateId": "eltham",
    "name": "Eltham",
    "region": "eastern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 46131,
    "primaryVotes": {
      "ALP": 9723,
      "COALITION": 18059,
      "GRN": 7881,
      "VS": 1828,
      "ON": 7471,
      "OTH": 1169
    },
    "primaryPercentages": {
      "ALP": 21.1,
      "COALITION": 39.1,
      "GRN": 17.1,
      "VS": 4,
      "ON": 16.2,
      "OTH": 2.5
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 15.8,
        "toGreens": 84.2,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 9.3,
        "toCoalition": 8.2,
        "toGreens": 80.2,
        "toVicSocialists": 0,
        "toOneNation": 2.4,
        "toOther": 0
      },
      "ON": {
        "toALP": 4.4,
        "toCoalition": 87.3,
        "toGreens": 8.2,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 11.6,
        "toCoalition": 17.7,
        "toGreens": 38.5,
        "toVicSocialists": 16.5,
        "toOneNation": 15.7,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 11.6,
      "toCoalition": 17.7,
      "toGreens": 38.5,
      "toVicSocialists": 16.5,
      "toOneNation": 15.7,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 19335,
      "coalition": 26796,
      "alpPercent": 41.9,
      "coalitionPercent": 58.1
    },
    "finalTwo": [
      {
        "name": "BYRNES, Paul",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 26796,
        "pct": 58.1
      },
      {
        "name": "BUSBRIDGE, Rachel",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 19335,
        "pct": 41.9
      }
    ],
    "candidates": [
      {
        "name": "Paul Byrnes",
        "rawName": "BYRNES, Paul",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 18059,
        "pct": 39.15
      },
      {
        "name": "Vicki Ward",
        "rawName": "WARD, Vicki",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 9723,
        "pct": 21.08
      },
      {
        "name": "Rachel Busbridge",
        "rawName": "BUSBRIDGE, Rachel",
        "party": "The Greens",
        "group": "GRN",
        "votes": 7881,
        "pct": 17.08
      },
      {
        "name": "Jessie Weatherley",
        "rawName": "WEATHERLEY, Jessie",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 7471,
        "pct": 16.2
      },
      {
        "name": "Maeve Riches",
        "rawName": "RICHES, Maeve",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1828,
        "pct": 3.96
      },
      {
        "name": "Louise Brooksby",
        "rawName": "BROOKSBY, Louise",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 880,
        "pct": 1.91
      },
      {
        "name": "Steven Marasea",
        "rawName": "MARASEA, Steven",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 289,
        "pct": 0.63
      }
    ]
  },
  "ivanhoe": {
    "electorateId": "ivanhoe",
    "name": "Ivanhoe",
    "region": "eastern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 43632,
    "primaryVotes": {
      "ALP": 9206,
      "COALITION": 15622,
      "GRN": 8494,
      "VS": 2601,
      "ON": 4571,
      "OTH": 3138
    },
    "primaryPercentages": {
      "ALP": 21.1,
      "COALITION": 35.8,
      "GRN": 19.5,
      "VS": 6,
      "ON": 10.5,
      "OTH": 7.2
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 19.3,
        "toGreens": 80.7,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 14.4,
        "toCoalition": 4.1,
        "toGreens": 80,
        "toVicSocialists": 0,
        "toOneNation": 1.5,
        "toOther": 0
      },
      "ON": {
        "toALP": 5.8,
        "toCoalition": 83.4,
        "toGreens": 10.8,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 17.4,
        "toCoalition": 15,
        "toGreens": 38.2,
        "toVicSocialists": 20.1,
        "toOneNation": 9.2,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 17.4,
      "toCoalition": 15,
      "toGreens": 38.2,
      "toVicSocialists": 20.1,
      "toOneNation": 9.2,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 21287,
      "coalition": 22345,
      "alpPercent": 48.8,
      "coalitionPercent": 51.2
    },
    "finalTwo": [
      {
        "name": "LOPEZ RIOS, Oscar",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 22345,
        "pct": 51.2
      },
      {
        "name": "CRAWLEY, Nina",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 21287,
        "pct": 48.8
      }
    ],
    "candidates": [
      {
        "name": "Oscar Lopez Rios",
        "rawName": "LOPEZ RIOS, Oscar",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 15622,
        "pct": 35.8
      },
      {
        "name": "Anthony Carbines",
        "rawName": "CARBINES, Anthony",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 9206,
        "pct": 21.1
      },
      {
        "name": "Nina Crawley",
        "rawName": "CRAWLEY, Nina",
        "party": "The Greens",
        "group": "GRN",
        "votes": 8494,
        "pct": 19.47
      },
      {
        "name": "Wayne Hutchinson",
        "rawName": "HUTCHINSON, Wayne",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 4571,
        "pct": 10.48
      },
      {
        "name": "Ben Milne",
        "rawName": "MILNE, Ben",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 2601,
        "pct": 5.96
      },
      {
        "name": "Michelle Kennedy",
        "rawName": "KENNEDY, Michelle",
        "party": "Independent",
        "group": "OTH",
        "votes": 2418,
        "pct": 5.54
      },
      {
        "name": "Ren Casonato",
        "rawName": "CASONATO, Ren",
        "party": "Family First",
        "group": "OTH",
        "votes": 483,
        "pct": 1.11
      },
      {
        "name": "Dora Bergman",
        "rawName": "BERGMAN, Dora",
        "party": "Independent",
        "group": "OTH",
        "votes": 237,
        "pct": 0.54
      }
    ]
  },
  "bundoora": {
    "electorateId": "bundoora",
    "name": "Bundoora",
    "region": "eastern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 42680,
    "primaryVotes": {
      "ALP": 10060,
      "COALITION": 13801,
      "GRN": 6789,
      "VS": 1733,
      "ON": 7706,
      "OTH": 2591
    },
    "primaryPercentages": {
      "ALP": 23.6,
      "COALITION": 32.3,
      "GRN": 15.9,
      "VS": 4.1,
      "ON": 18.1,
      "OTH": 6.1
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 76.4,
        "toCoalition": 23.6,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "VS": {
        "toALP": 11.7,
        "toCoalition": 4.7,
        "toGreens": 79.6,
        "toVicSocialists": 0,
        "toOneNation": 4.1,
        "toOther": 0
      },
      "ON": {
        "toALP": 6.6,
        "toCoalition": 81.5,
        "toGreens": 11.9,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 12.5,
        "toCoalition": 23.7,
        "toGreens": 30.6,
        "toVicSocialists": 13.2,
        "toOneNation": 20.1,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 12.5,
      "toCoalition": 23.7,
      "toGreens": 30.6,
      "toVicSocialists": 13.2,
      "toOneNation": 20.1,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18987,
      "coalition": 23693,
      "alpPercent": 44.5,
      "coalitionPercent": 55.5
    },
    "finalTwo": [
      {
        "name": "PARR, Chris",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 23693,
        "pct": 55.5
      },
      {
        "name": "BROOKS, Colin",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 18987,
        "pct": 44.5
      }
    ],
    "candidates": [
      {
        "name": "Chris Parr",
        "rawName": "PARR, Chris",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 13801,
        "pct": 32.34
      },
      {
        "name": "Colin Brooks",
        "rawName": "BROOKS, Colin",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 10060,
        "pct": 23.57
      },
      {
        "name": "Bruce Whalley",
        "rawName": "WHALLEY, Bruce",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 7706,
        "pct": 18.06
      },
      {
        "name": "Nina Laitala",
        "rawName": "LAITALA, Nina",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6789,
        "pct": 15.91
      },
      {
        "name": "Sagar Sanyal",
        "rawName": "SANYAL, Sagar",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1733,
        "pct": 4.06
      },
      {
        "name": "Melissa Murphy-Webster",
        "rawName": "MURPHY-WEBSTER, Melissa",
        "party": "Independent",
        "group": "OTH",
        "votes": 1157,
        "pct": 2.71
      },
      {
        "name": "Chloe Nicolosi",
        "rawName": "NICOLOSI, Chloe",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 718,
        "pct": 1.68
      },
      {
        "name": "Rae Rancie",
        "rawName": "RANCIE, Rae",
        "party": "Family First",
        "group": "OTH",
        "votes": 716,
        "pct": 1.68
      }
    ]
  },
  "mill_park": {
    "electorateId": "mill_park",
    "name": "Mill Park",
    "region": "eastern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 40386,
    "primaryVotes": {
      "ALP": 9373,
      "COALITION": 11940,
      "GRN": 4516,
      "VS": 1534,
      "ON": 10947,
      "OTH": 2076
    },
    "primaryPercentages": {
      "ALP": 23.2,
      "COALITION": 29.6,
      "GRN": 11.2,
      "VS": 3.8,
      "ON": 27.1,
      "OTH": 5.1
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 72.9,
        "toCoalition": 18.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 9,
        "toOther": 0
      },
      "VS": {
        "toALP": 13.1,
        "toCoalition": 5.7,
        "toGreens": 72.1,
        "toVicSocialists": 0,
        "toOneNation": 9,
        "toOther": 0
      },
      "ON": {
        "toALP": 11.6,
        "toCoalition": 88.4,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 15.5,
        "toCoalition": 17,
        "toGreens": 25,
        "toVicSocialists": 13.4,
        "toOneNation": 29.1,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 15.5,
      "toCoalition": 17,
      "toGreens": 25,
      "toVicSocialists": 13.4,
      "toOneNation": 29.1,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 15980,
      "coalition": 24406,
      "alpPercent": 39.6,
      "coalitionPercent": 60.4
    },
    "finalTwo": [
      {
        "name": "DRYSDALE, Joel",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 24406,
        "pct": 60.4
      },
      {
        "name": "NEALY, Elizabeth",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 15980,
        "pct": 39.6
      }
    ],
    "candidates": [
      {
        "name": "Joel Drysdale",
        "rawName": "DRYSDALE, Joel",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 11940,
        "pct": 29.56
      },
      {
        "name": "Arthur Tsoutsoulis",
        "rawName": "TSOUTSOULIS, Arthur",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10947,
        "pct": 27.11
      },
      {
        "name": "Elizabeth Nealy",
        "rawName": "NEALY, Elizabeth",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 9373,
        "pct": 23.21
      },
      {
        "name": "Binoy Zacharias",
        "rawName": "ZACHARIAS, Binoy",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4516,
        "pct": 11.18
      },
      {
        "name": "Jesse Lambourn",
        "rawName": "LAMBOURN, Jesse",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1534,
        "pct": 3.8
      },
      {
        "name": "Kath Van Der End",
        "rawName": "VAN DER END, Kath",
        "party": "Family First",
        "group": "OTH",
        "votes": 1030,
        "pct": 2.55
      },
      {
        "name": "Eve Levens",
        "rawName": "LEVENS, Eve",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 730,
        "pct": 1.81
      },
      {
        "name": "Aidan Mclindon",
        "rawName": "McLINDON, Aidan",
        "party": "Independent",
        "group": "OTH",
        "votes": 316,
        "pct": 0.78
      }
    ]
  },
  "brighton": {
    "electorateId": "brighton",
    "name": "Brighton",
    "region": "southern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44950,
    "primaryVotes": {
      "ALP": 5474,
      "COALITION": 25661,
      "GRN": 8069,
      "VS": 1165,
      "ON": 3747,
      "OTH": 834
    },
    "primaryPercentages": {
      "ALP": 12.2,
      "COALITION": 57.1,
      "GRN": 18,
      "VS": 2.6,
      "ON": 8.3,
      "OTH": 1.9
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 19.6,
        "toGreens": 80.4,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 11.7,
        "toCoalition": 7.3,
        "toGreens": 78.9,
        "toVicSocialists": 0,
        "toOneNation": 2,
        "toOther": 0
      },
      "ON": {
        "toALP": 5.5,
        "toCoalition": 88,
        "toGreens": 6.5,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 11.4,
        "toCoalition": 30,
        "toGreens": 19.3,
        "toVicSocialists": 10.7,
        "toOneNation": 28.7,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 11.4,
      "toCoalition": 30,
      "toGreens": 19.3,
      "toVicSocialists": 10.7,
      "toOneNation": 28.7,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 14252,
      "coalition": 30698,
      "alpPercent": 31.7,
      "coalitionPercent": 68.3
    },
    "finalTwo": [
      {
        "name": "NEWBURY, James",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 30698,
        "pct": 68.3
      },
      {
        "name": "BAIN, Ebony",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 14252,
        "pct": 31.7
      }
    ],
    "candidates": [
      {
        "name": "James Newbury",
        "rawName": "NEWBURY, James",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 25661,
        "pct": 57.09
      },
      {
        "name": "Ebony Bain",
        "rawName": "BAIN, Ebony",
        "party": "The Greens",
        "group": "GRN",
        "votes": 8069,
        "pct": 17.95
      },
      {
        "name": "Bridget Mullahy",
        "rawName": "MULLAHY, Bridget",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 5474,
        "pct": 12.18
      },
      {
        "name": "Alexander Fagan",
        "rawName": "FAGAN, Alexander",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 3747,
        "pct": 8.34
      },
      {
        "name": "Jessica Smith",
        "rawName": "SMITH, Jessica",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1165,
        "pct": 2.59
      },
      {
        "name": "Anthony Hain",
        "rawName": "HAIN, Anthony",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 343,
        "pct": 0.76
      },
      {
        "name": "Barry Vincent",
        "rawName": "VINCENT, Barry",
        "party": "Family First",
        "group": "OTH",
        "votes": 254,
        "pct": 0.57
      },
      {
        "name": "John Casley",
        "rawName": "CASLEY, John",
        "party": "Independent",
        "group": "OTH",
        "votes": 237,
        "pct": 0.53
      }
    ]
  },
  "caulfield": {
    "electorateId": "caulfield",
    "name": "Caulfield",
    "region": "southern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44130,
    "primaryVotes": {
      "ALP": 6118,
      "COALITION": 23136,
      "GRN": 8519,
      "VS": 1793,
      "ON": 3656,
      "OTH": 908
    },
    "primaryPercentages": {
      "ALP": 13.9,
      "COALITION": 52.4,
      "GRN": 19.3,
      "VS": 4.1,
      "ON": 8.3,
      "OTH": 2.1
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 24,
        "toGreens": 76,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 10.9,
        "toCoalition": 3,
        "toGreens": 85.2,
        "toVicSocialists": 0,
        "toOneNation": 0.9,
        "toOther": 0
      },
      "ON": {
        "toALP": 2.8,
        "toCoalition": 89.8,
        "toGreens": 7.4,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 19.1,
        "toCoalition": 32.5,
        "toGreens": 17.5,
        "toVicSocialists": 11.5,
        "toOneNation": 19.5,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 19.1,
      "toCoalition": 32.5,
      "toGreens": 17.5,
      "toVicSocialists": 11.5,
      "toOneNation": 19.5,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 15601,
      "coalition": 28529,
      "alpPercent": 35.4,
      "coalitionPercent": 64.6
    },
    "finalTwo": [
      {
        "name": "SOUTHWICK, David",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 28529,
        "pct": 64.6
      },
      {
        "name": "DOLEJŠ&#205;, Angel",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 15601,
        "pct": 35.4
      }
    ],
    "candidates": [
      {
        "name": "David Southwick",
        "rawName": "SOUTHWICK, David",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 23136,
        "pct": 52.43
      },
      {
        "name": "Angel Dolejš&#205;",
        "rawName": "DOLEJŠ&#205;, Angel",
        "party": "The Greens",
        "group": "GRN",
        "votes": 8519,
        "pct": 19.3
      },
      {
        "name": "Mikaela Stafrace",
        "rawName": "STAFRACE, Mikaela",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 6118,
        "pct": 13.86
      },
      {
        "name": "Michael Abelman",
        "rawName": "ABELMAN, Michael",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 3656,
        "pct": 8.28
      },
      {
        "name": "Malak Ababneh",
        "rawName": "ABABNEH, Malak",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1793,
        "pct": 4.06
      },
      {
        "name": "Yaakov Ziv Shroot",
        "rawName": "SHROOT, Yaakov Ziv",
        "party": "Independent",
        "group": "OTH",
        "votes": 589,
        "pct": 1.33
      },
      {
        "name": "Genevi&#232;ve Gilbert",
        "rawName": "GILBERT, Genevi&#232;ve",
        "party": "Family First",
        "group": "OTH",
        "votes": 319,
        "pct": 0.72
      }
    ]
  },
  "hawthorn": {
    "electorateId": "hawthorn",
    "name": "Hawthorn",
    "region": "southern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 46895,
    "primaryVotes": {
      "ALP": 3520,
      "COALITION": 22597,
      "GRN": 5186,
      "VS": 1466,
      "ON": 2598,
      "OTH": 11528
    },
    "primaryPercentages": {
      "ALP": 7.5,
      "COALITION": 48.2,
      "GRN": 11.1,
      "VS": 3.1,
      "ON": 5.5,
      "OTH": 24.6
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 14.6,
        "toGreens": 60.4,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 25
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 15.3,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 84.7
      },
      "VS": {
        "toALP": 4.9,
        "toCoalition": 2.7,
        "toGreens": 70.9,
        "toVicSocialists": 0,
        "toOneNation": 1.3,
        "toOther": 20.2
      },
      "ON": {
        "toALP": 3.1,
        "toCoalition": 81.7,
        "toGreens": 4.4,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 10.8
      },
      "OTH": {
        "toALP": 4.6,
        "toCoalition": 29.1,
        "toGreens": 6.3,
        "toVicSocialists": 6.3,
        "toOneNation": 40.7,
        "toOther": 13.1
      }
    },
    "minorOtherFlow": {
      "toALP": 4.6,
      "toCoalition": 29.1,
      "toGreens": 6.3,
      "toVicSocialists": 6.3,
      "toOneNation": 40.7,
      "toOther": 13.1
    },
    "twoPartyPreferred": {
      "alp": 20046,
      "coalition": 26849,
      "alpPercent": 42.7,
      "coalitionPercent": 57.3
    },
    "finalTwo": [
      {
        "name": "PESUTTO, John",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 26849,
        "pct": 57.3
      },
      {
        "name": "IBUKI, Shima",
        "party": "Independent",
        "group": "OTH",
        "code": "IND",
        "votes": 20046,
        "pct": 42.7
      }
    ],
    "candidates": [
      {
        "name": "John Pesutto",
        "rawName": "PESUTTO, John",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 22597,
        "pct": 48.19
      },
      {
        "name": "Shima Ibuki",
        "rawName": "IBUKI, Shima",
        "party": "Independent",
        "group": "OTH",
        "votes": 11177,
        "pct": 23.83
      },
      {
        "name": "Kylie Rocha",
        "rawName": "ROCHA, Kylie",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5186,
        "pct": 11.06
      },
      {
        "name": "Clive Crosby",
        "rawName": "CROSBY, Clive",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 3520,
        "pct": 7.51
      },
      {
        "name": "Paul Pribilovics",
        "rawName": "PRIBILOVICS, Paul",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 2598,
        "pct": 5.54
      },
      {
        "name": "Tess Mcenearney",
        "rawName": "McENEARNEY, Tess",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1466,
        "pct": 3.13
      },
      {
        "name": "Adam Nicoll",
        "rawName": "NICOLL, Adam",
        "party": "Family First",
        "group": "OTH",
        "votes": 351,
        "pct": 0.75
      }
    ]
  },
  "kew": {
    "electorateId": "kew",
    "name": "Kew",
    "region": "southern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 45145,
    "primaryVotes": {
      "ALP": 2901,
      "COALITION": 24570,
      "GRN": 3596,
      "VS": 963,
      "ON": 2483,
      "OTH": 10632
    },
    "primaryPercentages": {
      "ALP": 6.4,
      "COALITION": 54.4,
      "GRN": 8,
      "VS": 2.1,
      "ON": 5.5,
      "OTH": 23.6
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 19.3,
        "toGreens": 34.2,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 46.5
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 20.3,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 79.7
      },
      "VS": {
        "toALP": 4.9,
        "toCoalition": 4.2,
        "toGreens": 73.8,
        "toVicSocialists": 0,
        "toOneNation": 1.2,
        "toOther": 15.9
      },
      "ON": {
        "toALP": 2.5,
        "toCoalition": 81.7,
        "toGreens": 4.1,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 11.6
      },
      "OTH": {
        "toALP": 6.4,
        "toCoalition": 19.1,
        "toGreens": 19.4,
        "toVicSocialists": 6.8,
        "toOneNation": 16.3,
        "toOther": 32
      }
    },
    "minorOtherFlow": {
      "toALP": 6.4,
      "toCoalition": 19.1,
      "toGreens": 19.4,
      "toVicSocialists": 6.8,
      "toOneNation": 16.3,
      "toOther": 32
    },
    "twoPartyPreferred": {
      "alp": 16409,
      "coalition": 28736,
      "alpPercent": 36.3,
      "coalitionPercent": 63.7
    },
    "finalTwo": [
      {
        "name": "WILSON, Jess",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 28736,
        "pct": 63.7
      },
      {
        "name": "TORNEY, Sophie",
        "party": "Independent",
        "group": "OTH",
        "code": "IND",
        "votes": 16409,
        "pct": 36.3
      }
    ],
    "candidates": [
      {
        "name": "Jess Wilson",
        "rawName": "WILSON, Jess",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 24570,
        "pct": 54.42
      },
      {
        "name": "Sophie Torney",
        "rawName": "TORNEY, Sophie",
        "party": "Independent",
        "group": "OTH",
        "votes": 9619,
        "pct": 21.31
      },
      {
        "name": "Jackie Carter",
        "rawName": "CARTER, Jackie",
        "party": "The Greens",
        "group": "GRN",
        "votes": 3596,
        "pct": 7.97
      },
      {
        "name": "David Sun",
        "rawName": "SUN, David",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 2901,
        "pct": 6.43
      },
      {
        "name": "David Laird",
        "rawName": "LAIRD, David",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 2483,
        "pct": 5.5
      },
      {
        "name": "Samantha Lincolne",
        "rawName": "LINCOLNE, Samantha",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 963,
        "pct": 2.13
      },
      {
        "name": "Ann Seeley",
        "rawName": "SEELEY, Ann",
        "party": "Family First",
        "group": "OTH",
        "votes": 331,
        "pct": 0.73
      },
      {
        "name": "Juliet Hales",
        "rawName": "HALES, Juliet",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 322,
        "pct": 0.71
      },
      {
        "name": "Man Liang",
        "rawName": "LIANG, Man",
        "party": "Independent",
        "group": "OTH",
        "votes": 285,
        "pct": 0.63
      },
      {
        "name": "Finlay Davis",
        "rawName": "DAVIS, Finlay",
        "party": "Independent",
        "group": "OTH",
        "votes": 75,
        "pct": 0.17
      }
    ]
  },
  "malvern": {
    "electorateId": "malvern",
    "name": "Malvern",
    "region": "southern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 43845,
    "primaryVotes": {
      "ALP": 4088,
      "COALITION": 26252,
      "GRN": 6459,
      "VS": 1172,
      "ON": 2862,
      "OTH": 3012
    },
    "primaryPercentages": {
      "ALP": 9.3,
      "COALITION": 59.9,
      "GRN": 14.7,
      "VS": 2.7,
      "ON": 6.5,
      "OTH": 6.9
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 18.2,
        "toGreens": 81.8,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 6.1,
        "toCoalition": 1.4,
        "toGreens": 80,
        "toVicSocialists": 0,
        "toOneNation": 1.3,
        "toOther": 11.2
      },
      "ON": {
        "toALP": 5.3,
        "toCoalition": 86.5,
        "toGreens": 8.3,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 23.1,
        "toCoalition": 20.5,
        "toGreens": 49,
        "toVicSocialists": 0.7,
        "toOneNation": 5.4,
        "toOther": 1.3
      }
    },
    "minorOtherFlow": {
      "toALP": 21.1,
      "toCoalition": 31.5,
      "toGreens": 8.4,
      "toVicSocialists": 5,
      "toOneNation": 25.4,
      "toOther": 8.6
    },
    "topOtherFlow": {
      "toALP": 23.5,
      "toCoalition": 18.6,
      "toGreens": 56,
      "toVicSocialists": 0,
      "toOneNation": 2,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 13366,
      "coalition": 30479,
      "alpPercent": 30.5,
      "coalitionPercent": 69.5
    },
    "finalTwo": [
      {
        "name": "HAMER, Amelia",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 30479,
        "pct": 69.5
      },
      {
        "name": "KATSIKIS, Georgia",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 13366,
        "pct": 30.5
      }
    ],
    "candidates": [
      {
        "name": "Amelia Hamer",
        "rawName": "HAMER, Amelia",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 26252,
        "pct": 59.87
      },
      {
        "name": "Georgia Katsikis",
        "rawName": "KATSIKIS, Georgia",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6459,
        "pct": 14.73
      },
      {
        "name": "Peter Martin",
        "rawName": "MARTIN, Peter",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 4088,
        "pct": 9.32
      },
      {
        "name": "Edward Bode",
        "rawName": "BODE, Edward",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 2862,
        "pct": 6.53
      },
      {
        "name": "Christina Zigouras",
        "rawName": "ZIGOURAS, Christina",
        "party": "Independent",
        "group": "OTH",
        "votes": 2548,
        "pct": 5.81
      },
      {
        "name": "Gavin Leonard",
        "rawName": "LEONARD, Gavin",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1172,
        "pct": 2.67
      },
      {
        "name": "David Segal",
        "rawName": "SEGAL, David",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 464,
        "pct": 1.06
      }
    ]
  },
  "sandringham": {
    "electorateId": "sandringham",
    "name": "Sandringham",
    "region": "southern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 45718,
    "primaryVotes": {
      "ALP": 6527,
      "COALITION": 25004,
      "GRN": 7773,
      "VS": 1674,
      "ON": 4740,
      "OTH": 0
    },
    "primaryPercentages": {
      "ALP": 14.3,
      "COALITION": 54.7,
      "GRN": 17,
      "VS": 3.7,
      "ON": 10.4,
      "OTH": 0
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 18.3,
        "toGreens": 81.7,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 9.9,
        "toCoalition": 6,
        "toGreens": 82,
        "toVicSocialists": 0,
        "toOneNation": 2.2,
        "toOther": 0
      },
      "ON": {
        "toALP": 4.7,
        "toCoalition": 85.7,
        "toGreens": 9.7,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 14.6,
        "toCoalition": 25.5,
        "toGreens": 29.6,
        "toVicSocialists": 6.8,
        "toOneNation": 18.9,
        "toOther": 4.6
      }
    },
    "minorOtherFlow": {
      "toALP": 14.7,
      "toCoalition": 19.5,
      "toGreens": 26.3,
      "toVicSocialists": 11.7,
      "toOneNation": 20.3,
      "toOther": 7.4
    },
    "twoPartyPreferred": {
      "alp": 15258,
      "coalition": 30460,
      "alpPercent": 33.4,
      "coalitionPercent": 66.6
    },
    "finalTwo": [
      {
        "name": "ROWSWELL, Brad",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 30460,
        "pct": 66.6
      },
      {
        "name": "FOTAKIS, Timon",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 15258,
        "pct": 33.4
      }
    ],
    "candidates": [
      {
        "name": "Brad Rowswell",
        "rawName": "ROWSWELL, Brad",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 25004,
        "pct": 54.69
      },
      {
        "name": "Timon Fotakis",
        "rawName": "FOTAKIS, Timon",
        "party": "The Greens",
        "group": "GRN",
        "votes": 7773,
        "pct": 17
      },
      {
        "name": "Anastasia Sagris-Desmond",
        "rawName": "SAGRIS-DESMOND, Anastasia",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 6527,
        "pct": 14.28
      },
      {
        "name": "Anthony Blight",
        "rawName": "BLIGHT, Anthony",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 4740,
        "pct": 10.37
      },
      {
        "name": "Lauren Stevenson",
        "rawName": "STEVENSON, Lauren",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1674,
        "pct": 3.66
      }
    ]
  },
  "prahran": {
    "electorateId": "prahran",
    "name": "Prahran",
    "region": "southern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 40756,
    "primaryVotes": {
      "ALP": 5140,
      "COALITION": 16286,
      "GRN": 12448,
      "VS": 1862,
      "ON": 2917,
      "OTH": 2103
    },
    "primaryPercentages": {
      "ALP": 12.6,
      "COALITION": 40,
      "GRN": 30.5,
      "VS": 4.6,
      "ON": 7.2,
      "OTH": 5.2
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 19.8,
        "toGreens": 80.2,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 6.6,
        "toCoalition": 4.9,
        "toGreens": 86.2,
        "toVicSocialists": 0,
        "toOneNation": 2.4,
        "toOther": 0
      },
      "ON": {
        "toALP": 5.7,
        "toCoalition": 83.9,
        "toGreens": 10.4,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 12.5,
        "toCoalition": 25.2,
        "toGreens": 34.5,
        "toVicSocialists": 17.2,
        "toOneNation": 10.7,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 12.5,
      "toCoalition": 25.2,
      "toGreens": 34.5,
      "toVicSocialists": 17.2,
      "toOneNation": 10.7,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 20020,
      "coalition": 20736,
      "alpPercent": 49.1,
      "coalitionPercent": 50.9
    },
    "finalTwo": [
      {
        "name": "WESTAWAY, Rachel",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 20736,
        "pct": 50.9
      },
      {
        "name": "DI CAMILLO, Angelica",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 20020,
        "pct": 49.1
      }
    ],
    "candidates": [
      {
        "name": "Rachel Westaway",
        "rawName": "WESTAWAY, Rachel",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 16286,
        "pct": 39.96
      },
      {
        "name": "Angelica Di Camillo",
        "rawName": "DI CAMILLO, Angelica",
        "party": "The Greens",
        "group": "GRN",
        "votes": 12448,
        "pct": 30.54
      },
      {
        "name": "Meghan Hopper",
        "rawName": "HOPPER, Meghan",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 5140,
        "pct": 12.61
      },
      {
        "name": "Shaun Virsu",
        "rawName": "VIRSU, Shaun",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 2917,
        "pct": 7.16
      },
      {
        "name": "Clayton Doueihi",
        "rawName": "DOUEIHI, Clayton",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1862,
        "pct": 4.57
      },
      {
        "name": "G. Daniel O'Neill",
        "rawName": "O'NEILL, G. Daniel",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 662,
        "pct": 1.62
      },
      {
        "name": "George Leeton Watts",
        "rawName": "LEETON WATTS, George",
        "party": "Independent",
        "group": "OTH",
        "votes": 299,
        "pct": 0.73
      },
      {
        "name": "Morgan Jonas",
        "rawName": "JONAS, Morgan",
        "party": "Safety Victoria – Violent Crime Prevention",
        "group": "OTH",
        "votes": 283,
        "pct": 0.69
      },
      {
        "name": "Max Dicks",
        "rawName": "DICKS, Max",
        "party": "Independent",
        "group": "OTH",
        "votes": 262,
        "pct": 0.64
      },
      {
        "name": "Tosh-Jake Finnigan",
        "rawName": "FINNIGAN, Tosh-Jake",
        "party": "Independent",
        "group": "OTH",
        "votes": 219,
        "pct": 0.54
      },
      {
        "name": "Daniel Jones",
        "rawName": "JONES, Daniel",
        "party": "Free Palestine",
        "group": "OTH",
        "votes": 153,
        "pct": 0.38
      },
      {
        "name": "Nicholas Wong",
        "rawName": "WONG, Nicholas",
        "party": "Climate Action Now",
        "group": "OTH",
        "votes": 126,
        "pct": 0.31
      },
      {
        "name": "Alan Menadue",
        "rawName": "MENADUE, Alan",
        "party": "Independent",
        "group": "OTH",
        "votes": 99,
        "pct": 0.24
      }
    ]
  },
  "albert_park": {
    "electorateId": "albert_park",
    "name": "Albert Park",
    "region": "southern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 42607,
    "primaryVotes": {
      "ALP": 7497,
      "COALITION": 16049,
      "GRN": 9810,
      "VS": 1796,
      "ON": 4312,
      "OTH": 3143
    },
    "primaryPercentages": {
      "ALP": 17.6,
      "COALITION": 37.7,
      "GRN": 23,
      "VS": 4.2,
      "ON": 10.1,
      "OTH": 7.4
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 17.1,
        "toGreens": 82.9,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 7.9,
        "toCoalition": 1.9,
        "toGreens": 79.3,
        "toVicSocialists": 0,
        "toOneNation": 2,
        "toOther": 8.9
      },
      "ON": {
        "toALP": 5.5,
        "toCoalition": 82.4,
        "toGreens": 12.1,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 16.3,
        "toCoalition": 24.1,
        "toGreens": 43.2,
        "toVicSocialists": 0.9,
        "toOneNation": 6.8,
        "toOther": 8.8
      }
    },
    "minorOtherFlow": {
      "toALP": 8.6,
      "toCoalition": 24.4,
      "toGreens": 14.8,
      "toVicSocialists": 3.8,
      "toOneNation": 9.1,
      "toOther": 39.2
    },
    "topOtherFlow": {
      "toALP": 18.5,
      "toCoalition": 24,
      "toGreens": 51.4,
      "toVicSocialists": 0,
      "toOneNation": 6.1,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 20417,
      "coalition": 22190,
      "alpPercent": 47.9,
      "coalitionPercent": 52.1
    },
    "finalTwo": [
      {
        "name": "COOK, Andrew",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 22190,
        "pct": 52.1
      },
      {
        "name": "SEMMENS, Sonya",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 20417,
        "pct": 47.9
      }
    ],
    "candidates": [
      {
        "name": "Andrew Cook",
        "rawName": "COOK, Andrew",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 16049,
        "pct": 37.67
      },
      {
        "name": "Sonya Semmens",
        "rawName": "SEMMENS, Sonya",
        "party": "The Greens",
        "group": "GRN",
        "votes": 9810,
        "pct": 23.02
      },
      {
        "name": "Nina Taylor",
        "rawName": "TAYLOR, Nina",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 7497,
        "pct": 17.6
      },
      {
        "name": "Tam Lindrum",
        "rawName": "LINDRUM, Tam",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 4312,
        "pct": 10.12
      },
      {
        "name": "Georgie Dragwidge",
        "rawName": "DRAGWIDGE, Georgie",
        "party": "Independent",
        "group": "OTH",
        "votes": 2332,
        "pct": 5.47
      },
      {
        "name": "Colleen Bolger",
        "rawName": "BOLGER, Colleen",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1796,
        "pct": 4.22
      },
      {
        "name": "Adrian William King",
        "rawName": "KING, Adrian William",
        "party": "Independent",
        "group": "OTH",
        "votes": 811,
        "pct": 1.9
      }
    ]
  },
  "ashwood": {
    "electorateId": "ashwood",
    "name": "Ashwood",
    "region": "southern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 47248,
    "primaryVotes": {
      "ALP": 8152,
      "COALITION": 22200,
      "GRN": 8489,
      "VS": 1276,
      "ON": 4210,
      "OTH": 2921
    },
    "primaryPercentages": {
      "ALP": 17.3,
      "COALITION": 47,
      "GRN": 18,
      "VS": 2.7,
      "ON": 8.9,
      "OTH": 6.2
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 20.2,
        "toGreens": 79.8,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 6.6,
        "toCoalition": 5,
        "toGreens": 74,
        "toVicSocialists": 0,
        "toOneNation": 1.7,
        "toOther": 12.7
      },
      "ON": {
        "toALP": 4.7,
        "toCoalition": 83.9,
        "toGreens": 11.4,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 16.2,
        "toCoalition": 23.1,
        "toGreens": 46.3,
        "toVicSocialists": 1.3,
        "toOneNation": 10.7,
        "toOther": 2.3
      }
    },
    "minorOtherFlow": {
      "toALP": 11.5,
      "toCoalition": 19.6,
      "toGreens": 27.9,
      "toVicSocialists": 5,
      "toOneNation": 27.1,
      "toOther": 8.8
    },
    "topOtherFlow": {
      "toALP": 17.9,
      "toCoalition": 24.3,
      "toGreens": 53,
      "toVicSocialists": 0,
      "toOneNation": 4.8,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18604,
      "coalition": 28644,
      "alpPercent": 39.4,
      "coalitionPercent": 60.6
    },
    "finalTwo": [
      {
        "name": "ZOGRAPHOS, Theo",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 28644,
        "pct": 60.6
      },
      {
        "name": "RANDALL, Tim",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 18604,
        "pct": 39.4
      }
    ],
    "candidates": [
      {
        "name": "Theo Zographos",
        "rawName": "ZOGRAPHOS, Theo",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 22200,
        "pct": 46.99
      },
      {
        "name": "Tim Randall",
        "rawName": "RANDALL, Tim",
        "party": "The Greens",
        "group": "GRN",
        "votes": 8489,
        "pct": 17.97
      },
      {
        "name": "Matt Fregon",
        "rawName": "FREGON, Matt",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 8152,
        "pct": 17.25
      },
      {
        "name": "Steven Mitchell",
        "rawName": "MITCHELL, Steven",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 4210,
        "pct": 8.91
      },
      {
        "name": "Hitendra K. Joshi",
        "rawName": "JOSHI, Hitendra K.",
        "party": "Independent",
        "group": "OTH",
        "votes": 2080,
        "pct": 4.4
      },
      {
        "name": "Jacob Van Der Eynden",
        "rawName": "VAN DER EYNDEN, Jacob",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1276,
        "pct": 2.7
      },
      {
        "name": "Enid Uwimana",
        "rawName": "UWIMANA, Enid",
        "party": "Family First",
        "group": "OTH",
        "votes": 841,
        "pct": 1.78
      }
    ]
  },
  "bentleigh": {
    "electorateId": "bentleigh",
    "name": "Bentleigh",
    "region": "southern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 49905,
    "primaryVotes": {
      "ALP": 11673,
      "COALITION": 23025,
      "GRN": 6729,
      "VS": 1438,
      "ON": 6621,
      "OTH": 419
    },
    "primaryPercentages": {
      "ALP": 23.4,
      "COALITION": 46.1,
      "GRN": 13.5,
      "VS": 2.9,
      "ON": 13.3,
      "OTH": 0.8
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 79.3,
        "toCoalition": 20.7,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "VS": {
        "toALP": 13.8,
        "toCoalition": 7,
        "toGreens": 75.8,
        "toVicSocialists": 0,
        "toOneNation": 3.4,
        "toOther": 0
      },
      "ON": {
        "toALP": 4.6,
        "toCoalition": 86.6,
        "toGreens": 8.8,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 11.7,
        "toCoalition": 23.2,
        "toGreens": 18.6,
        "toVicSocialists": 19.6,
        "toOneNation": 27,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 11.7,
      "toCoalition": 23.2,
      "toGreens": 18.6,
      "toVicSocialists": 19.6,
      "toOneNation": 27,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 19035,
      "coalition": 30870,
      "alpPercent": 38.1,
      "coalitionPercent": 61.9
    },
    "finalTwo": [
      {
        "name": "PUTT, Tynan",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 30870,
        "pct": 61.9
      },
      {
        "name": "STAIKOS, Nick",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 19035,
        "pct": 38.1
      }
    ],
    "candidates": [
      {
        "name": "Tynan Putt",
        "rawName": "PUTT, Tynan",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 23025,
        "pct": 46.14
      },
      {
        "name": "Nick Staikos",
        "rawName": "STAIKOS, Nick",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 11673,
        "pct": 23.39
      },
      {
        "name": "Claire Proctor",
        "rawName": "PROCTOR, Claire",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6729,
        "pct": 13.48
      },
      {
        "name": "Herbert Lonsing",
        "rawName": "LONSING, Herbert",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 6621,
        "pct": 13.27
      },
      {
        "name": "Liam Kruger",
        "rawName": "KRUGER, Liam",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1438,
        "pct": 2.88
      },
      {
        "name": "Tony Vainoras",
        "rawName": "VAINORAS, Tony",
        "party": "Citizens Party",
        "group": "OTH",
        "votes": 419,
        "pct": 0.84
      }
    ]
  },
  "oakleigh": {
    "electorateId": "oakleigh",
    "name": "Oakleigh",
    "region": "southern_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 48321,
    "primaryVotes": {
      "ALP": 12204,
      "COALITION": 17113,
      "GRN": 9948,
      "VS": 1989,
      "ON": 6219,
      "OTH": 848
    },
    "primaryPercentages": {
      "ALP": 25.3,
      "COALITION": 35.4,
      "GRN": 20.6,
      "VS": 4.1,
      "ON": 12.9,
      "OTH": 1.8
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 81.4,
        "toCoalition": 18.6,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "VS": {
        "toALP": 9.7,
        "toCoalition": 4.3,
        "toGreens": 81.7,
        "toVicSocialists": 0,
        "toOneNation": 4.3,
        "toOther": 0
      },
      "ON": {
        "toALP": 6.6,
        "toCoalition": 83.1,
        "toGreens": 10.3,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 9.1,
        "toCoalition": 25.1,
        "toGreens": 13.2,
        "toVicSocialists": 15.6,
        "toOneNation": 37,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 9.1,
      "toCoalition": 25.1,
      "toGreens": 13.2,
      "toVicSocialists": 15.6,
      "toOneNation": 37,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 23075,
      "coalition": 25246,
      "alpPercent": 47.8,
      "coalitionPercent": 52.2
    },
    "finalTwo": [
      {
        "name": "JUNG, Martin",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 25246,
        "pct": 52.2
      },
      {
        "name": "DIMOPOULOS, Steve",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 23075,
        "pct": 47.8
      }
    ],
    "candidates": [
      {
        "name": "Martin Jung",
        "rawName": "JUNG, Martin",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 17113,
        "pct": 35.42
      },
      {
        "name": "Steve Dimopoulos",
        "rawName": "DIMOPOULOS, Steve",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 12204,
        "pct": 25.26
      },
      {
        "name": "Hsiang-Han Hsieh",
        "rawName": "HSIEH, Hsiang-Han",
        "party": "The Greens",
        "group": "GRN",
        "votes": 9948,
        "pct": 20.59
      },
      {
        "name": "Brooke Carter",
        "rawName": "CARTER, Brooke",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 6219,
        "pct": 12.87
      },
      {
        "name": "Rowdy Bugter",
        "rawName": "BUGTER, Rowdy",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1989,
        "pct": 4.12
      },
      {
        "name": "Matthew Grinter",
        "rawName": "GRINTER, Matthew",
        "party": "Family First",
        "group": "OTH",
        "votes": 848,
        "pct": 1.75
      }
    ]
  },
  "footscray": {
    "electorateId": "footscray",
    "name": "Footscray",
    "region": "western_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 42103,
    "primaryVotes": {
      "ALP": 9105,
      "COALITION": 8057,
      "GRN": 10280,
      "VS": 5840,
      "ON": 3813,
      "OTH": 5008
    },
    "primaryPercentages": {
      "ALP": 21.6,
      "COALITION": 19.1,
      "GRN": 24.4,
      "VS": 13.9,
      "ON": 9.1,
      "OTH": 11.9
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 19.4,
        "toGreens": 80.6,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 8.7,
        "toCoalition": 5,
        "toGreens": 86.2,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 72.6,
        "toGreens": 12.3,
        "toVicSocialists": 6.8,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 18,
        "toCoalition": 16.6,
        "toGreens": 39.3,
        "toVicSocialists": 16.2,
        "toOneNation": 9.9,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 18,
      "toCoalition": 16.6,
      "toGreens": 39.3,
      "toVicSocialists": 16.2,
      "toOneNation": 9.9,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 14495,
      "coalition": 14495,
      "alpPercent": 34.4,
      "coalitionPercent": 34.4
    },
    "finalTwo": [
      {
        "name": "PEREYRA, Elena",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 27608,
        "pct": 65.6
      },
      {
        "name": "CHANG, Tim",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 14495,
        "pct": 34.4
      }
    ],
    "candidates": [
      {
        "name": "Elena Pereyra",
        "rawName": "PEREYRA, Elena",
        "party": "The Greens",
        "group": "GRN",
        "votes": 10280,
        "pct": 24.42
      },
      {
        "name": "Katie Hall",
        "rawName": "HALL, Katie",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 9105,
        "pct": 21.63
      },
      {
        "name": "Tim Chang",
        "rawName": "CHANG, Tim",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 8057,
        "pct": 19.14
      },
      {
        "name": "Jasmine Duff",
        "rawName": "DUFF, Jasmine",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 5840,
        "pct": 13.87
      },
      {
        "name": "Alexander Lopez",
        "rawName": "LOPEZ, Alexander",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 3813,
        "pct": 9.06
      },
      {
        "name": "Jess Marsh",
        "rawName": "MARSH, Jess",
        "party": "Independent",
        "group": "OTH",
        "votes": 2138,
        "pct": 5.08
      },
      {
        "name": "Hai Dinh",
        "rawName": "DINH, Hai",
        "party": "Independent",
        "group": "OTH",
        "votes": 793,
        "pct": 1.88
      },
      {
        "name": "Minh Quan Nguyen",
        "rawName": "NGUYEN, Minh Quan",
        "party": "The West Party",
        "group": "OTH",
        "votes": 698,
        "pct": 1.66
      },
      {
        "name": "Ana Flores",
        "rawName": "FLORES, Ana",
        "party": "Family First",
        "group": "OTH",
        "votes": 369,
        "pct": 0.88
      },
      {
        "name": "Catherine Cumming",
        "rawName": "CUMMING, Catherine",
        "party": "Independent",
        "group": "OTH",
        "votes": 360,
        "pct": 0.86
      },
      {
        "name": "Kristina Hess",
        "rawName": "HESS, Kristina",
        "party": "I'm Voting to Avoid the Fine",
        "group": "OTH",
        "votes": 212,
        "pct": 0.5
      },
      {
        "name": "Daniel Lewis",
        "rawName": "LEWIS, Daniel",
        "party": "Free Palestine",
        "group": "OTH",
        "votes": 170,
        "pct": 0.4
      },
      {
        "name": "Andualem Felate",
        "rawName": "FELATE, Andualem",
        "party": "The Republican",
        "group": "OTH",
        "votes": 95,
        "pct": 0.23
      },
      {
        "name": "Marcus Ibrahim",
        "rawName": "IBRAHIM, Marcus",
        "party": "Independent",
        "group": "OTH",
        "votes": 87,
        "pct": 0.21
      },
      {
        "name": "Daryle Calder",
        "rawName": "CALDER, Daryle",
        "party": "Climate Action Now",
        "group": "OTH",
        "votes": 86,
        "pct": 0.2
      }
    ]
  },
  "kororoit": {
    "electorateId": "kororoit",
    "name": "Kororoit",
    "region": "western_metro",
    "hasOfficialDistribution": false,
    "totalFormalVotes": 50752,
    "primaryVotes": {
      "ALP": 13281,
      "COALITION": 13919,
      "GRN": 5445,
      "VS": 2613,
      "ON": 10799,
      "OTH": 4695
    },
    "primaryPercentages": {
      "ALP": 26.2,
      "COALITION": 27.4,
      "GRN": 10.7,
      "VS": 5.1,
      "ON": 21.3,
      "OTH": 9.3
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 33.6,
        "toCoalition": 54.7,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 32.3,
        "toCoalition": 52.7,
        "toGreens": 13.5,
        "toVicSocialists": 0,
        "toOneNation": 0.6,
        "toOther": 0.9
      },
      "ON": {
        "toALP": 34.8,
        "toCoalition": 56.8,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 15.2,
        "toCoalition": 24.9,
        "toGreens": 29.6,
        "toVicSocialists": 6.8,
        "toOneNation": 18.9,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 13,
      "toCoalition": 21.2,
      "toGreens": 26.3,
      "toVicSocialists": 11.7,
      "toOneNation": 20.3,
      "toOther": 7.4
    },
    "twoPartyPreferred": {
      "alp": 22063,
      "coalition": 28286,
      "alpPercent": 43.8,
      "coalitionPercent": 56.2
    },
    "finalTwo": [
      {
        "name": "CHAKOMA, Jack",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 28286,
        "pct": 56.2
      },
      {
        "name": "GRIGOROVITCH, Luba",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 22063,
        "pct": 43.8
      }
    ],
    "candidates": [
      {
        "name": "Jack Chakoma",
        "rawName": "CHAKOMA, Jack",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 13919,
        "pct": 27.43
      },
      {
        "name": "Luba Grigorovitch",
        "rawName": "GRIGOROVITCH, Luba",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 13281,
        "pct": 26.17
      },
      {
        "name": "Seva Melnikov",
        "rawName": "MELNIKOV, Seva",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10799,
        "pct": 21.28
      },
      {
        "name": "Joyce Mcdonald",
        "rawName": "MCDONALD, Joyce",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5445,
        "pct": 10.73
      },
      {
        "name": "Rayan Hassan",
        "rawName": "HASSAN, Rayan",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 2613,
        "pct": 5.15
      },
      {
        "name": "Nick Patterson",
        "rawName": "PATTERSON, Nick",
        "party": "Family First",
        "group": "OTH",
        "votes": 1885,
        "pct": 3.71
      },
      {
        "name": "Donna Southern",
        "rawName": "SOUTHERN, Donna",
        "party": "The West Party",
        "group": "OTH",
        "votes": 1390,
        "pct": 2.74
      },
      {
        "name": "Vasundhara Kandpal",
        "rawName": "KANDPAL, Vasundhara",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 952,
        "pct": 1.88
      },
      {
        "name": "Divya Pidi",
        "rawName": "PIDI, Divya",
        "party": "The Republican",
        "group": "OTH",
        "votes": 468,
        "pct": 0.92
      }
    ]
  },
  "laverton": {
    "electorateId": "laverton",
    "name": "Laverton",
    "region": "western_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 45415,
    "primaryVotes": {
      "ALP": 12491,
      "COALITION": 11869,
      "GRN": 8666,
      "VS": 3033,
      "ON": 6728,
      "OTH": 2628
    },
    "primaryPercentages": {
      "ALP": 27.5,
      "COALITION": 26.1,
      "GRN": 19.1,
      "VS": 6.7,
      "ON": 14.8,
      "OTH": 5.8
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 74.4,
        "toCoalition": 25.6,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "VS": {
        "toALP": 10.5,
        "toCoalition": 10.2,
        "toGreens": 75.9,
        "toVicSocialists": 0,
        "toOneNation": 3.4,
        "toOther": 0
      },
      "ON": {
        "toALP": 10.8,
        "toCoalition": 68,
        "toGreens": 21.1,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 18.1,
        "toCoalition": 18.7,
        "toGreens": 27.9,
        "toVicSocialists": 13.6,
        "toOneNation": 21.7,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 18.1,
      "toCoalition": 18.7,
      "toGreens": 27.9,
      "toVicSocialists": 13.6,
      "toOneNation": 21.7,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 24205,
      "coalition": 21210,
      "alpPercent": 53.3,
      "coalitionPercent": 46.7
    },
    "finalTwo": [
      {
        "name": "CONNOLLY, Sarah",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 24205,
        "pct": 53.3
      },
      {
        "name": "NOUNE, Ghada",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 21210,
        "pct": 46.7
      }
    ],
    "candidates": [
      {
        "name": "Sarah Connolly",
        "rawName": "CONNOLLY, Sarah",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 12491,
        "pct": 27.5
      },
      {
        "name": "Ghada Noune",
        "rawName": "NOUNE, Ghada",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 11869,
        "pct": 26.13
      },
      {
        "name": "Lucy Nguyen",
        "rawName": "NGUYEN, Lucy",
        "party": "The Greens",
        "group": "GRN",
        "votes": 8666,
        "pct": 19.08
      },
      {
        "name": "Rufo Paredes",
        "rawName": "PAREDES, Rufo",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 6728,
        "pct": 14.81
      },
      {
        "name": "Van Thanh Rudd",
        "rawName": "RUDD, Van Thanh",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 3033,
        "pct": 6.68
      },
      {
        "name": "Jo Garcia",
        "rawName": "GARCIA, Jo",
        "party": "Family First",
        "group": "OTH",
        "votes": 1063,
        "pct": 2.34
      },
      {
        "name": "Emma Mendelsohn",
        "rawName": "MENDELSOHN, Emma",
        "party": "The West Party",
        "group": "OTH",
        "votes": 747,
        "pct": 1.64
      },
      {
        "name": "Shohre Mansouri Jajaee",
        "rawName": "MANSOURI JAJAEE, Shohre",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 518,
        "pct": 1.14
      },
      {
        "name": "Suchithra Chittedi",
        "rawName": "CHITTEDI, Suchithra",
        "party": "The Republican",
        "group": "OTH",
        "votes": 300,
        "pct": 0.66
      }
    ]
  },
  "st_albans": {
    "electorateId": "st_albans",
    "name": "St Albans",
    "region": "western_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 38073,
    "primaryVotes": {
      "ALP": 11336,
      "COALITION": 9878,
      "GRN": 4555,
      "VS": 2702,
      "ON": 6908,
      "OTH": 2694
    },
    "primaryPercentages": {
      "ALP": 29.8,
      "COALITION": 25.9,
      "GRN": 12,
      "VS": 7.1,
      "ON": 18.1,
      "OTH": 7.1
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 74.1,
        "toCoalition": 25.9,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "VS": {
        "toALP": 15.6,
        "toCoalition": 8.6,
        "toGreens": 71.1,
        "toVicSocialists": 0,
        "toOneNation": 4.6,
        "toOther": 0
      },
      "ON": {
        "toALP": 7,
        "toCoalition": 76.3,
        "toGreens": 16.7,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 12.3,
        "toCoalition": 14.9,
        "toGreens": 38.2,
        "toVicSocialists": 16.3,
        "toOneNation": 18.4,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 12.3,
      "toCoalition": 14.9,
      "toGreens": 38.2,
      "toVicSocialists": 16.3,
      "toOneNation": 18.4,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 19419,
      "coalition": 18654,
      "alpPercent": 51,
      "coalitionPercent": 49
    },
    "finalTwo": [
      {
        "name": "SULEYMAN, Natalie",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 19419,
        "pct": 51
      },
      {
        "name": "DUNSTAN, Rob",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 18654,
        "pct": 49
      }
    ],
    "candidates": [
      {
        "name": "Natalie Suleyman",
        "rawName": "SULEYMAN, Natalie",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 11336,
        "pct": 29.77
      },
      {
        "name": "Rob Dunstan",
        "rawName": "DUNSTAN, Rob",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 9878,
        "pct": 25.94
      },
      {
        "name": "John Cowell",
        "rawName": "COWELL, John",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 6908,
        "pct": 18.14
      },
      {
        "name": "Thuc Bao Huynh",
        "rawName": "HUYNH, Thuc Bao",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4555,
        "pct": 11.96
      },
      {
        "name": "Leanna Nguyen",
        "rawName": "NGUYEN, Leanna",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 2702,
        "pct": 7.1
      },
      {
        "name": "Lu&#226;n Walker",
        "rawName": "WALKER, Lu&#226;n",
        "party": "The West Party",
        "group": "OTH",
        "votes": 1496,
        "pct": 3.93
      },
      {
        "name": "Alex Hakizimana",
        "rawName": "HAKIZIMANA, Alex",
        "party": "Family First",
        "group": "OTH",
        "votes": 744,
        "pct": 1.95
      },
      {
        "name": "Kerry Janten",
        "rawName": "JANTEN, Kerry",
        "party": "Independent",
        "group": "OTH",
        "votes": 272,
        "pct": 0.71
      },
      {
        "name": "DAVINDER KAUR",
        "rawName": "DAVINDER KAUR",
        "party": "The Republican",
        "group": "OTH",
        "votes": 182,
        "pct": 0.48
      }
    ]
  },
  "sydenham": {
    "electorateId": "sydenham",
    "name": "Sydenham",
    "region": "western_metro",
    "hasOfficialDistribution": false,
    "totalFormalVotes": 53011,
    "primaryVotes": {
      "ALP": 10877,
      "COALITION": 15192,
      "GRN": 5077,
      "VS": 1834,
      "ON": 13857,
      "OTH": 6174
    },
    "primaryPercentages": {
      "ALP": 20.5,
      "COALITION": 28.7,
      "GRN": 9.6,
      "VS": 3.5,
      "ON": 26.1,
      "OTH": 11.6
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 34,
        "toCoalition": 66,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "VS": {
        "toALP": 34,
        "toCoalition": 66,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "ON": {
        "toALP": 34,
        "toCoalition": 66,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 34,
        "toCoalition": 66,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 34,
      "toCoalition": 66,
      "toGreens": 0,
      "toVicSocialists": 0,
      "toOneNation": 0,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 19928,
      "coalition": 33076,
      "alpPercent": 37.6,
      "coalitionPercent": 62.4
    },
    "finalTwo": [
      {
        "name": "MOUSSI, Nathalie",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 33076,
        "pct": 62.4
      },
      {
        "name": "RASIC, Uros",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 19928,
        "pct": 37.6
      }
    ],
    "candidates": [
      {
        "name": "Nathalie Moussi",
        "rawName": "MOUSSI, Nathalie",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 15192,
        "pct": 28.66
      },
      {
        "name": "Joh Bauch",
        "rawName": "BAUCH, Joh",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 13857,
        "pct": 26.14
      },
      {
        "name": "Uros Rasic",
        "rawName": "RASIC, Uros",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 10877,
        "pct": 20.52
      },
      {
        "name": "Maggie Jane",
        "rawName": "JANE, Maggie",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5077,
        "pct": 9.58
      },
      {
        "name": "Shania Khan",
        "rawName": "KHAN, Shania",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1834,
        "pct": 3.46
      },
      {
        "name": "Nancy G Croes",
        "rawName": "CROES, Nancy G",
        "party": "Family First",
        "group": "OTH",
        "votes": 1527,
        "pct": 2.88
      },
      {
        "name": "Ashleigh Vandenberg",
        "rawName": "VANDENBERG, Ashleigh",
        "party": "Independent",
        "group": "OTH",
        "votes": 1315,
        "pct": 2.48
      },
      {
        "name": "Maria Kerr",
        "rawName": "KERR, Maria",
        "party": "Independent",
        "group": "OTH",
        "votes": 1224,
        "pct": 2.31
      },
      {
        "name": "Brandon Sinclair",
        "rawName": "SINCLAIR, Brandon",
        "party": "Labour DLP",
        "group": "OTH",
        "votes": 706,
        "pct": 1.33
      },
      {
        "name": "Bruce Poon",
        "rawName": "POON, Bruce",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 655,
        "pct": 1.24
      },
      {
        "name": "Bruce Lancashire",
        "rawName": "LANCASHIRE, Bruce",
        "party": "The West Party",
        "group": "OTH",
        "votes": 525,
        "pct": 0.99
      },
      {
        "name": "Laxmi Lankala Kenderla",
        "rawName": "LANKALA KENDERLA, Laxmi",
        "party": "The Republican",
        "group": "OTH",
        "votes": 222,
        "pct": 0.42
      }
    ]
  },
  "tarneit": {
    "electorateId": "tarneit",
    "name": "Tarneit",
    "region": "western_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 49258,
    "primaryVotes": {
      "ALP": 10767,
      "COALITION": 14073,
      "GRN": 7714,
      "VS": 2069,
      "ON": 9683,
      "OTH": 4952
    },
    "primaryPercentages": {
      "ALP": 21.9,
      "COALITION": 28.6,
      "GRN": 15.7,
      "VS": 4.2,
      "ON": 19.7,
      "OTH": 10.1
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 72,
        "toCoalition": 21.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 6.8,
        "toOther": 0
      },
      "VS": {
        "toALP": 22.4,
        "toCoalition": 9.6,
        "toGreens": 58.9,
        "toVicSocialists": 0,
        "toOneNation": 9.1,
        "toOther": 0
      },
      "ON": {
        "toALP": 19.5,
        "toCoalition": 80.5,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 26.1,
        "toCoalition": 22.8,
        "toGreens": 21.1,
        "toVicSocialists": 12.4,
        "toOneNation": 17.6,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 26.1,
      "toCoalition": 22.8,
      "toGreens": 21.1,
      "toVicSocialists": 12.4,
      "toOneNation": 17.6,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 22353,
      "coalition": 26905,
      "alpPercent": 45.4,
      "coalitionPercent": 54.6
    },
    "finalTwo": [
      {
        "name": "UPPARLAPALLE, Venkat Ram",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 26905,
        "pct": 54.6
      },
      {
        "name": "WIGHT, Dylan",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 22353,
        "pct": 45.4
      }
    ],
    "candidates": [
      {
        "name": "Venkat Ram Upparlapalle",
        "rawName": "UPPARLAPALLE, Venkat Ram",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 14073,
        "pct": 28.57
      },
      {
        "name": "Dylan Wight",
        "rawName": "WIGHT, Dylan",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 10767,
        "pct": 21.86
      },
      {
        "name": "Walter Villagonzalo",
        "rawName": "VILLAGONZALO, Walter",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 9683,
        "pct": 19.66
      },
      {
        "name": "A. Raheem Rifai",
        "rawName": "RIFAI, A. Raheem",
        "party": "The Greens",
        "group": "GRN",
        "votes": 7714,
        "pct": 15.66
      },
      {
        "name": "Leah Van Keulen",
        "rawName": "VAN KEULEN, Leah",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 2069,
        "pct": 4.2
      },
      {
        "name": "Andrew Elsbury",
        "rawName": "ELSBURY, Andrew",
        "party": "The West Party",
        "group": "OTH",
        "votes": 1933,
        "pct": 3.92
      },
      {
        "name": "Horizana Niyongabire",
        "rawName": "NIYONGABIRE, Horizana",
        "party": "Family First",
        "group": "OTH",
        "votes": 986,
        "pct": 2
      },
      {
        "name": "Aijaz Moinuddin",
        "rawName": "MOINUDDIN, Aijaz",
        "party": "Independent",
        "group": "OTH",
        "votes": 669,
        "pct": 1.36
      },
      {
        "name": "Maurita Rahn",
        "rawName": "RAHN, Maurita",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 469,
        "pct": 0.95
      },
      {
        "name": "Sindhu Sudhagani",
        "rawName": "SUDHAGANI, Sindhu",
        "party": "The Republican",
        "group": "OTH",
        "votes": 346,
        "pct": 0.7
      },
      {
        "name": "Rahima Ibrahim Ahmed",
        "rawName": "AHMED, Rahima Ibrahim",
        "party": "Independent",
        "group": "OTH",
        "votes": 285,
        "pct": 0.58
      },
      {
        "name": "SM Zaberul Islam",
        "rawName": "ISLAM, SM Zaberul",
        "party": "Independent",
        "group": "OTH",
        "votes": 264,
        "pct": 0.54
      }
    ]
  },
  "williamstown": {
    "electorateId": "williamstown",
    "name": "Williamstown",
    "region": "western_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 43243,
    "primaryVotes": {
      "ALP": 9121,
      "COALITION": 9417,
      "GRN": 7432,
      "VS": 3082,
      "ON": 6870,
      "OTH": 7321
    },
    "primaryPercentages": {
      "ALP": 21.1,
      "COALITION": 21.8,
      "GRN": 17.2,
      "VS": 7.1,
      "ON": 15.9,
      "OTH": 16.9
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 14.2,
        "toGreens": 85.8,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 7.2,
        "toCoalition": 1.6,
        "toGreens": 78.7,
        "toVicSocialists": 0,
        "toOneNation": 1.6,
        "toOther": 10.9
      },
      "ON": {
        "toALP": 6.2,
        "toCoalition": 79.1,
        "toGreens": 14.7,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 17.9,
        "toCoalition": 13.3,
        "toGreens": 42,
        "toVicSocialists": 0.7,
        "toOneNation": 11.7,
        "toOther": 14.5
      }
    },
    "minorOtherFlow": {
      "toALP": 15.9,
      "toCoalition": 11.4,
      "toGreens": 29.3,
      "toVicSocialists": 1.4,
      "toOneNation": 10.8,
      "toOther": 31.2
    },
    "topOtherFlow": {
      "toALP": 19.6,
      "toCoalition": 14.9,
      "toGreens": 53,
      "toVicSocialists": 0,
      "toOneNation": 12.5,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18583,
      "coalition": 18583,
      "alpPercent": 43,
      "coalitionPercent": 43
    },
    "finalTwo": [
      {
        "name": "HOCKING, Ben",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 24660,
        "pct": 57
      },
      {
        "name": "LINDEMANN, Paul",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 18583,
        "pct": 43
      }
    ],
    "candidates": [
      {
        "name": "Paul Lindemann",
        "rawName": "LINDEMANN, Paul",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 9417,
        "pct": 21.78
      },
      {
        "name": "Melissa Horne",
        "rawName": "HORNE, Melissa",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 9121,
        "pct": 21.09
      },
      {
        "name": "Ben Hocking",
        "rawName": "HOCKING, Ben",
        "party": "The Greens",
        "group": "GRN",
        "votes": 7432,
        "pct": 17.19
      },
      {
        "name": "Catherine Loughnan",
        "rawName": "LOUGHNAN, Catherine",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 6870,
        "pct": 15.89
      },
      {
        "name": "Gill Gannon",
        "rawName": "GANNON, Gill",
        "party": "The West Party",
        "group": "OTH",
        "votes": 3364,
        "pct": 7.78
      },
      {
        "name": "Tony Briffa",
        "rawName": "BRIFFA, Tony",
        "party": "Independent",
        "group": "OTH",
        "votes": 3281,
        "pct": 7.59
      },
      {
        "name": "Oskar Martin",
        "rawName": "MARTIN, Oskar",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 3082,
        "pct": 7.13
      },
      {
        "name": "Bruce O'Regan",
        "rawName": "O'REGAN, Bruce",
        "party": "Family First",
        "group": "OTH",
        "votes": 607,
        "pct": 1.4
      },
      {
        "name": "Sagar Reddy Yarra",
        "rawName": "YARRA, Sagar Reddy",
        "party": "The Republican",
        "group": "OTH",
        "votes": 69,
        "pct": 0.16
      }
    ]
  },
  "point_cook": {
    "electorateId": "point_cook",
    "name": "Point Cook",
    "region": "western_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 47726,
    "primaryVotes": {
      "ALP": 12144,
      "COALITION": 14923,
      "GRN": 5259,
      "VS": 2336,
      "ON": 10086,
      "OTH": 2978
    },
    "primaryPercentages": {
      "ALP": 25.4,
      "COALITION": 31.3,
      "GRN": 11,
      "VS": 4.9,
      "ON": 21.1,
      "OTH": 6.2
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 74.8,
        "toCoalition": 19,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 6.2,
        "toOther": 0
      },
      "VS": {
        "toALP": 28.1,
        "toCoalition": 7.3,
        "toGreens": 58.1,
        "toVicSocialists": 0,
        "toOneNation": 6.5,
        "toOther": 0
      },
      "ON": {
        "toALP": 18.9,
        "toCoalition": 81.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 20.4,
        "toCoalition": 24.5,
        "toGreens": 17.6,
        "toVicSocialists": 16.7,
        "toOneNation": 20.8,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 20.4,
      "toCoalition": 24.5,
      "toGreens": 17.6,
      "toVicSocialists": 16.7,
      "toOneNation": 20.8,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 21247,
      "coalition": 26479,
      "alpPercent": 44.5,
      "coalitionPercent": 55.5
    },
    "finalTwo": [
      {
        "name": "REDDY, Raja",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 26479,
        "pct": 55.5
      },
      {
        "name": "HILAKARI, Mathew",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 21247,
        "pct": 44.5
      }
    ],
    "candidates": [
      {
        "name": "Raja Reddy",
        "rawName": "REDDY, Raja",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 14923,
        "pct": 31.27
      },
      {
        "name": "Mathew Hilakari",
        "rawName": "HILAKARI, Mathew",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 12144,
        "pct": 25.45
      },
      {
        "name": "Cameron Reid",
        "rawName": "REID, Cameron",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10086,
        "pct": 21.13
      },
      {
        "name": "Ponraj Krishna Pandi",
        "rawName": "KRISHNA PANDI, Ponraj",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5259,
        "pct": 11.02
      },
      {
        "name": "Taylor Laine",
        "rawName": "LAINE, Taylor",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 2336,
        "pct": 4.89
      },
      {
        "name": "Mark Grech",
        "rawName": "GRECH, Mark",
        "party": "The West Party",
        "group": "OTH",
        "votes": 1359,
        "pct": 2.85
      },
      {
        "name": "Keith Meure",
        "rawName": "MEURE, Keith",
        "party": "Family First",
        "group": "OTH",
        "votes": 888,
        "pct": 1.86
      },
      {
        "name": "Paul Kelly",
        "rawName": "KELLY, Paul",
        "party": "Labour DLP",
        "group": "OTH",
        "votes": 611,
        "pct": 1.28
      },
      {
        "name": "Kirti Alle",
        "rawName": "ALLE, Kirti",
        "party": "The Republican",
        "group": "OTH",
        "votes": 120,
        "pct": 0.25
      }
    ]
  },
  "werribee": {
    "electorateId": "werribee",
    "name": "Werribee",
    "region": "western_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 52201,
    "primaryVotes": {
      "ALP": 11486,
      "COALITION": 13534,
      "GRN": 5538,
      "VS": 2784,
      "ON": 12261,
      "OTH": 6598
    },
    "primaryPercentages": {
      "ALP": 22,
      "COALITION": 25.9,
      "GRN": 10.6,
      "VS": 5.3,
      "ON": 23.5,
      "OTH": 12.6
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 66.7,
        "toCoalition": 18.6,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 14.6,
        "toOther": 0
      },
      "VS": {
        "toALP": 15.2,
        "toCoalition": 5.5,
        "toGreens": 63.1,
        "toVicSocialists": 0,
        "toOneNation": 4.1,
        "toOther": 12.1
      },
      "ON": {
        "toALP": 15.8,
        "toCoalition": 84.2,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 19.4,
        "toCoalition": 22.1,
        "toGreens": 28.2,
        "toVicSocialists": 3.9,
        "toOneNation": 20,
        "toOther": 6.4
      }
    },
    "minorOtherFlow": {
      "toALP": 18.4,
      "toCoalition": 15.2,
      "toGreens": 18,
      "toVicSocialists": 12,
      "toOneNation": 16.8,
      "toOther": 19.6
    },
    "topOtherFlow": {
      "toALP": 19.9,
      "toCoalition": 25.4,
      "toGreens": 33.1,
      "toVicSocialists": 0,
      "toOneNation": 21.5,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 22197,
      "coalition": 30004,
      "alpPercent": 42.5,
      "coalitionPercent": 57.5
    },
    "finalTwo": [
      {
        "name": "CLARK, Reece",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 30004,
        "pct": 57.5
      },
      {
        "name": "LISTER, John",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 22197,
        "pct": 42.5
      }
    ],
    "candidates": [
      {
        "name": "Reece Clark",
        "rawName": "CLARK, Reece",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 13534,
        "pct": 25.93
      },
      {
        "name": "Paul Pateras",
        "rawName": "PATERAS, Paul",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 12261,
        "pct": 23.49
      },
      {
        "name": "John Lister",
        "rawName": "LISTER, John",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 11486,
        "pct": 22
      },
      {
        "name": "Tushar Kumar",
        "rawName": "KUMAR, Tushar",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5538,
        "pct": 10.61
      },
      {
        "name": "Paul Hopper",
        "rawName": "HOPPER, Paul",
        "party": "The West Party",
        "group": "OTH",
        "votes": 4190,
        "pct": 8.03
      },
      {
        "name": "Sue Munro",
        "rawName": "MUNRO, Sue",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 2784,
        "pct": 5.33
      },
      {
        "name": "Matt Emerson",
        "rawName": "EMERSON, Matt",
        "party": "Family First",
        "group": "OTH",
        "votes": 1515,
        "pct": 2.9
      },
      {
        "name": "Jeremy Orchard",
        "rawName": "ORCHARD, Jeremy",
        "party": "Labour DLP",
        "group": "OTH",
        "votes": 388,
        "pct": 0.74
      },
      {
        "name": "Monica Sharma Raizada",
        "rawName": "RAIZADA, Monica Sharma",
        "party": "Independent",
        "group": "OTH",
        "votes": 336,
        "pct": 0.64
      },
      {
        "name": "Sandhya Kayagurla",
        "rawName": "KAYAGURLA, Sandhya",
        "party": "The Republican",
        "group": "OTH",
        "votes": 169,
        "pct": 0.32
      }
    ]
  },
  "niddrie": {
    "electorateId": "niddrie",
    "name": "Niddrie",
    "region": "western_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44689,
    "primaryVotes": {
      "ALP": 9926,
      "COALITION": 17326,
      "GRN": 4204,
      "VS": 1510,
      "ON": 9556,
      "OTH": 2167
    },
    "primaryPercentages": {
      "ALP": 22.2,
      "COALITION": 38.8,
      "GRN": 9.4,
      "VS": 3.4,
      "ON": 21.4,
      "OTH": 4.8
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 76.5,
        "toCoalition": 16.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.4,
        "toOther": 0
      },
      "VS": {
        "toALP": 11.5,
        "toCoalition": 7.2,
        "toGreens": 76.4,
        "toVicSocialists": 0,
        "toOneNation": 4.9,
        "toOther": 0
      },
      "ON": {
        "toALP": 9.5,
        "toCoalition": 90.5,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 19.7,
        "toCoalition": 20.3,
        "toGreens": 23.9,
        "toVicSocialists": 12.5,
        "toOneNation": 23.7,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 19.7,
      "toCoalition": 20.3,
      "toGreens": 23.9,
      "toVicSocialists": 12.5,
      "toOneNation": 23.7,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 16216,
      "coalition": 28473,
      "alpPercent": 36.3,
      "coalitionPercent": 63.7
    },
    "finalTwo": [
      {
        "name": "BYRNE, Samantha",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 28473,
        "pct": 63.7
      },
      {
        "name": "CARROLL, Ben",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 16216,
        "pct": 36.3
      }
    ],
    "candidates": [
      {
        "name": "Samantha Byrne",
        "rawName": "BYRNE, Samantha",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 17326,
        "pct": 38.77
      },
      {
        "name": "Ben Carroll",
        "rawName": "CARROLL, Ben",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 9926,
        "pct": 22.21
      },
      {
        "name": "Jason Taverna",
        "rawName": "TAVERNA, Jason",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 9556,
        "pct": 21.38
      },
      {
        "name": "Lana Nguyen",
        "rawName": "NGUYEN, Lana",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4204,
        "pct": 9.41
      },
      {
        "name": "Brendan Laws",
        "rawName": "LAWS, Brendan",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1510,
        "pct": 3.38
      },
      {
        "name": "George Theodorou",
        "rawName": "THEODOROU, George",
        "party": "Family First",
        "group": "OTH",
        "votes": 655,
        "pct": 1.47
      },
      {
        "name": "Salomae Haselgrove",
        "rawName": "HASELGROVE, Salomae",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 511,
        "pct": 1.14
      },
      {
        "name": "Sam Sfameni",
        "rawName": "SFAMENI, Sam",
        "party": "Independent",
        "group": "OTH",
        "votes": 434,
        "pct": 0.97
      },
      {
        "name": "Brett Patrikeos",
        "rawName": "PATRIKEOS, Brett",
        "party": "The West Party",
        "group": "OTH",
        "votes": 326,
        "pct": 0.73
      },
      {
        "name": "Domenic Mete",
        "rawName": "METE, Domenic",
        "party": "Labour DLP",
        "group": "OTH",
        "votes": 184,
        "pct": 0.41
      },
      {
        "name": "Karthik Reddy Chittedi",
        "rawName": "CHITTEDI, Karthik Reddy",
        "party": "The Republican",
        "group": "OTH",
        "votes": 57,
        "pct": 0.13
      }
    ]
  },
  "sunbury": {
    "electorateId": "sunbury",
    "name": "Sunbury",
    "region": "western_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44043,
    "primaryVotes": {
      "ALP": 7510,
      "COALITION": 13313,
      "GRN": 4277,
      "VS": 2659,
      "ON": 13484,
      "OTH": 2800
    },
    "primaryPercentages": {
      "ALP": 17.1,
      "COALITION": 30.2,
      "GRN": 9.7,
      "VS": 6,
      "ON": 30.6,
      "OTH": 6.4
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 85.7,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 14.3,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 75.2,
        "toCoalition": 16.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 8.8,
        "toOther": 0
      },
      "VS": {
        "toALP": 12.4,
        "toCoalition": 6.6,
        "toGreens": 67.6,
        "toVicSocialists": 0,
        "toOneNation": 13.3,
        "toOther": 0
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 14.6,
        "toCoalition": 22.8,
        "toGreens": 28.9,
        "toVicSocialists": 14.6,
        "toOneNation": 19,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 14.6,
      "toCoalition": 22.8,
      "toGreens": 28.9,
      "toVicSocialists": 14.6,
      "toOneNation": 19,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 17015,
      "coalition": 27028,
      "alpPercent": 38.6,
      "coalitionPercent": 61.4
    },
    "finalTwo": [
      {
        "name": "COTTOM, Simmone",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 27028,
        "pct": 61.4
      },
      {
        "name": "DABROWSKI, Elita",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 17015,
        "pct": 38.6
      }
    ],
    "candidates": [
      {
        "name": "Elita Dabrowski",
        "rawName": "DABROWSKI, Elita",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 13484,
        "pct": 30.62
      },
      {
        "name": "Simmone Cottom",
        "rawName": "COTTOM, Simmone",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 13313,
        "pct": 30.23
      },
      {
        "name": "Josh Bull",
        "rawName": "BULL, Josh",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 7510,
        "pct": 17.05
      },
      {
        "name": "Lauren Granger-Brown",
        "rawName": "GRANGER-BROWN, Lauren",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4277,
        "pct": 9.71
      },
      {
        "name": "Adam Bremner",
        "rawName": "BREMNER, Adam",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 2659,
        "pct": 6.04
      },
      {
        "name": "Elmer Batres",
        "rawName": "BATRES, Elmer",
        "party": "Family First",
        "group": "OTH",
        "votes": 842,
        "pct": 1.91
      },
      {
        "name": "Rohanna Mohr",
        "rawName": "MOHR, Rohanna",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 773,
        "pct": 1.76
      },
      {
        "name": "Steve Jack Medcraft",
        "rawName": "MEDCRAFT, Steve Jack",
        "party": "Independent",
        "group": "OTH",
        "votes": 460,
        "pct": 1.04
      },
      {
        "name": "John Stafford",
        "rawName": "STAFFORD, John",
        "party": "Labour DLP",
        "group": "OTH",
        "votes": 395,
        "pct": 0.9
      },
      {
        "name": "Geoff Vine",
        "rawName": "VINE, Geoff",
        "party": "The West Party",
        "group": "OTH",
        "votes": 272,
        "pct": 0.62
      },
      {
        "name": "Bhasker Reddy Bethi",
        "rawName": "BETHI, Bhasker Reddy",
        "party": "The Republican",
        "group": "OTH",
        "votes": 58,
        "pct": 0.13
      }
    ]
  },
  "rowville": {
    "electorateId": "rowville",
    "name": "Rowville",
    "region": "se_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 45067,
    "primaryVotes": {
      "ALP": 6820,
      "COALITION": 21988,
      "GRN": 5482,
      "VS": 1066,
      "ON": 8143,
      "OTH": 1568
    },
    "primaryPercentages": {
      "ALP": 15.1,
      "COALITION": 48.8,
      "GRN": 12.2,
      "VS": 2.4,
      "ON": 18.1,
      "OTH": 3.5
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 69.4,
        "toCoalition": 24.5,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 6.1,
        "toOther": 0
      },
      "VS": {
        "toALP": 11.1,
        "toCoalition": 4.3,
        "toGreens": 72.7,
        "toVicSocialists": 0,
        "toOneNation": 5.3,
        "toOther": 6.7
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 91.7,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 11.4,
        "toCoalition": 26.9,
        "toGreens": 17.8,
        "toVicSocialists": 2,
        "toOneNation": 35.7,
        "toOther": 6.3
      }
    },
    "minorOtherFlow": {
      "toALP": 7.8,
      "toCoalition": 24.7,
      "toGreens": 8.6,
      "toVicSocialists": 9.7,
      "toOneNation": 18.6,
      "toOther": 30.6
    },
    "topOtherFlow": {
      "toALP": 12.4,
      "toCoalition": 27.4,
      "toGreens": 20.1,
      "toVicSocialists": 0,
      "toOneNation": 40.1,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 12480,
      "coalition": 32587,
      "alpPercent": 27.7,
      "coalitionPercent": 72.3
    },
    "finalTwo": [
      {
        "name": "WILLIAMS, Max",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 32587,
        "pct": 72.3
      },
      {
        "name": "SHAHBAZ, Muhammad",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 12480,
        "pct": 27.7
      }
    ],
    "candidates": [
      {
        "name": "Max Williams",
        "rawName": "WILLIAMS, Max",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 21988,
        "pct": 48.79
      },
      {
        "name": "Bradley Watt",
        "rawName": "WATT, Bradley",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 8143,
        "pct": 18.07
      },
      {
        "name": "Muhammad Shahbaz",
        "rawName": "SHAHBAZ, Muhammad",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 6820,
        "pct": 15.13
      },
      {
        "name": "David Massey",
        "rawName": "MASSEY, David",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5482,
        "pct": 12.16
      },
      {
        "name": "Fiona Dobrzynski",
        "rawName": "DOBRZYNSKI, Fiona",
        "party": "Family First",
        "group": "OTH",
        "votes": 1208,
        "pct": 2.68
      },
      {
        "name": "Lars Hiemstra",
        "rawName": "HIEMSTRA, Lars",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1066,
        "pct": 2.37
      },
      {
        "name": "Scott Robson",
        "rawName": "ROBSON, Scott",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 360,
        "pct": 0.8
      }
    ]
  },
  "berwick": {
    "electorateId": "berwick",
    "name": "Berwick",
    "region": "se_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 58405,
    "primaryVotes": {
      "ALP": 8728,
      "COALITION": 27656,
      "GRN": 7631,
      "VS": 887,
      "ON": 11269,
      "OTH": 2234
    },
    "primaryPercentages": {
      "ALP": 14.9,
      "COALITION": 47.4,
      "GRN": 13.1,
      "VS": 1.5,
      "ON": 19.3,
      "OTH": 3.8
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 70.7,
        "toCoalition": 22.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.2,
        "toOther": 0
      },
      "VS": {
        "toALP": 9.1,
        "toCoalition": 10.8,
        "toGreens": 71.5,
        "toVicSocialists": 0,
        "toOneNation": 3.3,
        "toOther": 5.3
      },
      "ON": {
        "toALP": 10.2,
        "toCoalition": 89.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 10.9,
        "toCoalition": 23.1,
        "toGreens": 19.7,
        "toVicSocialists": 5.4,
        "toOneNation": 29.9,
        "toOther": 11.1
      }
    },
    "minorOtherFlow": {
      "toALP": 10,
      "toCoalition": 23,
      "toGreens": 15.1,
      "toVicSocialists": 12.7,
      "toOneNation": 12.7,
      "toOther": 26.4
    },
    "topOtherFlow": {
      "toALP": 11.5,
      "toCoalition": 23.1,
      "toGreens": 23,
      "toVicSocialists": 0,
      "toOneNation": 42.4,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 16664,
      "coalition": 41741,
      "alpPercent": 28.5,
      "coalitionPercent": 71.5
    },
    "finalTwo": [
      {
        "name": "BATTIN, Brad",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 41741,
        "pct": 71.5
      },
      {
        "name": "KHAN, Rana",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 16664,
        "pct": 28.5
      }
    ],
    "candidates": [
      {
        "name": "Brad Battin",
        "rawName": "BATTIN, Brad",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 27656,
        "pct": 47.35
      },
      {
        "name": "Michael Piastrino",
        "rawName": "PIASTRINO, Michael",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 11269,
        "pct": 19.29
      },
      {
        "name": "Rana Khan",
        "rawName": "KHAN, Rana",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 8728,
        "pct": 14.94
      },
      {
        "name": "Roshan De Silva",
        "rawName": "DE SILVA, Roshan",
        "party": "The Greens",
        "group": "GRN",
        "votes": 7631,
        "pct": 13.07
      },
      {
        "name": "Vincenzo De Paolis",
        "rawName": "DE PAOLIS, Vincenzo",
        "party": "Family First",
        "group": "OTH",
        "votes": 1149,
        "pct": 1.97
      },
      {
        "name": "Nalinda Amarasiri Gunawardana",
        "rawName": "AMARASIRI GUNAWARDANA, Nalinda",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 887,
        "pct": 1.52
      },
      {
        "name": "Ethelyn King",
        "rawName": "KING, Ethelyn",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 471,
        "pct": 0.81
      },
      {
        "name": "David John",
        "rawName": "JOHN, David",
        "party": "Independent",
        "group": "OTH",
        "votes": 366,
        "pct": 0.63
      },
      {
        "name": "Scott Dowling",
        "rawName": "DOWLING, Scott",
        "party": "Citizens Party",
        "group": "OTH",
        "votes": 248,
        "pct": 0.42
      }
    ]
  },
  "carrum": {
    "electorateId": "carrum",
    "name": "Carrum",
    "region": "se_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 47289,
    "primaryVotes": {
      "ALP": 10046,
      "COALITION": 15812,
      "GRN": 5781,
      "VS": 1166,
      "ON": 11704,
      "OTH": 2780
    },
    "primaryPercentages": {
      "ALP": 21.2,
      "COALITION": 33.4,
      "GRN": 12.2,
      "VS": 2.5,
      "ON": 24.7,
      "OTH": 5.9
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 74.9,
        "toCoalition": 17.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 8,
        "toOther": 0
      },
      "VS": {
        "toALP": 9.6,
        "toCoalition": 3.5,
        "toGreens": 64,
        "toVicSocialists": 0,
        "toOneNation": 5.6,
        "toOther": 17.4
      },
      "ON": {
        "toALP": 15.9,
        "toCoalition": 84.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 16.7,
        "toCoalition": 13.3,
        "toGreens": 35.7,
        "toVicSocialists": 3.9,
        "toOneNation": 20.9,
        "toOther": 9.5
      }
    },
    "minorOtherFlow": {
      "toALP": 11.8,
      "toCoalition": 13.9,
      "toGreens": 24.2,
      "toVicSocialists": 9.4,
      "toOneNation": 17.9,
      "toOther": 22.8
    },
    "topOtherFlow": {
      "toALP": 20.2,
      "toCoalition": 12.9,
      "toGreens": 43.9,
      "toVicSocialists": 0,
      "toOneNation": 23,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18645,
      "coalition": 28644,
      "alpPercent": 39.4,
      "coalitionPercent": 60.6
    },
    "finalTwo": [
      {
        "name": "SHELLEY, Jeff",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 28644,
        "pct": 60.6
      },
      {
        "name": "KILKENNY, Sonya",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 18645,
        "pct": 39.4
      }
    ],
    "candidates": [
      {
        "name": "Jeff Shelley",
        "rawName": "SHELLEY, Jeff",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 15812,
        "pct": 33.44
      },
      {
        "name": "Joshua Mathews",
        "rawName": "MATHEWS, Joshua",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 11704,
        "pct": 24.75
      },
      {
        "name": "Sonya Kilkenny",
        "rawName": "KILKENNY, Sonya",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 10046,
        "pct": 21.24
      },
      {
        "name": "Zoe Pegrum",
        "rawName": "PEGRUM, Zoe",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5781,
        "pct": 12.22
      },
      {
        "name": "Harley Mackenzie",
        "rawName": "MACKENZIE, Harley",
        "party": "Legalise Cannabis Victoria",
        "group": "OTH",
        "votes": 1399,
        "pct": 2.96
      },
      {
        "name": "Reema Ababneh",
        "rawName": "ABABNEH, Reema",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1166,
        "pct": 2.47
      },
      {
        "name": "Carolyn Moore",
        "rawName": "MOORE, Carolyn",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 901,
        "pct": 1.91
      },
      {
        "name": "Trevor Smith",
        "rawName": "SMITH, Trevor",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 480,
        "pct": 1.02
      }
    ]
  },
  "cranbourne": {
    "electorateId": "cranbourne",
    "name": "Cranbourne",
    "region": "se_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 49813,
    "primaryVotes": {
      "ALP": 11947,
      "COALITION": 14591,
      "GRN": 6166,
      "VS": 1080,
      "ON": 12281,
      "OTH": 3748
    },
    "primaryPercentages": {
      "ALP": 24,
      "COALITION": 29.3,
      "GRN": 12.4,
      "VS": 2.2,
      "ON": 24.7,
      "OTH": 7.5
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 64.3,
        "toCoalition": 25.9,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 9.8,
        "toOther": 0
      },
      "VS": {
        "toALP": 10.7,
        "toCoalition": 3.6,
        "toGreens": 63.7,
        "toVicSocialists": 0,
        "toOneNation": 2.8,
        "toOther": 19.2
      },
      "ON": {
        "toALP": 14.4,
        "toCoalition": 85.6,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 14,
        "toCoalition": 18.2,
        "toGreens": 36.4,
        "toVicSocialists": 0.4,
        "toOneNation": 23.5,
        "toOther": 7.6
      }
    },
    "minorOtherFlow": {
      "toALP": 12.8,
      "toCoalition": 23.9,
      "toGreens": 15,
      "toVicSocialists": 0.8,
      "toOneNation": 30.1,
      "toOther": 17.3
    },
    "topOtherFlow": {
      "toALP": 14.9,
      "toCoalition": 13.7,
      "toGreens": 52.9,
      "toVicSocialists": 0,
      "toOneNation": 18.5,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 20114,
      "coalition": 29699,
      "alpPercent": 40.4,
      "coalitionPercent": 59.6
    },
    "finalTwo": [
      {
        "name": "TRIPODI, Gino",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 29699,
        "pct": 59.6
      },
      {
        "name": "RICHARDS, Pauline",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 20114,
        "pct": 40.4
      }
    ],
    "candidates": [
      {
        "name": "Gino Tripodi",
        "rawName": "TRIPODI, Gino",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 14591,
        "pct": 29.29
      },
      {
        "name": "Andrew Hirst",
        "rawName": "HIRST, Andrew",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 12281,
        "pct": 24.65
      },
      {
        "name": "Pauline Richards",
        "rawName": "RICHARDS, Pauline",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 11947,
        "pct": 23.98
      },
      {
        "name": "Annalise Mercer",
        "rawName": "MERCER, Annalise",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6166,
        "pct": 12.38
      },
      {
        "name": "Liam Urquiola",
        "rawName": "URQUIOLA, Liam",
        "party": "Legalise Cannabis Victoria",
        "group": "OTH",
        "votes": 1950,
        "pct": 3.91
      },
      {
        "name": "Shane Foreman",
        "rawName": "FOREMAN, Shane",
        "party": "Family First",
        "group": "OTH",
        "votes": 1260,
        "pct": 2.53
      },
      {
        "name": "Reem Yunis",
        "rawName": "YUNIS, Reem",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1080,
        "pct": 2.17
      },
      {
        "name": "Craig Baird",
        "rawName": "BAIRD, Craig",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 538,
        "pct": 1.08
      }
    ]
  },
  "dandenong": {
    "electorateId": "dandenong",
    "name": "Dandenong",
    "region": "se_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 42603,
    "primaryVotes": {
      "ALP": 14650,
      "COALITION": 10868,
      "GRN": 6240,
      "VS": 1271,
      "ON": 7267,
      "OTH": 2307
    },
    "primaryPercentages": {
      "ALP": 34.4,
      "COALITION": 25.5,
      "GRN": 14.6,
      "VS": 3,
      "ON": 17.1,
      "OTH": 5.4
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 73,
        "toCoalition": 17.9,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 9.1,
        "toOther": 0
      },
      "VS": {
        "toALP": 12,
        "toCoalition": 12.8,
        "toGreens": 59.1,
        "toVicSocialists": 0,
        "toOneNation": 3.1,
        "toOther": 13.1
      },
      "ON": {
        "toALP": 19,
        "toCoalition": 81,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 25,
        "toCoalition": 22,
        "toGreens": 24.2,
        "toVicSocialists": 5.3,
        "toOneNation": 23.5,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 25,
      "toCoalition": 22,
      "toGreens": 24.2,
      "toVicSocialists": 5.3,
      "toOneNation": 23.5,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 22672,
      "coalition": 19931,
      "alpPercent": 53.2,
      "coalitionPercent": 46.8
    },
    "finalTwo": [
      {
        "name": "WILLIAMS, Gabrielle",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 22672,
        "pct": 53.2
      },
      {
        "name": "BILLINGS, William",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 19931,
        "pct": 46.8
      }
    ],
    "candidates": [
      {
        "name": "Gabrielle Williams",
        "rawName": "WILLIAMS, Gabrielle",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 14650,
        "pct": 34.39
      },
      {
        "name": "William Billings",
        "rawName": "BILLINGS, William",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 10868,
        "pct": 25.51
      },
      {
        "name": "Glenda Wright",
        "rawName": "WRIGHT, Glenda",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 7267,
        "pct": 17.06
      },
      {
        "name": "Catherine D'Arcy",
        "rawName": "D'ARCY, Catherine",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6240,
        "pct": 14.65
      },
      {
        "name": "Jack Mcmahon",
        "rawName": "McMAHON, Jack",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1271,
        "pct": 2.98
      },
      {
        "name": "Jacqueline Harvey",
        "rawName": "HARVEY, Jacqueline",
        "party": "Family First",
        "group": "OTH",
        "votes": 1260,
        "pct": 2.96
      },
      {
        "name": "Arshad Ali Khan",
        "rawName": "KHAN, Arshad Ali",
        "party": "Independent",
        "group": "OTH",
        "votes": 685,
        "pct": 1.61
      },
      {
        "name": "Jordan Forte",
        "rawName": "FORTE, Jordan",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 362,
        "pct": 0.85
      }
    ]
  },
  "frankston": {
    "electorateId": "frankston",
    "name": "Frankston",
    "region": "se_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 42676,
    "primaryVotes": {
      "ALP": 8156,
      "COALITION": 13057,
      "GRN": 6568,
      "VS": 1291,
      "ON": 9004,
      "OTH": 4600
    },
    "primaryPercentages": {
      "ALP": 19.1,
      "COALITION": 30.6,
      "GRN": 15.4,
      "VS": 3,
      "ON": 21.1,
      "OTH": 10.8
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 16.8,
        "toGreens": 77.8,
        "toVicSocialists": 0,
        "toOneNation": 5.5,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 5.6,
        "toCoalition": 3.3,
        "toGreens": 74.9,
        "toVicSocialists": 0,
        "toOneNation": 2.5,
        "toOther": 13.7
      },
      "ON": {
        "toALP": 0,
        "toCoalition": 79,
        "toGreens": 21,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 20.5,
        "toCoalition": 14.8,
        "toGreens": 34.2,
        "toVicSocialists": 4.2,
        "toOneNation": 17.4,
        "toOther": 8.9
      }
    },
    "minorOtherFlow": {
      "toALP": 13.8,
      "toCoalition": 16.3,
      "toGreens": 27.8,
      "toVicSocialists": 7.8,
      "toOneNation": 17.6,
      "toOther": 16.7
    },
    "topOtherFlow": {
      "toALP": 28.1,
      "toCoalition": 13.2,
      "toGreens": 41.4,
      "toVicSocialists": 0,
      "toOneNation": 17.2,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18954,
      "coalition": 23722,
      "alpPercent": 44.4,
      "coalitionPercent": 55.6
    },
    "finalTwo": [
      {
        "name": "AMBRY, Bree",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 23722,
        "pct": 55.6
      },
      {
        "name": "GOULAS, Katie",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 18954,
        "pct": 44.4
      }
    ],
    "candidates": [
      {
        "name": "Bree Ambry",
        "rawName": "AMBRY, Bree",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 13057,
        "pct": 30.6
      },
      {
        "name": "Paul Stafford",
        "rawName": "STAFFORD, Paul",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 9004,
        "pct": 21.1
      },
      {
        "name": "Paul Edbrooke",
        "rawName": "EDBROOKE, Paul",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 8156,
        "pct": 19.11
      },
      {
        "name": "Katie Goulas",
        "rawName": "GOULAS, Katie",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6568,
        "pct": 15.39
      },
      {
        "name": "Jeff Knipe",
        "rawName": "KNIPE, Jeff",
        "party": "Legalise Cannabis Victoria",
        "group": "OTH",
        "votes": 1794,
        "pct": 4.2
      },
      {
        "name": "Andrew Cheeseman",
        "rawName": "CHEESEMAN, Andrew",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1291,
        "pct": 3.03
      },
      {
        "name": "Chrysten Abraham",
        "rawName": "ABRAHAM, Chrysten",
        "party": "Independent",
        "group": "OTH",
        "votes": 868,
        "pct": 2.03
      },
      {
        "name": "Julie Harman",
        "rawName": "HARMAN, Julie",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 821,
        "pct": 1.92
      },
      {
        "name": "Peter Nicholes",
        "rawName": "NICHOLES, Peter",
        "party": "Family First",
        "group": "OTH",
        "votes": 658,
        "pct": 1.54
      },
      {
        "name": "Henry Kelsall",
        "rawName": "KELSALL, Henry",
        "party": "Independent",
        "group": "OTH",
        "votes": 278,
        "pct": 0.65
      },
      {
        "name": "Nicola Barry",
        "rawName": "BARRY, Nicola",
        "party": "Independent",
        "group": "OTH",
        "votes": 181,
        "pct": 0.42
      }
    ]
  },
  "mordialloc": {
    "electorateId": "mordialloc",
    "name": "Mordialloc",
    "region": "se_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 48417,
    "primaryVotes": {
      "ALP": 10229,
      "COALITION": 20771,
      "GRN": 7017,
      "VS": 1532,
      "ON": 6746,
      "OTH": 2122
    },
    "primaryPercentages": {
      "ALP": 21.1,
      "COALITION": 42.9,
      "GRN": 14.5,
      "VS": 3.2,
      "ON": 13.9,
      "OTH": 4.4
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 76.5,
        "toCoalition": 23.5,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "VS": {
        "toALP": 9.1,
        "toCoalition": 9,
        "toGreens": 77.4,
        "toVicSocialists": 0,
        "toOneNation": 4.5,
        "toOther": 0
      },
      "ON": {
        "toALP": 4.8,
        "toCoalition": 84.9,
        "toGreens": 10.3,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 14,
        "toCoalition": 20.3,
        "toGreens": 27.4,
        "toVicSocialists": 13.9,
        "toOneNation": 24.3,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 14,
      "toCoalition": 20.3,
      "toGreens": 27.4,
      "toVicSocialists": 13.9,
      "toOneNation": 24.3,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18523,
      "coalition": 29894,
      "alpPercent": 38.3,
      "coalitionPercent": 61.7
    },
    "finalTwo": [
      {
        "name": "O'HALLORAN, Paul",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 29894,
        "pct": 61.7
      },
      {
        "name": "RICHARDSON, Tim",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 18523,
        "pct": 38.3
      }
    ],
    "candidates": [
      {
        "name": "Paul O'Halloran",
        "rawName": "O'HALLORAN, Paul",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 20771,
        "pct": 42.9
      },
      {
        "name": "Tim Richardson",
        "rawName": "RICHARDSON, Tim",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 10229,
        "pct": 21.13
      },
      {
        "name": "Alex Breskin",
        "rawName": "BRESKIN, Alex",
        "party": "The Greens",
        "group": "GRN",
        "votes": 7017,
        "pct": 14.49
      },
      {
        "name": "Nadia Ticehurst",
        "rawName": "TICEHURST, Nadia",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 6746,
        "pct": 13.93
      },
      {
        "name": "Mahee Hossain",
        "rawName": "HOSSAIN, Mahee",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1532,
        "pct": 3.16
      },
      {
        "name": "Renee Thompson",
        "rawName": "THOMPSON, Renee",
        "party": "Legalise Cannabis Victoria",
        "group": "OTH",
        "votes": 1062,
        "pct": 2.19
      },
      {
        "name": "Lily Potucek",
        "rawName": "POTUCEK, Lily",
        "party": "Family First",
        "group": "OTH",
        "votes": 692,
        "pct": 1.43
      },
      {
        "name": "Rachel Versteegen",
        "rawName": "VERSTEEGEN, Rachel",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 368,
        "pct": 0.76
      }
    ]
  },
  "mulgrave": {
    "electorateId": "mulgrave",
    "name": "Mulgrave",
    "region": "se_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 40580,
    "primaryVotes": {
      "ALP": 11376,
      "COALITION": 13754,
      "GRN": 4534,
      "VS": 981,
      "ON": 5967,
      "OTH": 3968
    },
    "primaryPercentages": {
      "ALP": 28,
      "COALITION": 33.9,
      "GRN": 11.2,
      "VS": 2.4,
      "ON": 14.7,
      "OTH": 9.8
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 73.3,
        "toCoalition": 19.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 6.9,
        "toOther": 0
      },
      "VS": {
        "toALP": 12.1,
        "toCoalition": 4.4,
        "toGreens": 66.5,
        "toVicSocialists": 0,
        "toOneNation": 3.9,
        "toOther": 13.2
      },
      "ON": {
        "toALP": 14.3,
        "toCoalition": 85.7,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 16.1,
        "toCoalition": 38.7,
        "toGreens": 13.8,
        "toVicSocialists": 1.7,
        "toOneNation": 23.6,
        "toOther": 6.1
      }
    },
    "minorOtherFlow": {
      "toALP": 12.2,
      "toCoalition": 19.9,
      "toGreens": 11.2,
      "toVicSocialists": 6.5,
      "toOneNation": 27,
      "toOther": 23.2
    },
    "topOtherFlow": {
      "toALP": 17.5,
      "toCoalition": 45.4,
      "toGreens": 14.8,
      "toVicSocialists": 0,
      "toOneNation": 22.3,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 17555,
      "coalition": 23025,
      "alpPercent": 43.3,
      "coalitionPercent": 56.7
    },
    "finalTwo": [
      {
        "name": "TRAN, Charles",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 23025,
        "pct": 56.7
      },
      {
        "name": "FOSTER, Eden",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 17555,
        "pct": 43.3
      }
    ],
    "candidates": [
      {
        "name": "Charles Tran",
        "rawName": "TRAN, Charles",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 13754,
        "pct": 33.89
      },
      {
        "name": "Eden Foster",
        "rawName": "FOSTER, Eden",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 11376,
        "pct": 28.03
      },
      {
        "name": "Cody Rebbechi",
        "rawName": "REBBECHI, Cody",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 5967,
        "pct": 14.7
      },
      {
        "name": "Paul J Schofield",
        "rawName": "SCHOFIELD, Paul J",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4534,
        "pct": 11.17
      },
      {
        "name": "Ian Cook",
        "rawName": "COOK, Ian",
        "party": "Independent",
        "group": "OTH",
        "votes": 2815,
        "pct": 6.94
      },
      {
        "name": "Connor Buchanan",
        "rawName": "BUCHANAN, Connor",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 981,
        "pct": 2.42
      },
      {
        "name": "Stewart Dobrzynski",
        "rawName": "DOBRZYNSKI, Stewart",
        "party": "Family First",
        "group": "OTH",
        "votes": 690,
        "pct": 1.7
      },
      {
        "name": "Fotini Theodossopoulou",
        "rawName": "THEODOSSOPOULOU, Fotini",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 463,
        "pct": 1.14
      }
    ]
  },
  "narre_warren_n": {
    "electorateId": "narre_warren_n",
    "name": "Narre Warren North",
    "region": "se_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 45165,
    "primaryVotes": {
      "ALP": 11362,
      "COALITION": 13301,
      "GRN": 6084,
      "VS": 989,
      "ON": 10750,
      "OTH": 2679
    },
    "primaryPercentages": {
      "ALP": 25.2,
      "COALITION": 29.4,
      "GRN": 13.5,
      "VS": 2.2,
      "ON": 23.8,
      "OTH": 5.9
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 74.8,
        "toCoalition": 17.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.4,
        "toOther": 0
      },
      "VS": {
        "toALP": 6,
        "toCoalition": 3.6,
        "toGreens": 70.8,
        "toVicSocialists": 0,
        "toOneNation": 2.8,
        "toOther": 16.8
      },
      "ON": {
        "toALP": 11.3,
        "toCoalition": 88.7,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 14.6,
        "toCoalition": 18.6,
        "toGreens": 27.5,
        "toVicSocialists": 0.6,
        "toOneNation": 30,
        "toOther": 8.6
      }
    },
    "minorOtherFlow": {
      "toALP": 16.1,
      "toCoalition": 15.8,
      "toGreens": 38,
      "toVicSocialists": 1.1,
      "toOneNation": 25.3,
      "toOther": 3.6
    },
    "topOtherFlow": {
      "toALP": 12.4,
      "toCoalition": 22.7,
      "toGreens": 12.3,
      "toVicSocialists": 0,
      "toOneNation": 36.9,
      "toOther": 15.8
    },
    "twoPartyPreferred": {
      "alp": 18991,
      "coalition": 26174,
      "alpPercent": 42,
      "coalitionPercent": 58
    },
    "finalTwo": [
      {
        "name": "NATHANIELSZ, Shemane",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 26174,
        "pct": 58
      },
      {
        "name": "WILSON, Belinda",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 18991,
        "pct": 42
      }
    ],
    "candidates": [
      {
        "name": "Shemane Nathanielsz",
        "rawName": "NATHANIELSZ, Shemane",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 13301,
        "pct": 29.45
      },
      {
        "name": "Belinda Wilson",
        "rawName": "WILSON, Belinda",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 11362,
        "pct": 25.16
      },
      {
        "name": "Sebastian Crutchfield",
        "rawName": "CRUTCHFIELD, Sebastian",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10750,
        "pct": 23.8
      },
      {
        "name": "Hayley Perry",
        "rawName": "PERRY, Hayley",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6084,
        "pct": 13.47
      },
      {
        "name": "Cristina Emmanuel",
        "rawName": "EMMANUEL, Cristina",
        "party": "Family First",
        "group": "OTH",
        "votes": 1153,
        "pct": 2.55
      },
      {
        "name": "Martin Leahy",
        "rawName": "LEAHY, Martin",
        "party": "Legalise Cannabis Victoria",
        "group": "OTH",
        "votes": 1153,
        "pct": 2.55
      },
      {
        "name": "Lachlan Mccracken",
        "rawName": "McCRACKEN, Lachlan",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 989,
        "pct": 2.19
      },
      {
        "name": "Joshua Utoyo",
        "rawName": "UTOYO, Joshua",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 373,
        "pct": 0.83
      }
    ]
  },
  "narre_warren_s": {
    "electorateId": "narre_warren_s",
    "name": "Narre Warren South",
    "region": "se_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 48319,
    "primaryVotes": {
      "ALP": 13195,
      "COALITION": 12634,
      "GRN": 6902,
      "VS": 1219,
      "ON": 10726,
      "OTH": 3643
    },
    "primaryPercentages": {
      "ALP": 27.3,
      "COALITION": 26.1,
      "GRN": 14.3,
      "VS": 2.5,
      "ON": 22.2,
      "OTH": 7.5
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 72.3,
        "toCoalition": 19.3,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 8.5,
        "toOther": 0
      },
      "VS": {
        "toALP": 6.4,
        "toCoalition": 4.3,
        "toGreens": 44.7,
        "toVicSocialists": 0,
        "toOneNation": 7.2,
        "toOther": 37.5
      },
      "ON": {
        "toALP": 21.7,
        "toCoalition": 78.3,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 14,
        "toCoalition": 17.9,
        "toGreens": 28.5,
        "toVicSocialists": 0.8,
        "toOneNation": 31.3,
        "toOther": 7.4
      }
    },
    "minorOtherFlow": {
      "toALP": 10.5,
      "toCoalition": 16.8,
      "toGreens": 16.4,
      "toVicSocialists": 1.6,
      "toOneNation": 40.1,
      "toOther": 14.5
    },
    "topOtherFlow": {
      "toALP": 17.7,
      "toCoalition": 19.1,
      "toGreens": 41.1,
      "toVicSocialists": 0,
      "toOneNation": 22.2,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 23021,
      "coalition": 25298,
      "alpPercent": 47.6,
      "coalitionPercent": 52.4
    },
    "finalTwo": [
      {
        "name": "PETERSON, Norliah",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 25298,
        "pct": 52.4
      },
      {
        "name": "KOOMEN, Stefan",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 23021,
        "pct": 47.6
      }
    ],
    "candidates": [
      {
        "name": "Stefan Koomen",
        "rawName": "KOOMEN, Stefan",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 13195,
        "pct": 27.31
      },
      {
        "name": "Norliah Peterson",
        "rawName": "PETERSON, Norliah",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 12634,
        "pct": 26.15
      },
      {
        "name": "Trevor Hammond",
        "rawName": "HAMMOND, Trevor",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10726,
        "pct": 22.2
      },
      {
        "name": "Jill Nambu",
        "rawName": "NAMBU, Jill",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6902,
        "pct": 14.28
      },
      {
        "name": "Scott Watson",
        "rawName": "WATSON, Scott",
        "party": "Independent",
        "group": "OTH",
        "votes": 1762,
        "pct": 3.65
      },
      {
        "name": "Alan Currie",
        "rawName": "CURRIE, Alan",
        "party": "Family First",
        "group": "OTH",
        "votes": 1360,
        "pct": 2.81
      },
      {
        "name": "Bailey Mccracken",
        "rawName": "McCRACKEN, Bailey",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1219,
        "pct": 2.52
      },
      {
        "name": "Lydia Denker",
        "rawName": "DENKER, Lydia",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 521,
        "pct": 1.08
      }
    ]
  },
  "clarinda": {
    "electorateId": "clarinda",
    "name": "Clarinda",
    "region": "se_metro",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 42327,
    "primaryVotes": {
      "ALP": 12386,
      "COALITION": 13926,
      "GRN": 4966,
      "VS": 1005,
      "ON": 5976,
      "OTH": 4068
    },
    "primaryPercentages": {
      "ALP": 29.3,
      "COALITION": 32.9,
      "GRN": 11.7,
      "VS": 2.4,
      "ON": 14.1,
      "OTH": 9.6
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 84.3,
        "toCoalition": 9.9,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 5.8,
        "toOther": 0
      },
      "VS": {
        "toALP": 12.1,
        "toCoalition": 3.2,
        "toGreens": 70.4,
        "toVicSocialists": 0,
        "toOneNation": 3.5,
        "toOther": 10.7
      },
      "ON": {
        "toALP": 13.3,
        "toCoalition": 86.7,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 15.5,
        "toCoalition": 42.4,
        "toGreens": 22.2,
        "toVicSocialists": 1,
        "toOneNation": 17.1,
        "toOther": 1.8
      }
    },
    "minorOtherFlow": {
      "toALP": 15.5,
      "toCoalition": 18.3,
      "toGreens": 38.4,
      "toVicSocialists": 5.1,
      "toOneNation": 13.3,
      "toOther": 9.5
    },
    "topOtherFlow": {
      "toALP": 15.5,
      "toCoalition": 48.1,
      "toGreens": 18.3,
      "toVicSocialists": 0,
      "toOneNation": 18,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 19728,
      "coalition": 22599,
      "alpPercent": 46.6,
      "coalitionPercent": 53.4
    },
    "finalTwo": [
      {
        "name": "PAGANIS, John",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 22599,
        "pct": 53.4
      },
      {
        "name": "TAK, Meng Heang",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 19728,
        "pct": 46.6
      }
    ],
    "candidates": [
      {
        "name": "John Paganis",
        "rawName": "PAGANIS, John",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 13926,
        "pct": 32.9
      },
      {
        "name": "Meng Heang Tak",
        "rawName": "TAK, Meng Heang",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 12386,
        "pct": 29.26
      },
      {
        "name": "Gavin Bain",
        "rawName": "BAIN, Gavin",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 5976,
        "pct": 14.12
      },
      {
        "name": "Conor Boyd-Eedle",
        "rawName": "BOYD-EEDLE, Conor",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4966,
        "pct": 11.73
      },
      {
        "name": "Caroline White",
        "rawName": "WHITE, Caroline",
        "party": "Independent",
        "group": "OTH",
        "votes": 3247,
        "pct": 7.67
      },
      {
        "name": "Kit Message",
        "rawName": "MESSAGE, Kit",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1005,
        "pct": 2.37
      },
      {
        "name": "Liam Roche",
        "rawName": "ROCHE, Liam",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 821,
        "pct": 1.94
      }
    ]
  },
  "benambra": {
    "electorateId": "benambra",
    "name": "Benambra",
    "region": "northern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44048,
    "primaryVotes": {
      "ALP": 1753,
      "COALITION": 12206,
      "GRN": 1936,
      "VS": 430,
      "ON": 11915,
      "OTH": 15808
    },
    "primaryPercentages": {
      "ALP": 4,
      "COALITION": 27.7,
      "GRN": 4.4,
      "VS": 1,
      "ON": 27.1,
      "OTH": 35.9
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 13.2,
        "toGreens": 47.8,
        "toVicSocialists": 0,
        "toOneNation": 7.5,
        "toOther": 31.5
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 16.2,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 6.5,
        "toOther": 77.3
      },
      "VS": {
        "toALP": 7.5,
        "toCoalition": 3,
        "toGreens": 48.7,
        "toVicSocialists": 0,
        "toOneNation": 2.1,
        "toOther": 38.7
      },
      "ON": {
        "toALP": 0,
        "toCoalition": 68.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 31.9
      },
      "OTH": {
        "toALP": 9.4,
        "toCoalition": 13.3,
        "toGreens": 30.8,
        "toVicSocialists": 0.5,
        "toOneNation": 27.6,
        "toOther": 18.5
      }
    },
    "minorOtherFlow": {
      "toALP": 9.4,
      "toCoalition": 13.3,
      "toGreens": 30.8,
      "toVicSocialists": 0.5,
      "toOneNation": 27.6,
      "toOther": 18.5
    },
    "twoPartyPreferred": {
      "alp": 21966,
      "coalition": 22082,
      "alpPercent": 49.9,
      "coalitionPercent": 50.1
    },
    "finalTwo": [
      {
        "name": "MARTIN, Steve",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 22082,
        "pct": 50.1
      },
      {
        "name": "McKEEMAN, Lachie",
        "party": "Independent",
        "group": "OTH",
        "code": "IND",
        "votes": 21966,
        "pct": 49.9
      }
    ],
    "candidates": [
      {
        "name": "Lachie Mckeeman",
        "rawName": "McKEEMAN, Lachie",
        "party": "Independent",
        "group": "OTH",
        "votes": 13964,
        "pct": 31.7
      },
      {
        "name": "Steve Martin",
        "rawName": "MARTIN, Steve",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 12206,
        "pct": 27.71
      },
      {
        "name": "Kellie Sheppard",
        "rawName": "SHEPPARD, Kellie",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 11915,
        "pct": 27.05
      },
      {
        "name": "Graham Parton",
        "rawName": "PARTON, Graham",
        "party": "The Greens",
        "group": "GRN",
        "votes": 1936,
        "pct": 4.4
      },
      {
        "name": "Oliver Young",
        "rawName": "YOUNG, Oliver",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 1753,
        "pct": 3.98
      },
      {
        "name": "Mike Fuery",
        "rawName": "FUERY, Mike",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 929,
        "pct": 2.11
      },
      {
        "name": "Evette Pepper",
        "rawName": "PEPPER, Evette",
        "party": "Family First",
        "group": "OTH",
        "votes": 572,
        "pct": 1.3
      },
      {
        "name": "Alex Vangalen",
        "rawName": "VANGALEN, Alex",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 430,
        "pct": 0.98
      },
      {
        "name": "Tim Quilty",
        "rawName": "QUILTY, Tim",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 343,
        "pct": 0.78
      }
    ]
  },
  "eildon": {
    "electorateId": "eildon",
    "name": "Eildon",
    "region": "northern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 45447,
    "primaryVotes": {
      "ALP": 4341,
      "COALITION": 15713,
      "GRN": 5919,
      "VS": 841,
      "ON": 14017,
      "OTH": 4616
    },
    "primaryPercentages": {
      "ALP": 9.6,
      "COALITION": 34.6,
      "GRN": 13,
      "VS": 1.9,
      "ON": 30.8,
      "OTH": 10.2
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 14,
        "toGreens": 80.5,
        "toVicSocialists": 0,
        "toOneNation": 5.5,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 88.9,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 11.1,
        "toOther": 0
      },
      "VS": {
        "toALP": 7.1,
        "toCoalition": 2.9,
        "toGreens": 58,
        "toVicSocialists": 0,
        "toOneNation": 2.4,
        "toOther": 29.6
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 12.9,
        "toCoalition": 21.6,
        "toGreens": 41.5,
        "toVicSocialists": 0.4,
        "toOneNation": 16.1,
        "toOther": 7.5
      }
    },
    "minorOtherFlow": {
      "toALP": 9.3,
      "toCoalition": 12.8,
      "toGreens": 36.4,
      "toVicSocialists": 1,
      "toOneNation": 20.6,
      "toOther": 19.9
    },
    "topOtherFlow": {
      "toALP": 15.1,
      "toCoalition": 27,
      "toGreens": 44.6,
      "toVicSocialists": 0,
      "toOneNation": 13.4,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 16574,
      "coalition": 28873,
      "alpPercent": 36.5,
      "coalitionPercent": 63.5
    },
    "finalTwo": [
      {
        "name": "MCLEISH, Cindy",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 28873,
        "pct": 63.5
      },
      {
        "name": "BARBER, Tim",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 16574,
        "pct": 36.5
      }
    ],
    "candidates": [
      {
        "name": "Cindy Mcleish",
        "rawName": "MCLEISH, Cindy",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 15713,
        "pct": 34.57
      },
      {
        "name": "Tim Barber",
        "rawName": "BARBER, Tim",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 14017,
        "pct": 30.84
      },
      {
        "name": "Talia Gulpilil",
        "rawName": "GULPILIL, Talia",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5919,
        "pct": 13.02
      },
      {
        "name": "Kevin Gibson",
        "rawName": "GIBSON, Kevin",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 4341,
        "pct": 9.55
      },
      {
        "name": "Tom Ward",
        "rawName": "WARD, Tom",
        "party": "Independent",
        "group": "OTH",
        "votes": 2769,
        "pct": 6.09
      },
      {
        "name": "Chloe Bond",
        "rawName": "BOND, Chloe",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 1272,
        "pct": 2.8
      },
      {
        "name": "Dylan Little",
        "rawName": "LITTLE, Dylan",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 841,
        "pct": 1.85
      },
      {
        "name": "Joshua Mosely",
        "rawName": "MOSELY, Joshua",
        "party": "Family First",
        "group": "OTH",
        "votes": 575,
        "pct": 1.27
      }
    ]
  },
  "euroa": {
    "electorateId": "euroa",
    "name": "Euroa",
    "region": "northern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 46304,
    "primaryVotes": {
      "ALP": 4462,
      "COALITION": 20103,
      "GRN": 3437,
      "VS": 897,
      "ON": 15642,
      "OTH": 1763
    },
    "primaryPercentages": {
      "ALP": 9.6,
      "COALITION": 43.4,
      "GRN": 7.4,
      "VS": 1.9,
      "ON": 33.8,
      "OTH": 3.8
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 88.9,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 11.1,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 65.7,
        "toCoalition": 28.4,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 5.9,
        "toOther": 0
      },
      "VS": {
        "toALP": 11.2,
        "toCoalition": 7.6,
        "toGreens": 49.9,
        "toVicSocialists": 0,
        "toOneNation": 6.1,
        "toOther": 25.1
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 9.5,
        "toCoalition": 22.3,
        "toGreens": 39.3,
        "toVicSocialists": 1.5,
        "toOneNation": 21.4,
        "toOther": 6
      }
    },
    "minorOtherFlow": {
      "toALP": 5.6,
      "toCoalition": 27.1,
      "toGreens": 13.1,
      "toVicSocialists": 4.2,
      "toOneNation": 33.3,
      "toOther": 16.6
    },
    "topOtherFlow": {
      "toALP": 11.6,
      "toCoalition": 19.6,
      "toGreens": 54,
      "toVicSocialists": 0,
      "toOneNation": 14.7,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 17306,
      "coalition": 28998,
      "alpPercent": 37.4,
      "coalitionPercent": 62.6
    },
    "finalTwo": [
      {
        "name": "CLEELAND, Annabelle",
        "party": "The Nationals",
        "group": "COALITION",
        "code": "NAT",
        "votes": 28998,
        "pct": 62.6
      },
      {
        "name": "CAMPBELL, Steve",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 17306,
        "pct": 37.4
      }
    ],
    "candidates": [
      {
        "name": "Annabelle Cleeland",
        "rawName": "CLEELAND, Annabelle",
        "party": "The Nationals",
        "group": "COALITION",
        "votes": 20103,
        "pct": 43.42
      },
      {
        "name": "Steve Campbell",
        "rawName": "CAMPBELL, Steve",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 15642,
        "pct": 33.78
      },
      {
        "name": "Julian Kelly",
        "rawName": "KELLY, Julian",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 4462,
        "pct": 9.64
      },
      {
        "name": "Alysia Regan",
        "rawName": "REGAN, Alysia",
        "party": "The Greens",
        "group": "GRN",
        "votes": 3437,
        "pct": 7.42
      },
      {
        "name": "Karina Kelly",
        "rawName": "KELLY, Karina",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 1000,
        "pct": 2.16
      },
      {
        "name": "Zoe Lyle",
        "rawName": "LYLE, Zoe",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 897,
        "pct": 1.94
      },
      {
        "name": "Moussa Taouk",
        "rawName": "TAOUK, Moussa",
        "party": "Family First",
        "group": "OTH",
        "votes": 763,
        "pct": 1.65
      }
    ]
  },
  "mildura": {
    "electorateId": "mildura",
    "name": "Mildura",
    "region": "northern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 40208,
    "primaryVotes": {
      "ALP": 2483,
      "COALITION": 17315,
      "GRN": 3015,
      "VS": 407,
      "ON": 15658,
      "OTH": 1330
    },
    "primaryPercentages": {
      "ALP": 6.2,
      "COALITION": 43.1,
      "GRN": 7.5,
      "VS": 1,
      "ON": 38.9,
      "OTH": 3.3
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 22.4,
        "toGreens": 66.9,
        "toVicSocialists": 0,
        "toOneNation": 10.7,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 85.7,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 14.3,
        "toOther": 0
      },
      "VS": {
        "toALP": 6.6,
        "toCoalition": 8.8,
        "toGreens": 53.6,
        "toVicSocialists": 0,
        "toOneNation": 6.9,
        "toOther": 24.1
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 11,
        "toCoalition": 19.2,
        "toGreens": 26.8,
        "toVicSocialists": 0,
        "toOneNation": 34.6,
        "toOther": 8.5
      }
    },
    "minorOtherFlow": {
      "toALP": 12.4,
      "toCoalition": 14.4,
      "toGreens": 38.8,
      "toVicSocialists": 0,
      "toOneNation": 12,
      "toOther": 22.4
    },
    "topOtherFlow": {
      "toALP": 10.2,
      "toCoalition": 22.1,
      "toGreens": 19.5,
      "toVicSocialists": 0,
      "toOneNation": 48.2,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 17290,
      "coalition": 22918,
      "alpPercent": 43,
      "coalitionPercent": 57
    },
    "finalTwo": [
      {
        "name": "BENHAM, Jade",
        "party": "The Nationals",
        "group": "COALITION",
        "code": "NAT",
        "votes": 22918,
        "pct": 57
      },
      {
        "name": "COOPER, Guy",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 17290,
        "pct": 43
      }
    ],
    "candidates": [
      {
        "name": "Jade Benham",
        "rawName": "BENHAM, Jade",
        "party": "The Nationals",
        "group": "COALITION",
        "votes": 17315,
        "pct": 43.06
      },
      {
        "name": "Guy Cooper",
        "rawName": "COOPER, Guy",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 15658,
        "pct": 38.94
      },
      {
        "name": "Katie Clements",
        "rawName": "CLEMENTS, Katie",
        "party": "The Greens",
        "group": "GRN",
        "votes": 3015,
        "pct": 7.5
      },
      {
        "name": "Stella Zigouras",
        "rawName": "ZIGOURAS, Stella",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 2483,
        "pct": 6.18
      },
      {
        "name": "Joselyne Ntahomvukiye",
        "rawName": "NTAHOMVUKIYE, Joselyne",
        "party": "Family First",
        "group": "OTH",
        "votes": 804,
        "pct": 2
      },
      {
        "name": "Vanessa Fries",
        "rawName": "FRIES, Vanessa",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 526,
        "pct": 1.31
      },
      {
        "name": "Renee Nayef",
        "rawName": "NAYEF, Renee",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 407,
        "pct": 1.01
      }
    ]
  },
  "murray_plains": {
    "electorateId": "murray_plains",
    "name": "Murray Plains",
    "region": "northern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 41833,
    "primaryVotes": {
      "ALP": 2640,
      "COALITION": 16062,
      "GRN": 2410,
      "VS": 401,
      "ON": 18487,
      "OTH": 1833
    },
    "primaryPercentages": {
      "ALP": 6.3,
      "COALITION": 38.4,
      "GRN": 5.8,
      "VS": 1,
      "ON": 44.2,
      "OTH": 4.4
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 30.9,
        "toGreens": 64.4,
        "toVicSocialists": 0,
        "toOneNation": 4.7,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 85.5,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 14.5,
        "toOther": 0
      },
      "VS": {
        "toALP": 9.7,
        "toCoalition": 7.5,
        "toGreens": 61.8,
        "toVicSocialists": 0,
        "toOneNation": 4,
        "toOther": 17
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 11.1,
        "toCoalition": 35.4,
        "toGreens": 22,
        "toVicSocialists": 0,
        "toOneNation": 23.5,
        "toOther": 7.9
      }
    },
    "minorOtherFlow": {
      "toALP": 7.6,
      "toCoalition": 29.4,
      "toGreens": 8.9,
      "toVicSocialists": 0,
      "toOneNation": 35.9,
      "toOther": 18.2
    },
    "topOtherFlow": {
      "toALP": 13.8,
      "toCoalition": 40.2,
      "toGreens": 32.2,
      "toVicSocialists": 0,
      "toOneNation": 13.8,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 19850,
      "coalition": 21983,
      "alpPercent": 47.5,
      "coalitionPercent": 52.5
    },
    "finalTwo": [
      {
        "name": "HOSKING, Brett",
        "party": "The Nationals",
        "group": "COALITION",
        "code": "NAT",
        "votes": 21983,
        "pct": 52.5
      },
      {
        "name": "SMITH, Garner",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 19850,
        "pct": 47.5
      }
    ],
    "candidates": [
      {
        "name": "Garner Smith",
        "rawName": "SMITH, Garner",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 18487,
        "pct": 44.19
      },
      {
        "name": "Brett Hosking",
        "rawName": "HOSKING, Brett",
        "party": "The Nationals",
        "group": "COALITION",
        "votes": 16062,
        "pct": 38.4
      },
      {
        "name": "Christine Grundy",
        "rawName": "GRUNDY, Christine",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 2640,
        "pct": 6.31
      },
      {
        "name": "Zoe Cook",
        "rawName": "COOK, Zoe",
        "party": "The Greens",
        "group": "GRN",
        "votes": 2410,
        "pct": 5.76
      },
      {
        "name": "Peita Collard",
        "rawName": "COLLARD, Peita",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 947,
        "pct": 2.26
      },
      {
        "name": "Ewan Mcdonald",
        "rawName": "MCDONALD, Ewan",
        "party": "Family First",
        "group": "OTH",
        "votes": 886,
        "pct": 2.12
      },
      {
        "name": "Asyiqin Sanif",
        "rawName": "SANIF, Asyiqin",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 401,
        "pct": 0.96
      }
    ]
  },
  "ovens_valley": {
    "electorateId": "ovens_valley",
    "name": "Ovens Valley",
    "region": "northern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 42082,
    "primaryVotes": {
      "ALP": 2292,
      "COALITION": 14572,
      "GRN": 2037,
      "VS": 415,
      "ON": 12329,
      "OTH": 10437
    },
    "primaryPercentages": {
      "ALP": 5.4,
      "COALITION": 34.6,
      "GRN": 4.8,
      "VS": 1,
      "ON": 29.3,
      "OTH": 24.8
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 18.7,
        "toGreens": 55.6,
        "toVicSocialists": 0,
        "toOneNation": 5.8,
        "toOther": 19.9
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 22.4,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 6.1,
        "toOther": 71.6
      },
      "VS": {
        "toALP": 5.1,
        "toCoalition": 3.1,
        "toGreens": 45.5,
        "toVicSocialists": 0,
        "toOneNation": 2.9,
        "toOther": 43.4
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 1,
        "toCoalition": 76.2,
        "toGreens": 2.7,
        "toVicSocialists": 0,
        "toOneNation": 18,
        "toOther": 2.1
      }
    },
    "minorOtherFlow": {
      "toALP": 7.3,
      "toCoalition": 31.4,
      "toGreens": 19.5,
      "toVicSocialists": 0,
      "toOneNation": 26.3,
      "toOther": 15.6
    },
    "topOtherFlow": {
      "toALP": 0,
      "toCoalition": 83.4,
      "toGreens": 0,
      "toVicSocialists": 0,
      "toOneNation": 16.6,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 15284,
      "coalition": 26798,
      "alpPercent": 36.3,
      "coalitionPercent": 63.7
    },
    "finalTwo": [
      {
        "name": "McCURDY, Tim",
        "party": "The Nationals",
        "group": "COALITION",
        "code": "NAT",
        "votes": 26798,
        "pct": 63.7
      },
      {
        "name": "ROUEL, James",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 15284,
        "pct": 36.3
      }
    ],
    "candidates": [
      {
        "name": "Tim Mccurdy",
        "rawName": "McCURDY, Tim",
        "party": "The Nationals",
        "group": "COALITION",
        "votes": 14572,
        "pct": 34.63
      },
      {
        "name": "James Rouel",
        "rawName": "ROUEL, James",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 12329,
        "pct": 29.3
      },
      {
        "name": "Steve Manning",
        "rawName": "MANNING, Steve",
        "party": "Independent",
        "group": "OTH",
        "votes": 8553,
        "pct": 20.32
      },
      {
        "name": "Jennifer Smith",
        "rawName": "SMITH, Jennifer",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 2292,
        "pct": 5.45
      },
      {
        "name": "Benjamin Gilbert",
        "rawName": "GILBERT, Benjamin",
        "party": "The Greens",
        "group": "GRN",
        "votes": 2037,
        "pct": 4.84
      },
      {
        "name": "Julian Fidge",
        "rawName": "FIDGE, Julian",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 947,
        "pct": 2.25
      },
      {
        "name": "Sue Litchfield",
        "rawName": "LITCHFIELD, Sue",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 500,
        "pct": 1.19
      },
      {
        "name": "Carol Norton-Smith",
        "rawName": "NORTON-SMITH, Carol",
        "party": "Family First",
        "group": "OTH",
        "votes": 437,
        "pct": 1.04
      },
      {
        "name": "Bronwyn Murphy",
        "rawName": "MURPHY, Bronwyn",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 415,
        "pct": 0.99
      }
    ]
  },
  "shepparton": {
    "electorateId": "shepparton",
    "name": "Shepparton",
    "region": "northern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 43546,
    "primaryVotes": {
      "ALP": 2570,
      "COALITION": 19008,
      "GRN": 1902,
      "VS": 522,
      "ON": 13461,
      "OTH": 6083
    },
    "primaryPercentages": {
      "ALP": 5.9,
      "COALITION": 43.7,
      "GRN": 4.4,
      "VS": 1.2,
      "ON": 30.9,
      "OTH": 14
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 37.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 9.3,
        "toOther": 53.7
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 33.3,
        "toCoalition": 25.3,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 5,
        "toOther": 36.4
      },
      "VS": {
        "toALP": 6.1,
        "toCoalition": 10.4,
        "toGreens": 49.5,
        "toVicSocialists": 0,
        "toOneNation": 2.7,
        "toOther": 31.4
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 1.3,
        "toCoalition": 76.1,
        "toGreens": 2.5,
        "toVicSocialists": 0.4,
        "toOneNation": 17.1,
        "toOther": 2.6
      }
    },
    "minorOtherFlow": {
      "toALP": 8.9,
      "toCoalition": 28.2,
      "toGreens": 16.5,
      "toVicSocialists": 2.6,
      "toOneNation": 26.5,
      "toOther": 17.3
    },
    "topOtherFlow": {
      "toALP": 0,
      "toCoalition": 84.5,
      "toGreens": 0,
      "toVicSocialists": 0,
      "toOneNation": 15.5,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 15512,
      "coalition": 28034,
      "alpPercent": 35.6,
      "coalitionPercent": 64.4
    },
    "finalTwo": [
      {
        "name": "SALI, Shane",
        "party": "The Nationals",
        "group": "COALITION",
        "code": "NAT",
        "votes": 28034,
        "pct": 64.4
      },
      {
        "name": "BRYANT, Phillip",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 15512,
        "pct": 35.6
      }
    ],
    "candidates": [
      {
        "name": "Shane Sali",
        "rawName": "SALI, Shane",
        "party": "The Nationals",
        "group": "COALITION",
        "votes": 19008,
        "pct": 43.65
      },
      {
        "name": "Phillip Bryant",
        "rawName": "BRYANT, Phillip",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 13461,
        "pct": 30.91
      },
      {
        "name": "Lou Costa",
        "rawName": "COSTA, Lou",
        "party": "Independent",
        "group": "OTH",
        "votes": 4723,
        "pct": 10.85
      },
      {
        "name": "Cayla Fin",
        "rawName": "FIN, Cayla",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 2570,
        "pct": 5.9
      },
      {
        "name": "Grace Verney",
        "rawName": "VERNEY, Grace",
        "party": "The Greens",
        "group": "GRN",
        "votes": 1902,
        "pct": 4.37
      },
      {
        "name": "Alison White",
        "rawName": "WHITE, Alison",
        "party": "Family First",
        "group": "OTH",
        "votes": 710,
        "pct": 1.63
      },
      {
        "name": "Karen Hocking",
        "rawName": "HOCKING, Karen",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 522,
        "pct": 1.2
      },
      {
        "name": "Faith Murphy-Ginger",
        "rawName": "MURPHY-GINGER, Faith",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 395,
        "pct": 0.91
      },
      {
        "name": "Johnson Varkey",
        "rawName": "VARKEY, Johnson",
        "party": "Independent",
        "group": "OTH",
        "votes": 255,
        "pct": 0.59
      }
    ]
  },
  "bendigo_east": {
    "electorateId": "bendigo_east",
    "name": "Bendigo East",
    "region": "northern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 48773,
    "primaryVotes": {
      "ALP": 8216,
      "COALITION": 18704,
      "GRN": 5943,
      "VS": 1204,
      "ON": 10803,
      "OTH": 3903
    },
    "primaryPercentages": {
      "ALP": 16.8,
      "COALITION": 38.3,
      "GRN": 12.2,
      "VS": 2.5,
      "ON": 22.1,
      "OTH": 8
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 76.8,
        "toCoalition": 17.5,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 5.7,
        "toOther": 0
      },
      "VS": {
        "toALP": 7.6,
        "toCoalition": 4,
        "toGreens": 63.5,
        "toVicSocialists": 0,
        "toOneNation": 1.7,
        "toOther": 23.2
      },
      "ON": {
        "toALP": 8,
        "toCoalition": 92,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 12.5,
        "toCoalition": 17.7,
        "toGreens": 30.8,
        "toVicSocialists": 2.6,
        "toOneNation": 23.9,
        "toOther": 12.5
      }
    },
    "minorOtherFlow": {
      "toALP": 14.8,
      "toCoalition": 17.8,
      "toGreens": 41.8,
      "toVicSocialists": 3.9,
      "toOneNation": 18.9,
      "toOther": 2.9
    },
    "topOtherFlow": {
      "toALP": 7.8,
      "toCoalition": 17.6,
      "toGreens": 8.2,
      "toVicSocialists": 0,
      "toOneNation": 34.3,
      "toOther": 32.1
    },
    "twoPartyPreferred": {
      "alp": 16259,
      "coalition": 32514,
      "alpPercent": 33.3,
      "coalitionPercent": 66.7
    },
    "finalTwo": [
      {
        "name": "LETHLEAN, Andrew",
        "party": "The Nationals",
        "group": "COALITION",
        "code": "NAT",
        "votes": 32514,
        "pct": 66.7
      },
      {
        "name": "RICKWOOD, Tim",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 16259,
        "pct": 33.3
      }
    ],
    "candidates": [
      {
        "name": "Andrew Lethlean",
        "rawName": "LETHLEAN, Andrew",
        "party": "The Nationals",
        "group": "COALITION",
        "votes": 18704,
        "pct": 38.35
      },
      {
        "name": "Cheryl Hawken",
        "rawName": "HAWKEN, Cheryl",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10803,
        "pct": 22.15
      },
      {
        "name": "Tim Rickwood",
        "rawName": "RICKWOOD, Tim",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 8216,
        "pct": 16.85
      },
      {
        "name": "Michael Tolhurst",
        "rawName": "TOLHURST, Michael",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5943,
        "pct": 12.19
      },
      {
        "name": "Des John",
        "rawName": "JOHN, Des",
        "party": "Family First",
        "group": "OTH",
        "votes": 1435,
        "pct": 2.94
      },
      {
        "name": "Bonnie Dunn",
        "rawName": "DUNN, Bonnie",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 1338,
        "pct": 2.74
      },
      {
        "name": "Denali Norsen",
        "rawName": "NORSEN, Denali",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1204,
        "pct": 2.47
      },
      {
        "name": "Liz Wright",
        "rawName": "WRIGHT, Liz",
        "party": "Independent",
        "group": "OTH",
        "votes": 892,
        "pct": 1.83
      },
      {
        "name": "Kristie Hoskins",
        "rawName": "HOSKINS, Kristie",
        "party": "Independent",
        "group": "OTH",
        "votes": 238,
        "pct": 0.49
      }
    ]
  },
  "bendigo_west": {
    "electorateId": "bendigo_west",
    "name": "Bendigo West",
    "region": "northern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 43282,
    "primaryVotes": {
      "ALP": 8467,
      "COALITION": 11933,
      "GRN": 7529,
      "VS": 2180,
      "ON": 10328,
      "OTH": 2845
    },
    "primaryPercentages": {
      "ALP": 19.6,
      "COALITION": 27.6,
      "GRN": 17.4,
      "VS": 5,
      "ON": 23.9,
      "OTH": 6.6
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 14.5,
        "toGreens": 80.3,
        "toVicSocialists": 0,
        "toOneNation": 5.2,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 9.8,
        "toCoalition": 16.1,
        "toGreens": 70.1,
        "toVicSocialists": 0,
        "toOneNation": 3.9,
        "toOther": 0
      },
      "ON": {
        "toALP": 0,
        "toCoalition": 83.1,
        "toGreens": 16.9,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 12.8,
        "toCoalition": 14.2,
        "toGreens": 39.2,
        "toVicSocialists": 13.7,
        "toOneNation": 20.1,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 12.8,
      "toCoalition": 14.2,
      "toGreens": 39.2,
      "toVicSocialists": 13.7,
      "toOneNation": 20.1,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 19680,
      "coalition": 23602,
      "alpPercent": 45.5,
      "coalitionPercent": 54.5
    },
    "finalTwo": [
      {
        "name": "HUTCHINGS, David",
        "party": "The Nationals",
        "group": "COALITION",
        "code": "NAT",
        "votes": 23602,
        "pct": 54.5
      },
      {
        "name": "SHAW, Liza",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 19680,
        "pct": 45.5
      }
    ],
    "candidates": [
      {
        "name": "David Hutchings",
        "rawName": "HUTCHINGS, David",
        "party": "The Nationals",
        "group": "COALITION",
        "votes": 11933,
        "pct": 27.57
      },
      {
        "name": "Ellen Morgan",
        "rawName": "MORGAN, Ellen",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10328,
        "pct": 23.86
      },
      {
        "name": "Brenton Baldwin",
        "rawName": "BALDWIN, Brenton",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 8467,
        "pct": 19.56
      },
      {
        "name": "Liza Shaw",
        "rawName": "SHAW, Liza",
        "party": "The Greens",
        "group": "GRN",
        "votes": 7529,
        "pct": 17.4
      },
      {
        "name": "Tayne Shalevski",
        "rawName": "SHALEVSKI, Tayne",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 2180,
        "pct": 5.04
      },
      {
        "name": "Debra Tranter",
        "rawName": "TRANTER, Debra",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 1953,
        "pct": 4.51
      },
      {
        "name": "Christos Harisopoulos",
        "rawName": "HARISOPOULOS, Christos",
        "party": "Family First",
        "group": "OTH",
        "votes": 892,
        "pct": 2.06
      }
    ]
  },
  "macedon": {
    "electorateId": "macedon",
    "name": "Macedon",
    "region": "northern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 45839,
    "primaryVotes": {
      "ALP": 7253,
      "COALITION": 15166,
      "GRN": 6772,
      "VS": 1425,
      "ON": 10112,
      "OTH": 5111
    },
    "primaryPercentages": {
      "ALP": 15.8,
      "COALITION": 33.1,
      "GRN": 14.8,
      "VS": 3.1,
      "ON": 22.1,
      "OTH": 11.1
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 9.9,
        "toGreens": 86.3,
        "toVicSocialists": 0,
        "toOneNation": 3.9,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 10.1,
        "toCoalition": 2.1,
        "toGreens": 60.1,
        "toVicSocialists": 0,
        "toOneNation": 0.8,
        "toOther": 26.9
      },
      "ON": {
        "toALP": 0,
        "toCoalition": 86.8,
        "toGreens": 13.2,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 15.1,
        "toCoalition": 17.1,
        "toGreens": 44.1,
        "toVicSocialists": 0.9,
        "toOneNation": 15,
        "toOther": 8
      }
    },
    "minorOtherFlow": {
      "toALP": 17.1,
      "toCoalition": 23.2,
      "toGreens": 19,
      "toVicSocialists": 1.8,
      "toOneNation": 22.7,
      "toOther": 16.1
    },
    "topOtherFlow": {
      "toALP": 13.2,
      "toCoalition": 11,
      "toGreens": 68.4,
      "toVicSocialists": 0,
      "toOneNation": 7.4,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18955,
      "coalition": 26884,
      "alpPercent": 41.4,
      "coalitionPercent": 58.6
    },
    "finalTwo": [
      {
        "name": "KENDALL, Kate",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 26884,
        "pct": 58.6
      },
      {
        "name": "MCRAE MCLEOD, Marley",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 18955,
        "pct": 41.4
      }
    ],
    "candidates": [
      {
        "name": "Kate Kendall",
        "rawName": "KENDALL, Kate",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 15166,
        "pct": 33.09
      },
      {
        "name": "Damien Parolin",
        "rawName": "PAROLIN, Damien",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10112,
        "pct": 22.06
      },
      {
        "name": "Annette Death",
        "rawName": "DEATH, Annette",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 7253,
        "pct": 15.82
      },
      {
        "name": "Marley Mcrae Mcleod",
        "rawName": "MCRAE MCLEOD, Marley",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6772,
        "pct": 14.77
      },
      {
        "name": "Natalie Korinfsky",
        "rawName": "KORINFSKY, Natalie",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 2246,
        "pct": 4.9
      },
      {
        "name": "Catherine Wilson",
        "rawName": "WILSON, Catherine",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1425,
        "pct": 3.11
      },
      {
        "name": "Michael Seton",
        "rawName": "SETON, Michael",
        "party": "Independent",
        "group": "OTH",
        "votes": 1245,
        "pct": 2.72
      },
      {
        "name": "Dom Bonanno",
        "rawName": "BONANNO, Dom",
        "party": "Independent",
        "group": "OTH",
        "votes": 1106,
        "pct": 2.41
      },
      {
        "name": "Bernadette Mayne",
        "rawName": "MAYNE, Bernadette",
        "party": "Family First",
        "group": "OTH",
        "votes": 514,
        "pct": 1.12
      }
    ]
  },
  "yan_yean": {
    "electorateId": "yan_yean",
    "name": "Yan Yean",
    "region": "northern_vic",
    "hasOfficialDistribution": false,
    "totalFormalVotes": 49949,
    "primaryVotes": {
      "ALP": 9448,
      "COALITION": 17583,
      "GRN": 4958,
      "VS": 1116,
      "ON": 14519,
      "OTH": 2325
    },
    "primaryPercentages": {
      "ALP": 18.9,
      "COALITION": 35.2,
      "GRN": 9.9,
      "VS": 2.2,
      "ON": 29.1,
      "OTH": 4.7
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 61,
        "toCoalition": 39,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "VS": {
        "toALP": 61,
        "toCoalition": 39,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "ON": {
        "toALP": 61,
        "toCoalition": 39,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 61,
        "toCoalition": 39,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 61,
      "toCoalition": 39,
      "toGreens": 0,
      "toVicSocialists": 0,
      "toOneNation": 0,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18050,
      "coalition": 31899,
      "alpPercent": 36.1,
      "coalitionPercent": 63.9
    },
    "finalTwo": [
      {
        "name": "DOW, Amanda",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 31899,
        "pct": 63.9
      },
      {
        "name": "KATHAGE, Lauren",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 18050,
        "pct": 36.1
      }
    ],
    "candidates": [
      {
        "name": "Amanda Dow",
        "rawName": "DOW, Amanda",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 17583,
        "pct": 35.2
      },
      {
        "name": "Jeremy Johnson",
        "rawName": "JOHNSON, Jeremy",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 14519,
        "pct": 29.07
      },
      {
        "name": "Lauren Kathage",
        "rawName": "KATHAGE, Lauren",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 9448,
        "pct": 18.92
      },
      {
        "name": "Gufran Mohammed",
        "rawName": "MOHAMMED, Gufran",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4958,
        "pct": 9.93
      },
      {
        "name": "Andrew Bell",
        "rawName": "BELL, Andrew",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1116,
        "pct": 2.23
      },
      {
        "name": "James Hall",
        "rawName": "HALL, James",
        "party": "Family First",
        "group": "OTH",
        "votes": 1076,
        "pct": 2.15
      },
      {
        "name": "Sinan Okatan",
        "rawName": "OKATAN, Sinan",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 1002,
        "pct": 2.01
      },
      {
        "name": "Troy Cheers",
        "rawName": "CHEERS, Troy",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 247,
        "pct": 0.49
      }
    ]
  },
  "lowan": {
    "electorateId": "lowan",
    "name": "Lowan",
    "region": "western_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44194,
    "primaryVotes": {
      "ALP": 3635,
      "COALITION": 18830,
      "GRN": 3681,
      "VS": 534,
      "ON": 14849,
      "OTH": 2665
    },
    "primaryPercentages": {
      "ALP": 8.2,
      "COALITION": 42.6,
      "GRN": 8.3,
      "VS": 1.2,
      "ON": 33.6,
      "OTH": 6
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 29.2,
        "toGreens": 58.7,
        "toVicSocialists": 0,
        "toOneNation": 12.2,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 86.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 13.9,
        "toOther": 0
      },
      "VS": {
        "toALP": 6.9,
        "toCoalition": 6,
        "toGreens": 65.9,
        "toVicSocialists": 0,
        "toOneNation": 4.1,
        "toOther": 17
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 13.1,
        "toCoalition": 38.4,
        "toGreens": 19.2,
        "toVicSocialists": 0,
        "toOneNation": 23.4,
        "toOther": 5.9
      }
    },
    "minorOtherFlow": {
      "toALP": 13.8,
      "toCoalition": 42.7,
      "toGreens": 22.3,
      "toVicSocialists": 0,
      "toOneNation": 11.1,
      "toOther": 10
    },
    "topOtherFlow": {
      "toALP": 12.2,
      "toCoalition": 32.2,
      "toGreens": 14.7,
      "toVicSocialists": 0,
      "toOneNation": 40.8,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 17019,
      "coalition": 27175,
      "alpPercent": 38.5,
      "coalitionPercent": 61.5
    },
    "finalTwo": [
      {
        "name": "KEALY, Emma",
        "party": "The Nationals",
        "group": "COALITION",
        "code": "NAT",
        "votes": 27175,
        "pct": 61.5
      },
      {
        "name": "PARTRIDGE, Andrew",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 17019,
        "pct": 38.5
      }
    ],
    "candidates": [
      {
        "name": "Emma Kealy",
        "rawName": "KEALY, Emma",
        "party": "The Nationals",
        "group": "COALITION",
        "votes": 18830,
        "pct": 42.61
      },
      {
        "name": "Andrew Partridge",
        "rawName": "PARTRIDGE, Andrew",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 14849,
        "pct": 33.6
      },
      {
        "name": "Jeff Moran",
        "rawName": "MORAN, Jeff",
        "party": "The Greens",
        "group": "GRN",
        "votes": 3681,
        "pct": 8.33
      },
      {
        "name": "Sue Pavlovich",
        "rawName": "PAVLOVICH, Sue",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 3635,
        "pct": 8.23
      },
      {
        "name": "Lee-Ann Elmes",
        "rawName": "ELMES, Lee-Ann",
        "party": "Family First",
        "group": "OTH",
        "votes": 1010,
        "pct": 2.29
      },
      {
        "name": "Kieran Butler",
        "rawName": "BUTLER, Kieran",
        "party": "Independent",
        "group": "OTH",
        "votes": 875,
        "pct": 1.98
      },
      {
        "name": "Karen Hyslop",
        "rawName": "HYSLOP, Karen",
        "party": "Australian Democrats",
        "group": "OTH",
        "votes": 780,
        "pct": 1.76
      },
      {
        "name": "Jos Downey",
        "rawName": "DOWNEY, Jos",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 534,
        "pct": 1.21
      }
    ]
  },
  "polwarth": {
    "electorateId": "polwarth",
    "name": "Polwarth",
    "region": "western_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 48975,
    "primaryVotes": {
      "ALP": 6567,
      "COALITION": 20672,
      "GRN": 9275,
      "VS": 1315,
      "ON": 10069,
      "OTH": 1077
    },
    "primaryPercentages": {
      "ALP": 13.4,
      "COALITION": 42.2,
      "GRN": 18.9,
      "VS": 2.7,
      "ON": 20.6,
      "OTH": 2.2
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 12.3,
        "toGreens": 83.2,
        "toVicSocialists": 0,
        "toOneNation": 4.5,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 11.8,
        "toCoalition": 14.7,
        "toGreens": 67.7,
        "toVicSocialists": 0,
        "toOneNation": 5.9,
        "toOther": 0
      },
      "ON": {
        "toALP": 0,
        "toCoalition": 83.7,
        "toGreens": 16.3,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 8.2,
        "toCoalition": 16.4,
        "toGreens": 19.8,
        "toVicSocialists": 13.7,
        "toOneNation": 41.9,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 8.2,
      "toCoalition": 16.4,
      "toGreens": 19.8,
      "toVicSocialists": 13.7,
      "toOneNation": 41.9,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 17940,
      "coalition": 31035,
      "alpPercent": 36.6,
      "coalitionPercent": 63.4
    },
    "finalTwo": [
      {
        "name": "RIORDAN, Richard",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 31035,
        "pct": 63.4
      },
      {
        "name": "HOLDEN, Jesse",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 17940,
        "pct": 36.6
      }
    ],
    "candidates": [
      {
        "name": "Richard Riordan",
        "rawName": "RIORDAN, Richard",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 20672,
        "pct": 42.21
      },
      {
        "name": "Anna Malcolm",
        "rawName": "MALCOLM, Anna",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10069,
        "pct": 20.56
      },
      {
        "name": "Jesse Holden",
        "rawName": "HOLDEN, Jesse",
        "party": "The Greens",
        "group": "GRN",
        "votes": 9275,
        "pct": 18.94
      },
      {
        "name": "Hutch Hussein",
        "rawName": "HUSSEIN, Hutch",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 6567,
        "pct": 13.41
      },
      {
        "name": "Lula Tolley",
        "rawName": "TOLLEY, Lula",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1315,
        "pct": 2.69
      },
      {
        "name": "Vince Colla",
        "rawName": "COLLA, Vince",
        "party": "Family First",
        "group": "OTH",
        "votes": 791,
        "pct": 1.62
      },
      {
        "name": "Brenton Carbins",
        "rawName": "CARBINS, Brenton",
        "party": "Citizens Party",
        "group": "OTH",
        "votes": 286,
        "pct": 0.58
      }
    ]
  },
  "sw_coast": {
    "electorateId": "sw_coast",
    "name": "South-West Coast",
    "region": "western_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 49032,
    "primaryVotes": {
      "ALP": 5842,
      "COALITION": 21358,
      "GRN": 5713,
      "VS": 1169,
      "ON": 13669,
      "OTH": 1281
    },
    "primaryPercentages": {
      "ALP": 11.9,
      "COALITION": 43.6,
      "GRN": 11.7,
      "VS": 2.4,
      "ON": 27.9,
      "OTH": 2.6
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 15.1,
        "toGreens": 75,
        "toVicSocialists": 0,
        "toOneNation": 9.9,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 86.7,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 13.3,
        "toOther": 0
      },
      "VS": {
        "toALP": 10.7,
        "toCoalition": 7.6,
        "toGreens": 72,
        "toVicSocialists": 0,
        "toOneNation": 3.3,
        "toOther": 6.4
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 12.2,
        "toCoalition": 21,
        "toGreens": 17.3,
        "toVicSocialists": 0,
        "toOneNation": 49.5,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 14.7,
      "toCoalition": 19.5,
      "toGreens": 26.3,
      "toVicSocialists": 11.7,
      "toOneNation": 20.3,
      "toOther": 7.4
    },
    "topOtherFlow": {
      "toALP": 12.2,
      "toCoalition": 21,
      "toGreens": 17.3,
      "toVicSocialists": 0,
      "toOneNation": 49.5,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 16495,
      "coalition": 32537,
      "alpPercent": 33.6,
      "coalitionPercent": 66.4
    },
    "finalTwo": [
      {
        "name": "BRITNELL, Roma",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 32537,
        "pct": 66.4
      },
      {
        "name": "HUGHES, Richard",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 16495,
        "pct": 33.6
      }
    ],
    "candidates": [
      {
        "name": "Roma Britnell",
        "rawName": "BRITNELL, Roma",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 21358,
        "pct": 43.56
      },
      {
        "name": "Richard Hughes",
        "rawName": "HUGHES, Richard",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 13669,
        "pct": 27.88
      },
      {
        "name": "Andrew Govanstone",
        "rawName": "GOVANSTONE, Andrew",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 5842,
        "pct": 11.91
      },
      {
        "name": "Silver Rose Watts",
        "rawName": "WATTS, Silver Rose",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5713,
        "pct": 11.65
      },
      {
        "name": "Tamhas Buchan",
        "rawName": "BUCHAN, Tamhas",
        "party": "Family First",
        "group": "OTH",
        "votes": 1281,
        "pct": 2.61
      },
      {
        "name": "Hera Sheppard",
        "rawName": "SHEPPARD, Hera",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1169,
        "pct": 2.38
      }
    ]
  },
  "eureka": {
    "electorateId": "eureka",
    "name": "Eureka",
    "region": "western_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 50242,
    "primaryVotes": {
      "ALP": 8419,
      "COALITION": 13827,
      "GRN": 7394,
      "VS": 1177,
      "ON": 15257,
      "OTH": 4168
    },
    "primaryPercentages": {
      "ALP": 16.8,
      "COALITION": 27.5,
      "GRN": 14.7,
      "VS": 2.3,
      "ON": 30.4,
      "OTH": 8.3
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 11.2,
        "toGreens": 81.7,
        "toVicSocialists": 0,
        "toOneNation": 7.1,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 0,
        "toCoalition": 0,
        "toGreens": 25,
        "toVicSocialists": 0,
        "toOneNation": 75,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 10.5,
        "toCoalition": 2.9,
        "toGreens": 69.3,
        "toVicSocialists": 0,
        "toOneNation": 3.6,
        "toOther": 13.6
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 12.2,
        "toCoalition": 19.4,
        "toGreens": 35.4,
        "toVicSocialists": 4.7,
        "toOneNation": 19,
        "toOther": 9.5
      }
    },
    "minorOtherFlow": {
      "toALP": 10.6,
      "toCoalition": 22.2,
      "toGreens": 20.5,
      "toVicSocialists": 7.7,
      "toOneNation": 23.3,
      "toOther": 15.6
    },
    "topOtherFlow": {
      "toALP": 14.6,
      "toCoalition": 15.1,
      "toGreens": 58,
      "toVicSocialists": 0,
      "toOneNation": 12.3,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 21509,
      "coalition": 21509,
      "alpPercent": 42.8,
      "coalitionPercent": 57.2
    },
    "finalTwo": [
      {
        "name": "BALLINGER, Paul",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 28733,
        "pct": 57.2
      },
      {
        "name": "McCOLL, Sam",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 21509,
        "pct": 42.8
      }
    ],
    "candidates": [
      {
        "name": "Paul Ballinger",
        "rawName": "BALLINGER, Paul",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 15257,
        "pct": 30.37
      },
      {
        "name": "Emma Muir",
        "rawName": "MUIR, Emma",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 13827,
        "pct": 27.52
      },
      {
        "name": "Michaela Settle",
        "rawName": "SETTLE, Michaela",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 8419,
        "pct": 16.76
      },
      {
        "name": "Sam Mccoll",
        "rawName": "McCOLL, Sam",
        "party": "The Greens",
        "group": "GRN",
        "votes": 7394,
        "pct": 14.72
      },
      {
        "name": "Belinda Zivkovic",
        "rawName": "ZIVKOVIC, Belinda",
        "party": "Independent",
        "group": "OTH",
        "votes": 1259,
        "pct": 2.51
      },
      {
        "name": "Andy Raven",
        "rawName": "RAVEN, Andy",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1177,
        "pct": 2.34
      },
      {
        "name": "Ian Maxwell Harkness",
        "rawName": "HARKNESS, Ian Maxwell",
        "party": "Family First",
        "group": "OTH",
        "votes": 1027,
        "pct": 2.04
      },
      {
        "name": "Steven Venditti-Taylor",
        "rawName": "VENDITTI-TAYLOR, Steven",
        "party": "Independent",
        "group": "OTH",
        "votes": 1013,
        "pct": 2.02
      },
      {
        "name": "Wendy Morrison",
        "rawName": "MORRISON, Wendy",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 869,
        "pct": 1.73
      }
    ]
  },
  "wendouree": {
    "electorateId": "wendouree",
    "name": "Wendouree",
    "region": "western_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 46339,
    "primaryVotes": {
      "ALP": 11191,
      "COALITION": 12980,
      "GRN": 7487,
      "VS": 1490,
      "ON": 10807,
      "OTH": 2384
    },
    "primaryPercentages": {
      "ALP": 24.2,
      "COALITION": 28,
      "GRN": 16.2,
      "VS": 3.2,
      "ON": 23.3,
      "OTH": 5.1
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 77.2,
        "toCoalition": 15.4,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 0
      },
      "VS": {
        "toALP": 11.2,
        "toCoalition": 7.4,
        "toGreens": 75,
        "toVicSocialists": 0,
        "toOneNation": 6.4,
        "toOther": 0
      },
      "ON": {
        "toALP": 14,
        "toCoalition": 86,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 11.9,
        "toCoalition": 15.6,
        "toGreens": 32.1,
        "toVicSocialists": 14.3,
        "toOneNation": 26,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 11.9,
      "toCoalition": 15.6,
      "toGreens": 32.1,
      "toVicSocialists": 14.3,
      "toOneNation": 26,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 20833,
      "coalition": 25506,
      "alpPercent": 45,
      "coalitionPercent": 55
    },
    "finalTwo": [
      {
        "name": "RONAN, Gav",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 25506,
        "pct": 55
      },
      {
        "name": "ADDISON, Juliana",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 20833,
        "pct": 45
      }
    ],
    "candidates": [
      {
        "name": "Gav Ronan",
        "rawName": "RONAN, Gav",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 12980,
        "pct": 28.01
      },
      {
        "name": "Juliana Addison",
        "rawName": "ADDISON, Juliana",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 11191,
        "pct": 24.15
      },
      {
        "name": "Stuart Robinson",
        "rawName": "ROBINSON, Stuart",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10807,
        "pct": 23.32
      },
      {
        "name": "Ellen Burns",
        "rawName": "BURNS, Ellen",
        "party": "The Greens",
        "group": "GRN",
        "votes": 7487,
        "pct": 16.16
      },
      {
        "name": "Chris Meagher",
        "rawName": "MEAGHER, Chris",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1490,
        "pct": 3.22
      },
      {
        "name": "Ruth Byrne",
        "rawName": "BYRNE, Ruth",
        "party": "Family First",
        "group": "OTH",
        "votes": 1272,
        "pct": 2.74
      },
      {
        "name": "Melissa Collins",
        "rawName": "COLLINS, Melissa",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 1112,
        "pct": 2.4
      }
    ]
  },
  "bellarine": {
    "electorateId": "bellarine",
    "name": "Bellarine",
    "region": "western_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 53035,
    "primaryVotes": {
      "ALP": 11792,
      "COALITION": 19290,
      "GRN": 9121,
      "VS": 637,
      "ON": 10068,
      "OTH": 2127
    },
    "primaryPercentages": {
      "ALP": 22.2,
      "COALITION": 36.4,
      "GRN": 17.2,
      "VS": 1.2,
      "ON": 19,
      "OTH": 4
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 74.4,
        "toCoalition": 25.6,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "VS": {
        "toALP": 7.3,
        "toCoalition": 3.8,
        "toGreens": 72.6,
        "toVicSocialists": 0,
        "toOneNation": 4.2,
        "toOther": 12.1
      },
      "ON": {
        "toALP": 5.7,
        "toCoalition": 82.2,
        "toGreens": 12.1,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 13.5,
        "toCoalition": 15.4,
        "toGreens": 43,
        "toVicSocialists": 5.6,
        "toOneNation": 19.1,
        "toOther": 3.4
      }
    },
    "minorOtherFlow": {
      "toALP": 7.4,
      "toCoalition": 13.1,
      "toGreens": 21.7,
      "toVicSocialists": 14.3,
      "toOneNation": 34.8,
      "toOther": 8.7
    },
    "topOtherFlow": {
      "toALP": 17.5,
      "toCoalition": 16.8,
      "toGreens": 56.8,
      "toVicSocialists": 0,
      "toOneNation": 8.9,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 21636,
      "coalition": 31399,
      "alpPercent": 40.8,
      "coalitionPercent": 59.2
    },
    "finalTwo": [
      {
        "name": "WHITEHEAD, Callum",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 31399,
        "pct": 59.2
      },
      {
        "name": "MARCHANT, Alison",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 21636,
        "pct": 40.8
      }
    ],
    "candidates": [
      {
        "name": "Callum Whitehead",
        "rawName": "WHITEHEAD, Callum",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 19290,
        "pct": 36.37
      },
      {
        "name": "Alison Marchant",
        "rawName": "MARCHANT, Alison",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 11792,
        "pct": 22.23
      },
      {
        "name": "Ross Mcrae",
        "rawName": "MCRAE, Ross",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10068,
        "pct": 18.98
      },
      {
        "name": "Mitch Pope",
        "rawName": "POPE, Mitch",
        "party": "The Greens",
        "group": "GRN",
        "votes": 9121,
        "pct": 17.2
      },
      {
        "name": "Kate Lockhart",
        "rawName": "LOCKHART, Kate",
        "party": "Independent",
        "group": "OTH",
        "votes": 1227,
        "pct": 2.31
      },
      {
        "name": "Guy Manuell",
        "rawName": "MANUELL, Guy",
        "party": "Family First",
        "group": "OTH",
        "votes": 682,
        "pct": 1.29
      },
      {
        "name": "Ronan Keogh",
        "rawName": "KEOGH, Ronan",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 637,
        "pct": 1.2
      },
      {
        "name": "Dom Williams",
        "rawName": "WILLIAMS, Dom",
        "party": "Socialist Alliance",
        "group": "OTH",
        "votes": 218,
        "pct": 0.41
      }
    ]
  },
  "geelong": {
    "electorateId": "geelong",
    "name": "Geelong",
    "region": "western_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 46926,
    "primaryVotes": {
      "ALP": 8958,
      "COALITION": 15362,
      "GRN": 9972,
      "VS": 1078,
      "ON": 9484,
      "OTH": 2072
    },
    "primaryPercentages": {
      "ALP": 19.1,
      "COALITION": 32.7,
      "GRN": 21.3,
      "VS": 2.3,
      "ON": 20.2,
      "OTH": 4.4
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 11.3,
        "toGreens": 81.3,
        "toVicSocialists": 0,
        "toOneNation": 7.4,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 10.1,
        "toCoalition": 7.4,
        "toGreens": 76.4,
        "toVicSocialists": 0,
        "toOneNation": 6.1,
        "toOther": 0
      },
      "ON": {
        "toALP": 0,
        "toCoalition": 81.8,
        "toGreens": 18.2,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 11.5,
        "toCoalition": 14.3,
        "toGreens": 29.8,
        "toVicSocialists": 21.9,
        "toOneNation": 22.4,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 11.5,
      "toCoalition": 14.3,
      "toGreens": 29.8,
      "toVicSocialists": 21.9,
      "toOneNation": 22.4,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 21320,
      "coalition": 25606,
      "alpPercent": 45.4,
      "coalitionPercent": 54.6
    },
    "finalTwo": [
      {
        "name": "POBJOY, Andy",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 25606,
        "pct": 54.6
      },
      {
        "name": "FLYNN, Emilie",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 21320,
        "pct": 45.4
      }
    ],
    "candidates": [
      {
        "name": "Andy Pobjoy",
        "rawName": "POBJOY, Andy",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 15362,
        "pct": 32.74
      },
      {
        "name": "Emilie Flynn",
        "rawName": "FLYNN, Emilie",
        "party": "The Greens",
        "group": "GRN",
        "votes": 9972,
        "pct": 21.25
      },
      {
        "name": "John De Lorenzo",
        "rawName": "DE LORENZO, John",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 9484,
        "pct": 20.21
      },
      {
        "name": "Christine Couzens",
        "rawName": "COUZENS, Christine",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 8958,
        "pct": 19.09
      },
      {
        "name": "Bree Vanderpol",
        "rawName": "VANDERPOL, Bree",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1078,
        "pct": 2.3
      },
      {
        "name": "Maria Bengtsson",
        "rawName": "BENGTSSON, Maria",
        "party": "Family First",
        "group": "OTH",
        "votes": 829,
        "pct": 1.77
      },
      {
        "name": "Pippa Macpherson",
        "rawName": "MACPHERSON, Pippa",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 784,
        "pct": 1.67
      },
      {
        "name": "Brenden Grull",
        "rawName": "GRULL, Brenden",
        "party": "Socialist Alliance",
        "group": "OTH",
        "votes": 459,
        "pct": 0.98
      }
    ]
  },
  "lara": {
    "electorateId": "lara",
    "name": "Lara",
    "region": "western_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 43440,
    "primaryVotes": {
      "ALP": 11527,
      "COALITION": 8929,
      "GRN": 5529,
      "VS": 744,
      "ON": 13474,
      "OTH": 3237
    },
    "primaryPercentages": {
      "ALP": 26.5,
      "COALITION": 20.6,
      "GRN": 12.7,
      "VS": 1.7,
      "ON": 31,
      "OTH": 7.5
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 32,
        "toGreens": 61,
        "toVicSocialists": 0.9,
        "toOneNation": 5,
        "toOther": 1.2
      },
      "COALITION": {
        "toALP": 27,
        "toCoalition": 0,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 73,
        "toOther": 0
      },
      "GRN": {
        "toALP": 71.3,
        "toCoalition": 12.4,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 16.3,
        "toOther": 0
      },
      "VS": {
        "toALP": 5.8,
        "toCoalition": 3.4,
        "toGreens": 34.7,
        "toVicSocialists": 0,
        "toOneNation": 4.4,
        "toOther": 51.7
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 12.1,
        "toCoalition": 8.7,
        "toGreens": 49.7,
        "toVicSocialists": 0,
        "toOneNation": 18.3,
        "toOther": 11.2
      }
    },
    "minorOtherFlow": {
      "toALP": 11.1,
      "toCoalition": 11.5,
      "toGreens": 30.6,
      "toVicSocialists": 0,
      "toOneNation": 25.1,
      "toOther": 21.7
    },
    "topOtherFlow": {
      "toALP": 13.1,
      "toCoalition": 5.7,
      "toGreens": 70.2,
      "toVicSocialists": 0,
      "toOneNation": 11,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 20414,
      "coalition": 20414,
      "alpPercent": 47,
      "coalitionPercent": 53
    },
    "finalTwo": [
      {
        "name": "SPYROS, Steven",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 23026,
        "pct": 53
      },
      {
        "name": "GEORGE, Ella",
        "party": "Australian Labor Party",
        "group": "ALP",
        "code": "ALP",
        "votes": 20414,
        "pct": 47
      }
    ],
    "candidates": [
      {
        "name": "Steven Spyros",
        "rawName": "SPYROS, Steven",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 13474,
        "pct": 31.02
      },
      {
        "name": "Ella George",
        "rawName": "GEORGE, Ella",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 11527,
        "pct": 26.54
      },
      {
        "name": "Tim Beddoe",
        "rawName": "BEDDOE, Tim",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 8929,
        "pct": 20.55
      },
      {
        "name": "Theresa Slater",
        "rawName": "SLATER, Theresa",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5529,
        "pct": 12.73
      },
      {
        "name": "Sarah Hathway",
        "rawName": "HATHWAY, Sarah",
        "party": "Socialist Alliance",
        "group": "OTH",
        "votes": 1273,
        "pct": 2.93
      },
      {
        "name": "Tina Uwizeyimana",
        "rawName": "UWIZEYIMANA, Tina",
        "party": "Family First",
        "group": "OTH",
        "votes": 1014,
        "pct": 2.33
      },
      {
        "name": "Samantha Long",
        "rawName": "LONG, Samantha",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 950,
        "pct": 2.19
      },
      {
        "name": "Oliver Randall",
        "rawName": "RANDALL, Oliver",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 744,
        "pct": 1.71
      }
    ]
  },
  "south_barwon": {
    "electorateId": "south_barwon",
    "name": "South Barwon",
    "region": "western_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 54318,
    "primaryVotes": {
      "ALP": 9358,
      "COALITION": 18473,
      "GRN": 10139,
      "VS": 1283,
      "ON": 10618,
      "OTH": 4447
    },
    "primaryPercentages": {
      "ALP": 17.2,
      "COALITION": 34,
      "GRN": 18.7,
      "VS": 2.4,
      "ON": 19.5,
      "OTH": 8.2
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 15.3,
        "toGreens": 75.2,
        "toVicSocialists": 0,
        "toOneNation": 9.5,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 6.4,
        "toCoalition": 3.7,
        "toGreens": 78.1,
        "toVicSocialists": 0,
        "toOneNation": 4.7,
        "toOther": 7.1
      },
      "ON": {
        "toALP": 0,
        "toCoalition": 78.5,
        "toGreens": 21.5,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 16.6,
        "toCoalition": 21.5,
        "toGreens": 19.8,
        "toVicSocialists": 6.8,
        "toOneNation": 29.9,
        "toOther": 5.4
      }
    },
    "minorOtherFlow": {
      "toALP": 8.5,
      "toCoalition": 13,
      "toGreens": 15.1,
      "toVicSocialists": 21.7,
      "toOneNation": 24.6,
      "toOther": 17
    },
    "topOtherFlow": {
      "toALP": 20.4,
      "toCoalition": 25.4,
      "toGreens": 21.9,
      "toVicSocialists": 0,
      "toOneNation": 32.4,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 22889,
      "coalition": 31429,
      "alpPercent": 42.1,
      "coalitionPercent": 57.9
    },
    "finalTwo": [
      {
        "name": "PETTIT, Libby",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 31429,
        "pct": 57.9
      },
      {
        "name": "SCHERRER, Izzy",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 22889,
        "pct": 42.1
      }
    ],
    "candidates": [
      {
        "name": "Libby Pettit",
        "rawName": "PETTIT, Libby",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 18473,
        "pct": 34.01
      },
      {
        "name": "Josh Geard",
        "rawName": "GEARD, Josh",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 10618,
        "pct": 19.55
      },
      {
        "name": "Izzy Scherrer",
        "rawName": "SCHERRER, Izzy",
        "party": "The Greens",
        "group": "GRN",
        "votes": 10139,
        "pct": 18.67
      },
      {
        "name": "Rebecca Thistleton",
        "rawName": "THISTLETON, Rebecca",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 9358,
        "pct": 17.23
      },
      {
        "name": "Ron Nelson",
        "rawName": "NELSON, Ron",
        "party": "Independent",
        "group": "OTH",
        "votes": 2933,
        "pct": 5.4
      },
      {
        "name": "Madilyn Gorman",
        "rawName": "GORMAN, Madilyn",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1283,
        "pct": 2.36
      },
      {
        "name": "Alan Barron",
        "rawName": "BARRON, Alan",
        "party": "Family First",
        "group": "OTH",
        "votes": 1096,
        "pct": 2.02
      },
      {
        "name": "Freya Hedley",
        "rawName": "HEDLEY, Freya",
        "party": "Socialist Alliance",
        "group": "OTH",
        "votes": 418,
        "pct": 0.77
      }
    ]
  },
  "ripon": {
    "electorateId": "ripon",
    "name": "Ripon",
    "region": "western_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 45813,
    "primaryVotes": {
      "ALP": 7967,
      "COALITION": 14783,
      "GRN": 4488,
      "VS": 795,
      "ON": 15030,
      "OTH": 2750
    },
    "primaryPercentages": {
      "ALP": 17.4,
      "COALITION": 32.3,
      "GRN": 9.8,
      "VS": 1.7,
      "ON": 32.8,
      "OTH": 6
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 82.4,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 17.6,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 8,
        "toCoalition": 71.3,
        "toGreens": 7.3,
        "toVicSocialists": 0,
        "toOneNation": 13.3,
        "toOther": 0
      },
      "GRN": {
        "toALP": 74.3,
        "toCoalition": 16.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 9.6,
        "toOther": 0
      },
      "VS": {
        "toALP": 12.6,
        "toCoalition": 5.5,
        "toGreens": 67.3,
        "toVicSocialists": 0,
        "toOneNation": 2.5,
        "toOther": 12.1
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 27.3,
        "toCoalition": 23.2,
        "toGreens": 16.4,
        "toVicSocialists": 2.8,
        "toOneNation": 30.4,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 27.3,
      "toCoalition": 23.2,
      "toGreens": 16.4,
      "toVicSocialists": 2.8,
      "toOneNation": 30.4,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 19422,
      "coalition": 26391,
      "alpPercent": 42.4,
      "coalitionPercent": 57.6
    },
    "finalTwo": [
      {
        "name": "READ, Megan",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 26391,
        "pct": 57.6
      },
      {
        "name": "BUXTON, Donna",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 19422,
        "pct": 42.4
      }
    ],
    "candidates": [
      {
        "name": "Donna Buxton",
        "rawName": "BUXTON, Donna",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 15030,
        "pct": 32.81
      },
      {
        "name": "Megan Read",
        "rawName": "READ, Megan",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 11015,
        "pct": 24.04
      },
      {
        "name": "Martha Haylett",
        "rawName": "HAYLETT, Martha",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 7967,
        "pct": 17.39
      },
      {
        "name": "Tim Drylie",
        "rawName": "DRYLIE, Tim",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4488,
        "pct": 9.8
      },
      {
        "name": "Jo Armstrong",
        "rawName": "ARMSTRONG, Jo",
        "party": "The Nationals",
        "group": "COALITION",
        "votes": 3768,
        "pct": 8.22
      },
      {
        "name": "Krzysztof Wojtkowski",
        "rawName": "WOJTKOWSKI, Krzysztof",
        "party": "Shooters, Fishers and Farmers Party Victoria",
        "group": "OTH",
        "votes": 1172,
        "pct": 2.56
      },
      {
        "name": "Taylah Brennan-Jones",
        "rawName": "BRENNAN-JONES, Taylah",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 795,
        "pct": 1.74
      },
      {
        "name": "Mark Mcgrath",
        "rawName": "MCGRATH, Mark",
        "party": "Family First",
        "group": "OTH",
        "votes": 774,
        "pct": 1.69
      },
      {
        "name": "Ronald Skruzny",
        "rawName": "SKRUZNY, Ronald",
        "party": "Labour DLP",
        "group": "OTH",
        "votes": 246,
        "pct": 0.54
      },
      {
        "name": "Jeff Barry",
        "rawName": "BARRY, Jeff",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 212,
        "pct": 0.46
      },
      {
        "name": "Bernard Quince",
        "rawName": "QUINCE, Bernard",
        "party": "Independent",
        "group": "OTH",
        "votes": 194,
        "pct": 0.42
      },
      {
        "name": "Trevor Scott Andrei",
        "rawName": "ANDREI, Trevor Scott",
        "party": "Independent",
        "group": "OTH",
        "votes": 152,
        "pct": 0.33
      }
    ]
  },
  "melton": {
    "electorateId": "melton",
    "name": "Melton",
    "region": "western_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 47515,
    "primaryVotes": {
      "ALP": 9338,
      "COALITION": 12684,
      "GRN": 5368,
      "VS": 1087,
      "ON": 14553,
      "OTH": 4485
    },
    "primaryPercentages": {
      "ALP": 19.7,
      "COALITION": 26.7,
      "GRN": 11.3,
      "VS": 2.3,
      "ON": 30.6,
      "OTH": 9.4
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 83.9,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 16.1,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 64.7,
        "toCoalition": 26.4,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 9,
        "toOther": 0
      },
      "VS": {
        "toALP": 9.6,
        "toCoalition": 4.4,
        "toGreens": 64.2,
        "toVicSocialists": 0,
        "toOneNation": 3.5,
        "toOther": 18.3
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 17,
        "toCoalition": 17.1,
        "toGreens": 35.6,
        "toVicSocialists": 6,
        "toOneNation": 16.9,
        "toOther": 7.5
      }
    },
    "minorOtherFlow": {
      "toALP": 18.6,
      "toCoalition": 12.5,
      "toGreens": 28.7,
      "toVicSocialists": 10.3,
      "toOneNation": 17,
      "toOther": 13
    },
    "topOtherFlow": {
      "toALP": 14.8,
      "toCoalition": 23.5,
      "toGreens": 45.1,
      "toVicSocialists": 0,
      "toOneNation": 16.6,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18697,
      "coalition": 28818,
      "alpPercent": 39.3,
      "coalitionPercent": 60.7
    },
    "finalTwo": [
      {
        "name": "BINGHAM, Jarrod",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 28818,
        "pct": 60.7
      },
      {
        "name": "KATSELIS, Matthew",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 18697,
        "pct": 39.3
      }
    ],
    "candidates": [
      {
        "name": "Matthew Katselis",
        "rawName": "KATSELIS, Matthew",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 14553,
        "pct": 30.63
      },
      {
        "name": "Jarrod Bingham",
        "rawName": "BINGHAM, Jarrod",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 12684,
        "pct": 26.69
      },
      {
        "name": "Broden Borg",
        "rawName": "BORG, Broden",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 9338,
        "pct": 19.65
      },
      {
        "name": "Veronika Levchenkova",
        "rawName": "LEVCHENKOVA, Veronika",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5368,
        "pct": 11.3
      },
      {
        "name": "Hayden Legro",
        "rawName": "LEGRO, Hayden",
        "party": "The West Party",
        "group": "OTH",
        "votes": 1498,
        "pct": 3.15
      },
      {
        "name": "Daire Kelly",
        "rawName": "KELLY, Daire",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1087,
        "pct": 2.29
      },
      {
        "name": "Marlene West",
        "rawName": "WEST, Marlene",
        "party": "Family First",
        "group": "OTH",
        "votes": 1017,
        "pct": 2.14
      },
      {
        "name": "Fiona Adin-James",
        "rawName": "ADIN-JAMES, Fiona",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 660,
        "pct": 1.39
      },
      {
        "name": "Jason Fraser",
        "rawName": "FRASER, Jason",
        "party": "Independent",
        "group": "OTH",
        "votes": 590,
        "pct": 1.24
      },
      {
        "name": "M.D. Omor Faruq",
        "rawName": "FARUQ, M.D. Omor",
        "party": "Independent",
        "group": "OTH",
        "votes": 569,
        "pct": 1.2
      },
      {
        "name": "Jason Spencer Perera",
        "rawName": "PERERA, Jason Spencer",
        "party": "Independent",
        "group": "OTH",
        "votes": 151,
        "pct": 0.32
      }
    ]
  },
  "evelyn": {
    "electorateId": "evelyn",
    "name": "Evelyn",
    "region": "eastern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 47711,
    "primaryVotes": {
      "ALP": 5983,
      "COALITION": 19992,
      "GRN": 6085,
      "VS": 1362,
      "ON": 12120,
      "OTH": 2169
    },
    "primaryPercentages": {
      "ALP": 12.5,
      "COALITION": 41.9,
      "GRN": 12.8,
      "VS": 2.9,
      "ON": 25.4,
      "OTH": 4.5
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 15.1,
        "toGreens": 79.2,
        "toVicSocialists": 0,
        "toOneNation": 5.6,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 90.7,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 9.3,
        "toOther": 0
      },
      "VS": {
        "toALP": 8.6,
        "toCoalition": 7.6,
        "toGreens": 77.4,
        "toVicSocialists": 0,
        "toOneNation": 6.5,
        "toOther": 0
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 9.5,
        "toCoalition": 22.4,
        "toGreens": 27.2,
        "toVicSocialists": 9.9,
        "toOneNation": 31,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 9.5,
      "toCoalition": 22.4,
      "toGreens": 27.2,
      "toVicSocialists": 9.9,
      "toOneNation": 31,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 14451,
      "coalition": 33260,
      "alpPercent": 30.3,
      "coalitionPercent": 69.7
    },
    "finalTwo": [
      {
        "name": "VALLENCE, Bridget",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 33260,
        "pct": 69.7
      },
      {
        "name": "KILLEY, Daniel",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 14451,
        "pct": 30.3
      }
    ],
    "candidates": [
      {
        "name": "Bridget Vallence",
        "rawName": "VALLENCE, Bridget",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 19992,
        "pct": 41.9
      },
      {
        "name": "Daniel Killey",
        "rawName": "KILLEY, Daniel",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 12120,
        "pct": 25.4
      },
      {
        "name": "Andrew Henley",
        "rawName": "HENLEY, Andrew",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6085,
        "pct": 12.75
      },
      {
        "name": "Analise Sherlock",
        "rawName": "SHERLOCK, Analise",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 5983,
        "pct": 12.54
      },
      {
        "name": "James Scanlon",
        "rawName": "SCANLON, James",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1362,
        "pct": 2.85
      },
      {
        "name": "Michelle O'Brien",
        "rawName": "O'BRIEN, Michelle",
        "party": "Family First",
        "group": "OTH",
        "votes": 1301,
        "pct": 2.73
      },
      {
        "name": "Jan Heald",
        "rawName": "HEALD, Jan",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 868,
        "pct": 1.82
      }
    ]
  },
  "narracan": {
    "electorateId": "narracan",
    "name": "Narracan",
    "region": "eastern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 50251,
    "primaryVotes": {
      "ALP": 4850,
      "COALITION": 17789,
      "GRN": 5090,
      "VS": 1210,
      "ON": 19742,
      "OTH": 1570
    },
    "primaryPercentages": {
      "ALP": 9.7,
      "COALITION": 35.4,
      "GRN": 10.1,
      "VS": 2.4,
      "ON": 39.3,
      "OTH": 3.1
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 17.6,
        "toGreens": 73.4,
        "toVicSocialists": 0,
        "toOneNation": 9,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 88.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 11.2,
        "toOther": 0
      },
      "VS": {
        "toALP": 9.7,
        "toCoalition": 4.8,
        "toGreens": 75.4,
        "toVicSocialists": 0,
        "toOneNation": 4,
        "toOther": 6.1
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 7.5,
        "toCoalition": 26,
        "toGreens": 16,
        "toVicSocialists": 0,
        "toOneNation": 50.4,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 14.7,
      "toCoalition": 19.5,
      "toGreens": 26.3,
      "toVicSocialists": 11.7,
      "toOneNation": 20.3,
      "toOther": 7.4
    },
    "topOtherFlow": {
      "toALP": 7.5,
      "toCoalition": 26,
      "toGreens": 16,
      "toVicSocialists": 0,
      "toOneNation": 50.4,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 22200,
      "coalition": 28051,
      "alpPercent": 44.2,
      "coalitionPercent": 55.8
    },
    "finalTwo": [
      {
        "name": "FARNHAM, Wayne",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 28051,
        "pct": 55.8
      },
      {
        "name": "LUCAS, Ben",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 22200,
        "pct": 44.2
      }
    ],
    "candidates": [
      {
        "name": "Ben Lucas",
        "rawName": "LUCAS, Ben",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 19742,
        "pct": 39.29
      },
      {
        "name": "Wayne Farnham",
        "rawName": "FARNHAM, Wayne",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 17789,
        "pct": 35.4
      },
      {
        "name": "Alyssa Weaver",
        "rawName": "WEAVER, Alyssa",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5090,
        "pct": 10.13
      },
      {
        "name": "Jannette Langley",
        "rawName": "LANGLEY, Jannette",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 4850,
        "pct": 9.65
      },
      {
        "name": "Geoff Dethlefs",
        "rawName": "DETHLEFS, Geoff",
        "party": "Family First",
        "group": "OTH",
        "votes": 1570,
        "pct": 3.12
      },
      {
        "name": "Moss Page",
        "rawName": "PAGE, Moss",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1210,
        "pct": 2.41
      }
    ]
  },
  "nepean": {
    "electorateId": "nepean",
    "name": "Nepean",
    "region": "eastern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44518,
    "primaryVotes": {
      "ALP": 4137,
      "COALITION": 20278,
      "GRN": 6220,
      "VS": 515,
      "ON": 8775,
      "OTH": 4593
    },
    "primaryPercentages": {
      "ALP": 9.3,
      "COALITION": 45.6,
      "GRN": 14,
      "VS": 1.2,
      "ON": 19.7,
      "OTH": 10.3
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 10.4,
        "toGreens": 85.2,
        "toVicSocialists": 0,
        "toOneNation": 4.4,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 8.6,
        "toCoalition": 5.6,
        "toGreens": 58.4,
        "toVicSocialists": 0,
        "toOneNation": 3,
        "toOther": 24.4
      },
      "ON": {
        "toALP": 0,
        "toCoalition": 84.7,
        "toGreens": 15.3,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 19.6,
        "toCoalition": 18.6,
        "toGreens": 43.4,
        "toVicSocialists": 0.9,
        "toOneNation": 12.4,
        "toOther": 5.1
      }
    },
    "minorOtherFlow": {
      "toALP": 8.2,
      "toCoalition": 14.6,
      "toGreens": 36.6,
      "toVicSocialists": 3.1,
      "toOneNation": 19.3,
      "toOther": 18.2
    },
    "topOtherFlow": {
      "toALP": 24.1,
      "toCoalition": 20.2,
      "toGreens": 46.1,
      "toVicSocialists": 0,
      "toOneNation": 9.7,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 14581,
      "coalition": 29937,
      "alpPercent": 32.8,
      "coalitionPercent": 67.2
    },
    "finalTwo": [
      {
        "name": "MARSH, Anthony",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 29937,
        "pct": 67.2
      },
      {
        "name": "HEALY, Sianan",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 14581,
        "pct": 32.8
      }
    ],
    "candidates": [
      {
        "name": "Anthony Marsh",
        "rawName": "MARSH, Anthony",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 20278,
        "pct": 45.55
      },
      {
        "name": "Darren Hercus",
        "rawName": "HERCUS, Darren",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 8775,
        "pct": 19.71
      },
      {
        "name": "Sianan Healy",
        "rawName": "HEALY, Sianan",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6220,
        "pct": 13.97
      },
      {
        "name": "Surbhi Snowball",
        "rawName": "SNOWBALL, Surbhi",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 4137,
        "pct": 9.29
      },
      {
        "name": "Kim Robbins",
        "rawName": "ROBBINS, Kim",
        "party": "Independent",
        "group": "OTH",
        "votes": 3245,
        "pct": 7.29
      },
      {
        "name": "Tamara Champion",
        "rawName": "CHAMPION, Tamara",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 746,
        "pct": 1.68
      },
      {
        "name": "Seth Willcocks",
        "rawName": "WILLCOCKS, Seth",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 515,
        "pct": 1.16
      },
      {
        "name": "Mike Brown",
        "rawName": "BROWN, Mike",
        "party": "Family First",
        "group": "OTH",
        "votes": 458,
        "pct": 1.03
      },
      {
        "name": "Joseph Toscano",
        "rawName": "TOSCANO, Joseph",
        "party": "Independent",
        "group": "OTH",
        "votes": 144,
        "pct": 0.32
      }
    ]
  },
  "mornington": {
    "electorateId": "mornington",
    "name": "Mornington",
    "region": "eastern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 43948,
    "primaryVotes": {
      "ALP": 4574,
      "COALITION": 22773,
      "GRN": 4708,
      "VS": 776,
      "ON": 7023,
      "OTH": 4094
    },
    "primaryPercentages": {
      "ALP": 10.4,
      "COALITION": 51.8,
      "GRN": 10.7,
      "VS": 1.8,
      "ON": 16,
      "OTH": 9.3
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 18,
        "toGreens": 78,
        "toVicSocialists": 0,
        "toOneNation": 3.9,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 16.6,
        "toCoalition": 4.1,
        "toGreens": 64,
        "toVicSocialists": 0,
        "toOneNation": 1.4,
        "toOther": 13.8
      },
      "ON": {
        "toALP": 0,
        "toCoalition": 87.3,
        "toGreens": 12.7,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 21.6,
        "toCoalition": 21.4,
        "toGreens": 41.3,
        "toVicSocialists": 0,
        "toOneNation": 5.2,
        "toOther": 10.5
      }
    },
    "minorOtherFlow": {
      "toALP": 8.9,
      "toCoalition": 17.4,
      "toGreens": 17.1,
      "toVicSocialists": 0,
      "toOneNation": 4.8,
      "toOther": 51.8
    },
    "topOtherFlow": {
      "toALP": 24.8,
      "toCoalition": 22.5,
      "toGreens": 47.4,
      "toVicSocialists": 0,
      "toOneNation": 5.3,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 12557,
      "coalition": 31391,
      "alpPercent": 28.6,
      "coalitionPercent": 71.4
    },
    "finalTwo": [
      {
        "name": "CREWTHER, Chris",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 31391,
        "pct": 71.4
      },
      {
        "name": "TITCHER, Kai",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 12557,
        "pct": 28.6
      }
    ],
    "candidates": [
      {
        "name": "Chris Crewther",
        "rawName": "CREWTHER, Chris",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 22773,
        "pct": 51.82
      },
      {
        "name": "Ashli Beards",
        "rawName": "BEARDS, Ashli",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 7023,
        "pct": 15.98
      },
      {
        "name": "Kai Titcher",
        "rawName": "TITCHER, Kai",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4708,
        "pct": 10.71
      },
      {
        "name": "Kerry Macdonald",
        "rawName": "MACDONALD, Kerry",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 4574,
        "pct": 10.41
      },
      {
        "name": "Melissa Goffin",
        "rawName": "GOFFIN, Melissa",
        "party": "Independent",
        "group": "OTH",
        "votes": 3163,
        "pct": 7.2
      },
      {
        "name": "Adrian Maher",
        "rawName": "MAHER, Adrian",
        "party": "Independent",
        "group": "OTH",
        "votes": 931,
        "pct": 2.12
      },
      {
        "name": "Gene Brownlie",
        "rawName": "BROWNLIE, Gene",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 776,
        "pct": 1.77
      }
    ]
  },
  "gippsland_east": {
    "electorateId": "gippsland_east",
    "name": "Gippsland East",
    "region": "eastern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44671,
    "primaryVotes": {
      "ALP": 3532,
      "COALITION": 17360,
      "GRN": 4199,
      "VS": 1348,
      "ON": 16472,
      "OTH": 1760
    },
    "primaryPercentages": {
      "ALP": 7.9,
      "COALITION": 38.9,
      "GRN": 9.4,
      "VS": 3,
      "ON": 36.9,
      "OTH": 3.9
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 18.8,
        "toGreens": 74.5,
        "toVicSocialists": 0,
        "toOneNation": 6.7,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 91.3,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 8.7,
        "toOther": 0
      },
      "VS": {
        "toALP": 25,
        "toCoalition": 10.9,
        "toGreens": 59,
        "toVicSocialists": 0,
        "toOneNation": 5.1,
        "toOther": 0
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 10.3,
        "toCoalition": 25.9,
        "toGreens": 11.7,
        "toVicSocialists": 8.6,
        "toOneNation": 43.5,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 10.3,
      "toCoalition": 25.9,
      "toGreens": 11.7,
      "toVicSocialists": 8.6,
      "toOneNation": 43.5,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18310,
      "coalition": 26361,
      "alpPercent": 41,
      "coalitionPercent": 59
    },
    "finalTwo": [
      {
        "name": "RENDELL, Gemma",
        "party": "The Nationals",
        "group": "COALITION",
        "code": "NAT",
        "votes": 26361,
        "pct": 59
      },
      {
        "name": "GOODMAN, Steve",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 18310,
        "pct": 41
      }
    ],
    "candidates": [
      {
        "name": "Gemma Rendell",
        "rawName": "RENDELL, Gemma",
        "party": "The Nationals",
        "group": "COALITION",
        "votes": 17360,
        "pct": 38.86
      },
      {
        "name": "Steve Goodman",
        "rawName": "GOODMAN, Steve",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 16472,
        "pct": 36.87
      },
      {
        "name": "Ash Munro",
        "rawName": "MUNRO, Ash",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4199,
        "pct": 9.4
      },
      {
        "name": "Sonny Stephens",
        "rawName": "STEPHENS, Sonny",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 3532,
        "pct": 7.91
      },
      {
        "name": "Amy Espeseth",
        "rawName": "ESPESETH, Amy",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1348,
        "pct": 3.02
      },
      {
        "name": "Ricky Muir",
        "rawName": "MUIR, Ricky",
        "party": "Shooters, Fishers and Farmers Party Victoria",
        "group": "OTH",
        "votes": 1153,
        "pct": 2.58
      },
      {
        "name": "Alison Waters",
        "rawName": "WATERS, Alison",
        "party": "Family First",
        "group": "OTH",
        "votes": 607,
        "pct": 1.36
      }
    ]
  },
  "gippsland_south": {
    "electorateId": "gippsland_south",
    "name": "Gippsland South",
    "region": "eastern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44442,
    "primaryVotes": {
      "ALP": 4820,
      "COALITION": 17074,
      "GRN": 4683,
      "VS": 761,
      "ON": 15606,
      "OTH": 1498
    },
    "primaryPercentages": {
      "ALP": 10.8,
      "COALITION": 38.4,
      "GRN": 10.5,
      "VS": 1.7,
      "ON": 35.1,
      "OTH": 3.4
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 28,
        "toGreens": 66,
        "toVicSocialists": 0,
        "toOneNation": 6,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 91.9,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 8.1,
        "toOther": 0
      },
      "VS": {
        "toALP": 8.9,
        "toCoalition": 6.3,
        "toGreens": 63.7,
        "toVicSocialists": 0,
        "toOneNation": 4,
        "toOther": 17.2
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 15.3,
        "toCoalition": 22,
        "toGreens": 36.6,
        "toVicSocialists": 2.9,
        "toOneNation": 19.2,
        "toOther": 4
      }
    },
    "minorOtherFlow": {
      "toALP": 10.6,
      "toCoalition": 24.7,
      "toGreens": 17.8,
      "toVicSocialists": 9.5,
      "toOneNation": 24.3,
      "toOther": 13.1
    },
    "topOtherFlow": {
      "toALP": 17.4,
      "toCoalition": 20.8,
      "toGreens": 44.8,
      "toVicSocialists": 0,
      "toOneNation": 17,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 17028,
      "coalition": 27414,
      "alpPercent": 38.3,
      "coalitionPercent": 61.7
    },
    "finalTwo": [
      {
        "name": "O'BRIEN, Danny",
        "party": "The Nationals",
        "group": "COALITION",
        "code": "NAT",
        "votes": 27414,
        "pct": 61.7
      },
      {
        "name": "WILKIE, Bianca",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 17028,
        "pct": 38.3
      }
    ],
    "candidates": [
      {
        "name": "Danny O'Brien",
        "rawName": "O'BRIEN, Danny",
        "party": "The Nationals",
        "group": "COALITION",
        "votes": 17074,
        "pct": 38.42
      },
      {
        "name": "Bianca Wilkie",
        "rawName": "WILKIE, Bianca",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 15606,
        "pct": 35.12
      },
      {
        "name": "Amy Barry-Macaulay",
        "rawName": "BARRY-MACAULAY, Amy",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 4820,
        "pct": 10.85
      },
      {
        "name": "Zave Evans",
        "rawName": "EVANS, Zave",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4683,
        "pct": 10.54
      },
      {
        "name": "Jessica Mcauliffe",
        "rawName": "McAULIFFE, Jessica",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 980,
        "pct": 2.21
      },
      {
        "name": "Lachie Mcgennisken",
        "rawName": "McGENNISKEN, Lachie",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 761,
        "pct": 1.71
      },
      {
        "name": "Phillip Schuhmann",
        "rawName": "SCHUHMANN, Phillip",
        "party": "Independent",
        "group": "OTH",
        "votes": 518,
        "pct": 1.17
      }
    ]
  },
  "morwell": {
    "electorateId": "morwell",
    "name": "Morwell",
    "region": "eastern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 47131,
    "primaryVotes": {
      "ALP": 6734,
      "COALITION": 13841,
      "GRN": 4392,
      "VS": 1040,
      "ON": 19048,
      "OTH": 2076
    },
    "primaryPercentages": {
      "ALP": 14.3,
      "COALITION": 29.4,
      "GRN": 9.3,
      "VS": 2.2,
      "ON": 40.4,
      "OTH": 4.4
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 90.9,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 9.1,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 71.9,
        "toCoalition": 20.3,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.9,
        "toOther": 0
      },
      "VS": {
        "toALP": 12.7,
        "toCoalition": 9.2,
        "toGreens": 64.5,
        "toVicSocialists": 0,
        "toOneNation": 6,
        "toOther": 7.6
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 29.2,
        "toCoalition": 21,
        "toGreens": 20.5,
        "toVicSocialists": 1.1,
        "toOneNation": 25.2,
        "toOther": 2.9
      }
    },
    "minorOtherFlow": {
      "toALP": 31.9,
      "toCoalition": 20.9,
      "toGreens": 15.6,
      "toVicSocialists": 6.4,
      "toOneNation": 8.9,
      "toOther": 16.3
    },
    "topOtherFlow": {
      "toALP": 28.6,
      "toCoalition": 21,
      "toGreens": 21.6,
      "toVicSocialists": 0,
      "toOneNation": 28.7,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 21152,
      "coalition": 25979,
      "alpPercent": 44.9,
      "coalitionPercent": 55.1
    },
    "finalTwo": [
      {
        "name": "CAMERON, Martin",
        "party": "The Nationals",
        "group": "COALITION",
        "code": "NAT",
        "votes": 25979,
        "pct": 55.1
      },
      {
        "name": "MURPHY, Casey",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 21152,
        "pct": 44.9
      }
    ],
    "candidates": [
      {
        "name": "Casey Murphy",
        "rawName": "MURPHY, Casey",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 19048,
        "pct": 40.42
      },
      {
        "name": "Martin Cameron",
        "rawName": "CAMERON, Martin",
        "party": "The Nationals",
        "group": "COALITION",
        "votes": 13841,
        "pct": 29.37
      },
      {
        "name": "Tracie Lund",
        "rawName": "LUND, Tracie",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 6734,
        "pct": 14.29
      },
      {
        "name": "Rochelle Hine",
        "rawName": "HINE, Rochelle",
        "party": "The Greens",
        "group": "GRN",
        "votes": 4392,
        "pct": 9.32
      },
      {
        "name": "Brendan Clarke",
        "rawName": "CLARKE, Brendan",
        "party": "Family First",
        "group": "OTH",
        "votes": 1684,
        "pct": 3.57
      },
      {
        "name": "Natalie Acreman",
        "rawName": "ACREMAN, Natalie",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1040,
        "pct": 2.21
      },
      {
        "name": "Ross Mcphee",
        "rawName": "McPHEE, Ross",
        "party": "Labour DLP",
        "group": "OTH",
        "votes": 392,
        "pct": 0.83
      }
    ]
  },
  "bass": {
    "electorateId": "bass",
    "name": "Bass",
    "region": "eastern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 52002,
    "primaryVotes": {
      "ALP": 7614,
      "COALITION": 18248,
      "GRN": 6994,
      "VS": 1826,
      "ON": 16264,
      "OTH": 1056
    },
    "primaryPercentages": {
      "ALP": 14.6,
      "COALITION": 35.1,
      "GRN": 13.4,
      "VS": 3.5,
      "ON": 31.3,
      "OTH": 2
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 16.5,
        "toGreens": 76.9,
        "toVicSocialists": 0,
        "toOneNation": 6.6,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 0,
        "toCoalition": 85.3,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 14.7,
        "toOther": 0
      },
      "VS": {
        "toALP": 9.7,
        "toCoalition": 7.5,
        "toGreens": 73.6,
        "toVicSocialists": 0,
        "toOneNation": 9.1,
        "toOther": 0
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 15,
        "toCoalition": 19.4,
        "toGreens": 17.2,
        "toVicSocialists": 15.5,
        "toOneNation": 32.9,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 15,
      "toCoalition": 19.4,
      "toGreens": 17.2,
      "toVicSocialists": 15.5,
      "toOneNation": 32.9,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 19489,
      "coalition": 32513,
      "alpPercent": 37.5,
      "coalitionPercent": 62.5
    },
    "finalTwo": [
      {
        "name": "HALSTEAD, Rochelle",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 32513,
        "pct": 62.5
      },
      {
        "name": "SCHELLEKENS, Nikole",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 19489,
        "pct": 37.5
      }
    ],
    "candidates": [
      {
        "name": "Rochelle Halstead",
        "rawName": "HALSTEAD, Rochelle",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 18248,
        "pct": 35.09
      },
      {
        "name": "Nikole Schellekens",
        "rawName": "SCHELLEKENS, Nikole",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 16264,
        "pct": 31.28
      },
      {
        "name": "Chris Buckingham",
        "rawName": "BUCKINGHAM, Chris",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 7614,
        "pct": 14.64
      },
      {
        "name": "Sophie Thorn",
        "rawName": "THORN, Sophie",
        "party": "The Greens",
        "group": "GRN",
        "votes": 6994,
        "pct": 13.45
      },
      {
        "name": "Chris Jobe",
        "rawName": "JOBE, Chris",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1826,
        "pct": 3.51
      },
      {
        "name": "Ben Cauneac",
        "rawName": "CAUNEAC, Ben",
        "party": "Family First",
        "group": "OTH",
        "votes": 1056,
        "pct": 2.03
      }
    ]
  },
  "hastings": {
    "electorateId": "hastings",
    "name": "Hastings",
    "region": "eastern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44747,
    "primaryVotes": {
      "ALP": 7934,
      "COALITION": 15390,
      "GRN": 5252,
      "VS": 993,
      "ON": 13327,
      "OTH": 1851
    },
    "primaryPercentages": {
      "ALP": 17.7,
      "COALITION": 34.4,
      "GRN": 11.7,
      "VS": 2.2,
      "ON": 29.8,
      "OTH": 4.1
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 88.4,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 11.6,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 78,
        "toCoalition": 16,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 6,
        "toOther": 0
      },
      "VS": {
        "toALP": 6.9,
        "toCoalition": 3.9,
        "toGreens": 60.8,
        "toVicSocialists": 0,
        "toOneNation": 2.4,
        "toOther": 25.9
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 12.6,
        "toCoalition": 13.7,
        "toGreens": 54.6,
        "toVicSocialists": 1.3,
        "toOneNation": 14.4,
        "toOther": 3.4
      }
    },
    "minorOtherFlow": {
      "toALP": 11.8,
      "toCoalition": 17.2,
      "toGreens": 16.5,
      "toVicSocialists": 7.1,
      "toOneNation": 29.1,
      "toOther": 18.2
    },
    "topOtherFlow": {
      "toALP": 12.7,
      "toCoalition": 12.9,
      "toGreens": 63.2,
      "toVicSocialists": 0,
      "toOneNation": 11.1,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 15695,
      "coalition": 29052,
      "alpPercent": 35.1,
      "coalitionPercent": 64.9
    },
    "finalTwo": [
      {
        "name": "SCHIEFLER, Frank",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 29052,
        "pct": 64.9
      },
      {
        "name": "ANGELICO, Peter",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 15695,
        "pct": 35.1
      }
    ],
    "candidates": [
      {
        "name": "Frank Schiefler",
        "rawName": "SCHIEFLER, Frank",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 15390,
        "pct": 34.39
      },
      {
        "name": "Peter Angelico",
        "rawName": "ANGELICO, Peter",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 13327,
        "pct": 29.78
      },
      {
        "name": "Paul Mercurio",
        "rawName": "MERCURIO, Paul",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 7934,
        "pct": 17.73
      },
      {
        "name": "Isaac Willoughby",
        "rawName": "WILLOUGHBY, Isaac",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5252,
        "pct": 11.74
      },
      {
        "name": "Chloe Coulson",
        "rawName": "COULSON, Chloe",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 1445,
        "pct": 3.23
      },
      {
        "name": "Michael Denman",
        "rawName": "DENMAN, Michael",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 993,
        "pct": 2.22
      },
      {
        "name": "Jason Smart",
        "rawName": "SMART, Jason",
        "party": "Independent",
        "group": "OTH",
        "votes": 406,
        "pct": 0.91
      }
    ]
  },
  "monbulk": {
    "electorateId": "monbulk",
    "name": "Monbulk",
    "region": "eastern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 44711,
    "primaryVotes": {
      "ALP": 8972,
      "COALITION": 13169,
      "GRN": 8562,
      "VS": 2007,
      "ON": 9829,
      "OTH": 2172
    },
    "primaryPercentages": {
      "ALP": 20.1,
      "COALITION": 29.5,
      "GRN": 19.1,
      "VS": 4.5,
      "ON": 22,
      "OTH": 4.9
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 12.5,
        "toGreens": 82.7,
        "toVicSocialists": 0,
        "toOneNation": 4.8,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 52.5,
        "toCoalition": 35.8,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 7.3,
        "toOther": 4.4
      },
      "VS": {
        "toALP": 9.4,
        "toCoalition": 5,
        "toGreens": 82,
        "toVicSocialists": 0,
        "toOneNation": 3.6,
        "toOther": 0
      },
      "ON": {
        "toALP": 0,
        "toCoalition": 85.2,
        "toGreens": 14.8,
        "toVicSocialists": 0,
        "toOneNation": 0,
        "toOther": 0
      },
      "OTH": {
        "toALP": 8.8,
        "toCoalition": 16.3,
        "toGreens": 34.8,
        "toVicSocialists": 15.2,
        "toOneNation": 25,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 8.8,
      "toCoalition": 16.3,
      "toGreens": 34.8,
      "toVicSocialists": 15.2,
      "toOneNation": 25,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 20607,
      "coalition": 24104,
      "alpPercent": 46.1,
      "coalitionPercent": 53.9
    },
    "finalTwo": [
      {
        "name": "FITZMAURICE, Clare",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 24104,
        "pct": 53.9
      },
      {
        "name": "BLAIR, Merran",
        "party": "The Greens",
        "group": "GRN",
        "code": "GRN",
        "votes": 20607,
        "pct": 46.1
      }
    ],
    "candidates": [
      {
        "name": "Clare Fitzmaurice",
        "rawName": "FITZMAURICE, Clare",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 13169,
        "pct": 29.45
      },
      {
        "name": "Adrian Dowell",
        "rawName": "DOWELL, Adrian",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 9829,
        "pct": 21.98
      },
      {
        "name": "Daniela De Martino",
        "rawName": "DE MARTINO, Daniela",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 8972,
        "pct": 20.07
      },
      {
        "name": "Merran Blair",
        "rawName": "BLAIR, Merran",
        "party": "The Greens",
        "group": "GRN",
        "votes": 8562,
        "pct": 19.15
      },
      {
        "name": "Noah Briggs",
        "rawName": "BRIGGS, Noah",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 2007,
        "pct": 4.49
      },
      {
        "name": "Alyssa Wormald",
        "rawName": "WORMALD, Alyssa",
        "party": "Animal Justice Party",
        "group": "OTH",
        "votes": 1278,
        "pct": 2.86
      },
      {
        "name": "Craig Manners",
        "rawName": "MANNERS, Craig",
        "party": "Family First",
        "group": "OTH",
        "votes": 894,
        "pct": 2
      }
    ]
  },
  "pakenham": {
    "electorateId": "pakenham",
    "name": "Pakenham",
    "region": "eastern_vic",
    "hasOfficialDistribution": true,
    "totalFormalVotes": 47659,
    "primaryVotes": {
      "ALP": 6611,
      "COALITION": 15494,
      "GRN": 5970,
      "VS": 1072,
      "ON": 15384,
      "OTH": 3128
    },
    "primaryPercentages": {
      "ALP": 13.9,
      "COALITION": 32.5,
      "GRN": 12.5,
      "VS": 2.2,
      "ON": 32.3,
      "OTH": 6.6
    },
    "transferFlows": {
      "ALP": {
        "toALP": 0,
        "toCoalition": 89.2,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 10.8,
        "toOther": 0
      },
      "COALITION": {
        "toALP": 19.8,
        "toCoalition": 5.9,
        "toGreens": 28.1,
        "toVicSocialists": 6.9,
        "toOneNation": 39.4,
        "toOther": 0
      },
      "GRN": {
        "toALP": 71.1,
        "toCoalition": 20.1,
        "toGreens": 0,
        "toVicSocialists": 0,
        "toOneNation": 8.7,
        "toOther": 0
      },
      "VS": {
        "toALP": 27,
        "toCoalition": 9.8,
        "toGreens": 57.8,
        "toVicSocialists": 0,
        "toOneNation": 5.5,
        "toOther": 0
      },
      "ON": {
        "toALP": 8.3,
        "toCoalition": 83.3,
        "toGreens": 7.2,
        "toVicSocialists": 0.4,
        "toOneNation": 0,
        "toOther": 0.9
      },
      "OTH": {
        "toALP": 17.3,
        "toCoalition": 19.2,
        "toGreens": 17.1,
        "toVicSocialists": 27.1,
        "toOneNation": 19.3,
        "toOther": 0
      }
    },
    "minorOtherFlow": {
      "toALP": 17.3,
      "toCoalition": 19.2,
      "toGreens": 17.1,
      "toVicSocialists": 27.1,
      "toOneNation": 19.3,
      "toOther": 0
    },
    "twoPartyPreferred": {
      "alp": 18174,
      "coalition": 29485,
      "alpPercent": 38.1,
      "coalitionPercent": 61.9
    },
    "finalTwo": [
      {
        "name": "DYSON, Radmila",
        "party": "Liberal",
        "group": "COALITION",
        "code": "LIB",
        "votes": 29485,
        "pct": 61.9
      },
      {
        "name": "PICKERING, Warren",
        "party": "One Nation Victoria",
        "group": "ON",
        "code": "ON",
        "votes": 18174,
        "pct": 38.1
      }
    ],
    "candidates": [
      {
        "name": "Radmila Dyson",
        "rawName": "DYSON, Radmila",
        "party": "Liberal",
        "group": "COALITION",
        "votes": 15494,
        "pct": 32.51
      },
      {
        "name": "Warren Pickering",
        "rawName": "PICKERING, Warren",
        "party": "One Nation Victoria",
        "group": "ON",
        "votes": 15384,
        "pct": 32.28
      },
      {
        "name": "Alessandra Soliven",
        "rawName": "SOLIVEN, Alessandra",
        "party": "Australian Labor Party",
        "group": "ALP",
        "votes": 6611,
        "pct": 13.87
      },
      {
        "name": "Nasser Yawari",
        "rawName": "YAWARI, Nasser",
        "party": "The Greens",
        "group": "GRN",
        "votes": 5970,
        "pct": 12.53
      },
      {
        "name": "Stephanie Grigg",
        "rawName": "GRIGG, Stephanie",
        "party": "Victorian Socialists",
        "group": "VS",
        "votes": 1072,
        "pct": 2.25
      },
      {
        "name": "Jesse Hamalainen",
        "rawName": "HAMALAINEN, Jesse",
        "party": "Labour DLP",
        "group": "OTH",
        "votes": 944,
        "pct": 1.98
      },
      {
        "name": "Kate Hands",
        "rawName": "HANDS, Kate",
        "party": "Libertarian (formerly Liberal Democrats)",
        "group": "OTH",
        "votes": 704,
        "pct": 1.48
      },
      {
        "name": "Stephanie Davies",
        "rawName": "DAVIES, Stephanie",
        "party": "Independent",
        "group": "OTH",
        "votes": 543,
        "pct": 1.14
      },
      {
        "name": "Lucas Ogden",
        "rawName": "OGDEN, Lucas",
        "party": "Independent",
        "group": "OTH",
        "votes": 526,
        "pct": 1.1
      },
      {
        "name": "Raymond French",
        "rawName": "FRENCH, Raymond",
        "party": "Independent",
        "group": "OTH",
        "votes": 411,
        "pct": 0.86
      }
    ]
  }
};
