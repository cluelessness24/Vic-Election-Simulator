/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { decodeScenarioString, UnifiedScenarioState } from '../utils/scenarioString';
import { INITIAL_PARTY_SWINGS } from '../types/simulator';

export type ScenarioPresetCategory = 'poll' | 'scenario' | 'historical';

export interface PartyWavePreset {
  id: string;
  name: string;
  pollster?: string;
  date?: string;
  category: ScenarioPresetCategory;
  description: string;
  /**
   * Unified scenario export string in VIC1: format.
   * Captures global/regional/seat primary swings, preference transfer overrides, and seat overrides.
   */
  exportString: string;
  badgeColor?: string;
}

export function createPartyWavePreset(preset: PartyWavePreset): PartyWavePreset {
  return preset;
}

export const PARTY_WAVE_PRESETS: PartyWavePreset[] = [
  // === PUBLISHED POLLS ===
  createPartyWavePreset({
    id: 'yougov_regional_nov_2026',
    name: 'YouGov (Regional)',
    pollster: 'YouGov',
    date: '6-23 Nov 2026',
    category: 'poll',
    description:
      'Regional swings across all 8 regions (VS/IND/OTH grouped as Other; LNP split proportionally into LIB/NAT where applicable).',
    exportString:
      'VIC1:P[GRN:+4.5,ALP:-16.6,IND:-5.1,LIB:-3.0,NAT:-0.5,ON:+20.7]|R[eastern_vic:GRN:+4.5,ALP:-12.2,IND:-10.0,LIB:-5.3,NAT:-2.6,ON:+25.6|northern_vic:GRN:+4.0,ALP:-13.6,IND:-5.6,LIB:-3.2,NAT:-9.7,ON:+28.1|western_vic:GRN:+4.9,ALP:-14.0,IND:-6.4,LIB:-5.5,NAT:-1.0,ON:+22.0|northern_metro:GRN:+2.6,ALP:-16.3,IND:-0.1,LIB:-0.2,ON:+14.0|western_metro:GRN:+10.8,ALP:-22.5,IND:-3.0,LIB:-6.3,ON:+21.0|southern_metro:GRN:-0.3,ALP:-12.2,IND:-2.6,LIB:+2.1,ON:+13.0|eastern_metro:GRN:-0.1,ALP:-21.7,IND:+0.4,LIB:+3.4,ON:+18.0|se_metro:GRN:+8.0,ALP:-24.1,IND:-5.1,LIB:-1.8,ON:+23.0]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'demos_nov_2026',
    name: 'DemosAU',
    pollster: 'DemosAU',
    date: '21-25 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 19%, L/NP 34% (LIB 29.4%, NAT 4.6%), GRN 16%, ONP 16%, OTH 15%.',
    exportString: 'VIC1:P[GRN:+4.5,ALP:-18.0,IND:+2.7,LIB:-0.4,NAT:-0.1,ON:+11.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'newspoll_nov_2026',
    name: 'Newspoll',
    pollster: 'Newspoll',
    date: '20-25 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 20%, L/NP 33% (LIB 28.5%, NAT 4.5%), GRN 17%, ONP 18%, OTH 12%.',
    exportString: 'VIC1:P[GRN:+5.5,ALP:-17.0,IND:-0.3,LIB:-1.3,NAT:-0.2,ON:+13.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'resolve_nov_2026',
    name: 'Resolve',
    pollster: 'Resolve',
    date: '20-23 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 20%, L/NP 31% (LIB 26.8%, NAT 4.2%), GRN 13%, ONP 25%, OTH 11%.',
    exportString: 'VIC1:P[GRN:+1.5,ALP:-17.0,IND:-1.3,LIB:-3.0,NAT:-0.5,ON:+20.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'yougov_nov_2026',
    name: 'YouGov',
    pollster: 'YouGov',
    date: '6-23 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 20%, L/NP 31% (LIB 26.8%, NAT 4.2%), GRN 16%, ONP 21%, OTH 13% (12% normalized).',
    exportString: 'VIC1:P[GRN:+4.5,ALP:-17.0,IND:-0.3,LIB:-3.0,NAT:-0.5,ON:+16.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'redbridge_accent_nov_2026',
    name: 'RedBridge / Accent',
    pollster: 'RedBridge / Accent',
    date: '13-20 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 22%, L/NP 33% (LIB 28.5%, NAT 4.5%), GRN 15%, ONP 23%, OTH 7%.',
    exportString: 'VIC1:P[GRN:+3.5,ALP:-15.0,IND:-5.3,LIB:-1.3,NAT:-0.2,ON:+18.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'roy_morgan_nov_2026',
    name: 'Roy Morgan',
    pollster: 'Roy Morgan',
    date: '18-19 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 22.5%, L/NP 31% (LIB 26.8%, NAT 4.2%), GRN 13%, ONP 20%, OTH 13.5%.',
    exportString: 'VIC1:P[GRN:+1.5,ALP:-14.5,IND:+1.2,LIB:-3.0,NAT:-0.5,ON:+15.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'agenda_c_nov_2026',
    name: 'Agenda C',
    pollster: 'Agenda C',
    date: '10-18 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 25%, L/NP 33% (LIB 28.5%, NAT 4.5%), GRN 11%, ONP 24%, OTH 7%.',
    exportString: 'VIC1:P[GRN:-0.5,ALP:-12.0,IND:-5.3,LIB:-1.3,NAT:-0.2,ON:+19.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'lighthouse_nov_2026',
    name: 'Lighthouse',
    pollster: 'Lighthouse',
    date: '2-15 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 22%, L/NP 31% (LIB 26.8%, NAT 4.2%), GRN 15%, ONP 24%, OTH 8%.',
    exportString: 'VIC1:P[GRN:+3.5,ALP:-15.0,IND:-4.3,LIB:-3.0,NAT:-0.5,ON:+19.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'roy_morgan_october_2026',
    name: 'Roy Morgan',
    pollster: 'Roy Morgan',
    date: 'Oct 2026',
    category: 'poll',
    description: 'Primary: LNP 29.5% (-5.0%), ALP 22.5% (-14.5%), ON 22% (+17.3%), Greens 12.5% (+1.0%), Other 13.5% (+1.2%).',
    exportString: 'VIC1:P[GRN:+1.0,ALP:-14.5,IND:+1.2,LIB:-4.3,NAT:-0.7,ON:+17.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'newspoll_October_2026',
    name: 'Newspoll',
    pollster: 'Newspoll',
    date: 'Oct 2026',
    category: 'poll',
    description: 'Primary: ALP 24% (-13%), L/NP 33% (-1.5%), GRN 14% (+2.5%), ON 20% (+15.3%).',
    exportString: 'VIC1:P[GRN:+2.5,ALP:-13.0,IND:-3.3,LIB:-1.3,NAT:-0.2,ON:+15.3]',
  }),
  createPartyWavePreset({
    id: 'roy_morgan_nov_2022',
    name: 'Roy Morgan',
    pollster: 'Roy Morgan',
    date: '22-23 Nov 2022',
    category: 'poll',
    description: '2022 Final Poll — Primary: ALP 38%, L/NP 32.5% (LIB 28.1%, NAT 4.4%), GRN 12.5%, OTH 17% (ALP 2PP 55%).',
    exportString: 'VIC1:P[GRN:+1.0,ALP:+1.0,IND:0.0,LIB:-1.7,NAT:-0.3,ON:0.0]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'newspoll_nov_2022',
    name: 'Newspoll',
    pollster: 'Newspoll',
    date: '21-24 Nov 2022',
    category: 'poll',
    description: '2022 Final Poll — Primary: ALP 38%, L/NP 35% (LIB 30.2%, NAT 4.8%), GRN 12%, OTH 15% (ALP 2PP 54.5%).',
    exportString: 'VIC1:P[GRN:+0.5,ALP:+1.0,IND:-2.0,LIB:+0.4,NAT:+0.1,ON:0.0]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'resolve_nov_2022',
    name: 'Resolve',
    pollster: 'Resolve',
    date: '16-21 Nov 2022',
    category: 'poll',
    description: '2022 Final Poll — Primary: ALP 36%, L/NP 36% (LIB 31.1%, NAT 4.9%), GRN 10%, OTH 18% (ALP 2PP 53%).',
    exportString: 'VIC1:P[GRN:-1.5,ALP:-1.0,IND:+1.0,LIB:+1.3,NAT:+0.2,ON:0.0]',
    badgeColor: '#0047AB',
  }),

  // === PARTY WAVES & STRUCTURAL SCENARIOS ===
  createPartyWavePreset({
    id: 'coalition_victory',
    name: 'LNP Majority',
    date: 'Scenario',
    category: 'scenario',
    description: 'Uniform +6.5% swing to the Liberal-National LNP (+5.6% LIB, +0.9% NAT) from Labor, delivering a narrow LNP majority.',
    exportString: 'VIC1:P[GRN:0.0,ALP:-6.5,IND:0.0,LIB:+5.6,NAT:+0.9,ON:0.0]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'labor_rebound',
    name: 'Labor Rebound',
    date: 'Scenario',
    category: 'scenario',
    description: 'Labor primary rebounds toward 39% (+2%), LNP softens to 32% (-2.5%), Greens at 12%.',
    exportString: 'VIC1:P[GRN:+0.5,ALP:+2.0,IND:-0.5,LIB:-2.0,NAT:-0.5,ON:+0.5]',
    badgeColor: '#E61E2B',
  }),
  createPartyWavePreset({
    id: 'labor_landslide',
    name: 'Labor Mega-Landslide',
    date: 'Scenario',
    category: 'scenario',
    description: 'A +4.5% primary swing toward Labor from LNP (-3.5%) and Greens (-1.0%), sweeping marginal Liberal seats.',
    exportString: 'VIC1:P[GRN:-1.0,ALP:+4.5,IND:0.0,LIB:-3.0,NAT:-0.5,ON:0.0]',
    badgeColor: '#E61E2B',
  }),
  createPartyWavePreset({
    id: 'greens_ind_surge',
    name: 'Greens & OTH Surge',
    date: 'Scenario',
    category: 'scenario',
    description: 'Inner-metro progressive swing with Greens +3.5% and OTH movement +4.0%, squeezing major parties.',
    exportString: 'VIC1:P[GRN:+3.5,ALP:-5.5,IND:+4.0,LIB:-1.5,NAT:-0.5,ON:0.0]',
    badgeColor: '#00A651',
  }),
  createPartyWavePreset({
    id: 'greens_balance_power',
    name: 'Greens Hung Parliament',
    date: 'Scenario',
    category: 'scenario',
    description: 'Greens +6.0% surge and +1.5% LNP shift away from Labor, plus key inner-metro Greens wins (Albert Park, Northcote, Prahran).',
    exportString: 'VIC1:P[GRN:+6.0,ALP:-7.5,IND:0.0,LIB:+1.3,NAT:+0.2,ON:0.0]|O[albert_park:GRN,northcote:GRN,prahran:GRN]',
    badgeColor: '#00A651',
  }),
  createPartyWavePreset({
    id: 'teal_independent_wave',
    name: 'Teal OTH Wave',
    date: 'Scenario',
    category: 'scenario',
    description: 'Community OTH candidates sweep Southern Metropolitan wealthy coastal seats (Brighton, Caulfield, Hawthorn, Kew, Mornington, Sandringham).',
    exportString: 'VIC1:P[GRN:0.0,ALP:-1.0,IND:0.0,LIB:+0.9,NAT:+0.1,ON:0.0]|O[brighton:IND,caulfield:IND,hawthorn:IND,kew:IND,mornington:IND,sandringham:IND]',
    badgeColor: '#808080',
  }),
  createPartyWavePreset({
    id: 'one_nation_regional_surge',
    name: 'One Nation Surge',
    date: 'Scenario',
    category: 'scenario',
    description: 'One Nation surges +8% across regional Victoria and outer Melbourne mortgage belts, challenging regional LNP and Labor seats.',
    exportString: 'VIC1:P[GRN:-1.0,ALP:-4.0,IND:-1.0,LIB:-2.0,NAT:-1.0,ON:+8.0]',
    badgeColor: '#FF6600',
  }),

  // === HISTORICAL RESULTS ===
  createPartyWavePreset({
    id: 'election_2026',
    name: '2026 State Election',
    date: 'VEC 2026',
    category: 'historical',
    description: 'Bundled VEC 2026 full distribution of preferences across all 88 districts, including Vic Socialists and candidate-level preference flows.',
    exportString: 'VIC1:B[2026]|P[GRN:0.0,VS:0.0,ALP:0.0,IND:0.0,LIB:0.0,NAT:0.0,ON:0.0]',
    badgeColor: '#18181B',
  }),
  createPartyWavePreset({
    id: 'current_parliament',
    name: 'Current Parliament (Pre-2026)',
    date: '2022 + By-Elec',
    category: 'historical',
    description: 'Pre-election parliament reflecting the 2022 state election and 2023-2026 by-elections: Labor 56 seats, LNP 29 (LIB 20, NAT 9), Greens 3.',
    exportString: 'VIC1:P[GRN:0.0,VS:0.0,ALP:0.0,IND:0.0,LIB:0.0,NAT:0.0,ON:0.0]',
  }),
  createPartyWavePreset({
    id: 'actual_2022',
    name: '2022 State Election',
    date: 'Nov 2022',
    category: 'historical',
    description: 'Official November 2022 results: Labor 56 seats, LNP 28 (LIB 19, NAT 9), Greens 4 (including Prahran).',
    exportString: 'VIC1:P[GRN:0.0,VS:0.0,ALP:0.0,IND:0.0,LIB:0.0,NAT:0.0,ON:0.0]|O[prahran:GRN]',
  }),
  createPartyWavePreset({
    id: 'election_2018',
    name: '2018 State Election',
    date: 'Nov 2018',
    category: 'historical',
    description: '2018 "Danslide" results mapped onto current seat boundaries: Labor 55 seats, Coalition 27, Greens 3, Independents 3.',
    exportString: 'VIC1:P[GRN:0.0,ALP:0.0,IND:0.0,LIB:0.0,NAT:0.0,ON:0.0]|O[bayswater:LIB,glen_waverley:LIB,hawthorn:ALP,mildura:IND,morwell:IND,nepean:ALP,pakenham:LIB,prahran:GRN,richmond:ALP,ringwood:LIB,shepparton:IND]',
  }),
  createPartyWavePreset({
    id: 'election_2014',
    name: '2014 State Election',
    date: 'Nov 2014',
    category: 'historical',
    description: '2014 election results mapped onto current seat boundaries: Labor 47 seats, Coalition 38, Greens 2, Independents 1.',
    exportString: 'VIC1:P[GRN:0.0,ALP:0.0,IND:0.0,LIB:0.0,NAT:0.0,ON:0.0]|O[ashwood:LIB,bayswater:LIB,bellarine:LIB,bentleigh:LIB,box_hill:LIB,brunswick:ALP,geelong:LIB,glen_waverley:LIB,macedon:LIB,prahran:GRN,richmond:ALP,ringwood:LIB,shepparton:IND,south_barwon:LIB,yan_yean:LIB]',
  }),
  createPartyWavePreset({
    id: 'election_2010',
    name: '2010 State Election',
    date: 'Nov 2010',
    category: 'historical',
    description: '2010 election results mapped onto current seat boundaries: Coalition 45 seats (LIB 35, NAT 10), Labor 43 seats.',
    exportString: 'VIC1:P[GRN:0.0,ALP:0.0,IND:0.0,LIB:0.0,NAT:0.0,ON:0.0]|O[ashwood:LIB,bayswater:LIB,bellarine:LIB,bentleigh:LIB,box_hill:LIB,brunswick:ALP,eltham:LIB,geelong:LIB,glen_waverley:LIB,ivanhoe:LIB,macedon:LIB,melbourne:ALP,monbulk:LIB,pakenham:LIB,richmond:ALP,ringwood:LIB,ripon:NAT,south_barwon:LIB,yan_yean:LIB]',
  }),
  createPartyWavePreset({
    id: 'election_2006',
    name: '2006 State Election',
    date: 'Nov 2006',
    category: 'historical',
    description: '2006 election results mapped onto current seat boundaries: Labor 55 seats, Coalition 30, Independents 3.',
    exportString: 'VIC1:P[GRN:0.0,ALP:0.0,IND:0.0,LIB:0.0,NAT:0.0,ON:0.0]|O[bayswater:LIB,box_hill:LIB,brunswick:ALP,glen_waverley:LIB,melbourne:ALP,mildura:IND,narracan:IND,richmond:ALP,ringwood:LIB,shepparton:IND]',
  }),
];

/**
 * Decodes a PartyWavePreset's VIC1 exportString into active UnifiedScenarioState.
 */
export function getPresetScenarioState(preset: PartyWavePreset): UnifiedScenarioState {
  try {
    return decodeScenarioString(preset.exportString);
  } catch (e) {
    console.error(`Failed to decode preset ${preset.id}:`, e);
    return { globalSwings: { ...INITIAL_PARTY_SWINGS } };
  }
}
