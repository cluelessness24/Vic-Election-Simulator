/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PartyCode } from '../data';
import { PartyGroup, PartyTransferFlow } from './preferenceEngine';
import {
  BaselineYear,
  INITIAL_PARTY_SWINGS,
  PartySwings,
  SLIDER_PARTIES,
  SliderPartyCode,
  TransferOverridesMap,
} from '../types/simulator';

export interface UnifiedScenarioState {
  baselineYear?: BaselineYear;
  globalSwings: PartySwings;
  regionalSwings?: Record<string, PartySwings>;
  seatSwings?: Record<string, PartySwings>;
  globalTransfers?: TransferOverridesMap;
  regionalTransfers?: Record<string, TransferOverridesMap>;
  seatTransfers?: Record<string, TransferOverridesMap>;
  seatOverrides?: Record<string, PartyCode>;
}

const VALID_PARTIES: PartyCode[] = ['VS', 'GRN', 'ALP', 'IND', 'LIB', 'NAT', 'ON'];
const TRANSFER_GROUPS: PartyGroup[] = ['VS', 'GRN', 'ALP', 'OTH', 'COALITION', 'ON'];

function encodeSwingsPairs(swings: PartySwings, onlyNonZero: boolean): string {
  const parties = onlyNonZero
    ? SLIDER_PARTIES.filter((p) => Math.abs(swings[p] || 0) >= 0.1)
    : SLIDER_PARTIES;

  return parties
    .map((p) => {
      const val = Number((swings[p] || 0).toFixed(1));
      return `${p}:${val > 0 ? '+' : ''}${val.toFixed(1)}`;
    })
    .join(',');
}

function parseSwingsPairs(pairsStr: string): PartySwings {
  const result: PartySwings = { ...INITIAL_PARTY_SWINGS };
  pairsStr.split(',').forEach((pair) => {
    const [p, valStr] = pair.split(':');
    const raw = p?.trim().toUpperCase();
    const party = (raw === 'OTH' ? 'IND' : raw) as SliderPartyCode;
    const val = parseFloat(valStr?.trim() || '0');
    if (SLIDER_PARTIES.includes(party) && !isNaN(val)) {
      result[party] = Math.max(-100, Math.min(100, Number(val.toFixed(1))));
    }
  });
  return result;
}

function encodeTransferMap(transfers: TransferOverridesMap): string {
  const rows: string[] = [];
  TRANSFER_GROUPS.forEach((fromParty) => {
    const flows = transfers[fromParty];
    if (!flows) return;
    const flowParts: string[] = [];
    if (flows.toALP !== undefined) flowParts.push(`ALP:${Number(flows.toALP.toFixed(1))}`);
    if (flows.toCoalition !== undefined) flowParts.push(`COALITION:${Number(flows.toCoalition.toFixed(1))}`);
    if (flows.toGreens !== undefined) flowParts.push(`GRN:${Number(flows.toGreens.toFixed(1))}`);
    if (flows.toVicSocialists !== undefined) flowParts.push(`VS:${Number(flows.toVicSocialists.toFixed(1))}`);
    if (flows.toOneNation !== undefined) flowParts.push(`ON:${Number(flows.toOneNation.toFixed(1))}`);
    if (flows.toOther !== undefined) flowParts.push(`OTH:${Number(flows.toOther.toFixed(1))}`);
    if (flowParts.length > 0) {
      rows.push(`${fromParty}>${flowParts.join(';')}`);
    }
  });
  return rows.join('/');
}

function parseTransferMap(encoded: string): TransferOverridesMap {
  const map: TransferOverridesMap = {};
  encoded.split('/').forEach((rule) => {
    const gtIdx = rule.indexOf('>');
    if (gtIdx <= 0) return;
    const rawFrom = rule.substring(0, gtIdx).trim().toUpperCase();
    const fromParty = (rawFrom === 'LNP' || rawFrom === 'COAL' ? 'COALITION' : rawFrom) as PartyGroup;
    if (!TRANSFER_GROUPS.includes(fromParty)) return;
    const flowsStr = rule.substring(gtIdx + 1);
    const flowMap: Partial<PartyTransferFlow> = {};
    flowsStr.split(';').forEach((item) => {
      const [targetRaw, pctStr] = item.split(':');
      const target = targetRaw?.trim().toUpperCase();
      const pct = parseFloat(pctStr?.trim() || '');
      if (isNaN(pct)) return;
      const clamped = Math.max(0, Math.min(100, Number(pct.toFixed(1))));
      if (target === 'ALP') flowMap.toALP = clamped;
      else if (target === 'COALITION' || target === 'COAL' || target === 'LNP') flowMap.toCoalition = clamped;
      else if (target === 'GRN') flowMap.toGreens = clamped;
      else if (target === 'VS') flowMap.toVicSocialists = clamped;
      else if (target === 'ON') flowMap.toOneNation = clamped;
      else if (target === 'OTH') flowMap.toOther = clamped;
    });
    if (Object.keys(flowMap).length > 0) {
      map[fromParty] = flowMap;
    }
  });
  return map;
}

function hasAnySwings(swings?: PartySwings): boolean {
  return Boolean(swings && SLIDER_PARTIES.some((p) => Math.abs(swings[p] || 0) >= 0.1));
}

function hasAnyTransfers(transfers?: TransferOverridesMap): boolean {
  return Boolean(
    transfers &&
      Object.values(transfers).some((row) => row && Object.keys(row).length > 0)
  );
}

/**
 * Encodes the complete unified simulator scenario into a single VIC1: string.
 * Sections:
 * - B[...]: optional baseline year (2022 or 2026; emitted when 2026)
 * - P[...]: global 7-party primary swings
 * - R[...]: regional 7-party primary swings
 * - S[...]: seat-level 7-party primary swings
 * - T[...]: global preference transfer overrides
 * - TR[...]: regional preference transfer overrides
 * - TS[...]: seat-level preference transfer overrides
 * - O[...]: manual seat winner overrides (seatId:PARTY)
 */
export function encodeScenarioString(state: UnifiedScenarioState): string {
  const parts: string[] = [];

  if (state.baselineYear === '2026') {
    parts.push('B[2026]');
  }

  parts.push(`P[${encodeSwingsPairs(state.globalSwings, false)}]`);

  const activeRegSwings = Object.entries(state.regionalSwings || {}).filter(([, sw]) =>
    hasAnySwings(sw)
  );
  if (activeRegSwings.length > 0) {
    parts.push(
      `R[${activeRegSwings
        .map(([regId, sw]) => `${regId}:${encodeSwingsPairs(sw, true)}`)
        .join('|')}]`
    );
  }

  const activeSeatSwings = Object.entries(state.seatSwings || {}).filter(([, sw]) =>
    hasAnySwings(sw)
  );
  if (activeSeatSwings.length > 0) {
    parts.push(
      `S[${activeSeatSwings
        .map(([seatId, sw]) => `${seatId}:${encodeSwingsPairs(sw, true)}`)
        .join('|')}]`
    );
  }

  if (state.globalTransfers && hasAnyTransfers(state.globalTransfers)) {
    const encoded = encodeTransferMap(state.globalTransfers);
    if (encoded) parts.push(`T[${encoded}]`);
  }

  const activeRegTransfers = Object.entries(state.regionalTransfers || {}).filter(([, tm]) =>
    hasAnyTransfers(tm)
  );
  if (activeRegTransfers.length > 0) {
    const items = activeRegTransfers
      .map(([regId, tm]) => `${regId}:${encodeTransferMap(tm)}`)
      .filter((item) => !item.endsWith(':'));
    if (items.length > 0) {
      parts.push(`TR[${items.join('|')}]`);
    }
  }

  const activeSeatTransfers = Object.entries(state.seatTransfers || {}).filter(([, tm]) =>
    hasAnyTransfers(tm)
  );
  if (activeSeatTransfers.length > 0) {
    const items = activeSeatTransfers
      .map(([seatId, tm]) => `${seatId}:${encodeTransferMap(tm)}`)
      .filter((item) => !item.endsWith(':'));
    if (items.length > 0) {
      parts.push(`TS[${items.join('|')}]`);
    }
  }

  const overrideEntries = Object.entries(state.seatOverrides || {}).filter(([, party]) =>
    VALID_PARTIES.includes(party)
  );
  if (overrideEntries.length > 0) {
    overrideEntries.sort(([a], [b]) => a.localeCompare(b));
    parts.push(`O[${overrideEntries.map(([seatId, party]) => `${seatId}:${party}`).join(',')}]`);
  }

  return `VIC1:${parts.join('|')}`;
}

/**
 * Decodes a unified VIC1: scenario string into complete simulation state.
 */
export function decodeScenarioString(input: string): UnifiedScenarioState {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Please enter or paste a scenario string.');
  }
  if (!trimmed.startsWith('VIC1:')) {
    throw new Error('Invalid scenario format. String must begin with "VIC1:".');
  }

  const content = trimmed.substring('VIC1:'.length);
  const sections: string[] = [];
  let current = '';
  let bracketDepth = 0;

  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    if (ch === '[') bracketDepth++;
    else if (ch === ']' && bracketDepth > 0) bracketDepth--;

    if (ch === '|' && bracketDepth === 0) {
      if (current.trim()) sections.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) sections.push(current.trim());

  let baselineYear: BaselineYear = '2022';
  let globalSwings: PartySwings = { ...INITIAL_PARTY_SWINGS };
  const regionalSwings: Record<string, PartySwings> = {};
  const seatSwings: Record<string, PartySwings> = {};
  let globalTransfers: TransferOverridesMap = {};
  const regionalTransfers: Record<string, TransferOverridesMap> = {};
  const seatTransfers: Record<string, TransferOverridesMap> = {};
  const seatOverrides: Record<string, PartyCode> = {};

  sections.forEach((section) => {
    if (section.startsWith('B[') && section.endsWith(']')) {
      const yearVal = section.slice(2, -1).trim();
      if (yearVal === '2026' || yearVal === '2022') {
        baselineYear = yearVal;
      }
    } else if (section.startsWith('P[') && section.endsWith(']')) {
      globalSwings = parseSwingsPairs(section.slice(2, -1));
    } else if (section.startsWith('R[') && section.endsWith(']')) {
      section
        .slice(2, -1)
        .split('|')
        .forEach((item) => {
          const colonIdx = item.indexOf(':');
          if (colonIdx > 0) {
            const regId = item.substring(0, colonIdx).trim();
            regionalSwings[regId] = parseSwingsPairs(item.substring(colonIdx + 1));
          }
        });
    } else if (section.startsWith('S[') && section.endsWith(']')) {
      section
        .slice(2, -1)
        .split('|')
        .forEach((item) => {
          const colonIdx = item.indexOf(':');
          if (colonIdx > 0) {
            const seatId = item.substring(0, colonIdx).trim();
            seatSwings[seatId] = parseSwingsPairs(item.substring(colonIdx + 1));
          }
        });
    } else if (section.startsWith('T[') && section.endsWith(']')) {
      globalTransfers = parseTransferMap(section.slice(2, -1));
    } else if (section.startsWith('TR[') && section.endsWith(']')) {
      section
        .slice(3, -1)
        .split('|')
        .forEach((item) => {
          const colonIdx = item.indexOf(':');
          if (colonIdx > 0) {
            const regId = item.substring(0, colonIdx).trim();
            const parsed = parseTransferMap(item.substring(colonIdx + 1));
            if (hasAnyTransfers(parsed)) regionalTransfers[regId] = parsed;
          }
        });
    } else if (section.startsWith('TS[') && section.endsWith(']')) {
      section
        .slice(3, -1)
        .split('|')
        .forEach((item) => {
          const colonIdx = item.indexOf(':');
          if (colonIdx > 0) {
            const seatId = item.substring(0, colonIdx).trim();
            const parsed = parseTransferMap(item.substring(colonIdx + 1));
            if (hasAnyTransfers(parsed)) seatTransfers[seatId] = parsed;
          }
        });
    } else if (section.startsWith('O[') && section.endsWith(']')) {
      section
        .slice(2, -1)
        .split(',')
        .forEach((pair) => {
          const [seatIdRaw, partyRaw] = pair.split(':');
          const seatId = seatIdRaw?.trim();
          const rawParty = partyRaw?.trim().toUpperCase();
          const party = (rawParty === 'OTH' ? 'IND' : rawParty) as PartyCode;
          if (seatId && VALID_PARTIES.includes(party)) {
            seatOverrides[seatId] = party;
          }
        });
    }
  });

  return {
    baselineYear,
    globalSwings,
    regionalSwings: Object.keys(regionalSwings).length > 0 ? regionalSwings : undefined,
    seatSwings: Object.keys(seatSwings).length > 0 ? seatSwings : undefined,
    globalTransfers: hasAnyTransfers(globalTransfers) ? globalTransfers : undefined,
    regionalTransfers: Object.keys(regionalTransfers).length > 0 ? regionalTransfers : undefined,
    seatTransfers: Object.keys(seatTransfers).length > 0 ? seatTransfers : undefined,
    seatOverrides: Object.keys(seatOverrides).length > 0 ? seatOverrides : undefined,
  };
}

/**
 * Returns a concise human-readable summary of a scenario state.
 */
export function getScenarioSummary(state: UnifiedScenarioState): string {
  const parts: string[] = [];

  if (state.baselineYear === '2026') {
    parts.push('2026 VEC');
  }

  SLIDER_PARTIES.forEach((p) => {
    const val = state.globalSwings[p] || 0;
    if (Math.abs(val) >= 0.1) {
      const code = p === 'IND' ? 'OTH' : p;
      parts.push(`${code} ${val > 0 ? '+' : ''}${val.toFixed(1)}%`);
    }
  });

  const regCount = Object.keys(state.regionalSwings || {}).length;
  if (regCount > 0) {
    parts.push(`${regCount} regional swing${regCount !== 1 ? 's' : ''}`);
  }

  const globalFlowCount = Object.keys(state.globalTransfers || {}).length;
  const scopedFlowCount =
    Object.keys(state.regionalTransfers || {}).length +
    Object.keys(state.seatTransfers || {}).length;
  const totalFlowMods = globalFlowCount + scopedFlowCount;
  if (totalFlowMods > 0) {
    parts.push(`${totalFlowMods} custom flow${totalFlowMods !== 1 ? 's' : ''}`);
  }

  const overrideCount = Object.keys(state.seatOverrides || {}).length;
  if (overrideCount > 0) {
    parts.push(`${overrideCount} seat override${overrideCount !== 1 ? 's' : ''}`);
  }

  if (parts.length === 0) {
    return 'Baseline (2022 Official)';
  }
  if (parts.length === 1 && state.baselineYear === '2026') {
    return 'Baseline (2026 VEC)';
  }
  return parts.join(' · ');
}
