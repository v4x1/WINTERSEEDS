/**
 * Supabase-backed storage for Winter Seeds.
 *
 * Used when SUPABASE_URL and SUPABASE_ANON_KEY are set. The site calls the
 * SECURITY DEFINER RPCs `ws_claim` and `ws_session` (see
 * `winterseeds_claim_session_schema` migration) — the tables themselves are
 * RLS-locked, so only the two RPCs (which do all privileged work inside the
 * database) are reachable — no service-role key is used anywhere.
 *
 * Keeps the same contract as the local store so the site works identically
 * in both modes.
 */

const SUPABASE_URL = process.env.SUPABASE_URL ?? '';
// The publishable (anon) key is safe for server-side proxies. It is NOT
// used by the browser — the frontend only ever talks to same-origin /api.
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY ?? '';

function requireConfig() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('supabase_not_configured');
  }
}

async function rpc(fn, args) {
  requireConfig();
  const url = `${SUPABASE_URL}/rest/v1/rpc/${fn}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) {
    const err = new Error(`supabase_rpc_failed:${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export function createSupabaseStorage() {
  return {
    kind: 'supabase',
    async claim(code) {
      const result = await rpc('ws_claim', { p_code: String(code ?? '') });
      if (result?.status === 'claimed') {
        return { status: 'claimed', player_slug: result.player_slug, session_token: result.session_token };
      }
      if (result?.status === 'already_claimed') return { status: 'already_claimed' };
      return { status: 'invalid' };
    },
    async session(token) {
      if (!token || token.length < 32) return { status: 'invalid' };
      const result = await rpc('ws_session', { p_token: token });
      if (result?.status === 'ok') return { status: 'ok', player_slug: result.player_slug };
      if (result?.status === 'expired') return { status: 'expired' };
      return { status: 'invalid' };
    },
  };
}
