const fs = require('fs');

const VEC_2026_INDEX_URL =
  'https://www.vec.vic.gov.au/results/2026-results/district-election-page';

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseIntSafe(text) {
  const match = String(text || '')
    .replace(/,/g, '')
    .match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : 0;
}

function parsePctSafe(text) {
  const match = String(text || '').match(/(\d+(?:\.\d+)?)\s*%/);
  return match ? Number.parseFloat(match[1]) : 0;
}

function normalizeDistrictKey(name) {
  return String(name || '')
    .replace(/[-_\s]+results$/i, '')
    .replace(/[-_\s]+district$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function normalizeVotingCentreKey(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function mapVecPartyToPartyCode(rawPartyName) {
  const cleaned = String(rawPartyName || '').trim().toLowerCase();
  if (!cleaned) return 'IND';
  if (cleaned.includes('libertarian') || cleaned.includes('liberal democratic') || cleaned.includes('liberal democrat')) {
    return 'IND';
  }
  if (cleaned.includes('labor')) return 'ALP';
  if (cleaned.includes('liberal')) return 'LIB';
  if (cleaned.includes('national')) return 'NAT';
  if (cleaned.includes('green')) return 'GRN';
  if (cleaned.includes('socialist')) return 'VS';
  if (cleaned.includes('one nation')) return 'ON';
  return 'IND';
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchText(url, retries = 4) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(15000),
    });
    if (res.status === 999 || res.status === 429 || res.status >= 500) {
      if (attempt < retries) {
        await sleep(800 * Math.pow(2, attempt));
        continue;
      }
    }
    return { status: res.status, url: res.url, text: await res.text() };
  }
  throw new Error(`Exhausted retries for ${url}`);
}

function extractLastUpdated(html) {
  const pMatches = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)];
  for (const m of pMatches) {
    const text = decodeHtmlEntities(m[1]);
    if (text.startsWith('Last updated:')) {
      return text.replace(/^Last updated:\s*/i, '').trim();
    }
  }
  return '';
}

function parseFirstPrefCandidatesFromDistrict(html) {
  const fpSectionMatch = html.match(
    /data-results-section="first-preference"[\s\S]*?<table[^>]*>([\s\S]*?)<\/table>/i
  );
  const candidates = [];
  if (fpSectionMatch) {
    const tbodyMatch = fpSectionMatch[1].match(/<tbody>([\s\S]*?)<\/tbody>/i);
    const bodyHtml = tbodyMatch ? tbodyMatch[1] : fpSectionMatch[1];
    const rows = bodyHtml.split(/<tr[^>]*>/i).slice(1);
    for (const r of rows) {
      const cells = [...r.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
        decodeHtmlEntities(m[1])
      );
      if (cells.length >= 3) {
        const candidate = cells[0];
        const partyName = cells.length >= 4 ? cells[1] : '';
        const votes = parseIntSafe(cells.length >= 4 ? cells[2] : cells[1]);
        const pct = parseFloat(String(cells.length >= 4 ? cells[3] : cells[2]).replace('%', '')) || 0;
        if (candidate) {
          candidates.push({
            candidate,
            partyName: partyName || 'Independent',
            partyCode: mapVecPartyToPartyCode(partyName),
            votes,
            pct,
          });
        }
      }
    }
  }

  // Discover FP & 2CP voting centre links
  let fpUrl = null;
  let tcpUrl = null;
  const fpElMatch = html.match(/<a[^>]+id="FPVResultsLink"[^>]+href="([^"]+)"/i);
  if (fpElMatch) {
    try {
      fpUrl = new URL(fpElMatch[1], 'https://www.vec.vic.gov.au').toString();
    } catch {
      // ignore
    }
  }

  const anchors = [...html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)];
  for (const m of anchors) {
    const href = m[1].trim();
    const text = decodeHtmlEntities(m[2]).toLowerCase();
    const hrefLower = href.toLowerCase();
    const looksLikeVc =
      hrefLower.includes('voting-centre') ||
      hrefLower.includes('voting_centre') ||
      hrefLower.includes('votingcentre') ||
      hrefLower.includes('results-by-voting') ||
      text.includes('voting centre') ||
      text.includes('by booth');
    if (!looksLikeVc) continue;

    let resolved;
    try {
      resolved = new URL(href, 'https://www.vec.vic.gov.au').toString();
    } catch {
      continue;
    }
    if (!resolved.startsWith('https://www.vec.vic.gov.au/results/2026-results/')) continue;

    const is2cp =
      hrefLower.includes('2cp') ||
      text.includes('2cp') ||
      text.includes('two candidate') ||
      text.includes('two-candidate');
    if (is2cp) {
      if (!tcpUrl) tcpUrl = resolved;
    } else if (!fpUrl) {
      fpUrl = resolved;
    }
  }

  return { candidates, fpUrl, tcpUrl, lastUpdated: extractLastUpdated(html) };
}

function isSummaryOrTotalCentreName(name) {
  const lower = String(name || '').trim().toLowerCase();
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

function inferCategoryFromName(name) {
  const lower = String(name || '').toLowerCase();
  if (lower.includes('evc') || lower.includes('mevc') || lower.includes('early')) {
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
}

function resolveCandidatePartyFromKnownList(headerLabel, knownCandidates) {
  const cleanHeader = headerLabel.replace(/\s+/g, ' ').trim();
  const parenMatch = cleanHeader.match(/\(([^)]+)\)\s*$/);
  if (parenMatch) {
    const pName = parenMatch[1].trim();
    return { partyName: pName, partyCode: mapVecPartyToPartyCode(pName) };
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
    return { partyName: matched.partyName, partyCode: matched.partyCode };
  }
  const fallbackCode = mapVecPartyToPartyCode(cleanHeader);
  return {
    partyName: fallbackCode === 'IND' ? 'Other' : cleanHeader,
    partyCode: fallbackCode,
  };
}

function resolveWideHeaderCandidateAndParty(header, knownCandidates) {
  const aText = (header.candidateName || '').trim();
  const divText = (header.partyNameFromHeader || '').trim();

  if (aText) {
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

function parseSingleHeaderMeta(rawTh) {
  const aMatch = rawTh.match(/<a[^>]*>([\s\S]*?)<\/a>/i);
  const aText = aMatch ? decodeHtmlEntities(aMatch[1]) : '';
  const divMatch = rawTh.match(/<div[^>]*>([\s\S]*?)<\/div>/i);
  const divText = divMatch ? decodeHtmlEntities(divMatch[1]) : '';
  const fullLabel = decodeHtmlEntities(rawTh);
  const labelLower = fullLabel.toLowerCase();
  const hasVotingCentreAnchor = /<a[^>]+name=["']votingCentre["']/i.test(rawTh);

  return {
    label: fullLabel,
    subLabel: '',
    candidateName: aText || undefined,
    partyNameFromHeader: divText || undefined,
    isVotingCentreCol:
      hasVotingCentreAnchor ||
      labelLower.includes('voting centre') ||
      labelLower.includes('voting location') ||
      labelLower.includes('polling') ||
      labelLower.includes('booth') ||
      labelLower === 'centre' ||
      labelLower === 'location',
  };
}

function parseVotingCentreHtml(html, knownCandidates, is2cpMode) {
  const vecLastUpdated = extractLastUpdated(html);
  const tableMatches = [...html.matchAll(/<table[^>]*>([\s\S]*?)<\/table>/gi)];
  const centres = new Map();

  const ensureCentre = (rawName, explicitCategory) => {
    const cleanName = rawName.replace(/\s+/g, ' ').trim();
    const key = normalizeVotingCentreKey(cleanName);
    let existing = centres.get(key);
    if (existing) {
      if (explicitCategory) existing.category = explicitCategory;
      return existing;
    }
    existing = {
      name: cleanName,
      category: explicitCategory || inferCategoryFromName(cleanName),
      formalVotes: 0,
      informalVotes: 0,
      totalVotes: 0,
      candidates: [],
      twoCandidatePreferred: [],
      leadingParty: null,
    };
    centres.set(key, existing);
    return existing;
  };

  for (const tblMatch of tableMatches) {
    const tblHtml = tblMatch[1];
    const theadMatch = tblHtml.match(/<thead[^>]*>([\s\S]*?)<\/thead>/i);
    const tbodyMatch = tblHtml.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
    if (!theadMatch || !tbodyMatch) continue;

    const headerTrs = [...theadMatch[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
    if (headerTrs.length === 0) continue;

    let headers = [];
    if (headerTrs.length === 1) {
      headers = [...headerTrs[0][1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((m) =>
        parseSingleHeaderMeta(m[1])
      );
    } else {
      const topCells = [...headerTrs[0][1].matchAll(/<t[hd]([^>]*)>([\s\S]*?)<\/t[hd]>/gi)];
      const subCells = [...headerTrs[1][1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(
        (m) => decodeHtmlEntities(m[1])
      );
      let subIdx = 0;
      for (const cell of topCells) {
        const attrs = cell[1];
        const colspanMatch = attrs.match(/colspan=["']?(\d+)/i);
        const rowspanMatch = attrs.match(/rowspan=["']?(\d+)/i);
        const colspan = colspanMatch ? Math.max(1, parseInt(colspanMatch[1], 10)) : 1;
        const rowspan = rowspanMatch ? Math.max(1, parseInt(rowspanMatch[1], 10)) : 1;
        const meta = parseSingleHeaderMeta(cell[2]);
        if (rowspan > 1) {
          for (let i = 0; i < colspan; i++) headers.push({ ...meta, subLabel: '' });
        } else {
          for (let i = 0; i < colspan; i++) {
            headers.push({ ...meta, subLabel: subCells[subIdx++] || '' });
          }
        }
      }
    }

    if (headers.length < 2) continue;

    let formalColIdx = -1;
    let informalColIdx = -1;
    let totalColIdx = -1;
    const candGroups = [];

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
        const existing = candGroups.find((g) => g.header.label === hdr.label && g.pctIdx === -1);
        if (existing) existing.pctIdx = i;
        continue;
      }
      const existing = candGroups.find((g) => g.header.label === hdr.label && g.votesIdx === -1);
      if (existing) existing.votesIdx = i;
      else candGroups.push({ header: hdr, votesIdx: i, pctIdx: -1 });
    }

    if (candGroups.length === 0) continue;

    const treatAs2cp = is2cpMode || candGroups.length === 2;
    let currentCategory;

    const bodyTrs = tbodyMatch[1].split(/<tr[^>]*>/i).slice(1);
    for (const tr of bodyTrs) {
      const cells = [...tr.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((m) =>
        decodeHtmlEntities(m[1])
      );
      if (cells.length < 2) continue;

      const firstText = cells[0] || '';
      const firstTextLower = firstText.toLowerCase();
      const hasAnyDataCell = cells.slice(1).some((c) => c !== '');
      if (!hasAnyDataCell) {
        if (firstTextLower.includes('ordinary')) currentCategory = 'ordinary';
        else if (firstTextLower.includes('early')) currentCategory = 'early';
        else if (firstTextLower.includes('declaration')) currentCategory = 'declaration';
        continue;
      }

      if (isSummaryOrTotalCentreName(firstText)) continue;
      const row = ensureCentre(firstText, currentCategory);

      const items = candGroups.map((g) => {
        const votes = g.votesIdx >= 0 ? parseIntSafe(cells[g.votesIdx] || '0') : 0;
        const pct = g.pctIdx >= 0 ? parsePctSafe(cells[g.pctIdx] || '0%') : 0;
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
      const formalFromCol = formalColIdx >= 0 ? parseIntSafe(cells[formalColIdx] || '0') : 0;
      const informalFromCol = informalColIdx >= 0 ? parseIntSafe(cells[informalColIdx] || '0') : 0;
      const totalFromCol = totalColIdx >= 0 ? parseIntSafe(cells[totalColIdx] || '0') : 0;

      const denom = formalFromCol > 0 ? formalFromCol : sumVotes;
      const normalizedItems = items
        .map((item) => ({
          ...item,
          pct:
            item.pct > 0
              ? Number(item.pct.toFixed(2))
              : denom > 0
              ? Number(((item.votes / denom) * 100).toFixed(2))
              : 0,
        }))
        .sort((a, b) => b.votes - a.votes);

      if (treatAs2cp) {
        row.twoCandidatePreferred = normalizedItems;
        if (row.formalVotes === 0 && denom > 0) row.formalVotes = denom;
        if (row.informalVotes === 0 && informalFromCol > 0) row.informalVotes = informalFromCol;
        if (row.totalVotes === 0) {
          row.totalVotes = totalFromCol > 0 ? totalFromCol : denom + informalFromCol;
        }
      } else {
        row.candidates = normalizedItems;
        row.formalVotes = formalFromCol > 0 ? formalFromCol : sumVotes;
        row.informalVotes = informalFromCol;
        row.totalVotes = totalFromCol > 0 ? totalFromCol : row.formalVotes + row.informalVotes;
      }
    }
  }

  return { vecLastUpdated, centres: Array.from(centres.values()) };
}

async function main() {
  const dataTs = fs.readFileSync('src/data.ts', 'utf8');
  const seatRegex =
    /{\s*id:\s*['"]([^'"]+)['"],\s*name:\s*['"]([^'"]+)['"],\s*region:\s*['"]([^'"]+)['"]/g;
  const canonicalSeats = [...dataTs.matchAll(seatRegex)].map((m) => ({
    id: m[1],
    name: m[2],
    region: m[3],
    key: normalizeDistrictKey(m[2]),
  }));

  console.log(`Fetching VEC 2026 index for ${canonicalSeats.length} districts...`);
  const indexRes = await fetchText(VEC_2026_INDEX_URL);
  if (indexRes.status !== 200) {
    throw new Error(`Failed to fetch VEC 2026 index: HTTP ${indexRes.status}`);
  }

  const slugMatches = [
    ...indexRes.text.matchAll(
      /\/results\/2026-results\/district-election-page\/results-by-district\/([^\s"'<>]+)/gi
    ),
  ];
  const districtLinks = new Map();
  for (const m of slugMatches) {
    const slug = m[1].replace(/\/+$/, '');
    const url = `https://www.vec.vic.gov.au/results/2026-results/district-election-page/results-by-district/${slug}`;
    const key = normalizeDistrictKey(slug);
    if (key && !districtLinks.has(key)) {
      districtLinks.set(key, { url, slug });
    }
  }

  const out = {};
  const queue = [...canonicalSeats];
  let done = 0;
  let fpDistricts = 0;
  let tcpDistricts = 0;
  let totalCentres = 0;
  const fetchedAt = new Date().toISOString();

  async function worker() {
    while (queue.length > 0) {
      const seat = queue.shift();
      const linkInfo = districtLinks.get(seat.key);
      if (!linkInfo) {
        console.error(`Missing link for ${seat.id}`);
        done++;
        continue;
      }

      try {
        await sleep(80);
        const dRes = await fetchText(linkInfo.url);
        if (dRes.status !== 200) {
          console.error(`District HTTP ${dRes.status} for ${seat.id}`);
          continue;
        }

        const { candidates, fpUrl, tcpUrl, lastUpdated } = parseFirstPrefCandidatesFromDistrict(
          dRes.text
        );
        const slugName = seat.name.trim().replace(/\s+/g, '-');
        const fpCandidatesUrls = Array.from(
          new Set(
            [
              fpUrl,
              `${linkInfo.url}/${encodeURIComponent(slugName)}-District-results-by-voting-centre`,
            ].filter(Boolean)
          )
        );

        let parsedFp = null;
        let usedSourceUrl = linkInfo.url;
        for (const u of fpCandidatesUrls) {
          await sleep(80);
          const fpRes = await fetchText(u);
          if (fpRes.status === 200) {
            const attempt = parseVotingCentreHtml(fpRes.text, candidates, false);
            if (attempt.centres.length > 0) {
              parsedFp = attempt;
              usedSourceUrl = u;
              break;
            }
          }
        }

        const tcpCandidatesUrls = Array.from(
          new Set(
            [
              tcpUrl,
              `${linkInfo.url}/${encodeURIComponent(slugName)}-2CP-results-by-voting-centre`,
            ].filter(Boolean)
          )
        );
        let parsedTcp = null;
        for (const u of tcpCandidatesUrls) {
          await sleep(80);
          const tcpRes = await fetchText(u);
          if (tcpRes.status === 200) {
            const attempt = parseVotingCentreHtml(tcpRes.text, candidates, true);
            if (attempt.centres.length > 0) {
              parsedTcp = attempt;
              break;
            }
          }
        }

        let centres = parsedFp ? parsedFp.centres : [];
        if (centres.length === 0 && parsedTcp) {
          centres = parsedTcp.centres;
        } else if (centres.length > 0 && parsedTcp) {
          const tcpMap = new Map();
          parsedTcp.centres.forEach((c) => tcpMap.set(normalizeVotingCentreKey(c.name), c));
          centres = centres.map((c) => {
            const match = tcpMap.get(normalizeVotingCentreKey(c.name));
            if (!match || match.twoCandidatePreferred.length === 0) return c;
            return {
              ...c,
              twoCandidatePreferred: match.twoCandidatePreferred,
            };
          });
        }

        centres = centres.map((c) => {
          let leadingParty = null;
          if (c.twoCandidatePreferred.length > 0 && c.twoCandidatePreferred[0].votes > 0) {
            leadingParty = c.twoCandidatePreferred[0].partyCode;
          } else if (c.candidates.length > 0 && c.candidates[0].votes > 0) {
            leadingParty = c.candidates[0].partyCode;
          }
          return { ...c, leadingParty };
        });

        if (parsedFp && parsedFp.centres.length > 0) fpDistricts++;
        if (parsedTcp && parsedTcp.centres.length > 0) tcpDistricts++;
        totalCentres += centres.length;

        out[seat.id] = {
          seatId: seat.id,
          districtName: seat.name,
          sourceUrl: usedSourceUrl,
          fetchedAt,
          vecLastUpdated: parsedFp?.vecLastUpdated || parsedTcp?.vecLastUpdated || lastUpdated || '',
          usedProxy: false,
          centres,
        };
      } catch (err) {
        console.error(`Error on ${seat.id}:`, err.message);
      } finally {
        done++;
        if (done % 15 === 0 || done === canonicalSeats.length) {
          console.log(
            `Processed ${done}/${canonicalSeats.length} (FP: ${fpDistricts}, 2CP: ${tcpDistricts}, centres: ${totalCentres})`
          );
        }
      }
    }
  }

  await Promise.all(Array.from({ length: 4 }, () => worker()));

  fs.mkdirSync('src/data', { recursive: true });
  fs.writeFileSync('src/data/votingCentres2026.json', JSON.stringify(out));
  const stats = fs.statSync('src/data/votingCentres2026.json');
  console.log(
    `Saved ${Object.keys(out).length} districts (${fpDistricts} FP, ${tcpDistricts} 2CP, ${totalCentres} total centres) to src/data/votingCentres2026.json (${(stats.size / 1024 / 1024).toFixed(2)} MB)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
