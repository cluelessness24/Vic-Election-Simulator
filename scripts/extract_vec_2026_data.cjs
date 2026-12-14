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

function parseIntClean(str) {
  const cleaned = String(str || '').replace(/,/g, '').trim();
  const match = cleaned.match(/-?\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

function parseFloatClean(str) {
  const cleaned = String(str || '').replace(/,/g, '').replace(/%/g, '').trim();
  const val = parseFloat(cleaned);
  return Number.isFinite(val) ? val : 0;
}

function normalizeDistrictKey(name) {
  return String(name || '')
    .replace(/[-_\s]+results$/i, '')
    .replace(/[-_\s]+district$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function normalizePersonName(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function mapPartyGroup(partyStr) {
  if (!partyStr) return 'OTH';
  const s = partyStr.toLowerCase().trim();
  if (s.includes('libertarian') || s.includes('liberal democratic') || s.includes('liberal democrat')) {
    return 'OTH';
  }
  if (s.includes('victorian socialists') || s.includes('vic socialists')) {
    return 'VS';
  }
  if (s.includes('labor') || s.includes('alp')) return 'ALP';
  if (s.includes('liberal') || s.includes('national')) return 'COALITION';
  if (s.includes('green')) return 'GRN';
  if (s.includes('one nation')) return 'ON';
  return 'OTH';
}

function mapPartyCode(partyStr, fallbackCoalition = 'LIB') {
  const grp = mapPartyGroup(partyStr);
  if (grp === 'ALP') return 'ALP';
  if (grp === 'GRN') return 'GRN';
  if (grp === 'VS') return 'VS';
  if (grp === 'ON') return 'ON';
  if (grp === 'COALITION') {
    return String(partyStr || '').toLowerCase().includes('national') ? 'NAT' : fallbackCoalition;
  }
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

function parseFirstPrefAndTcp(html) {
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
        const name = cells[0];
        const party = cells.length >= 4 ? cells[1] : '';
        const votes = parseIntClean(cells.length >= 4 ? cells[2] : cells[1]);
        const pct = parseFloatClean(cells.length >= 4 ? cells[3] : cells[2]);
        if (name && !Number.isNaN(votes)) {
          candidates.push({
            name,
            party: party || 'Independent',
            group: mapPartyGroup(party),
            votes,
            pct,
          });
        }
      }
    }
  }

  // Extract Preference distribution summary table (2CP/after distribution) OR 2CP section
  const distSummaryMatch = html.match(
    /data-results-section="distribution-of-preferences"[\s\S]*?<table[^>]*>([\s\S]*?)<\/table>/i
  );
  const tcpSummaryMatch = html.match(
    /data-results-section="two-candidate-pref-results"[\s\S]*?<table[^>]*>([\s\S]*?)<\/table>/i
  );

  const parseSummaryTable = (tblHtml) => {
    if (!tblHtml) return [];
    const theadMatch = tblHtml.match(/<thead>([\s\S]*?)<\/thead>/i);
    const ths = theadMatch
      ? [...theadMatch[1].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)].map((m) =>
          decodeHtmlEntities(m[1]).toLowerCase()
        )
      : [];
    let candIdx = ths.findIndex((h) => h.includes('candidate'));
    let partyIdx = ths.findIndex((h) => h.includes('party'));
    let votesIdx = ths.findIndex((h) => h.includes('votes') && !h.includes('%'));
    let pctIdx = ths.findIndex((h) => h.includes('%'));

    if (candIdx === -1) candIdx = partyIdx === 0 ? 1 : 0;
    if (partyIdx === -1) partyIdx = candIdx === 0 ? 1 : 0;
    if (votesIdx === -1) votesIdx = 2;
    if (pctIdx === -1) pctIdx = 3;

    const tbodyMatch = tblHtml.match(/<tbody>([\s\S]*?)<\/tbody>/i);
    const bodyHtml = tbodyMatch ? tbodyMatch[1] : tblHtml;
    const out = [];
    for (const r of bodyHtml.split(/<tr[^>]*>/i).slice(1)) {
      const cells = [...r.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
        decodeHtmlEntities(m[1])
      );
      if (cells.length >= 3) {
        const name = cells[candIdx] || '';
        const party = cells[partyIdx] || '';
        const votes = parseIntClean(cells[votesIdx] || '0');
        const pct = parseFloatClean(cells[pctIdx] || '0');
        if (name) {
          out.push({
            name,
            party: party || 'Independent',
            group: mapPartyGroup(party),
            votes,
            pct,
          });
        }
      }
    }
    return out;
  };

  const distSummaryRows = parseSummaryTable(distSummaryMatch ? distSummaryMatch[1] : null);
  const tcpSummaryRows = parseSummaryTable(tcpSummaryMatch ? tcpSummaryMatch[1] : null);
  const finalTwoRows = distSummaryRows.length >= 2 ? distSummaryRows : tcpSummaryRows;

  // Extract DistributionsLink URL if present
  const distLinkMatch = html.match(/<a[^>]+id="DistributionsLink"[^>]+href="([^"]+)"/i);
  const distLink = distLinkMatch
    ? new URL(distLinkMatch[1], 'https://www.vec.vic.gov.au').toString()
    : null;

  // Check declared successful candidate & MP
  let declaredText = '';
  const succMatch = html.match(/<h3[^>]*>\s*Successful candidate\s*<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/i);
  if (succMatch) {
    const t = decodeHtmlEntities(succMatch[1]);
    if (t && !t.toLowerCase().includes('will display here') && !t.toLowerCase().includes('when we know')) {
      declaredText = t;
    }
  }

  return { candidates, finalTwoRows, distLink, declaredText };
}

function parseFullDistributionTable(html, fpCandidates) {
  const tableMatch = html.match(/<table[^>]*>([\s\S]*?)<\/table>/i);
  if (!tableMatch) return null;

  const tableHtml = tableMatch[1];
  const theadMatch = tableHtml.match(/<thead>([\s\S]*?)<\/thead>/i);
  const tbodyMatch = tableHtml.match(/<tbody>([\s\S]*?)<\/tbody>/i);
  if (!theadMatch || !tbodyMatch) return null;

  const thMatches = [...theadMatch[1].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)];
  // First <th> is blank corner cell, last <th> is "Total"
  const candidateHeaders = [];
  for (let i = 1; i < thMatches.length; i++) {
    const rawTh = thMatches[i][1];
    const fullText = decodeHtmlEntities(rawTh);
    if (!fullText || fullText.toLowerCase() === 'total') continue;

    const anchorMatch = rawTh.match(/<a[^>]*>([\s\S]*?)<\/a>/i);
    const candName = decodeHtmlEntities(anchorMatch ? anchorMatch[1] : fullText);

    // Try finding party in div or fallback to fpCandidates
    const divMatch = rawTh.match(/<div[^>]*style="[^"]*font-weight:\s*bold[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    let partyName = divMatch ? decodeHtmlEntities(divMatch[1]) : '';
    const normTarget = normalizePersonName(candName);
    const matchedFp = fpCandidates.find(
      (c) =>
        normalizePersonName(c.name) === normTarget ||
        normalizePersonName(c.name).includes(normTarget) ||
        normTarget.includes(normalizePersonName(c.name))
    );
    if (!partyName && matchedFp) {
      partyName = matchedFp.party;
    }

    candidateHeaders.push({
      colIdx: candidateHeaders.length,
      name: matchedFp ? matchedFp.name : candName,
      party: partyName || 'Independent',
      group: matchedFp ? matchedFp.group : mapPartyGroup(partyName),
    });
  }

  if (candidateHeaders.length < 2) return null;

  const rankedFp = [...fpCandidates].sort((a, b) => b.votes - a.votes);
  const top5Names = new Set(rankedFp.slice(0, 5).map((c) => normalizePersonName(c.name)));

  const GROUPS = ['ALP', 'COALITION', 'GRN', 'VS', 'ON', 'OTH'];
  const makeFlowCounter = () => ({
    toALP: 0,
    toCoalition: 0,
    toGreens: 0,
    toVicSocialists: 0,
    toOneNation: 0,
    toOther: 0,
    total: 0,
  });

  const groupCounters = {};
  GROUPS.forEach((g) => {
    groupCounters[g] = makeFlowCounter();
  });
  const minorOthCounter = makeFlowCounter();
  const topOthCounter = makeFlowCounter();

  let finalTotals = null;
  let lastProgressiveTotals = null;

  const trs = tbodyMatch[1].split(/<tr[^>]*>/i).slice(1);
  for (const tr of trs) {
    const thMatch = tr.match(/<th[^>]*>([\s\S]*?)<\/th>/i);
    if (!thMatch) continue;
    const rowTitle = decodeHtmlEntities(thMatch[1]);
    const tds = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
      decodeHtmlEntities(m[1])
    );

    const rowLower = rowTitle.toLowerCase();
    if (rowLower.includes('progressive total') || rowLower.includes('final total')) {
      const vals = candidateHeaders.map((ch, idx) => ({
        ...ch,
        votes: parseIntClean(tds[idx] || ''),
      }));
      if (rowLower.includes('final total')) {
        finalTotals = vals.filter((v) => v.votes > 0);
      } else {
        lastProgressiveTotals = vals;
      }
      continue;
    }

    if (!rowLower.includes('transferred from')) continue;

    let excludedColIdx = tds.findIndex((t) => t.toLowerCase() === 'excluded');
    if (excludedColIdx < 0 || excludedColIdx >= candidateHeaders.length) {
      const afterComma = rowTitle.split('excluded candidate,')[1] || rowTitle;
      const normTitle = normalizePersonName(afterComma);
      excludedColIdx = candidateHeaders.findIndex((ch) =>
        normTitle.includes(normalizePersonName(ch.name))
      );
    }
    if (excludedColIdx < 0 || excludedColIdx >= candidateHeaders.length) continue;

    const fromCand = candidateHeaders[excludedColIdx];
    const fromGroup = fromCand.group;
    const isFromMinorOth =
      fromGroup === 'OTH' && !top5Names.has(normalizePersonName(fromCand.name));

    for (let i = 0; i < candidateHeaders.length; i++) {
      if (i === excludedColIdx) continue;
      const valText = tds[i] || '';
      if (!valText || valText.toLowerCase() === 'excluded') continue;
      const num = parseIntClean(valText);
      if (num <= 0) continue;

      const toCand = candidateHeaders[i];
      const toGroup = toCand.group;
      const isToMinorOth =
        toGroup === 'OTH' && !top5Names.has(normalizePersonName(toCand.name));

      const addToCounter = (ctr) => {
        if (toGroup === 'ALP') ctr.toALP += num;
        else if (toGroup === 'COALITION') ctr.toCoalition += num;
        else if (toGroup === 'GRN') ctr.toGreens += num;
        else if (toGroup === 'VS') ctr.toVicSocialists += num;
        else if (toGroup === 'ON') ctr.toOneNation += num;
        else ctr.toOther += num;
        ctr.total += num;
      };

      // Avoid counting internal Minor-OTH -> Minor-OTH loops in OTH aggregate or minorOthCounter
      if (!(fromGroup === 'OTH' && isFromMinorOth && isToMinorOth)) {
        addToCounter(groupCounters[fromGroup]);
        if (fromGroup === 'OTH') {
          if (isFromMinorOth) addToCounter(minorOthCounter);
          else addToCounter(topOthCounter);
        }
      }
    }
  }

  const toFlowPct = (ctr) => {
    if (!ctr || ctr.total <= 0) return null;
    return {
      toALP: Number(((ctr.toALP / ctr.total) * 100).toFixed(1)),
      toCoalition: Number(((ctr.toCoalition / ctr.total) * 100).toFixed(1)),
      toGreens: Number(((ctr.toGreens / ctr.total) * 100).toFixed(1)),
      toVicSocialists: Number(((ctr.toVicSocialists / ctr.total) * 100).toFixed(1)),
      toOneNation: Number(((ctr.toOneNation / ctr.total) * 100).toFixed(1)),
      toOther: Number(((ctr.toOther / ctr.total) * 100).toFixed(1)),
    };
  };

  const transferFlows = {};
  GROUPS.forEach((g) => {
    const f = toFlowPct(groupCounters[g]);
    if (f) transferFlows[g] = f;
  });

  return {
    transferFlows,
    groupCounters,
    minorOthFlow: toFlowPct(minorOthCounter),
    topOthFlow: toFlowPct(topOthCounter),
    finalTotals: finalTotals && finalTotals.length >= 2 ? finalTotals : lastProgressiveTotals,
  };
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

  console.log(`Loaded ${canonicalSeats.length} canonical seats from src/data.ts`);
  console.log('Fetching VEC 2026 index...');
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
      districtLinks.set(key, { url, rawName: slug });
    }
  }

  console.log(`Found ${districtLinks.size} district links on VEC 2026 index.`);

  const results = {};
  const queue = [...canonicalSeats];
  let done = 0;
  let officialDistCount = 0;

  async function worker() {
    while (queue.length > 0) {
      const seat = queue.shift();
      const linkInfo = districtLinks.get(seat.key);
      if (!linkInfo) {
        console.error(`Missing VEC 2026 link for ${seat.id} (${seat.name})`);
        done++;
        continue;
      }

      try {
        await sleep(100);
        const page = await fetchText(linkInfo.url);
        if (page.status !== 200) {
          console.error(`HTTP ${page.status} for ${seat.id}`);
          continue;
        }

        const { candidates, finalTwoRows, distLink, declaredText } = parseFirstPrefAndTcp(
          page.text
        );
        const totalFormalVotes = candidates.reduce((s, c) => s + c.votes, 0);

        const primaryVotes = {
          ALP: 0,
          COALITION: 0,
          GRN: 0,
          VS: 0,
          ON: 0,
          OTH: 0,
        };
        candidates.forEach((c) => {
          primaryVotes[c.group] = (primaryVotes[c.group] || 0) + c.votes;
        });

        const primaryPercentages = {};
        for (const grp of Object.keys(primaryVotes)) {
          primaryPercentages[grp] = Number(
            ((primaryVotes[grp] / (totalFormalVotes || 1)) * 100).toFixed(1)
          );
        }

        let parsedDist = null;
        if (distLink) {
          await sleep(100);
          const distPage = await fetchText(distLink);
          if (distPage.status === 200) {
            parsedDist = parseFullDistributionTable(distPage.text, candidates);
            if (parsedDist) officialDistCount++;
          }
        }

        const finalTwo =
          parsedDist?.finalTotals && parsedDist.finalTotals.length >= 2
            ? [...parsedDist.finalTotals].sort((a, b) => b.votes - a.votes).slice(0, 2)
            : [...finalTwoRows].sort((a, b) => b.votes - a.votes).slice(0, 2);

        results[seat.id] = {
          electorateId: seat.id,
          name: seat.name,
          region: seat.region,
          url: linkInfo.url,
          distUrl: distLink,
          hasOfficialDistribution: Boolean(parsedDist),
          declaredText,
          totalFormalVotes,
          candidates,
          primaryVotes,
          primaryPercentages,
          transferFlows: parsedDist ? parsedDist.transferFlows : {},
          groupCounters: parsedDist ? parsedDist.groupCounters : null,
          minorOthFlow: parsedDist ? parsedDist.minorOthFlow : null,
          topOthFlow: parsedDist ? parsedDist.topOthFlow : null,
          finalTwo: finalTwo.map((r) => ({
            name: r.name,
            party: r.party,
            group: r.group,
            code: mapPartyCode(r.party),
            votes: r.votes,
            pct: Number(
              ((r.votes / (finalTwo.reduce((s, x) => s + x.votes, 0) || 1)) * 100).toFixed(1)
            ),
          })),
        };
      } catch (err) {
        console.error(`Failed ${seat.id}:`, err.message);
      } finally {
        done++;
        if (done % 15 === 0 || done === canonicalSeats.length) {
          console.log(`Processed ${done}/${canonicalSeats.length} districts (official dist: ${officialDistCount})`);
        }
      }
    }
  }

  await Promise.all(Array.from({ length: 3 }, () => worker()));

  fs.writeFileSync('scraped_vec_2026_data.json', JSON.stringify(results, null, 2));
  console.log(
    `Saved ${Object.keys(results).length} districts (${officialDistCount} with full distribution) to scraped_vec_2026_data.json`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
