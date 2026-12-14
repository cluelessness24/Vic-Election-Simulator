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
import {
  BaselineYear,
  INITIAL_PARTY_SWINGS,
  PartySwings,
  SLIDER_PARTIES,
} from '../types/simulator';
import {
  getBaselineElectorates,
  getBaselinePreferenceMap,
} from '../utils/preferenceEngine';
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
  if (cleaned.includes('socialist')) return 'VS';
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
    VS: 0,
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
    VS: 0,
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

export interface LiveVecVotingCentreCandidate {
  label: string;
  partyName: string;
  partyCode: PartyCode;
  votes: number;
  pct: number;
}

export type VotingCentreCategory = 'ordinary' | 'early' | 'declaration';

export interface LiveVecVotingCentreRow {
  name: string;
  category: VotingCentreCategory;
  formalVotes: number;
  informalVotes: number;
  totalVotes: number;
  candidates: LiveVecVotingCentreCandidate[];
  twoCandidatePreferred: LiveVecVotingCentreCandidate[];
  leadingParty: PartyCode | null;
  venue?: string;
  address?: string;
  lat?: number;
  lng?: number;
}

export interface LiveVecDistrictVotingCentresData {
  seatId: string;
  districtName: string;
  sourceUrl: string;
  fetchedAt: string;
  vecLastUpdated: string;
  usedProxy: boolean;
  centres: LiveVecVotingCentreRow[];
}

export interface DistrictBoundaryData {
  bbox: [number, number, number, number];
  coords: number[][][][];
}

const votingCentreMemoryCache = new Map<string, LiveVecDistrictVotingCentresData>();

let bundledVotingCentresPromise: Promise<
  Record<string, LiveVecDistrictVotingCentresData>
> | null = null;

export async function loadBundled2026VotingCentres(): Promise<
  Record<string, LiveVecDistrictVotingCentresData>
> {
  if (!bundledVotingCentresPromise) {
    bundledVotingCentresPromise = import('../data/votingCentres2026.json')
      .then((mod) => {
        const raw =
          (mod as unknown as {
            default?: Record<string, LiveVecDistrictVotingCentresData>;
          }).default || mod;
        return raw as Record<string, LiveVecDistrictVotingCentresData>;
      })
      .catch(() => ({}));
  }
  return bundledVotingCentresPromise;
}

let bundledDistrictBoundariesPromise: Promise<Record<string, DistrictBoundaryData>> | null = null;

export async function loadAllBundledDistrictBoundaries(): Promise<
  Record<string, DistrictBoundaryData>
> {
  if (!bundledDistrictBoundariesPromise) {
    bundledDistrictBoundariesPromise = import('../data/districtBoundaries2026.json')
      .then((mod) => {
        const raw =
          (mod as unknown as { default?: Record<string, DistrictBoundaryData> }).default || mod;
        return raw as Record<string, DistrictBoundaryData>;
      })
      .catch(() => ({}));
  }
  return bundledDistrictBoundariesPromise;
}

export async function loadBundledDistrictBoundary(
  seatId: string
): Promise<DistrictBoundaryData | null> {
  const all = await loadAllBundledDistrictBoundaries();
  return all[seatId] || null;
}

function normalizeVotingCentreKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function resolveCandidatePartyFromKnownList(
  headerLabel: string,
  knownCandidates: LiveVecCandidateRow[]
): { partyName: string; partyCode: PartyCode } {
  const cleanHeader = headerLabel.replace(/\s+/g, ' ').trim();
  const parenMatch = cleanHeader.match(/\(([^)]+)\)\s*$/);
  if (parenMatch) {
    const pName = parenMatch[1].trim();
    return {
      partyName: pName,
      partyCode: mapVecPartyToPartyCode(pName),
    };
  }

  const lower = cleanHeader.toLowerCase();
  const matched = knownCandidates.find((c) => {
    const cLower = c.candidate.toLowerCase();
    return (
      cLower === lower ||
      lower.includes(cLower) ||
      cLower.includes(lower) ||
      (c.partyName && lower.includes(c.partyName.toLowerCase()))
    );
  });
  if (matched) {
    return {
      partyName: matched.partyName,
      partyCode: matched.partyCode,
    };
  }

  const fallbackCode = mapVecPartyToPartyCode(cleanHeader);
  return {
    partyName: fallbackCode === 'IND' ? 'Other' : cleanHeader,
    partyCode: fallbackCode,
  };
}

export function findVotingCentreLinksInDistrictHtml(
  html: string,
  baseUrl: string
): { fpUrl: string | null; tcpUrl: string | null } {
  const doc = parseHtmlDocument(html);
  let fpUrl: string | null = null;
  let tcpUrl: string | null = null;

  const fpEl = doc.querySelector<HTMLAnchorElement>('a#FPVResultsLink[href]');
  if (fpEl) {
    try {
      const resolved = new URL(fpEl.getAttribute('href') || '', baseUrl).toString();
      if (resolved.startsWith(ALLOWED_VEC_PREFIX)) {
        fpUrl = resolved;
      }
    } catch {
      // Ignore malformed href
    }
  }

  const anchors = Array.from(doc.querySelectorAll<HTMLAnchorElement>('a[href]'));
  for (const anchor of anchors) {
    const href = (anchor.getAttribute('href') || '').trim();
    if (!href) continue;
    const text = (anchor.textContent || '').trim().toLowerCase();
    const hrefLower = href.toLowerCase();

    const looksLikeVotingCentre =
      hrefLower.includes('voting-centre') ||
      hrefLower.includes('voting_centre') ||
      hrefLower.includes('votingcentre') ||
      hrefLower.includes('results-by-voting') ||
      text.includes('voting centre') ||
      text.includes('by booth');

    if (!looksLikeVotingCentre) continue;

    let resolved: string;
    try {
      resolved = new URL(href, baseUrl).toString();
    } catch {
      continue;
    }
    if (!resolved.startsWith(ALLOWED_VEC_PREFIX)) continue;

    const is2cpLink =
      hrefLower.includes('2cp') ||
      text.includes('2cp') ||
      text.includes('two candidate') ||
      text.includes('two-candidate');

    if (is2cpLink) {
      if (!tcpUrl) tcpUrl = resolved;
    } else if (!fpUrl) {
      fpUrl = resolved;
    }
  }

  return { fpUrl, tcpUrl };
}

export function findVotingCentreLinkInDistrictHtml(
  html: string,
  baseUrl: string
): string | null {
  const { fpUrl, tcpUrl } = findVotingCentreLinksInDistrictHtml(html, baseUrl);
  return fpUrl || tcpUrl;
}

function getSectionContextForTable(table: HTMLTableElement): '2cp' | 'fp' | 'unknown' {
  // Check nearest preceding headings or section attributes
  const sectionAttrEl = table.closest('[data-results-section]');
  if (sectionAttrEl) {
    const attr = (sectionAttrEl.getAttribute('data-results-section') || '').toLowerCase();
    if (attr.includes('two-candidate') || attr.includes('2cp')) return '2cp';
    if (attr.includes('first-preference') || attr.includes('primary')) return 'fp';
  }

  const allHeadings = Array.from(table.ownerDocument.querySelectorAll('h1, h2, h3, h4, caption'));
  let lastHeadingText = '';
  for (const h of allHeadings) {
    if (h.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING) {
      const txt = (h.textContent || '').toLowerCase();
      if (txt.trim()) lastHeadingText = txt;
    } else {
      break;
    }
  }

  if (
    lastHeadingText.includes('two-candidate') ||
    lastHeadingText.includes('two candidate') ||
    lastHeadingText.includes('2cp')
  ) {
    return '2cp';
  }
  if (
    lastHeadingText.includes('first preference') ||
    lastHeadingText.includes('first-preference') ||
    lastHeadingText.includes('primary')
  ) {
    return 'fp';
  }

  const pageTitle = (table.ownerDocument.querySelector('h1, title')?.textContent || '').toLowerCase();
  if (pageTitle.includes('2cp') || pageTitle.includes('two candidate')) {
    return '2cp';
  }

  return 'unknown';
}

interface ExpandedHeaderCol {
  label: string;
  subLabel: string;
  candidateName?: string;
  partyNameFromHeader?: string;
  isVotingCentreCol: boolean;
}

function extractSingleHeaderCellMeta(cell: Element): ExpandedHeaderCol {
  const anchorEl = cell.querySelector('a');
  const divEl = cell.querySelector('div');
  const aText = (anchorEl?.textContent || '').replace(/\s+/g, ' ').trim();
  const divText = (divEl?.textContent || '').replace(/\s+/g, ' ').trim();
  const fullLabel = (cell.textContent || '').replace(/\s+/g, ' ').trim();
  const labelLower = fullLabel.toLowerCase();

  const hasVotingCentreAnchor = Boolean(cell.querySelector('a[name="votingCentre"]'));
  const isVotingCentreCol =
    hasVotingCentreAnchor ||
    labelLower.includes('voting centre') ||
    labelLower.includes('voting location') ||
    labelLower.includes('polling') ||
    labelLower.includes('booth') ||
    labelLower === 'centre' ||
    labelLower === 'location';

  return {
    label: fullLabel,
    subLabel: '',
    candidateName: aText || undefined,
    partyNameFromHeader: divText || undefined,
    isVotingCentreCol,
  };
}

function extractExpandedHeaders(table: HTMLTableElement): ExpandedHeaderCol[] {
  const headerRows = Array.from(table.querySelectorAll('thead tr'));
  if (headerRows.length === 0) return [];

  if (headerRows.length === 1) {
    return Array.from(headerRows[0].querySelectorAll('th, td')).map(extractSingleHeaderCellMeta);
  }

  // Handle 2-row thead (e.g., Candidate header with colspan=2 over Votes / %)
  const topCells = Array.from(headerRows[0].querySelectorAll('th, td'));
  const subCells = Array.from(headerRows[1].querySelectorAll('th, td'));
  const expanded: ExpandedHeaderCol[] = [];
  let subIdx = 0;

  topCells.forEach((cell) => {
    const colspan = Math.max(1, Number.parseInt(cell.getAttribute('colspan') || '1', 10) || 1);
    const rowspan = Math.max(1, Number.parseInt(cell.getAttribute('rowspan') || '1', 10) || 1);
    const meta = extractSingleHeaderCellMeta(cell);

    if (rowspan > 1) {
      for (let i = 0; i < colspan; i++) {
        expanded.push({ ...meta, subLabel: '' });
      }
    } else {
      for (let i = 0; i < colspan; i++) {
        const subText = (subCells[subIdx]?.textContent || '').replace(/\s+/g, ' ').trim();
        subIdx++;
        expanded.push({ ...meta, subLabel: subText });
      }
    }
  });

  return expanded;
}

function isSummaryOrTotalCentreName(name: string): boolean {
  const lower = name.trim().toLowerCase();
  return (
    !lower ||
    lower === 'total' ||
    lower === 'totals' ||
    lower === 'district total' ||
    lower === 'grand total' ||
    lower.startsWith('total ') ||
    lower.endsWith(' total') ||
    lower.endsWith(' totals') ||
    lower.startsWith('percentage of ')
  );
}

function tableHasVecVotingCentreRows(table: HTMLTableElement): boolean {
  const rows = Array.from(table.querySelectorAll('tbody tr'));
  return rows.some((tr) => {
    const firstCellText = (tr.querySelector('th, td')?.textContent || '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    return (
      firstCellText === 'total first preference votes' ||
      firstCellText === 'total two candidate preferred votes' ||
      firstCellText === 'ordinary votes' ||
      firstCellText === 'early voting centres' ||
      firstCellText === 'declaration votes'
    );
  });
}

function resolveWideHeaderCandidateAndParty(
  header: ExpandedHeaderCol,
  knownCandidates: LiveVecCandidateRow[]
): { candidateLabel: string; partyName: string; partyCode: PartyCode } {
  const aText = (header.candidateName || '').trim();
  const divText = (header.partyNameFromHeader || '').trim();

  if (aText) {
    // Handle edge case where VEC splits a multi-line candidate name across <a> and <div>
    // (e.g., "ADIN" in <a> and "JAMES, Fiona" in <div>)
    const combinedName = divText ? `${aText} ${divText}` : aText;
    const combinedMatch = knownCandidates.find((c) => {
      const cLower = c.candidate.toLowerCase();
      return (
        cLower === combinedName.toLowerCase() ||
        (divText && cLower.includes(aText.toLowerCase()) && cLower.includes(divText.toLowerCase()))
      );
    });
    if (combinedMatch && divText && divText.includes(',')) {
      return {
        candidateLabel: combinedMatch.candidate,
        partyName: combinedMatch.partyName,
        partyCode: combinedMatch.partyCode,
      };
    }

    if (divText) {
      return {
        candidateLabel: aText,
        partyName: divText,
        partyCode: mapVecPartyToPartyCode(divText),
      };
    }

    const byAnchor = resolveCandidatePartyFromKnownList(aText, knownCandidates);
    return {
      candidateLabel: aText,
      partyName: byAnchor.partyName,
      partyCode: byAnchor.partyCode,
    };
  }

  const cleanLbl = header.label.replace(/\s*\([^)]+\)\s*$/, '').trim() || header.label;
  const partyInfo = resolveCandidatePartyFromKnownList(header.label, knownCandidates);
  return {
    candidateLabel: cleanLbl,
    partyName: partyInfo.partyName,
    partyCode: partyInfo.partyCode,
  };
}

export function parseVecVotingCentresHtml(
  html: string,
  electorate: Electorate,
  sourceUrl: string,
  districtSeatFallback?: LiveVecSeatData
): LiveVecDistrictVotingCentresData {
  const doc = parseHtmlDocument(html);
  const knownCandidates = districtSeatFallback?.candidates || [];

  let vecLastUpdated = '';
  const paragraphs = Array.from(doc.querySelectorAll('p'));
  for (const p of paragraphs) {
    const text = (p.textContent || '').trim();
    if (text.startsWith('Last updated:')) {
      vecLastUpdated = text.replace(/^Last updated:\s*/i, '').trim();
      break;
    }
  }

  const inferCategoryFromName = (name: string): VotingCentreCategory => {
    const lower = name.toLowerCase();
    if (
      lower.includes('evc') ||
      lower.includes('mevc') ||
      lower.includes('early')
    ) {
      return 'early';
    }
    if (
      lower.includes('absent') ||
      lower.includes('postal') ||
      lower.includes('provisional') ||
      lower.includes('marked as voted') ||
      lower.includes('declaration')
    ) {
      return 'declaration';
    }
    return 'ordinary';
  };

  const centreMap = new Map<string, LiveVecVotingCentreRow>();
  const ensureCentre = (
    rawName: string,
    explicitCategory?: VotingCentreCategory
  ): LiveVecVotingCentreRow => {
    const cleanName = rawName.replace(/\s+/g, ' ').trim();
    const key = normalizeVotingCentreKey(cleanName);
    const existing = centreMap.get(key);
    if (existing) {
      if (explicitCategory) existing.category = explicitCategory;
      return existing;
    }
    const created: LiveVecVotingCentreRow = {
      name: cleanName,
      category: explicitCategory || inferCategoryFromName(cleanName),
      formalVotes: 0,
      informalVotes: 0,
      totalVotes: 0,
      candidates: [],
      twoCandidatePreferred: [],
      leadingParty: null,
    };
    centreMap.set(key, created);
    return created;
  };

  const tables = Array.from(doc.querySelectorAll<HTMLTableElement>('table'));

  for (const table of tables) {
    const headers = extractExpandedHeaders(table);
    if (headers.length < 2) continue;

    const sectionKind = getSectionContextForTable(table);

    // Format A: Wide Voting Centre matrix table (first column is voting centre / location / booth
    // or VEC's js-responsive-table with empty first th / a[name="votingCentre"])
    const isWideCentreTable =
      headers[0].isVotingCentreCol ||
      (headers[0].label === '' &&
        (table.classList.contains('js-responsive-table') || tableHasVecVotingCentreRows(table))) ||
      tableHasVecVotingCentreRows(table);

    if (isWideCentreTable) {
      let formalColIdx = -1;
      let informalColIdx = -1;
      let totalColIdx = -1;

      interface CandColGroup {
        header: ExpandedHeaderCol;
        votesIdx: number;
        pctIdx: number;
      }
      const candGroups: CandColGroup[] = [];

      for (let i = 1; i < headers.length; i++) {
        const hdr = headers[i];
        const lbl = hdr.candidateName || hdr.label;
        const lblLower = lbl.toLowerCase();
        const fullLower = hdr.label.toLowerCase();
        const subLower = hdr.subLabel.toLowerCase();

        if (!fullLower) continue;

        if (
          lblLower.includes('miss-sort') ||
          lblLower.includes('miss sort') ||
          lblLower.includes('mis-sort') ||
          lblLower.includes('missort')
        ) {
          continue;
        }
        if (lblLower.includes('informal') && !subLower.includes('%') && !lblLower.includes('%')) {
          informalColIdx = i;
          continue;
        }
        if (
          lblLower.includes('formal') &&
          !lblLower.includes('informal') &&
          !subLower.includes('%') &&
          !lblLower.includes('%')
        ) {
          formalColIdx = i;
          continue;
        }
        if (
          (lblLower === 'total' ||
            lblLower.includes('total votes') ||
            lblLower.includes('votes polled')) &&
          !subLower.includes('%') &&
          !lblLower.includes('%')
        ) {
          totalColIdx = i;
          continue;
        }
        if (lblLower === '%' || lblLower === 'pct' || lblLower === 'percentage') {
          if (candGroups.length > 0 && candGroups[candGroups.length - 1].pctIdx === -1) {
            candGroups[candGroups.length - 1].pctIdx = i;
          }
          continue;
        }

        if (subLower.includes('%')) {
          const existing = candGroups.find(
            (g) => g.header.label === hdr.label && g.pctIdx === -1
          );
          if (existing) {
            existing.pctIdx = i;
          }
          continue;
        }

        const existing = candGroups.find(
          (g) => g.header.label === hdr.label && g.votesIdx === -1
        );
        if (existing) {
          existing.votesIdx = i;
        } else {
          candGroups.push({ header: hdr, votesIdx: i, pctIdx: -1 });
        }
      }

      if (candGroups.length === 0) continue;

      const treatAs2cp =
        sectionKind === '2cp' || (sectionKind === 'unknown' && candGroups.length === 2);

      let currentCategory: VotingCentreCategory | undefined;

      table.querySelectorAll('tbody tr').forEach((tr) => {
        const cells = Array.from(tr.querySelectorAll('th, td'));
        if (cells.length < 2) return;

        const firstText = (cells[0]?.textContent || '').replace(/\s+/g, ' ').trim();
        const firstTextLower = firstText.toLowerCase();

        // Update active section category on divider rows (e.g. "Ordinary votes", "Early voting centres", "Declaration votes")
        const hasAnyDataCell = cells
          .slice(1)
          .some((cell) => (cell.textContent || '').trim() !== '');
        if (!hasAnyDataCell) {
          if (firstTextLower.includes('ordinary')) currentCategory = 'ordinary';
          else if (firstTextLower.includes('early')) currentCategory = 'early';
          else if (firstTextLower.includes('declaration')) currentCategory = 'declaration';
          return;
        }

        const centreName = firstText;
        if (isSummaryOrTotalCentreName(centreName)) return;

        const row = ensureCentre(centreName, currentCategory);

        const items: LiveVecVotingCentreCandidate[] = candGroups.map((g) => {
          const votes = g.votesIdx >= 0 ? parseIntSafe(cells[g.votesIdx]?.textContent || '0') : 0;
          const pct = g.pctIdx >= 0 ? parsePctSafe(cells[g.pctIdx]?.textContent || '0%') : 0;
          const resolved = resolveWideHeaderCandidateAndParty(g.header, knownCandidates);
          return {
            label: resolved.candidateLabel,
            partyName: resolved.partyName,
            partyCode: resolved.partyCode,
            votes,
            pct,
          };
        });

        const sumVotes = items.reduce((s, item) => s + item.votes, 0);
        const formalFromCol =
          formalColIdx >= 0 ? parseIntSafe(cells[formalColIdx]?.textContent || '0') : 0;
        const informalFromCol =
          informalColIdx >= 0 ? parseIntSafe(cells[informalColIdx]?.textContent || '0') : 0;
        const totalFromCol =
          totalColIdx >= 0 ? parseIntSafe(cells[totalColIdx]?.textContent || '0') : 0;

        const denom = formalFromCol > 0 ? formalFromCol : sumVotes;
        const normalizedItems = items.map((item) => ({
          ...item,
          pct:
            item.pct > 0
              ? Number(item.pct.toFixed(2))
              : denom > 0
              ? Number(((item.votes / denom) * 100).toFixed(2))
              : 0,
        }));

        if (treatAs2cp) {
          row.twoCandidatePreferred = normalizedItems.sort((a, b) => b.votes - a.votes);
          if (row.formalVotes === 0 && denom > 0) row.formalVotes = denom;
          if (row.informalVotes === 0 && informalFromCol > 0) row.informalVotes = informalFromCol;
          if (row.totalVotes === 0) {
            row.totalVotes = totalFromCol > 0 ? totalFromCol : denom + informalFromCol;
          }
        } else {
          row.candidates = normalizedItems.sort((a, b) => b.votes - a.votes);
          row.formalVotes = formalFromCol > 0 ? formalFromCol : sumVotes;
          row.informalVotes = informalFromCol;
          row.totalVotes =
            totalFromCol > 0 ? totalFromCol : row.formalVotes + row.informalVotes;
        }
      });
      continue;
    }

    // Format B: Per-voting-centre candidate/party breakdown table under a centre subheading
    const hasCandidateCol = headers.some((h) => h.label.toLowerCase().includes('candidate'));
    const hasPartyCol = headers.some((h) => h.label.toLowerCase().includes('party'));
    if (hasCandidateCol && hasPartyCol) {
      const headings = Array.from(doc.querySelectorAll('h2, h3, h4, caption'));
      let centreHeading = '';
      for (const h of headings) {
        if (h.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING) {
          centreHeading = (h.textContent || '').replace(/\s+/g, ' ').trim();
        } else {
          break;
        }
      }
      const lowerHeading = centreHeading.toLowerCase();
      if (
        centreHeading &&
        !lowerHeading.includes('first preference') &&
        !lowerHeading.includes('two-candidate') &&
        !lowerHeading.includes('two candidate') &&
        !lowerHeading.includes('summary') &&
        !isSummaryOrTotalCentreName(centreHeading)
      ) {
        const parsedRows = extractTableRows(table);
        if (parsedRows.length > 0) {
          const row = ensureCentre(centreHeading);
          const mapped: LiveVecVotingCentreCandidate[] = parsedRows.map((r) => ({
            label: r.candidate || r.partyName,
            partyName: r.partyName,
            partyCode: r.partyCode,
            votes: r.votes,
            pct: r.pct,
          }));
          const sumVotes = mapped.reduce((s, c) => s + c.votes, 0);
          if (sectionKind === '2cp' || mapped.length === 2) {
            row.twoCandidatePreferred = mapped.sort((a, b) => b.votes - a.votes);
          } else {
            row.candidates = mapped.sort((a, b) => b.votes - a.votes);
            row.formalVotes = Math.max(row.formalVotes, sumVotes);
            row.totalVotes = Math.max(row.totalVotes, sumVotes);
          }
        }
      }
    }
  }

  const centres = Array.from(centreMap.values()).map((c) => {
    let leadingParty: PartyCode | null = null;
    if (c.twoCandidatePreferred.length > 0 && c.twoCandidatePreferred[0].votes > 0) {
      leadingParty = c.twoCandidatePreferred[0].partyCode;
    } else if (c.candidates.length > 0 && c.candidates[0].votes > 0) {
      leadingParty = c.candidates[0].partyCode;
    }
    return { ...c, leadingParty };
  });

  return {
    seatId: electorate.id,
    districtName: electorate.name,
    sourceUrl,
    fetchedAt: new Date().toISOString(),
    vecLastUpdated: vecLastUpdated || districtSeatFallback?.lastUpdated || '',
    usedProxy: false,
    centres,
  };
}

export async function fetchLiveVecDistrictVotingCentres(
  electorate: Electorate,
  districtUrlOverride?: string,
  forceRefresh: boolean = false
): Promise<LiveVecDistrictVotingCentresData> {
  if (!forceRefresh) {
    const cached = votingCentreMemoryCache.get(electorate.id);
    if (cached) return cached;

    const bundled = await loadBundled2026VotingCentres();
    const bundledSeat = bundled[electorate.id];
    if (bundledSeat && bundledSeat.centres && bundledSeat.centres.length > 0) {
      votingCentreMemoryCache.set(electorate.id, bundledSeat);
      return bundledSeat;
    }
  }

  const districtUrl = assertAllowedVecUrl(
    districtUrlOverride || getVec2026DistrictUrl(electorate.name)
  );
  const districtRes = await fetchVecHtml(districtUrl);
  let usedProxy = districtRes.viaProxy;
  const districtSeatFallback = parseVecDistrictHtml(
    districtRes.html,
    electorate,
    districtUrl
  );

  // Discover both First Preference and optional 2CP voting-centre links from the district HTML
  const { fpUrl, tcpUrl } = findVotingCentreLinksInDistrictHtml(
    districtRes.html,
    districtUrl
  );

  const slug = electorate.name.trim().replace(/\s+/g, '-');
  const baseDistrictSlugUrl = districtUrl.replace(/\/+$/, '');
  const candidateFpUrls: string[] = [];
  if (fpUrl) candidateFpUrls.push(fpUrl);
  candidateFpUrls.push(
    `${baseDistrictSlugUrl}/${encodeURIComponent(slug)}-District-results-by-voting-centre`,
    `https://www.vec.vic.gov.au/results/2026-results/district-election-page/results-by-voting-centre/${encodeURIComponent(slug)}-District-results-by-voting-centre`
  );

  let parsed: LiveVecDistrictVotingCentresData | null = null;
  let emptyFallback: LiveVecDistrictVotingCentresData | null = null;

  for (const targetUrl of Array.from(new Set(candidateFpUrls))) {
    try {
      const vcRes = await fetchVecHtml(targetUrl);
      if (vcRes.viaProxy) usedProxy = true;
      const attempt = parseVecVotingCentresHtml(
        vcRes.html,
        electorate,
        targetUrl,
        districtSeatFallback
      );
      if (attempt.centres.length > 0) {
        parsed = { ...attempt, usedProxy };
        break;
      }
      if (!emptyFallback) {
        emptyFallback = { ...attempt, usedProxy };
      }
    } catch {
      // Try next candidate URL
    }
  }

  // Fallback: check if the district page HTML itself embeds voting centre tables
  if (!parsed) {
    const inlineAttempt = parseVecVotingCentresHtml(
      districtRes.html,
      electorate,
      districtUrl,
      districtSeatFallback
    );
    if (inlineAttempt.centres.length > 0) {
      parsed = { ...inlineAttempt, usedProxy };
    } else {
      parsed = emptyFallback || { ...inlineAttempt, usedProxy };
    }
  }

  // Optionally enrich centres with 2CP-by-voting-centre if the VEC page is live (404s ignored cleanly)
  if (parsed && parsed.centres.length > 0 && tcpUrl) {
    try {
      const tcpRes = await fetchVecHtml(tcpUrl);
      if (tcpRes.viaProxy) usedProxy = true;
      const tcpAttempt = parseVecVotingCentresHtml(
        tcpRes.html,
        electorate,
        tcpUrl,
        districtSeatFallback
      );
      if (tcpAttempt.centres.length > 0) {
        const tcpMap = new Map<string, LiveVecVotingCentreRow>();
        tcpAttempt.centres.forEach((c) => {
          tcpMap.set(normalizeVotingCentreKey(c.name), c);
        });
        parsed = {
          ...parsed,
          usedProxy,
          centres: parsed.centres.map((centre) => {
            const match = tcpMap.get(normalizeVotingCentreKey(centre.name));
            if (!match || match.twoCandidatePreferred.length === 0) return centre;
            return {
              ...centre,
              twoCandidatePreferred: match.twoCandidatePreferred,
              leadingParty: match.leadingParty || centre.leadingParty,
            };
          }),
        };
      }
    } catch {
      // Some districts currently return 404 for 2CP by voting centre; keep First Preference results
    }
  }

  if (parsed.centres.length > 0) {
    const bundled = await loadBundled2026VotingCentres();
    const bundledSeat = bundled[electorate.id];
    if (bundledSeat?.centres?.length) {
      const geoByKey = new Map<string, LiveVecVotingCentreRow>();
      bundledSeat.centres.forEach((bc) => {
        if (typeof bc.lat === 'number' && typeof bc.lng === 'number') {
          geoByKey.set(normalizeVotingCentreKey(bc.name), bc);
        }
      });
      if (geoByKey.size > 0) {
        parsed = {
          ...parsed,
          centres: parsed.centres.map((centre) => {
            if (typeof centre.lat === 'number' && typeof centre.lng === 'number') return centre;
            const geo = geoByKey.get(normalizeVotingCentreKey(centre.name));
            if (!geo) return centre;
            return {
              ...centre,
              venue: geo.venue,
              address: geo.address,
              lat: geo.lat,
              lng: geo.lng,
            };
          }),
        };
      }
    }
    votingCentreMemoryCache.set(electorate.id, parsed);
  }
  return parsed;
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
  liveSeat: LiveVecSeatData,
  baselineYear: BaselineYear = '2022'
): PartySwings | null {
  const prefMap = getBaselinePreferenceMap(baselineYear);
  const baseline = prefMap[electorate.id];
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
  const vsDelta = Number(
    ((((liveSeat.primaryVotes.VS || 0) / liveFormal) * 100) - (((baseline.primaryVotes.VS || 0) / baseFormal) * 100)).toFixed(1)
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
    VS: vsDelta,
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
  snapshot: LiveVecSnapshot,
  baselineYear: BaselineYear = '2022'
): UnifiedScenarioState {
  const seatSwings: Record<string, PartySwings> = {};
  const prefMap = getBaselinePreferenceMap(baselineYear);
  const electorates = getBaselineElectorates(baselineYear);

  let aggLiveFormal = 0;
  let aggBaseFormal = 0;
  const aggLiveVotes: Record<PartyCode, number> = {
    ALP: 0,
    LIB: 0,
    NAT: 0,
    GRN: 0,
    VS: 0,
    ON: 0,
    IND: 0,
  };
  const aggBaseVotes: Record<PartyCode, number> = {
    ALP: 0,
    LIB: 0,
    NAT: 0,
    GRN: 0,
    VS: 0,
    ON: 0,
    IND: 0,
  };

  electorates.forEach((electorate) => {
    const liveSeat = snapshot.seats[electorate.id];
    const baseline = prefMap[electorate.id];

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
    aggLiveVotes.VS += liveSeat.primaryVotes.VS || 0;
    aggLiveVotes.ON += liveSeat.primaryVotes.ON;
    aggLiveVotes.IND += liveSeat.primaryVotes.IND;

    aggBaseVotes.ALP += baseline.primaryVotes.ALP;
    aggBaseVotes.GRN += baseline.primaryVotes.GRN;
    aggBaseVotes.VS += baseline.primaryVotes.VS || 0;
    aggBaseVotes.ON += baseline.primaryVotes.ON;
    aggBaseVotes.IND += baseline.primaryVotes.OTH;
    if (coalitionParty === 'NAT') {
      aggBaseVotes.NAT += baseline.primaryVotes.COALITION;
    } else {
      aggBaseVotes.LIB += baseline.primaryVotes.COALITION;
    }

    seatSwings[electorate.id] =
      computeLiveSeatPrimarySwings(electorate, liveSeat, baselineYear) || { ...INITIAL_PARTY_SWINGS };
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
    baselineYear,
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
  snapshot: LiveVecSnapshot,
  baselineYear: BaselineYear = '2022'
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
    baselineYear,
    globalSwings: { ...INITIAL_PARTY_SWINGS },
    seatSwings: {},
    globalTransfers: {},
    seatTransfers: {},
    seatOverrides,
  };
}
