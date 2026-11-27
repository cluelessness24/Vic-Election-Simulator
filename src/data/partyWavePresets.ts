/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { decodePartySwingsModel, SerializedPartySwingsState } from '../utils/partySwingsString';
import { PartySwings, INITIAL_PARTY_SWINGS } from '../components/PartySwingBar';

export interface PartyWavePreset {
  id: string;
  name: string;
  pollster?: string;
  date?: string;
  category: 'poll' | 'scenario';
  description: string;
  /**
   * Paste ANY party swings export string here!
   * Accepts:
   * 1. Full export string from "Share & Restore Party Swings" (e.g. SWING1:P[GRN:+1.5,ALP:-7.0,...])
   * 2. Informal key-value shorthand (e.g. "ALP:-7, LIB:+4.5, NAT:+1.0, GRN:+1.5, ON:+1.3")
   * 3. JSON format (e.g. '{"ALP": -7, "LIB": 4.5, "GRN": 1.5, ...}')
   */
  exportString: string;
  badgeColor?: string;
}

/**
 * ============================================================================
 * QUICK PARTY WAVE & PUBLISHED POLLING SCENARIOS
 * ============================================================================
 *
 * HOW TO ADD A NEW PUBLISHED POLL OR PARTY WAVE SCENARIO TO THE CODEBASE:
 * 1. In the Victorian Election Simulator, set swings using the Party Swing Bar.
 * 2. In "Share & Restore Party Swings" below, click "Copy Party Swings String".
 * 3. Add an entry to the `PARTY_WAVE_PRESETS` array below using `createPartyWavePreset({...})`.
 * 4. Paste your copied string into `exportString`!
 *
 * Example:
 * createPartyWavePreset({
 *   id: 'newspoll_march_2026',
 *   name: 'Newspoll (March 2026)',
 *   pollster: 'Newspoll',
 *   date: 'March 2026',
 *   category: 'poll',
 *   description: 'Primary: ALP 31% (-6%), L/NP 40% (+5.5%), GRN 13% (+1.5%), ON 6% (+1.3%)',
 *   exportString: 'SWING1:P[GRN:+2.5,ALP:-13.0,IND:-3.3,LIB:-1.0,NAT:-0.5,ON:+15.3]',
 * })
 * ============================================================================
 */
export function createPartyWavePreset(preset: PartyWavePreset): PartyWavePreset {
  return preset;
}

export const PARTY_WAVE_PRESETS: PartyWavePreset[] = [
  createPartyWavePreset({
    id: 'yougov_regional_nov_2026',
    name: 'YouGov (Regional)',
    pollster: 'YouGov',
    date: '6-23 Nov 2026',
    category: 'poll',
    description: 'Regional swings across all 8 regions (VS/IND/OTH grouped as Other; LNP split proportionally into LIB/NAT where applicable).',
    exportString: 'SWING1:P[GRN:+4.5,ALP:-16.6,IND:-5.1,LIB:-3.0,NAT:-0.5,ON:+20.7]|R[eastern_vic:GRN:+4.5,ALP:-12.2,IND:-10.0,LIB:-5.3,NAT:-2.6,ON:+25.6|northern_vic:GRN:+4.0,ALP:-13.6,IND:-5.6,LIB:-3.2,NAT:-9.7,ON:+28.1|western_vic:GRN:+4.9,ALP:-14.0,IND:-6.4,LIB:-5.5,NAT:-1.0,ON:+22.0|northern_metro:GRN:+2.6,ALP:-16.3,IND:-0.1,LIB:-0.2,ON:+14.0|western_metro:GRN:+10.8,ALP:-22.5,IND:-3.0,LIB:-6.3,ON:+21.0|southern_metro:GRN:-0.3,ALP:-12.2,IND:-2.6,LIB:+2.1,ON:+13.0|eastern_metro:GRN:-0.1,ALP:-21.7,IND:+0.4,LIB:+3.4,ON:+18.0|se_metro:GRN:+8.0,ALP:-24.1,IND:-5.1,LIB:-1.8,ON:+23.0]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'demos_nov_2026',
    name: 'DemosAU',
    pollster: 'DemosAU',
    date: '21-25 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 19%, L/NP 34% (LIB 29.4%, NAT 4.6%), GRN 16%, ONP 16%, OTH 15%.',
    exportString: 'SWING1:P[GRN:+4.5,ALP:-18.0,IND:+2.7,LIB:-0.4,NAT:-0.1,ON:+11.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'newspoll_nov_2026',
    name: 'Newspoll',
    pollster: 'Newspoll',
    date: '20-25 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 20%, L/NP 33% (LIB 28.5%, NAT 4.5%), GRN 17%, ONP 18%, OTH 12%.',
    exportString: 'SWING1:P[GRN:+5.5,ALP:-17.0,IND:-0.3,LIB:-1.3,NAT:-0.2,ON:+13.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'resolve_nov_2026',
    name: 'Resolve',
    pollster: 'Resolve',
    date: '20-23 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 20%, L/NP 31% (LIB 26.8%, NAT 4.2%), GRN 13%, ONP 25%, OTH 11%.',
    exportString: 'SWING1:P[GRN:+1.5,ALP:-17.0,IND:-1.3,LIB:-3.0,NAT:-0.5,ON:+20.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'yougov_nov_2026',
    name: 'YouGov',
    pollster: 'YouGov',
    date: '6-23 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 20%, L/NP 31% (LIB 26.8%, NAT 4.2%), GRN 16%, ONP 21%, OTH 13% (12% normalized).',
    exportString: 'SWING1:P[GRN:+4.5,ALP:-17.0,IND:-0.3,LIB:-3.0,NAT:-0.5,ON:+16.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'redbridge_accent_nov_2026',
    name: 'RedBridge / Accent',
    pollster: 'RedBridge / Accent',
    date: '13-20 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 22%, L/NP 33% (LIB 28.5%, NAT 4.5%), GRN 15%, ONP 23%, OTH 7%.',
    exportString: 'SWING1:P[GRN:+3.5,ALP:-15.0,IND:-5.3,LIB:-1.3,NAT:-0.2,ON:+18.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'roy_morgan_nov_2026',
    name: 'Roy Morgan',
    pollster: 'Roy Morgan',
    date: '18-19 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 22.5%, L/NP 31% (LIB 26.8%, NAT 4.2%), GRN 13%, ONP 20%, OTH 13.5%.',
    exportString: 'SWING1:P[GRN:+1.5,ALP:-14.5,IND:+1.2,LIB:-3.0,NAT:-0.5,ON:+15.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'agenda_c_nov_2026',
    name: 'Agenda C',
    pollster: 'Agenda C',
    date: '10-18 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 25%, L/NP 33% (LIB 28.5%, NAT 4.5%), GRN 11%, ONP 24%, OTH 7%.',
    exportString: 'SWING1:P[GRN:-0.5,ALP:-12.0,IND:-5.3,LIB:-1.3,NAT:-0.2,ON:+19.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'lighthouse_nov_2026',
    name: 'Lighthouse',
    pollster: 'Lighthouse',
    date: '2-15 Nov 2026',
    category: 'poll',
    description: 'Primary: ALP 22%, L/NP 31% (LIB 26.8%, NAT 4.2%), GRN 15%, ONP 24%, OTH 8%.',
    exportString: 'SWING1:P[GRN:+3.5,ALP:-15.0,IND:-4.3,LIB:-3.0,NAT:-0.5,ON:+19.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'roy_morgan_october_2026',
    name: 'Roy Morgan',
    pollster: 'Roy Morgan',
    date: 'Oct 2026',
    category: 'poll',
    description: 'Primary: LNP 29.5% (-5.0%), ALP 22.5% (-14.5%), ON 22% (+17.3%), Greens 12.5% (+1.0%), Other 13.5% (+1.2%).',
    exportString: 'SWING1:P[GRN:+1.0,ALP:-14.5,IND:+1.2,LIB:-4.3,NAT:-0.7,ON:+17.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'newspoll_October_2026',
    name: 'Newspoll',
    pollster: 'Newspoll',
    date: 'Oct 2026',
    category: 'poll',
    description: 'Primary: ALP 24% (-13%), L/NP 33% (-1.5%), GRN 14% (+2.5%), ON 20% (+15.3%).',
    exportString: 'SWING1:P[GRN:+2.5,ALP:-13.0,IND:-3.3,LIB:-1.3,NAT:-0.2,ON:+15.3]',
  }),
  createPartyWavePreset({
    id: 'roy_morgan_nov_2022',
    name: 'Roy Morgan',
    pollster: 'Roy Morgan',
    date: '22-23 Nov 2022',
    category: 'poll',
    description: '2022 Final Poll — Primary: ALP 38%, L/NP 32.5% (LIB 28.1%, NAT 4.4%), GRN 12.5%, OTH 17% (ALP 2PP 55%).',
    exportString: 'SWING1:P[GRN:+1.0,ALP:+1.0,IND:0.0,LIB:-1.7,NAT:-0.3,ON:0.0]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'newspoll_nov_2022',
    name: 'Newspoll',
    pollster: 'Newspoll',
    date: '21-24 Nov 2022',
    category: 'poll',
    description: '2022 Final Poll — Primary: ALP 38%, L/NP 35% (LIB 30.2%, NAT 4.8%), GRN 12%, OTH 15% (ALP 2PP 54.5%).',
    exportString: 'SWING1:P[GRN:+0.5,ALP:+1.0,IND:-2.0,LIB:+0.4,NAT:+0.1,ON:0.0]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'resolve_nov_2022',
    name: 'Resolve',
    pollster: 'Resolve',
    date: '16-21 Nov 2022',
    category: 'poll',
    description: '2022 Final Poll — Primary: ALP 36%, L/NP 36% (LIB 31.1%, NAT 4.9%), GRN 10%, OTH 18% (ALP 2PP 53%).',
    exportString: 'SWING1:P[GRN:-1.5,ALP:-1.0,IND:+1.0,LIB:+1.3,NAT:+0.2,ON:0.0]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'labor_rebound',
    name: 'Labor Rebound & Consolidation',
    date: 'Scenario',
    category: 'scenario',
    description: 'Labor primary rebounds toward 39% (+2%), Coalition softens to 32% (-2.5%), Greens at 12%.',
    exportString: 'SWING1:P[GRN:+0.5,ALP:+2.0,IND:-0.5,LIB:-2.0,NAT:-0.5,ON:+0.5]',
    badgeColor: '#E61E2B',
  }),
  createPartyWavePreset({
    id: 'greens_ind_surge',
    name: 'Greens & Community Ind Surge',
    date: 'Scenario',
    category: 'scenario',
    description: 'Inner-metro progressive swing with Greens +3.5% and Independent movement +4.0%, squeezing major parties.',
    exportString: 'SWING1:P[GRN:+3.5,ALP:-5.5,IND:+4.0,LIB:-1.5,NAT:-0.5,ON:0.0]',
    badgeColor: '#00A651',
  }),
  createPartyWavePreset({
    id: 'one_nation_regional_surge',
    name: 'One Nation Regional Breakthrough',
    date: 'Scenario',
    category: 'scenario',
    description: 'One Nation surges +8% across regional Victoria and outer Melbourne mortgage belts, challenging regional Coalition and Labor seats.',
    exportString: 'SWING1:P[GRN:-1.0,ALP:-4.0,IND:-1.0,LIB:-2.0,NAT:-1.0,ON:+8.0]',
    badgeColor: '#FF6600',
  }),
];

/**
 * Decodes a PartyWavePreset's exportString into active swings state.
 */
export function getPresetSwings(preset: PartyWavePreset): SerializedPartySwingsState {
  try {
    return decodePartySwingsModel(preset.exportString);
  } catch (e) {
    console.error(`Failed to decode preset ${preset.id}:`, e);
    return { global: { ...INITIAL_PARTY_SWINGS } };
  }
}
