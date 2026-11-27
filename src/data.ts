/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PartyCode = 'ALP' | 'LIB' | 'NAT' | 'GRN' | 'IND' | 'ON';

export interface PartyInfo {
  code: PartyCode;
  name: string;
  fullName: string;
  color: string;
  textColor: string;
  leader: string;
}

export const PARTIES: Record<PartyCode, PartyInfo> = {
  ALP: {
    code: 'ALP',
    name: 'Labor',
    fullName: 'Australian Labor Party',
    color: '#E61E2B',
    textColor: 'text-red-500',
    leader: 'Jacinta Allan',
  },
  LIB: {
    code: 'LIB',
    name: 'Liberal',
    fullName: 'Liberal Party of Australia',
    color: '#0047AB',
    textColor: 'text-blue-500',
    leader: 'John Pesutto',
  },
  NAT: {
    code: 'NAT',
    name: 'National',
    fullName: 'National Party of Australia',
    color: '#006A4E',
    textColor: 'text-emerald-500',
    leader: 'Peter Walsh',
  },
  GRN: {
    code: 'GRN',
    name: 'Greens',
    fullName: 'Victorian Greens',
    color: '#00A651',
    textColor: 'text-green-500',
    leader: 'Ellen Sandell',
  },
  ON: {
    code: 'ON',
    name: 'One Nation',
    fullName: "Pauline Hanson's One Nation",
    color: '#FF6600',
    textColor: 'text-orange-500',
    leader: 'N/A',
  },
  IND: {
    code: 'IND',
    name: 'Independent',
    fullName: 'Independent / Other',
    color: '#808080',
    textColor: 'text-neutral-400',
    leader: 'N/A',
  },
};

export interface Electorate {
  id: string;
  name: string;
  region: string;
  originalParty: PartyCode;
  originalMargin: number; // 2-party preferred margin or primary margin in 2022 (%)
  mp: string;
  voters: number;
  /**
   * Which Coalition partner(s) fielded a candidate in this seat at the last election
   * (2022 Victorian state election or subsequent 2023-2025 by-elections).
   * Used for non-Coalition seats: single partner uses that party; 'BOTH' uses the regional fallback/blend.
   */
  coalitionContest?: 'LIB' | 'NAT' | 'BOTH';
}

export interface RegionInfo {
  id: string;
  name: string;
  shortName: string;
  isMetro: boolean;
  // Positioning on our schematic SVG map (800x560 canvas)
  mapX: number;
  mapY: number;
  // Visual orientation of electorate grid (cols, rows)
  cols: number;
  rows: number;
}

export const REGIONS: Record<string, RegionInfo> = {
  northern_metro: {
    id: 'northern_metro',
    name: 'Northern Metropolitan',
    shortName: 'N. Metro',
    isMetro: true,
    mapX: 295,
    mapY: 128,
    cols: 4,
    rows: 3,
  },
  eastern_metro: {
    id: 'eastern_metro',
    name: 'North-Eastern Metropolitan',
    shortName: 'NE. Metro',
    isMetro: true,
    mapX: 448,
    mapY: 164,
    cols: 4,
    rows: 3,
  },
  southern_metro: {
    id: 'southern_metro',
    name: 'Southern Metropolitan',
    shortName: 'S. Metro',
    isMetro: true,
    mapX: 295,
    mapY: 268,
    cols: 4,
    rows: 3,
  },
  western_metro: {
    id: 'western_metro',
    name: 'Western Metropolitan',
    shortName: 'W. Metro',
    isMetro: true,
    mapX: 142,
    mapY: 200,
    cols: 4,
    rows: 3,
  },
  se_metro: {
    id: 'se_metro',
    name: 'South-Eastern Metropolitan',
    shortName: 'SE. Metro',
    isMetro: true,
    mapX: 448,
    mapY: 304,
    cols: 4,
    rows: 3,
  },
  northern_vic: {
    id: 'northern_vic',
    name: 'Northern Victoria',
    shortName: 'Northern Vic',
    isMetro: false,
    mapX: 262,
    mapY: 18,
    cols: 6,
    rows: 2, // 6x2 grid (11 filled, 1 empty)
  },
  western_vic: {
    id: 'western_vic',
    name: 'Western Victoria',
    shortName: 'Western Vic',
    isMetro: false,
    mapX: 20,
    mapY: 130,
    cols: 3,
    rows: 4, // 3x4 grid (11 filled, 1 empty)
  },
  eastern_vic: {
    id: 'eastern_vic',
    name: 'Eastern Victoria',
    shortName: 'Eastern Vic',
    isMetro: false,
    mapX: 604,
    mapY: 130,
    cols: 3,
    rows: 4, // 3x4 grid (11 filled, 1 empty)
  },
};

// Complete list of 88 official 2022 Victorian electorates grouped into the 8 Legislative Council regions (11 each)
// Base results reflect the November 2022 state election and subsequent 2023-2026 by-elections / supplementary elections
export const ELECTORATES_DATA: Electorate[] = [
  // === NORTHERN METROPOLITAN (11 seats) ===
  { id: 'melbourne', name: 'Melbourne', region: 'northern_metro', originalParty: 'GRN', originalMargin: 10.2, mp: 'Ellen Sandell', voters: 54100, coalitionContest: 'LIB' },
  { id: 'brunswick', name: 'Brunswick', region: 'northern_metro', originalParty: 'GRN', originalMargin: 13.7, mp: 'Tim Read', voters: 55400, coalitionContest: 'LIB' },
  { id: 'richmond', name: 'Richmond', region: 'northern_metro', originalParty: 'GRN', originalMargin: 7.2, mp: 'Gabrielle de Vietri', voters: 53900, coalitionContest: 'LIB' },
  { id: 'northcote', name: 'Northcote', region: 'northern_metro', originalParty: 'ALP', originalMargin: 0.2, mp: 'Kat Theophanous', voters: 52100, coalitionContest: 'LIB' },
  { id: 'preston', name: 'Preston', region: 'northern_metro', originalParty: 'ALP', originalMargin: 2.1, mp: 'Nathan Lambert', voters: 51200, coalitionContest: 'LIB' },
  { id: 'pascoe_vale', name: 'Pascoe Vale', region: 'northern_metro', originalParty: 'ALP', originalMargin: 2.0, mp: 'Anthony Cianflone', voters: 50800, coalitionContest: 'LIB' },
  { id: 'broadmeadows', name: 'Broadmeadows', region: 'northern_metro', originalParty: 'ALP', originalMargin: 15.5, mp: 'Kathleen Matthews-Ward', voters: 49500, coalitionContest: 'LIB' },
  { id: 'thomastown', name: 'Thomastown', region: 'northern_metro', originalParty: 'ALP', originalMargin: 16.0, mp: 'Bronwyn Halfpenny', voters: 52300, coalitionContest: 'LIB' },
  { id: 'greenvale', name: 'Greenvale', region: 'northern_metro', originalParty: 'ALP', originalMargin: 7.1, mp: 'Iwan Walters', voters: 48900, coalitionContest: 'LIB' },
  { id: 'essendon', name: 'Essendon', region: 'northern_metro', originalParty: 'ALP', originalMargin: 12.5, mp: 'Danny Pearson', voters: 51400, coalitionContest: 'LIB' },
  { id: 'kalkallo', name: 'Kalkallo', region: 'northern_metro', originalParty: 'ALP', originalMargin: 16.4, mp: 'Ros Spence', voters: 52600, coalitionContest: 'LIB' },

  // === NORTH-EASTERN METROPOLITAN (11 seats) ===
  { id: 'bulleen', name: 'Bulleen', region: 'eastern_metro', originalParty: 'LIB', originalMargin: 5.9, mp: 'Matthew Guy', voters: 51200 },
  { id: 'croydon', name: 'Croydon', region: 'eastern_metro', originalParty: 'LIB', originalMargin: 1.4, mp: 'David Hodgett', voters: 52400 },
  { id: 'warrandyte', name: 'Warrandyte', region: 'eastern_metro', originalParty: 'LIB', originalMargin: 21.0, mp: 'Nicole Werner', voters: 51800 },
  { id: 'box_hill', name: 'Box Hill', region: 'eastern_metro', originalParty: 'ALP', originalMargin: 7.2, mp: 'Paul Hamer', voters: 53100, coalitionContest: 'LIB' },
  { id: 'ringwood', name: 'Ringwood', region: 'eastern_metro', originalParty: 'ALP', originalMargin: 7.5, mp: 'Will Fowles', voters: 52600, coalitionContest: 'LIB' },
  { id: 'bayswater', name: 'Bayswater', region: 'eastern_metro', originalParty: 'ALP', originalMargin: 4.2, mp: 'Jackson Taylor', voters: 51900, coalitionContest: 'LIB' },
  { id: 'glen_waverley', name: 'Glen Waverley', region: 'eastern_metro', originalParty: 'ALP', originalMargin: 3.3, mp: 'John Mullahy', voters: 52800, coalitionContest: 'LIB' },
  { id: 'eltham', name: 'Eltham', region: 'eastern_metro', originalParty: 'ALP', originalMargin: 9.0, mp: 'Vicki Ward', voters: 53400, coalitionContest: 'LIB' },
  { id: 'ivanhoe', name: 'Ivanhoe', region: 'eastern_metro', originalParty: 'ALP', originalMargin: 12.8, mp: 'Anthony Carbines', voters: 52100, coalitionContest: 'LIB' },
  { id: 'bundoora', name: 'Bundoora', region: 'eastern_metro', originalParty: 'ALP', originalMargin: 12.7, mp: 'Colin Brooks', voters: 50200, coalitionContest: 'LIB' },
  { id: 'mill_park', name: 'Mill Park', region: 'eastern_metro', originalParty: 'ALP', originalMargin: 11.6, mp: 'Lily D\'Ambrosio', voters: 53100, coalitionContest: 'LIB' },

  // === SOUTHERN METROPOLITAN (11 seats) ===
  { id: 'brighton', name: 'Brighton', region: 'southern_metro', originalParty: 'LIB', originalMargin: 5.1, mp: 'James Newbury', voters: 52200 },
  { id: 'caulfield', name: 'Caulfield', region: 'southern_metro', originalParty: 'LIB', originalMargin: 2.1, mp: 'David Southwick', voters: 51900 },
  { id: 'hawthorn', name: 'Hawthorn', region: 'southern_metro', originalParty: 'LIB', originalMargin: 1.7, mp: 'John Pesutto', voters: 53800 },
  { id: 'kew', name: 'Kew', region: 'southern_metro', originalParty: 'LIB', originalMargin: 4.0, mp: 'Jess Wilson', voters: 52500 },
  { id: 'malvern', name: 'Malvern', region: 'southern_metro', originalParty: 'LIB', originalMargin: 8.3, mp: 'Michael O\'Brien', voters: 51100 },
  { id: 'sandringham', name: 'Sandringham', region: 'southern_metro', originalParty: 'LIB', originalMargin: 5.0, mp: 'Brad Rowswell', voters: 52400 },
  { id: 'prahran', name: 'Prahran', region: 'southern_metro', originalParty: 'LIB', originalMargin: 1.4, mp: 'Rachel Westaway', voters: 50500 },
  { id: 'albert_park', name: 'Albert Park', region: 'southern_metro', originalParty: 'ALP', originalMargin: 11.2, mp: 'Nina Taylor', voters: 54900, coalitionContest: 'LIB' },
  { id: 'ashwood', name: 'Ashwood', region: 'southern_metro', originalParty: 'ALP', originalMargin: 6.2, mp: 'Matt Fregon', voters: 51500, coalitionContest: 'LIB' },
  { id: 'bentleigh', name: 'Bentleigh', region: 'southern_metro', originalParty: 'ALP', originalMargin: 8.0, mp: 'Nick Staikos', voters: 51600, coalitionContest: 'LIB' },
  { id: 'oakleigh', name: 'Oakleigh', region: 'southern_metro', originalParty: 'ALP', originalMargin: 13.5, mp: 'Steve Dimopoulos', voters: 52200, coalitionContest: 'LIB' },

  // === WESTERN METROPOLITAN (11 seats) ===
  { id: 'footscray', name: 'Footscray', region: 'western_metro', originalParty: 'ALP', originalMargin: 4.2, mp: 'Katie Hall', voters: 55100, coalitionContest: 'LIB' },
  { id: 'kororoit', name: 'Kororoit', region: 'western_metro', originalParty: 'ALP', originalMargin: 14.5, mp: 'Luba Grigorovitch', voters: 54200, coalitionContest: 'LIB' },
  { id: 'laverton', name: 'Laverton', region: 'western_metro', originalParty: 'ALP', originalMargin: 14.8, mp: 'Sarah Connolly', voters: 53600, coalitionContest: 'LIB' },
  { id: 'st_albans', name: 'St Albans', region: 'western_metro', originalParty: 'ALP', originalMargin: 9.6, mp: 'Natalie Suleyman', voters: 51400, coalitionContest: 'LIB' },
  { id: 'sydenham', name: 'Sydenham', region: 'western_metro', originalParty: 'ALP', originalMargin: 8.9, mp: 'Natalie Hutchins', voters: 54800, coalitionContest: 'LIB' },
  { id: 'tarneit', name: 'Tarneit', region: 'western_metro', originalParty: 'ALP', originalMargin: 12.3, mp: 'Dylan Wight', voters: 55900, coalitionContest: 'LIB' },
  { id: 'williamstown', name: 'Williamstown', region: 'western_metro', originalParty: 'ALP', originalMargin: 13.4, mp: 'Melissa Horne', voters: 52300, coalitionContest: 'LIB' },
  { id: 'point_cook', name: 'Point Cook', region: 'western_metro', originalParty: 'ALP', originalMargin: 8.3, mp: 'Mathew Hilakari', voters: 53200, coalitionContest: 'LIB' },
  { id: 'werribee', name: 'Werribee', region: 'western_metro', originalParty: 'ALP', originalMargin: 0.8, mp: 'John Lister', voters: 54600, coalitionContest: 'LIB' },
  { id: 'niddrie', name: 'Niddrie', region: 'western_metro', originalParty: 'ALP', originalMargin: 6.7, mp: 'Ben Carroll', voters: 51800, coalitionContest: 'LIB' },
  { id: 'sunbury', name: 'Sunbury', region: 'western_metro', originalParty: 'ALP', originalMargin: 6.4, mp: 'Josh Bull', voters: 49800, coalitionContest: 'LIB' },

  // === SOUTH-EASTERN METROPOLITAN (11 seats) ===
  { id: 'rowville', name: 'Rowville', region: 'se_metro', originalParty: 'LIB', originalMargin: 3.7, mp: 'Kim Wells', voters: 51900 },
  { id: 'berwick', name: 'Berwick', region: 'se_metro', originalParty: 'LIB', originalMargin: 4.7, mp: 'Brad Battin', voters: 53400 },
  { id: 'carrum', name: 'Carrum', region: 'se_metro', originalParty: 'ALP', originalMargin: 9.8, mp: 'Sonya Kilkenny', voters: 52600, coalitionContest: 'LIB' },
  { id: 'cranbourne', name: 'Cranbourne', region: 'se_metro', originalParty: 'ALP', originalMargin: 9.0, mp: 'Pauline Richards', voters: 55800, coalitionContest: 'LIB' },
  { id: 'dandenong', name: 'Dandenong', region: 'se_metro', originalParty: 'ALP', originalMargin: 19.1, mp: 'Gabrielle Williams', voters: 50400, coalitionContest: 'LIB' },
  { id: 'frankston', name: 'Frankston', region: 'se_metro', originalParty: 'ALP', originalMargin: 8.7, mp: 'Paul Edbrooke', voters: 51200, coalitionContest: 'LIB' },
  { id: 'mordialloc', name: 'Mordialloc', region: 'se_metro', originalParty: 'ALP', originalMargin: 8.2, mp: 'Tim Richardson', voters: 53100, coalitionContest: 'LIB' },
  { id: 'mulgrave', name: 'Mulgrave', region: 'se_metro', originalParty: 'ALP', originalMargin: 6.5, mp: 'Eden Foster', voters: 53100, coalitionContest: 'LIB' },
  { id: 'narre_warren_n', name: 'Narre Warren North', region: 'se_metro', originalParty: 'ALP', originalMargin: 9.9, mp: 'Belinda Wilson', voters: 52900, coalitionContest: 'LIB' },
  { id: 'narre_warren_s', name: 'Narre Warren South', region: 'se_metro', originalParty: 'ALP', originalMargin: 8.3, mp: 'Gary Maas', voters: 54100, coalitionContest: 'LIB' },
  { id: 'clarinda', name: 'Clarinda', region: 'se_metro', originalParty: 'ALP', originalMargin: 10.2, mp: 'Meng Heang Tak', voters: 52000, coalitionContest: 'LIB' },

  // === NORTHERN VICTORIA (11 seats) ===
  { id: 'benambra', name: 'Benambra', region: 'northern_vic', originalParty: 'LIB', originalMargin: 0.9, mp: 'Bill Tilley', voters: 50100 },
  { id: 'eildon', name: 'Eildon', region: 'northern_vic', originalParty: 'LIB', originalMargin: 7.0, mp: 'Cindy McLeish', voters: 49200 },
  { id: 'euroa', name: 'Euroa', region: 'northern_vic', originalParty: 'NAT', originalMargin: 9.9, mp: 'Annabelle Cleeland', voters: 49200 },
  { id: 'mildura', name: 'Mildura', region: 'northern_vic', originalParty: 'NAT', originalMargin: 1.2, mp: 'Jade Benham', voters: 47800 },
  { id: 'murray_plains', name: 'Murray Plains', region: 'northern_vic', originalParty: 'NAT', originalMargin: 22.9, mp: 'Peter Walsh', voters: 51300 },
  { id: 'ovens_valley', name: 'Ovens Valley', region: 'northern_vic', originalParty: 'NAT', originalMargin: 18.0, mp: 'Tim McCurdy', voters: 49900 },
  { id: 'shepparton', name: 'Shepparton', region: 'northern_vic', originalParty: 'NAT', originalMargin: 6.8, mp: 'Kim O\'Keeffe', voters: 50400 },
  { id: 'bendigo_east', name: 'Bendigo East', region: 'northern_vic', originalParty: 'ALP', originalMargin: 10.8, mp: 'Jacinta Allan', voters: 54500, coalitionContest: 'LIB' },
  { id: 'bendigo_west', name: 'Bendigo West', region: 'northern_vic', originalParty: 'ALP', originalMargin: 14.4, mp: 'Maree Edwards', voters: 53900, coalitionContest: 'LIB' },
  { id: 'macedon', name: 'Macedon', region: 'northern_vic', originalParty: 'ALP', originalMargin: 9.5, mp: 'Mary-Anne Thomas', voters: 51800, coalitionContest: 'LIB' },
  { id: 'yan_yean', name: 'Yan Yean', region: 'northern_vic', originalParty: 'ALP', originalMargin: 4.3, mp: 'Lauren Kathage', voters: 53200, coalitionContest: 'LIB' },

  // === WESTERN VICTORIA (11 seats) ===
  { id: 'lowan', name: 'Lowan', region: 'western_vic', originalParty: 'NAT', originalMargin: 21.6, mp: 'Emma Kealy', voters: 48200 },
  { id: 'polwarth', name: 'Polwarth', region: 'western_vic', originalParty: 'LIB', originalMargin: 1.8, mp: 'Richard Riordan', voters: 51400 },
  { id: 'sw_coast', name: 'South-West Coast', region: 'western_vic', originalParty: 'LIB', originalMargin: 8.1, mp: 'Roma Britnell', voters: 52100 },
  { id: 'eureka', name: 'Eureka', region: 'western_vic', originalParty: 'ALP', originalMargin: 7.2, mp: 'Michaela Settle', voters: 53900, coalitionContest: 'LIB' },
  { id: 'wendouree', name: 'Wendouree', region: 'western_vic', originalParty: 'ALP', originalMargin: 13.5, mp: 'Juliana Addison', voters: 55400, coalitionContest: 'LIB' },
  { id: 'bellarine', name: 'Bellarine', region: 'western_vic', originalParty: 'ALP', originalMargin: 8.5, mp: 'Alison Marchant', voters: 53800, coalitionContest: 'LIB' },
  { id: 'geelong', name: 'Geelong', region: 'western_vic', originalParty: 'ALP', originalMargin: 14.7, mp: 'Christine Couzens', voters: 54200, coalitionContest: 'LIB' },
  { id: 'lara', name: 'Lara', region: 'western_vic', originalParty: 'ALP', originalMargin: 15.9, mp: 'Ella George', voters: 52700, coalitionContest: 'LIB' },
  { id: 'south_barwon', name: 'South Barwon', region: 'western_vic', originalParty: 'ALP', originalMargin: 9.8, mp: 'Darren Cheeseman', voters: 54600, coalitionContest: 'LIB' },
  { id: 'ripon', name: 'Ripon', region: 'western_vic', originalParty: 'ALP', originalMargin: 3.0, mp: 'Martha Haylett', voters: 50100, coalitionContest: 'LIB' },
  { id: 'melton', name: 'Melton', region: 'western_vic', originalParty: 'ALP', originalMargin: 4.6, mp: 'Steve McGhie', voters: 56200, coalitionContest: 'LIB' },

  // === EASTERN VICTORIA (11 seats) ===
  { id: 'evelyn', name: 'Evelyn', region: 'eastern_vic', originalParty: 'LIB', originalMargin: 5.4, mp: 'Bridget Vallence', voters: 51900 },
  { id: 'narracan', name: 'Narracan', region: 'eastern_vic', originalParty: 'LIB', originalMargin: 13.0, mp: 'Wayne Farnham', voters: 53600 },
  { id: 'nepean', name: 'Nepean', region: 'eastern_vic', originalParty: 'LIB', originalMargin: 13.2, mp: 'Anthony Marsh', voters: 52800 },
  { id: 'mornington', name: 'Mornington', region: 'eastern_vic', originalParty: 'LIB', originalMargin: 0.7, mp: 'Chris Crewther', voters: 51200 },
  { id: 'gippsland_east', name: 'Gippsland East', region: 'eastern_vic', originalParty: 'NAT', originalMargin: 23.9, mp: 'Tim Bull', voters: 49400 },
  { id: 'gippsland_south', name: 'Gippsland South', region: 'eastern_vic', originalParty: 'NAT', originalMargin: 15.3, mp: 'Danny O\'Brien', voters: 48700 },
  { id: 'morwell', name: 'Morwell', region: 'eastern_vic', originalParty: 'NAT', originalMargin: 4.4, mp: 'Martin Cameron', voters: 50800 },
  { id: 'bass', name: 'Bass', region: 'eastern_vic', originalParty: 'ALP', originalMargin: 0.2, mp: 'Jordan Crugnale', voters: 54100, coalitionContest: 'BOTH' },
  { id: 'hastings', name: 'Hastings', region: 'eastern_vic', originalParty: 'ALP', originalMargin: 1.4, mp: 'Paul Mercurio', voters: 52900, coalitionContest: 'LIB' },
  { id: 'monbulk', name: 'Monbulk', region: 'eastern_vic', originalParty: 'ALP', originalMargin: 7.6, mp: 'Daniela De Martino', voters: 51700, coalitionContest: 'LIB' },
  { id: 'pakenham', name: 'Pakenham', region: 'eastern_vic', originalParty: 'ALP', originalMargin: 0.4, mp: 'Emma Vulin', voters: 53500, coalitionContest: 'LIB' },
];

export { type ScenarioPreset, SCENARIO_PRESETS, createPreset } from './presets';

export const REGIONAL_REGION_IDS = ['northern_vic', 'western_vic', 'eastern_vic'];

/**
 * Determines whether a seat's Coalition representation/winner should be
 * Liberal ('LIB') or Nationals ('NAT').
 * - Incumbent LIB/NAT seats keep their party.
 * - Non-Coalition seats where only one Coalition partner ran a candidate at the last election use that party.
 * - Non-Coalition seats where both partners ran (e.g. Bass) continue to use the regional fallback (regional -> NAT, metro -> LIB).
 */
export function getCoalitionPartyForSeat(electorate: Electorate): 'LIB' | 'NAT' {
  if (electorate.originalParty === 'LIB' || electorate.originalParty === 'NAT') {
    return electorate.originalParty;
  }
  if (electorate.coalitionContest === 'LIB' || electorate.coalitionContest === 'NAT') {
    return electorate.coalitionContest;
  }
  const isRegional = REGIONAL_REGION_IDS.includes(electorate.region);
  return isRegional ? 'NAT' : 'LIB';
}

/**
 * Computes the effective Coalition primary swing (%) for an electorate in Party Swings mode.
 * - Incumbent LIB/NAT seats use their respective party swing.
 * - Non-Coalition seats where only one Coalition partner ran at the last election use that partner's swing.
 * - Non-Coalition seats where both partners ran (e.g. Bass) continue to use the regional 60% NAT / 40% LIB blend (or LIB in metro).
 */
export function getCoalitionSwingForSeat(
  electorate: Electorate,
  swings: { LIB: number; NAT: number }
): number {
  if (electorate.originalParty === 'NAT') return swings.NAT;
  if (electorate.originalParty === 'LIB') return swings.LIB;
  if (electorate.coalitionContest === 'NAT') return swings.NAT;
  if (electorate.coalitionContest === 'LIB') return swings.LIB;
  const isRegional = REGIONAL_REGION_IDS.includes(electorate.region);
  return isRegional ? swings.NAT * 0.6 + swings.LIB * 0.4 : swings.LIB;
}

// Helper to determine active party of a seat based on uniform swing simulation
export function calculateSimulatedWinner(
  electorate: Electorate,
  coalitionSwing: number, // positive means shift from ALP/others to LIB/NAT
  greensSwing: number, // positive means shift from ALP/others to GRN
  oneNationSwing: number = 0,
  customOverrides: Record<string, PartyCode> = {}
): { party: PartyCode; margin: number } {
  // If there's an explicit manual toggle/override, respect that first!
  if (customOverrides[electorate.id]) {
    return {
      party: customOverrides[electorate.id],
      margin: electorate.originalMargin, // keep original margin for simplicity
    };
  }

  const { originalParty, originalMargin } = electorate;

  // We assign a virtual support score to each contender.
  // The party with the highest score is the winner.
  // The margin is the difference between the 1st and 2nd highest scores.
  let alpSupport = 0;
  let coalitionSupport = 0;
  let greensSupport = 0;
  let oneNationSupport = 0;
  let indSupport = 0;

  if (originalParty === 'ALP') {
    alpSupport = originalMargin;
    coalitionSupport = coalitionSwing;
    greensSupport = greensSwing;
    oneNationSupport = oneNationSwing;
  } else if (originalParty === 'LIB' || originalParty === 'NAT') {
    coalitionSupport = originalMargin + coalitionSwing;
    alpSupport = 0;
    greensSupport = greensSwing;
    oneNationSupport = oneNationSwing;
  } else if (originalParty === 'GRN') {
    greensSupport = originalMargin + greensSwing;
    alpSupport = 0;
    coalitionSupport = coalitionSwing;
    oneNationSupport = oneNationSwing;
  } else if (originalParty === 'ON') {
    oneNationSupport = originalMargin + oneNationSwing;
    alpSupport = 0;
    coalitionSupport = coalitionSwing;
    greensSupport = greensSwing;
  } else {
    // IND or other
    indSupport = originalMargin;
    alpSupport = 0;
    coalitionSupport = coalitionSwing;
    greensSupport = greensSwing;
    oneNationSupport = oneNationSwing;
  }

  // Create list of candidates with their calculated scores
  const candidates = [
    { party: 'ALP' as PartyCode, score: alpSupport },
    { 
      party: getCoalitionPartyForSeat(electorate) as PartyCode, 
      score: coalitionSupport 
    },
    { party: 'GRN' as PartyCode, score: greensSupport },
    { party: 'ON' as PartyCode, score: oneNationSupport },
  ];

  if (originalParty === 'IND') {
    candidates.push({ party: 'IND' as PartyCode, score: indSupport });
  }

  // Sort by score descending
  candidates.sort((a, b) => b.score - a.score);

  const winner = candidates[0];
  const runnerUp = candidates[1];

  // Margin is the lead of the winner over the runner up
  const margin = Math.max(0.1, winner.score - runnerUp.score);

  return {
    party: winner.party,
    margin: parseFloat(margin.toFixed(1)),
  };
}
