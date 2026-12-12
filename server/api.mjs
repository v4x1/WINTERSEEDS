/**
 * Winter Seeds — the private backend.
 *
 * This module never ships to the browser. It:
 *   - serves the public story from the single content module
 *   - verifies one-time codes through the storage backend (codes are
 *     stored only as salted hashes; claims are atomic and single-use)
 *   - resolves a browser session (HttpOnly cookie) to a player's story
 *
 * Plaintext codes and private stories NEVER live in this file or in any
 * code served to the browser.
 */

import { getPublicStory, findPlayerStory } from '../content/winter-seeds.content.mjs';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStorage } from './storage/index.mjs';

// Load .env (if present) so the dev server and the production server share the
// same configuration source. .env is gitignored — never commit secrets.
try {
  const envPath = resolve(dirname(fileURLToPath(import.meta.url)), '..', '.env');
  const txt = readFileSync(envPath, 'utf8');
  for (const line of txt.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
} catch {
  // No .env — rely on the environment (production).
}

const MAX_BODY_BYTES = 4 * 1024;
const COOKIE_NAME = 'ws_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

const storage = createStorage();

/** Tiny in-memory rate limiter (per key — IP), per window. */
const limiter = new Map();
function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  let entry = limiter.get(key);
  if (!entry || now - entry.start > windowMs) {
    entry = { start: now, count: 0 };
    limiter.set(key, entry);
  }
  entry.count += 1;
  return entry.count <= limit;
}

function storyPayload(story) {
  return { slug: story.slug, name: story.name, title: story.title, paragraphs: story.paragraphs };
}

async function parseBody(req) {
  let buf = '';
  for await (const chunk of req) {
    buf += chunk;
    if (buf.length > MAX_BODY_BYTES) throw new Error('body_too_large');
  }
  if (!buf) return {};
  try {
    return JSON.parse(buf);
  } catch {
    return null; // invalid JSON
  }
}

function parseCookies(header) {
  const out = {};
  for (const part of String(header ?? '').split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    out[part.slice(0, eq).trim()] = decodeURIComponent(part.slice(eq + 1).trim());
  }
  return out;
}

function setCookie(res, name, token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${name}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE}${secure}`
  );
}

function expiredCookie(name) {
  return `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

function send(res, status, data) {
  if (res.headersSent) return;
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.setHeader('x-content-type-options', 'nosniff');
  res.end(JSON.stringify(data));
}

/**
 * Handle a Winter Seeds API request.
 * @param {object} req  plain Node req (readable stream)
 * @param {object} res  Node response (writable)
 */
export async function handleApi(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'local';

  if (req.method === 'GET' && url.pathname === '/api/story') {
    if (!rateLimit(`story-${clientIp}`, 120, 60_000)) {
      return send(res, 429, { status: 'error', message: 'Too many requests. Take a breath and try again.' });
    }
    const publicStory = getPublicStory();
    return send(res, 200, {
      title: publicStory.title,
      standfirst: publicStory.standfirst,
      paragraphs: publicStory.paragraphs,
    });
  }

  if (req.method === 'POST' && url.pathname === '/api/claim') {
    if (!rateLimit(`claim-${clientIp}`, 20, 60_000)) {
      return send(res, 429, { status: 'rate_limited', message: 'Too many attempts. Give the Seed a moment and try again.' });
    }
    let body;
    try {
      body = await parseBody(req);
    } catch {
      return send(res, 400, { status: 'error', message: 'Unreadable request.' });
    }
    if (!body || typeof body.code !== 'string') {
      return send(res, 400, { status: 'error', message: 'A code is required.' });
    }
    let result;
    try {
      result = await storage.claim(body.code);
    } catch (err) {
      console.error('[winterseeds] claim failed:', err?.message ?? err);
      return send(res, 502, { status: 'error', message: 'The Seed is not reachable right now. Please try again later.' });
    }
    if (result?.status === 'already_claimed') {
      return send(res, 409, { status: 'already_claimed' });
    }
    if (result?.status === 'invalid' || !result?.status) {
      return send(res, 400, { status: 'invalid' });
    }
    const player = result?.player_slug ? findPlayerStory(result.player_slug) : null;
    if (!player) {
      console.error('[winterseeds] claimed code has no matching player story:', result?.player_slug);
      return send(res, 502, { status: 'error', message: 'The Seed is not reachable right now. Please try again later.' });
    }
    setCookie(res, COOKIE_NAME, result.session_token);
    return send(res, 200, { status: 'claimed', story: storyPayload(player) });
  }

  if (req.method === 'GET' && url.pathname === '/api/session') {
    if (!rateLimit(`session-${clientIp}`, 120, 60_000)) {
      return send(res, 429, { status: 'error', message: 'Too many requests. Please try again later.' });
    }
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies[COOKIE_NAME];
    if (!token) return send(res, 401, { status: 'invalid' });
    let result;
    try {
      result = await storage.session(token);
    } catch (err) {
      console.error('[winterseeds] session check failed:', err?.message ?? err);
      return send(res, 502, { status: 'error', message: 'The Seed is not reachable right now. Please try again later.' });
    }
    if (result?.status === 'ok' && result.player_slug) {
      const story = findPlayerStory(result.player_slug);
      if (story) return send(res, 200, { status: 'ok', story: storyPayload(story) });
      return send(res, 401, { status: 'invalid' });
    }
    if (result?.status === 'expired') {
      res.setHeader('Set-Cookie', expiredCookie(COOKIE_NAME));
      return send(res, 401, { status: 'expired' });
    }
    return send(res, 401, { status: 'invalid' });
  }

  send(res, 404, { status: 'error', message: 'Not found.' });
}
