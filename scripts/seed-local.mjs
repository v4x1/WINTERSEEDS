/**
 * Seed the local file store (.data/codes.json) with the one-time codes.
 *
 * Input:  .seed-codes  (gitignored — one "slug=CODE" per line, plaintext)
 * Output: salted HMAC-SHA256 hashes in .data/codes.json (never plaintext)
 *
 * The codes are stored as hashes, so this file can be deleted after the
 * seed. Never commit .seed-codes.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, chmodSync } from 'node:fs';
import { createHmac, createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = join(root, '.data');
if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
const codesFile = join(dataDir, 'codes.json');
const saltFile = join(dataDir, 'salt');
const seedPath = join(root, '.seed-codes');

const salt = existsSync(saltFile) ? readFileSync(saltFile, 'utf8').trim() : randomBytes(32).toString('hex');
if (!existsSync(saltFile)) writeFileSync(saltFile, salt, { mode: 0o600 });

const existing = existsSync(codesFile)
  ? JSON.parse(readFileSync(codesFile, 'utf8'))
  : [];

if (!existsSync(seedPath)) {
  console.error('.seed-codes not found. Create it (gitignored) with one "slug=CODE" per line, then re-run.');
  process.exit(1);
}

const lines = readFileSync(seedPath, 'utf8')
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);

let added = 0;
let skipped = 0;
for (const line of lines) {
  const eq = line.indexOf('=');
  if (eq === -1) {
    console.error(`skipping malformed line: ${line}`);
    skipped += 1;
    continue;
  }
  const slug = line.slice(0, eq).trim().toLowerCase();
  const code = line.slice(eq + 1).trim();
  const norm = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!slug || !norm) {
    console.error(`skipping malformed line: ${line}`);
    skipped += 1;
    continue;
  }
  const hash = createHmac('sha256', salt).update(norm).digest('hex');
  if (existing.some((c) => c.slug === slug)) {
    console.error(`skipping ${slug} — already in store`);
    skipped += 1;
    continue;
  }
  existing.push({
    slug,
    hash,
    claimed_at: null,
    created_at: new Date().toISOString(),
  });
  added += 1;
}

const tmp = `${codesFile}.tmp`;
writeFileSync(tmp, JSON.stringify(existing, null, 2));
renameSync(tmp, codesFile);
try { chmodSync(codesFile, 0o600); } catch { /* ignore */ }

console.log(`Seeded ${added} code(s) into .data/codes.json (${existing.length} total).`);
console.log('Plaintext codes were never stored. Delete .seed-codes now if you like.');
