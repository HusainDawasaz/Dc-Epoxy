import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://kzwkpecnyezhciumiylwf.supabase.co';

function resolveSupabaseUrl() {
  let raw = (process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL).trim();
  if (!raw || raw.includes('supabase.com/dashboard')) {
    raw = DEFAULT_SUPABASE_URL;
  }
  if (!raw.startsWith('http://') && !raw.startsWith('https://')) {
    raw = `https://${raw}`;
  }
  return raw.replace(/\/+$/, '');
}

/**
 * Server-only Supabase client (for API routes & Server Components).
 * Uses NEXT_PUBLIC_SUPABASE_ANON_KEY by default; optionally uses SUPABASE_SERVICE_KEY
 * ONLY on explicit opt-in inside trusted server routes (never exposed to browser bundles).
 */
export function createServerSupabase({ useServiceRole = false } = {}) {
  const url = resolveSupabaseUrl();
  const key = useServiceRole
    ? (process.env.SUPABASE_SERVICE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim()
    : (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

  if (!key) {
    return null;
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
