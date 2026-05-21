import { createClient } from '@supabase/supabase-js';

import { env } from './env';

/**
 * Client-side Supabase Singleton.
 * Nutzt den Anon-Key (RLS-protected). Niemals den Service-Role-Key im Browser verwenden.
 *
 * TODO Woche 1: Database-Generic einsetzen, sobald wir Types regeneriert haben:
 *   npx supabase gen types typescript --project-id pkjxhubmmdzyrddzsxnh > src/lib/database.types.ts
 */
export const supabase = createClient(
  env.supabaseUrl,
  env.supabaseAnonKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'immomio-wm-tippspiel-auth',
    },
  },
);
