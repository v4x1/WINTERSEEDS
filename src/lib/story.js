/**
 * Public story client-side fetcher. The story comes from the same-origin
 * API, which serves the single content module — never a bundled copy.
 * Unclaimed player stories are never fetched by the client; they only
 * appear after a successful claim/session.
 */
export async function fetchPublicStory() {
  const res = await fetch('/api/story', { cache: 'no-store' });
  if (!res.ok) throw new Error('story_unavailable');
  return res.json();
}

export async function claimCode(code) {
  const res = await fetch('/api/claim', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ code }),
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: data.status ?? 'error', story: data.story ?? null, message: data.message ?? null, data };
}

export async function fetchSessionStory() {
  const res = await fetch('/api/session', { cache: 'no-store' });
  if (!res.ok) {
    if (res.status === 401) return { status: 'unauthenticated' };
    return { status: 'error' };
  }
  const data = await res.json().catch(() => ({}));
  if (data.status === 'ok' && data.story) return { status: 'ok', story: data.story };
  return { status: 'unauthenticated' };
}
