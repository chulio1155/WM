/**
 * Typed access to client-side environment variables.
 * Service-Role-Key und API-Keys gehören hier NICHT rein – nur VITE_*-Variablen sind im Browser sicher.
 */

const PLACEHOLDER_URL = 'https://placeholder.supabase.co';
const PLACEHOLDER_KEY = 'placeholder-anon-key';

const warned = new Set<string>();
const withFallback = (key: string, value: string | undefined, fallback: string): string => {
  if (!value) {
    if (!warned.has(key)) {
      warned.add(key);
      // eslint-disable-next-line no-console
      console.warn(
        `[env] ${key} fehlt. Verwende Platzhalter – Supabase-Aufrufe werden fehlschlagen. ` +
          'Lege eine .env-Datei nach .env.example an.',
      );
    }
    return fallback;
  }
  return value;
};

export const env = {
  supabaseUrl: withFallback(
    'VITE_SUPABASE_URL',
    import.meta.env.VITE_SUPABASE_URL,
    PLACEHOLDER_URL,
  ),
  supabaseAnonKey: withFallback(
    'VITE_SUPABASE_ANON_KEY',
    import.meta.env.VITE_SUPABASE_ANON_KEY,
    PLACEHOLDER_KEY,
  ),
  tournamentName: import.meta.env.VITE_TOURNAMENT_NAME ?? 'WM 2026',
  allowedEmailDomain:
    import.meta.env.VITE_ALLOWED_EMAIL_DOMAIN ?? 'immomio.de',
  sentryDsn: import.meta.env.VITE_SENTRY_DSN,
  isConfigured:
    !!import.meta.env.VITE_SUPABASE_URL && !!import.meta.env.VITE_SUPABASE_ANON_KEY,
};
