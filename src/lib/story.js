/**
 * Public story client-side fetcher.
 *
 * The story comes from the same-origin API when a backend is present (local
 * dev, the prod server or any deployment that serves /api). On a static host
 * with no backend (e.g. GitHub Pages), the fetch fails and we fall back to
 * the baked-in copy of the PUBLIC story (generated from the single content
 * module by scripts/bake-public-story.mjs — private player stories are never
 * baked, so this fallback cannot leak them).
 *
 * Unclaimed player stories are never fetched by the client; they only appear
 * after a successful claim/session.
 */
import { publicStory as bakedPublicStory } from './baked-public-story.js';

const API_BASE = import.meta.env.BASE_URL ?? '/';

export async function fetchPublicStory() {
  try {
    const res = await fetch(`${API_BASE}api/story`, { cache: 'no-store' });
    if (res.ok) return await res.json();
  } catch {
    // No backend reachable — fall through to the baked-in copy below.
  }
  return bakedPublicStory;
}

export async function claimCode(code) {
  const res = await fetch(`${API_BASE}api/claim`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ code }),
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: data.status ?? 'error', story: data.story ?? null, message: data.message ?? null, data };
}

export async function fetchSessionStory() {
  const res = await fetch(`${API_BASE}api/session`, { cache: 'no-store' });
  if (!res.ok) {
    if (res.status === 401) return { status: 'unauthenticated' };
    return { status: 'error' };
  }
  const data = await res.json().catch(() => ({}));
  if (data.status === 'ok' && data.story) return { status: 'ok', story: data.story };
  return { status: 'unauthenticated' };
}
