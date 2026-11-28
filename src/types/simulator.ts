/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PartyGroup, PartyTransferFlow } from '../utils/preferenceEngine';

export type SliderPartyCode = 'GRN' | 'ALP' | 'IND' | 'LIB' | 'NAT' | 'ON';

export const SLIDER_PARTIES: SliderPartyCode[] = ['GRN', 'ALP', 'IND', 'LIB', 'NAT', 'ON'];

export type PartySwings = Record<SliderPartyCode, number>;

export const INITIAL_PARTY_SWINGS: PartySwings = {
  GRN: 0,
  ALP: 0,
  IND: 0,
  LIB: 0,
  NAT: 0,
  ON: 0,
};

// Statewide 2022 actual primary vote baseline distribution
export const STATEWIDE_BASELINE: Record<SliderPartyCode, number> = {
  ALP: 37.0,
  LIB: 29.8,
  NAT: 4.7,
  GRN: 11.5,
  ON: 4.7,
  IND: 12.3,
};

export type TransferOverridesMap = Partial<Record<PartyGroup, Partial<PartyTransferFlow>>>;
