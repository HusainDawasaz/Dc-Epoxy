import { createClient } from '@supabase/supabase-js';

// Client-safe Supabase configuration ONLY.
// Never reference SUPABASE_SERVICE_KEY in any module imported by client components.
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

const supabaseUrl = resolveSupabaseUrl();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey || 'missing-public-anon-key-configure-env'
);
