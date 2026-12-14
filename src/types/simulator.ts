/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PartyGroup, PartyTransferFlow } from '../utils/preferenceEngine';

export type BaselineYear = '2022' | '2026';

export type SliderPartyCode = 'VS' | 'GRN' | 'ALP' | 'IND' | 'LIB' | 'NAT' | 'ON';

export const SLIDER_PARTIES: SliderPartyCode[] = ['VS', 'GRN', 'ALP', 'IND', 'LIB', 'NAT', 'ON'];

export type PartySwings = Record<SliderPartyCode, number>;

export const INITIAL_PARTY_SWINGS: PartySwings = {
  VS: 0,
  GRN: 0,
  ALP: 0,
  IND: 0,
  LIB: 0,
  NAT: 0,
  ON: 0,
};

// Statewide 2022 actual primary vote baseline distribution
export const STATEWIDE_BASELINE: Record<SliderPartyCode, number> = {
  VS: 0.0,
  GRN: 11.5,
  ALP: 37.0,
  IND: 12.3,
  LIB: 29.8,
  NAT: 4.7,
  ON: 4.7,
};

export type TransferOverridesMap = Partial<Record<PartyGroup, Partial<PartyTransferFlow>>>;
