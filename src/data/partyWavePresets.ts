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
    date: 'Nov 2026',
    category: 'poll',
    description: 'Regional swings across all 8 regions (VS/IND/OTH grouped as Other; LNP split proportionally into LIB/NAT where applicable).',
    exportString: 'SWING1:P[GRN:+4.5,ALP:-16.6,IND:-5.1,LIB:-3.0,NAT:-0.5,ON:+20.7]|R[eastern_vic:GRN:+4.5,ALP:-12.2,IND:-10.0,LIB:-5.3,NAT:-2.6,ON:+25.6|northern_vic:GRN:+4.0,ALP:-13.6,IND:-5.6,LIB:-3.2,NAT:-9.7,ON:+28.1|western_vic:GRN:+4.9,ALP:-14.0,IND:-6.4,LIB:-5.5,NAT:-1.0,ON:+22.0|northern_metro:GRN:+2.6,ALP:-16.3,IND:-0.1,LIB:-0.2,ON:+14.0|western_metro:GRN:+10.8,ALP:-22.5,IND:-3.0,LIB:-6.3,ON:+21.0|southern_metro:GRN:-0.3,ALP:-12.2,IND:-2.6,LIB:+2.1,ON:+13.0|eastern_metro:GRN:-0.1,ALP:-21.7,IND:+0.4,LIB:+3.4,ON:+18.0|se_metro:GRN:+8.0,ALP:-24.1,IND:-5.1,LIB:-1.8,ON:+23.0]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'yougov_nov_2026',
    name: 'YouGov',
    pollster: 'YouGov',
    date: 'Nov 2026',
    category: 'poll',
    description: 'Primary: L/NP: 31%, ON: 21%, ALP: 20%, GRN: 16%',
    exportString: 'SWING1:P[GRN:+4.5,ALP:-17.0,IND:+0.7,LIB:-2.8,NAT:-1.7,ON:+16.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'resolve_nov_2026',
    name: 'Resolve',
    pollster: 'Resolve',
    date: 'Nov 2026',
    category: 'poll',
    description: 'Primary: LNP 30%, ALP 22%, ON 23%, Greens 13%, Other 12%',
    exportString: 'SWING1:P[GRN:+1.5,ALP:-15.0,IND:-0.3,LIB:-2.8,NAT:-1.7,ON:+18.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'demos_nov_2026',
    name: 'DemosAU',
    pollster: 'DemosAU',
    date: 'Nov 2026',
    category: 'poll',
    description: 'Primary: LNP 33%, ALP 18%, ON 21%, Greens 17%, Other 11%',
    exportString: 'SWING1:P[GRN:+5.5,ALP:-19.0,IND:-1.3,LIB:-0.8,NAT:-0.7,ON:+16.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'roy_morgan_october_2026',
    name: 'Roy Morgan',
    pollster: 'Roy Morgan',
    date: 'Oct 2026',
    category: 'poll',
    description: 'Primary: LNP 29.5% (-5.0%), ALP 22.5% (-14.5%), ON 22% (+17.3%), Greens 12.5% (+1.0%), Other 13.5% (+1.2%)',
    exportString: 'SWING1:P[GRN:+1.0,ALP:-14.5,IND:+1.2,LIB:-4.3,NAT:-0.7,ON:+17.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'newspoll_October_2026',
    name: 'Newspoll',
    pollster: 'Newspoll',
    date: 'Oct 2026',
    category: 'poll',
    description: 'Primary: ALP 24% (-13%), L/NP 33% (-1.5%), GRN 14% (+2.5%), ON 20% (+15.3%)',
    exportString: 'SWING1:P[GRN:+2.5,ALP:-13.0,IND:-3.3,LIB:-1.0,NAT:-0.5,ON:+15.3]',
  }),
  createPartyWavePreset({
    id: 'redbridge_dec_2024',
    name: 'RedBridge / Herald Sun',
    pollster: 'RedBridge',
    date: 'Dec 2024',
    category: 'poll',
    description: 'Published primary votes: Coalition 40% (+5.5%), Labor 30% (-7.0%), Greens 13% (+1.5%), ON 6% (+1.3%).',
    exportString: 'SWING1:P[GRN:+1.5,ALP:-7.0,IND:-1.3,LIB:+4.5,NAT:+1.0,ON:+1.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'resolve_strategic_nov_2024',
    name: 'Resolve Strategic / The Age',
    pollster: 'Resolve Strategic',
    date: 'Nov 2024',
    category: 'poll',
    description: 'Published primary votes: Coalition 38% (+3.5%), Labor 27% (-10.0%), Greens 13% (+1.5%), Ind/Other 16% (+3.7%), ON 6% (+1.3%).',
    exportString: 'SWING1:P[GRN:+1.5,ALP:-10.0,IND:+3.7,LIB:+3.0,NAT:+0.5,ON:+1.3]',
    badgeColor: '#0047AB',
  }),
  createPartyWavePreset({
    id: 'freshwater_oct_2024',
    name: 'Freshwater Strategy / AFR',
    pollster: 'Freshwater Strategy',
    date: 'Oct 2024',
    category: 'poll',
    description: 'Published primary votes: Coalition 41% (+6.5%), Labor 31% (-6.0%), Greens 12% (+0.5%), ON 5% (+0.3%), Ind/Other 11% (-1.3%).',
    exportString: 'SWING1:P[GRN:+0.5,ALP:-6.0,IND:-1.3,LIB:+5.5,NAT:+1.0,ON:+0.3]',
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
