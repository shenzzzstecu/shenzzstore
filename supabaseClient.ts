import { createClient } from '@supabase/supabase-js';

/**
 * Supabase client untuk SHENZZSTORE.
 *
 * Skema database & autentikasi admin sudah dibuat di supabase/schema.sql
 * (lihat supabase/SETUP.md untuk cara setup dari HP). Isi VITE_SUPABASE_URL
 * dan VITE_SUPABASE_ANON_KEY pada file .env (lihat .env.example) agar login
 * admin dan fitur database lainnya berfungsi.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.warn(
    '[SHENZZSTORE] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diisi. ' +
      'Ini normal pada Fase 1 - fitur database & checkout belum aktif.'
  );
}

export const supabase = createClient(supabaseUrl ?? 'https://placeholder.supabase.co', supabaseAnonKey ?? 'placeholder');

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
