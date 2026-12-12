/**
 * Production server for Winter Seeds: serves the built frontend
 * (dist/) and the /api backend from the same origin.
 *
 *   npm run build && npm start
 *
 * Set SUPABASE_URL and SUPABASE_ANON_KEY in .env (see .env.example).
 * Only the publishable key is used — all privileged work happens inside
 * SECURITY DEFINER RPCs.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleApi } from './api.mjs';

const rootDir = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const distDir = join(rootDir, 'dist');
const port = Number(process.env.PORT ?? 8787);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

// Sensitive paths that must never be served over HTTP — not even the SPA
// shell. Kept in one place so the contract is auditable.
const SENSITIVE_PATHS = [
  /^\/content(\/|$)/,
  /^\/server(\/|$)/,
  /^\/scripts(\/|$)/,
  /^\/\.env/,
  /^\/\.git(\/|$)/,
  /^\/\.seed-codes(\.|$)/,
  /^\/\.data(\/|$)/,
  /^\/package\.json$/,
  /^\/vite\.config\.mjs$/,
];

async function serveStatic(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const path = decodeURIComponent(url.pathname);

  if (SENSITIVE_PATHS.some((re) => re.test(path))) {
    res.statusCode = 404;
    return res.end('Not found');
  }

  // Prevent path traversal and serve the file only from dist/.
  const safePath = normalize(path).replace(/^([.][.][/\\])+/, '').replace(/^\/+/, '');
  const file = join(distDir, safePath);
  if (!file.startsWith(distDir)) {
    res.statusCode = 403;
    return res.end('Forbidden');
  }

  try {
    const info = await stat(file);
    if (info.isDirectory()) {
      const body = await readFile(join(file, 'index.html'));
      sendFile(res, body, 'text/html; charset=utf-8');
      return;
    }
    const body = await readFile(file);
    sendFile(res, body, MIME[extname(file).toLowerCase()] ?? 'application/octet-stream');
    return;
  } catch {
    // SPA fallback — but only for extensionless navigation routes.
    if (extname(path)) {
      res.statusCode = 404;
      return res.end('Not found');
    }
    try {
      const body = await readFile(join(distDir, 'index.html'));
      sendFile(res, body, 'text/html; charset=utf-8');
    } catch {
      res.statusCode = 404;
      res.end('Not found');
    }
  }
}

function sendFile(res, body, contentType) {
  res.statusCode = 200;
  res.setHeader('content-type', contentType);
  res.setHeader('cache-control', 'no-cache');
  res.end(body);
}

async function isDirectory(path) {
  try {
    const info = await stat(path);
    return info.isDirectory();
  } catch {
    return false;
  }
}

const server = createServer(async (req, res) => {
  try {
    if (req.url.startsWith('/api/')) {
      await handleApi(req, res);
      return;
    }
    await serveStatic(req, res);
  } catch (err) {
    console.error('[winterseeds] unhandled error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.end('Internal server error');
    }
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`[winterseeds] listening on 0.0.0.0:${port} (serving dist/)`);
});
