/**
 * Local file-backed storage for Winter Seeds.
 *
 * Used when SUPABASE_URL / SUPABASE_ANON_KEY are NOT set (the default) —
 * this is the store that powers the local dev server and the preview. It
 * keeps the same contract as the Supabase backend so the site works
 * identically either way.
 *
 * - Codes are stored ONLY as salted HMAC-SHA256 hashes. Plaintext codes
 *   never live in .data/ and never enter the browser.
 * - Claims are atomic and single-use: a per-process mutex serializes claim
 *   operations, and the codes file is written atomically (tmp + rename).
 * - Sessions are random 32-byte tokens; only the SHA-256 hash of each token
 *   is stored, with a 1-year expiry (extended on each use — sliding).
 */

import { createHash, createHmac, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const DATA_DIR = process.env.WS_DATA_DIR ?? join(dirname(fileURLToPath(import.meta.url)), '..', '..', '.data');

const CODES_FILE = join(DATA_DIR, 'codes.json');
const SESSIONS_FILE = join(DATA_DIR, 'sessions.json');
const SALT_FILE = join(DATA_DIR, 'salt');

let writeQueue = Promise.resolve(); // in-process claim mutex

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  if (!existsSync(SALT_FILE)) {
    const salt = randomBytes(32).toString('hex');
    writeFileSync(SALT_FILE, salt, { mode: 0o600 });
  }
}

function readSalt() {
  ensureDataDir();
  return readFileSync(SALT_FILE, 'utf8').trim();
}

function normalizeCode(code) {
  return String(code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function hashCode(norm, salt) {
  return createHmac('sha256', salt).update(norm).digest('hex');
}

function readJson(file, fallback) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function atomicWriteJson(file, data) {
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, JSON.stringify(data, null, 2), { mode: 0o600 });
  renameSync(tmp, file);
}

function serialize(fn) {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.catch(() => {});
  return next;
}

function loadCodes() {
  ensureDataDir();
  return readJson(CODES_FILE, []);
}

function loadSessions() {
  ensureDataDir();
  return readJson(SESSIONS_FILE, []);
}

/** Claim a code. Returns { status, player_slug?, session_token? }. */
export async function claim(code) {
  return serialize(async () => {
    const norm = normalizeCode(code);
    if (!norm) return { status: 'invalid' };

    const salt = readSalt();
    const codes = loadCodes();
    const hash = hashCode(norm, salt);
    const idx = codes.findIndex((c) => c.hash === hash);
    if (idx === -1) return { status: 'invalid' };

    const existing = codes[idx];
    if (existing.claimed_at) {
      return { status: 'already_claimed' };
    }

    const token = randomBytes(32).toString('hex');
    codes[idx] = { ...existing, claimed_at: new Date().toISOString() };
    atomicWriteJson(CODES_FILE, codes);

    const sessions = loadSessions();
    sessions.push({
      slug: existing.slug,
      token_hash: createHash('sha256').update(token).digest('hex'),
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    });
    atomicWriteJson(SESSIONS_FILE, sessions);

    return { status: 'claimed', player_slug: existing.slug, session_token: token };
  });
}

/** Look up a session. Returns { status, player_slug? }. */
export async function session(token) {
  return serialize(async () => {
    if (!token || token.length < 32) return { status: 'invalid' };
    const tokenHash = createHash('sha256').update(token).digest('hex');
    let sessions = loadSessions();
    const idx = sessions.findIndex((s) => s.token_hash === tokenHash);
    if (idx === -1) return { status: 'invalid' };

    const current = sessions[idx];
    const now = Date.now();
    if (new Date(current.expires_at).getTime() <= now) {
      sessions = sessions.filter((_, i) => i !== idx);
      atomicWriteJson(SESSIONS_FILE, sessions);
      return { status: 'expired' };
    }

    // Sliding expiry — keep the session fresh for active players.
    sessions[idx] = {
      ...current,
      expires_at: new Date(now + 365 * 24 * 60 * 60 * 1000).toISOString(),
    };
    atomicWriteJson(SESSIONS_FILE, sessions);

    return { status: 'ok', player_slug: current.slug };
  });
}
