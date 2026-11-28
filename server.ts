/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_VEC_HOST = 'www.vec.vic.gov.au';
const ALLOWED_VEC_PATH_PREFIX = '/results/2026-results/';
const MAX_REDIRECTS = 3;
const FETCH_TIMEOUT_MS = 12000;
const MAX_RESPONSE_BYTES = 5 * 1024 * 1024;

function validateVecUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.hostname.toLowerCase() !== ALLOWED_VEC_HOST) return null;
    if (parsed.port !== '') return null;
    if (parsed.username !== '' || parsed.password !== '') return null;
    if (!parsed.pathname.startsWith(ALLOWED_VEC_PATH_PREFIX)) return null;
    if (parsed.pathname.includes('..') || parsed.pathname.includes('\\')) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function fetchAllowedVecHtml(startUrl: URL): Promise<{ html: string; status: number }> {
  let currentUrl: URL = startUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const upstream = await fetch(currentUrl.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; VicElectionSimulator/1.0)',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      },
    });

    if (upstream.status >= 300 && upstream.status < 400) {
      const location = upstream.headers.get('location');
      if (!location) {
        throw new Error('Upstream redirect missing Location header.');
      }
      const nextUrl = validateVecUrl(new URL(location, currentUrl).toString());
      if (!nextUrl) {
        throw new Error('Blocked redirect to disallowed destination.');
      }
      currentUrl = nextUrl;
      continue;
    }

    if (!upstream.ok) {
      return { html: '', status: upstream.status };
    }

    const contentType = (upstream.headers.get('content-type') || '').toLowerCase();
    if (
      contentType &&
      !contentType.includes('text/html') &&
      !contentType.includes('application/xhtml+xml') &&
      !contentType.includes('text/plain')
    ) {
      throw new Error('Unexpected upstream content type.');
    }

    const contentLength = Number(upstream.headers.get('content-length') || 0);
    if (contentLength > MAX_RESPONSE_BYTES) {
      throw new Error('Upstream response exceeded size limit.');
    }

    const html = await upstream.text();
    if (Buffer.byteLength(html, 'utf8') > MAX_RESPONSE_BYTES) {
      throw new Error('Upstream response exceeded size limit.');
    }

    return { html, status: upstream.status };
  }

  throw new Error('Too many redirects from upstream server.');
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/vec-proxy', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const validatedUrl = rawUrl ? validateVecUrl(rawUrl) : null;

    if (!validatedUrl) {
      res.status(400).json({
        error: 'Invalid or disallowed VEC results URL.',
      });
      return;
    }

    try {
      const result = await fetchAllowedVecHtml(validatedUrl);
      if (result.status < 200 || result.status >= 300) {
        res.status(result.status === 404 ? 404 : 502).json({
          error: `Upstream VEC page returned HTTP ${result.status}.`,
        });
        return;
      }

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.status(200).send(result.html);
    } catch (err: any) {
      const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError';
      res.status(isTimeout ? 504 : 502).json({
        error: err?.message || 'Failed to fetch VEC HTML page.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
