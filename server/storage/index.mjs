/**
 * Storage selection for Winter Seeds.
 *
 * Default: the local file store (.data/), which works with zero external
 * services. If SUPABASE_URL and SUPABASE_ANON_KEY are set in the
 * environment, the Supabase RPC backend is used instead — the same
 * atomic-claim, single-use contract against the shared database.
 */
import { createSupabaseStorage } from './supabase.mjs';
import * as local from './local.mjs';

export function createStorage() {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    return createSupabaseStorage();
  }
  return {
    kind: 'local',
    async claim(code) {
      return local.claim(code);
    },
    async session(token) {
      return local.session(token);
    },
  };
}
