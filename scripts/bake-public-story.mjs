/**
 * Bake the PUBLIC story into src/lib/baked-public-story.js so the Story page
 * renders on static hosts (e.g. GitHub Pages) where no /api backend exists.
 *
 * IMPORTANT — a security boundary: only the public story is ever baked.
 * Player-private stories in content/winter-seeds.content.mjs are NEVER
 * copied into the browser bundle; they stay server-side and are returned
 * only after a one-time code is claimed.
 *
 * Run automatically by "npm run dev" and "npm run build"; re-run manually
 * after editing the public story:
 *   node scripts/bake-public-story.mjs
 */
import { writeFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const contentUrl = pathToFileURL(resolve(root, 'content/winter-seeds.content.mjs')).href;
const mod = await import(contentUrl);

const story = mod.publicStory;
if (!story || !Array.isArray(story.paragraphs) || story.paragraphs.length === 0) {
  throw new Error('publicStory is missing or malformed in content/winter-seeds.content.mjs');
}

// Enforce the boundary: the baked output may only carry the public story's
// own fields. (Player names legitimately appear inside public story prose —
// e.g. "Murad found it." — so the real guard is on the shape of the object.)
const structuralKeys = Object.keys(story).sort();
const allowedKeys = ['slug', 'title', 'standfirst', 'paragraphs'];
const unexpected = structuralKeys.filter((k) => !allowedKeys.includes(k));
if (unexpected.length) {
  throw new Error(`publicStory has unexpected fields: ${unexpected.join(', ')}`);
}
if (story.slug !== 'public') {
  throw new Error(`publicStory.slug must be "public", got "${story.slug}"`);
}

const out = resolve(root, 'src/lib/baked-public-story.js');
writeFileSync(
  out,
  `// GENERATED FILE — do not edit by hand.\n` +
  `// Source of truth: content/winter-seeds.content.mjs (public story only,\n` +
  `// never player-private content). Regenerate: node scripts/bake-public-story.mjs\n` +
  `export const publicStory = ${JSON.stringify(story)};\n`,
);

console.log(`baked public story: ${story.paragraphs.length} paragraphs -> src/lib/baked-public-story.js`);
