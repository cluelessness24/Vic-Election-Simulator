/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ELECTORATES_DATA,
  Electorate,
  PartyCode,
  getCoalitionPartyForSeat,
} from '../data';
import { PREFERENCE_DATA } from '../preferenceData';
import {
  INITIAL_PARTY_SWINGS,
  PartySwings,
  SLIDER_PARTIES,
} from '../types/simulator';
import type { TwoCandidateShareItem } from '../utils/preferenceEngine';
import type { UnifiedScenarioState } from '../utils/scenarioString';

export const VEC_2026_INDEX_URL =
  'https://www.vec.vic.gov.au/results/2026-results/district-election-page';

export function getVec2026DistrictUrl(districtName: string): string {
  const slug = districtName.trim().replace(/\s+/g, '-');
  return `https://www.vec.vic.gov.au/results/2026-results/district-election-page/results-by-district/${encodeURIComponent(slug)}-District-results`;
}

const ALLOWED_VEC_PREFIX = 'https://www.vec.vic.gov.au/results/2026-results/';
const LIVE_VEC_STORAGE_KEY = 'vic_sim_live_vec_2026_v1';

export interface LiveVecCandidateRow {
  candidate: string;
  partyName: string;
  partyCode: PartyCode;
  votes: number;
  pct: number;
}

export interface LiveVecSeatData {
  seatId: string;
  districtName: string;
  url: string;
  lastUpdated: string;
  enrolledVoters: number;
  formalVotes: number;
  informalVotes: number;
  totalVotes: number;
  countedPct: number;
  isDeclared: boolean;
  declaredCandidateText?: string;
  declaredParty?: PartyCode;
  primaryVotes: Record<PartyCode, number>;
  primaryPercentages: Record<PartyCode, number>;
  candidates: LiveVecCandidateRow[];
  twoCandidatePreferred: LiveVecCandidateRow[];
  twoCandidateTotalVotes: number;
  twoCandidateShares: TwoCandidateShareItem[];
  leadingParty: PartyCode | null;
}

export interface LiveVecSnapshot {
  fetchedAt: string;
  vecLastUpdated: string;
  seats: Record<string, LiveVecSeatData>;
  reportingPrimaryCount: number;
  reportingTwoCandidateCount: number;
  declaredCount: number;
  usedProxy: boolean;
}

function normalizeDistrictKey(name: string): string {
  return name
    .replace(/\s+District$/i, '')
    .replace(/\s+results$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

const DISTRICT_LOOKUP_MAP: Map<string, Electorate> = (() => {
  const map = new Map<string, Electorate>();
  ELECTORATES_DATA.forEach((seat) => {
    map.set(normalizeDistrictKey(seat.name), seat);
  });
  return map;
})();

export function mapVecPartyToPartyCode(rawPartyName: string): PartyCode {
  const cleaned = rawPartyName.trim().toLowerCase();
  if (!cleaned) return 'IND';
  if (cleaned.includes('labor')) return 'ALP';
  if (cleaned.includes('liberal')) return 'LIB';
  if (cleaned.includes('national')) return 'NAT';
  if (cleaned.includes('green')) return 'GRN';
  if (cleaned.includes('one nation')) return 'ON';
  return 'IND';
}

function parseIntSafe(text: string): number {
  const match = text.replace(/,/g, '').match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : 0;
}

function parsePctSafe(text: string): number {
  const match = text.match(/(\d+(?:\.\d+)?)\s*%/);
  return match ? Number.parseFloat(match[1]) : 0;
}

function assertAllowedVecUrl(url: string): string {
  if (!url.startsWith(ALLOWED_VEC_PREFIX)) {
    throw new Error('Blocked request outside allowed 2026 VEC results path.');
  }
  return url;
}

async function fetchVecHtml(url: string): Promise<{ html: string; viaProxy: boolean }> {
  const safeUrl = assertAllowedVecUrl(url);

  try {
    const directRes = await fetch(safeUrl, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-store',
      signal: AbortSignal.timeout(7000),
    });
    if (directRes.ok) {
      const text = await directRes.text();
      if (text && text.includes('<')) {
        return { html: text, viaProxy: false };
      }
    }
  } catch {
    // Expected when vec.vic.gov.au omits Access-Control-Allow-Origin headers
  }

  const proxyUrl = `/api/vec-proxy?url=${encodeURIComponent(safeUrl)}`;
  const proxyRes = await fetch(proxyUrl, {
    method: 'GET',
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });

  if (!proxyRes.ok) {
    let reason = `HTTP ${proxyRes.status}`;
    try {
      const payload = await proxyRes.json();
      if (payload?.error) reason = payload.error;
    } catch {
      // Ignore JSON parse errors on HTML/text error responses
    }
    throw new Error(`Failed to fetch VEC page (${reason})`);
  }

  const html = await proxyRes.text();
  return { html, viaProxy: true };
}

function parseHtmlDocument(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

function findNextTableAfterHeading(heading: Element | null): HTMLTableElement | null {
  if (!heading) return null;
  let container: Element | null = heading.parentElement;
  for (let depth = 0; depth < 3 && container; depth++) {
    const tables = Array.from(container.querySelectorAll('table'));
    for (const table of tables) {
      if (heading.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING) {
        return table;
      }
    }
    container = container.parentElement;
  }
  return null;
}

function extractTableRows(table: HTMLTableElement | null): LiveVecCandidateRow[] {
  if (!table) return [];
  const headerCells = Array.from(table.querySelectorAll('thead th')).map((th) =>
    (th.textContent || '').trim().toLowerCase()
  );

  let candIdx = headerCells.findIndex((h) => h.includes('candidate'));
  let partyIdx = headerCells.findIndex((h) => h.includes('party'));
  let votesIdx = headerCells.findIndex((h) => h.includes('votes') && !h.includes('%'));
  let pctIdx = headerCells.findIndex((h) => h.includes('%'));

  if (candIdx === -1) candIdx = partyIdx === 0 ? 1 : 0;
  if (partyIdx === -1) partyIdx = candIdx === 0 ? 1 : 0;
  if (votesIdx === -1) votesIdx = 2;
  if (pctIdx === -1) pctIdx = 3;

  const rows: LiveVecCandidateRow[] = [];
  table.querySelectorAll('tbody tr').forEach((tr) => {
    const cells = Array.from(tr.querySelectorAll('td'));
    if (cells.length < 3) return;
    const candidate = (cells[candIdx]?.textContent || '').trim();
    const partyName = (cells[partyIdx]?.textContent || '').trim();
    const votes = parseIntSafe(cells[votesIdx]?.textContent || '0');
    const pct = parsePctSafe(cells[pctIdx]?.textContent || '0%');
    if (!candidate && !partyName) return;
    rows.push({
      candidate,
      partyName: partyName || 'Independent',
      partyCode: mapVecPartyToPartyCode(partyName),
      votes,
      pct,
    });
  });

  return rows;
}

export function parseVecIndexHtml(html: string): {
  vecLastUpdated: string;
  districts: Array<{ electorate: Electorate; districtName: string; url: string }>;
} {
  const doc = parseHtmlDocument(html);

  let vecLastUpdated = '';
  const paragraphs = Array.from(doc.querySelectorAll('p'));
  for (const p of paragraphs) {
    const text = (p.textContent || '').trim();
    if (text.startsWith('Last updated:')) {
      vecLastUpdated = text.replace(/^Last updated:\s*/i, '').trim();
      break;
    }
  }

  const seenSeatIds = new Set<string>();
  const districts: Array<{ electorate: Electorate; districtName: string; url: string }> = [];

  const links = Array.from(
    doc.querySelectorAll<HTMLAnchorElement>(
      'a.results-area-link[href*="/results/2026-results/district-election-page/results-by-district/"], a[href*="/results/2026-results/district-election-page/results-by-district/"]'
    )
  );

  for (const anchor of links) {
    const href = anchor.getAttribute('href') || '';
    if (!href) continue;

    let resolvedUrl: string;
    try {
      resolvedUrl = new URL(href, VEC_2026_INDEX_URL).toString();
    } catch {
      continue;
    }
    if (!resolvedUrl.startsWith(ALLOWED_VEC_PREFIX)) continue;

    const rawAreaName = (
      anchor.getAttribute('data-area-name') ||
      anchor.textContent ||
      ''
    ).trim();
    const key = normalizeDistrictKey(rawAreaName);
    const matchedElectorate = DISTRICT_LOOKUP_MAP.get(key);
    if (!matchedElectorate || seenSeatIds.has(matchedElectorate.id)) continue;

    seenSeatIds.add(matchedElectorate.id);
    districts.push({
      electorate: matchedElectorate,
      districtName: rawAreaName.replace(/\s+District$/i, '').trim() || matchedElectorate.name,
      url: resolvedUrl,
    });
  }

  return { vecLastUpdated, districts };
}

export function parseVecDistrictHtml(
  html: string,
  electorate: Electorate,
  url: string
): LiveVecSeatData {
  const doc = parseHtmlDocument(html);

  let lastUpdated = '';
  const paragraphs = Array.from(doc.querySelectorAll('p'));
  for (const p of paragraphs) {
    const text = (p.textContent || '').trim();
    if (text.startsWith('Last updated:')) {
      lastUpdated = text.replace(/^Last updated:\s*/i, '').trim();
      break;
    }
  }

  // Extract Votes counted summary
  let enrolledVoters = electorate.voters;
  let formalVotes = 0;
  let informalVotes = 0;
  let totalVotes = 0;
  let countedPct = 0;

  doc.querySelectorAll('.statistics-container ul li, h2[data-results-section="results-summary"] ~ ul li').forEach((li) => {
    const title = (li.querySelector('.list-item-title')?.textContent || '').trim().toLowerCase();
    const body = (li.querySelector('.list-item-body')?.textContent || '').trim();
    if (!title || !body) return;

    if (title.includes('enrolled')) {
      const n = parseIntSafe(body);
      if (n > 0) enrolledVoters = n;
    } else if (title.includes('formal') && !title.includes('informal')) {
      formalVotes = parseIntSafe(body);
    } else if (title.includes('informal')) {
      informalVotes = parseIntSafe(body);
    } else if (title.includes('total votes')) {
      totalVotes = parseIntSafe(body);
      const pct = parsePctSafe(body);
      if (pct > 0) countedPct = pct;
    }
  });

  if (countedPct === 0 && totalVotes > 0 && enrolledVoters > 0) {
    countedPct = Number(((totalVotes / enrolledVoters) * 100).toFixed(2));
  }

  // Extract First Preference Table
  const fpHeading = doc.querySelector('h2[data-results-section="first-preference"]');
  const fpTable = findNextTableAfterHeading(fpHeading);
  const candidates = extractTableRows(fpTable);

  const primaryVotes: Record<PartyCode, number> = {
    ALP: 0,
    LIB: 0,
    NAT: 0,
    GRN: 0,
    ON: 0,
    IND: 0,
  };

  candidates.forEach((row) => {
    primaryVotes[row.partyCode] = (primaryVotes[row.partyCode] || 0) + row.votes;
  });

  const computedFormalFromRows = candidates.reduce((sum, c) => sum + c.votes, 0);
  if (formalVotes === 0 && computedFormalFromRows > 0) {
    formalVotes = computedFormalFromRows;
  }

  const denomFormal = formalVotes > 0 ? formalVotes : computedFormalFromRows;
  const primaryPercentages: Record<PartyCode, number> = {
    ALP: 0,
    LIB: 0,
    NAT: 0,
    GRN: 0,
    ON: 0,
    IND: 0,
  };

  if (denomFormal > 0) {
    (Object.keys(primaryVotes) as PartyCode[]).forEach((code) => {
      primaryPercentages[code] = Number(((primaryVotes[code] / denomFormal) * 100).toFixed(2));
    });
  }

  // Extract 2CP Table
  const tcpHeading = doc.querySelector('h2[data-results-section="two-candidate-pref-results"]');
  const tcpTable = findNextTableAfterHeading(tcpHeading);
  const twoCandidatePreferred = extractTableRows(tcpTable);
  const twoCandidateTotalVotes = twoCandidatePreferred.reduce((sum, r) => sum + r.votes, 0);

  let twoCandidateShares: TwoCandidateShareItem[] = [];
  if (twoCandidateTotalVotes > 0 && twoCandidatePreferred.length >= 2) {
    const sorted = [...twoCandidatePreferred].sort((a, b) => b.votes - a.votes);
    twoCandidateShares = sorted.slice(0, 2).map((row) => ({
      party: row.partyCode,
      pct:
        row.pct > 0
          ? Number(row.pct.toFixed(1))
          : Number(((row.votes / twoCandidateTotalVotes) * 100).toFixed(1)),
    }));
  }

  // Check Successful candidate declaration notice
  let isDeclared = false;
  let declaredCandidateText: string | undefined;
  let declaredParty: PartyCode | undefined;

  const h3List = Array.from(doc.querySelectorAll('h3'));
  const successfulHeading = h3List.find((h) =>
    (h.textContent || '').toLowerCase().includes('successful candidate')
  );
  if (successfulHeading) {
    const nextP = successfulHeading.nextElementSibling;
    const noticeText = (nextP?.textContent || '').replace(/\s+/g, ' ').trim();
    if (
      noticeText &&
      !noticeText.toLowerCase().includes('will display here') &&
      !noticeText.toLowerCase().includes('when we know the result')
    ) {
      isDeclared = true;
      declaredCandidateText = noticeText;
      const lower = noticeText.toLowerCase();
      const matchingCand =
        twoCandidatePreferred.find((c) => lower.includes(c.candidate.toLowerCase())) ||
        candidates.find((c) => lower.includes(c.candidate.toLowerCase()));
      if (matchingCand) {
        declaredParty = matchingCand.partyCode;
      } else {
        declaredParty = mapVecPartyToPartyCode(noticeText);
      }
    }
  }

  // Determine leading party
  let leadingParty: PartyCode | null = null;
  if (declaredParty) {
    leadingParty = declaredParty;
  } else if (twoCandidateShares.length >= 2) {
    leadingParty = twoCandidateShares[0].party;
  } else if (denomFormal > 0 && candidates.length > 0) {
    const topByVotes = [...candidates].sort((a, b) => b.votes - a.votes)[0];
    if (topByVotes && topByVotes.votes > 0) {
      leadingParty = topByVotes.partyCode;
    }
  }

  return {
    seatId: electorate.id,
    districtName: electorate.name,
    url,
    lastUpdated,
    enrolledVoters,
    formalVotes,
    informalVotes,
    totalVotes,
    countedPct,
    isDeclared,
    declaredCandidateText,
    declaredParty,
    primaryVotes,
    primaryPercentages,
    candidates,
    twoCandidatePreferred,
    twoCandidateTotalVotes,
    twoCandidateShares,
    leadingParty,
  };
}

export async function scrapeLive2026VecResults(
  onProgress?: (done: number, total: number) => void
): Promise<LiveVecSnapshot> {
  onProgress?.(0, ELECTORATES_DATA.length);

  const indexFetch = await fetchVecHtml(VEC_2026_INDEX_URL);
  const { vecLastUpdated, districts } = parseVecIndexHtml(indexFetch.html);

  if (districts.length === 0) {
    throw new Error('Could not find any 2026 VEC district links on the live election page.');
  }

  const total = districts.length;
  let done = 0;
  let usedProxy = indexFetch.viaProxy;
  const seats: Record<string, LiveVecSeatData> = {};

  const CONCURRENCY = 6;
  let cursor = 0;

  async function worker() {
    while (cursor < districts.length) {
      const idx = cursor++;
      const item = districts[idx];
      try {
        const res = await fetchVecHtml(item.url);
        if (res.viaProxy) usedProxy = true;
        seats[item.electorate.id] = parseVecDistrictHtml(
          res.html,
          item.electorate,
          item.url
        );
      } catch {
        // Skip failed single seat cleanly without aborting remaining seats
      } finally {
        done++;
        onProgress?.(done, total);
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, districts.length) }, () => worker())
  );

  const seatValues = Object.values(seats);
  const reportingPrimaryCount = seatValues.filter((s) => s.formalVotes > 0).length;
  const reportingTwoCandidateCount = seatValues.filter(
    (s) => s.twoCandidateTotalVotes > 0
  ).length;
  const declaredCount = seatValues.filter((s) => s.isDeclared).length;

  const snapshot: LiveVecSnapshot = {
    fetchedAt: new Date().toISOString(),
    vecLastUpdated,
    seats,
    reportingPrimaryCount,
    reportingTwoCandidateCount,
    declaredCount,
    usedProxy,
  };

  saveCachedLiveVecSnapshot(snapshot);
  return snapshot;
}

export function saveCachedLiveVecSnapshot(snapshot: LiveVecSnapshot): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LIVE_VEC_STORAGE_KEY, JSON.stringify(snapshot));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCachedLiveVecSnapshot(): LiveVecSnapshot | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(LIVE_VEC_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LiveVecSnapshot;
    if (!parsed || typeof parsed.seats !== 'object' || !parsed.fetchedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

function computeLiveSeatPrimarySwings(
  electorate: Electorate,
  liveSeat: LiveVecSeatData
): PartySwings | null {
  const baseline = PREFERENCE_DATA[electorate.id];
  if (!baseline || liveSeat.formalVotes <= 0) return null;

  const baseFormal = baseline.totalFormalVotes || 1;
  const liveFormal = liveSeat.formalVotes || 1;
  const coalitionParty = getCoalitionPartyForSeat(electorate);

  const liveCoalVotes = liveSeat.primaryVotes.LIB + liveSeat.primaryVotes.NAT;
  const liveCoalPct = (liveCoalVotes / liveFormal) * 100;
  const baseCoalPct = (baseline.primaryVotes.COALITION / baseFormal) * 100;
  const coalDelta = Number((liveCoalPct - baseCoalPct).toFixed(1));

  const alpDelta = Number(
    (((liveSeat.primaryVotes.ALP / liveFormal) * 100) - ((baseline.primaryVotes.ALP / baseFormal) * 100)).toFixed(1)
  );
  const grnDelta = Number(
    (((liveSeat.primaryVotes.GRN / liveFormal) * 100) - ((baseline.primaryVotes.GRN / baseFormal) * 100)).toFixed(1)
  );
  const onDelta = Number(
    (((liveSeat.primaryVotes.ON / liveFormal) * 100) - ((baseline.primaryVotes.ON / baseFormal) * 100)).toFixed(1)
  );
  const indDelta = Number(
    (((liveSeat.primaryVotes.IND / liveFormal) * 100) - ((baseline.primaryVotes.OTH / baseFormal) * 100)).toFixed(1)
  );

  const swings: PartySwings = {
    ALP: alpDelta,
    GRN: grnDelta,
    ON: onDelta,
    IND: indDelta,
    LIB: 0,
    NAT: 0,
  };

  if (
    electorate.coalitionContest === 'BOTH' &&
    electorate.originalParty !== 'LIB' &&
    electorate.originalParty !== 'NAT'
  ) {
    swings.LIB = coalDelta;
    swings.NAT = coalDelta;
  } else if (coalitionParty === 'NAT') {
    swings.NAT = coalDelta;
  } else {
    swings.LIB = coalDelta;
  }

  return swings;
}

/**
 * Scenario 1: Live VEC 1st-Preference (Primaries) only.
 * Applies per-seat primary vote deltas from VEC HTML first-preference tables
 * and lets the simulator's preference engine project winners & 2CP outcomes.
 */
export function buildLiveVecPrimariesScenarioState(
  snapshot: LiveVecSnapshot
): UnifiedScenarioState {
  const seatSwings: Record<string, PartySwings> = {};

  let aggLiveFormal = 0;
  let aggBaseFormal = 0;
  const aggLiveVotes: Record<PartyCode, number> = {
    ALP: 0,
    LIB: 0,
    NAT: 0,
    GRN: 0,
    ON: 0,
    IND: 0,
  };
  const aggBaseVotes: Record<PartyCode, number> = {
    ALP: 0,
    LIB: 0,
    NAT: 0,
    GRN: 0,
    ON: 0,
    IND: 0,
  };

  ELECTORATES_DATA.forEach((electorate) => {
    const liveSeat = snapshot.seats[electorate.id];
    const baseline = PREFERENCE_DATA[electorate.id];

    if (!liveSeat || liveSeat.formalVotes <= 0 || !baseline) {
      seatSwings[electorate.id] = { ...INITIAL_PARTY_SWINGS };
      return;
    }

    const baseFormal = baseline.totalFormalVotes || 1;
    const liveFormal = liveSeat.formalVotes || 1;
    const coalitionParty = getCoalitionPartyForSeat(electorate);

    aggLiveFormal += liveFormal;
    aggBaseFormal += baseFormal;
    aggLiveVotes.ALP += liveSeat.primaryVotes.ALP;
    aggLiveVotes.LIB += liveSeat.primaryVotes.LIB;
    aggLiveVotes.NAT += liveSeat.primaryVotes.NAT;
    aggLiveVotes.GRN += liveSeat.primaryVotes.GRN;
    aggLiveVotes.ON += liveSeat.primaryVotes.ON;
    aggLiveVotes.IND += liveSeat.primaryVotes.IND;

    aggBaseVotes.ALP += baseline.primaryVotes.ALP;
    aggBaseVotes.GRN += baseline.primaryVotes.GRN;
    aggBaseVotes.ON += baseline.primaryVotes.ON;
    aggBaseVotes.IND += baseline.primaryVotes.OTH;
    if (coalitionParty === 'NAT') {
      aggBaseVotes.NAT += baseline.primaryVotes.COALITION;
    } else {
      aggBaseVotes.LIB += baseline.primaryVotes.COALITION;
    }

    seatSwings[electorate.id] =
      computeLiveSeatPrimarySwings(electorate, liveSeat) || { ...INITIAL_PARTY_SWINGS };
  });

  const globalSwings: PartySwings = { ...INITIAL_PARTY_SWINGS };
  if (aggLiveFormal > 0 && aggBaseFormal > 0) {
    SLIDER_PARTIES.forEach((p) => {
      const liveShare = (aggLiveVotes[p] / aggLiveFormal) * 100;
      const baseShare = (aggBaseVotes[p] / aggBaseFormal) * 100;
      globalSwings[p] = Number((liveShare - baseShare).toFixed(1));
    });
  }

  return {
    globalSwings,
    seatSwings,
    globalTransfers: {},
    seatTransfers: {},
    seatOverrides: {},
  };
}

/**
 * Scenario 2: Live VEC 2CP data directly from VEC district pages.
 * Does NOT apply primary swings or run preference transfer calibration—sets direct
 * seat results from each VEC page's Two-Candidate-Preferred table (or declared result).
 */
export function buildLiveVec2cpScenarioState(
  snapshot: LiveVecSnapshot
): UnifiedScenarioState {
  const seatOverrides: Record<string, PartyCode> = {};

  ELECTORATES_DATA.forEach((electorate) => {
    const liveSeat = snapshot.seats[electorate.id];
    if (!liveSeat) return;

    const hasLive2cp =
      liveSeat.twoCandidateTotalVotes > 0 && liveSeat.twoCandidatePreferred.length >= 2;

    if (liveSeat.isDeclared && liveSeat.declaredParty) {
      seatOverrides[electorate.id] = liveSeat.declaredParty;
    } else if (hasLive2cp) {
      const sorted2CP = [...liveSeat.twoCandidatePreferred].sort((a, b) =>
        b.votes !== a.votes ? b.votes - a.votes : b.pct - a.pct
      );
      seatOverrides[electorate.id] = sorted2CP[0].partyCode;
    }
  });

  return {
    globalSwings: { ...INITIAL_PARTY_SWINGS },
    seatSwings: {},
    globalTransfers: {},
    seatTransfers: {},
    seatOverrides,
  };
}
