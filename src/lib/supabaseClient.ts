import { createClient } from '@supabase/supabase-js';

import { env } from './env';
import type { Database } from './database.types';

/**
 * Client-side Supabase Singleton.
 * Nutzt den Anon-Key (RLS-protected). Niemals den Service-Role-Key im Browser verwenden.
 */
export const supabase = createClient<Database>(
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
