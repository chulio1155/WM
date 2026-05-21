# Supabase – Schema & Migrations

Dieses Verzeichnis hält die Datenbank-Migrations und die optionale CLI-Konfiguration für das Cloud-Projekt.

## Cloud-Projekt

- **URL:** `https://pkjxhubmmdzyrddzsxnh.supabase.co`
- **Region:** EU/Frankfurt (zwingend, DSGVO)
- **Secrets:** stehen ausschließlich in der lokalen `.env` und in den Netlify-Env-Vars, niemals im Git

## Migrations anwenden – zwei Wege

### Option A · Im SQL-Editor (schnellster Weg, kein CLI nötig)

1. Supabase Dashboard → *SQL Editor → New query*
2. Die Dateien **in dieser Reihenfolge** einfügen und ausführen:
   1. `0001_init_schema.sql`
   2. `0002_auth_triggers.sql`
   3. `0003_rls_policies.sql`
   4. `0004_seed_teams.sql`
3. Alle Skripte sind idempotent → Re-Run ist sicher.

### Option B · Supabase CLI (empfohlen, sobald Repo steht)

```bash
# einmalig
brew install supabase/tap/supabase
supabase login

# im Repo-Root
supabase link --project-ref pkjxhubmmdzyrddzsxnh
supabase db push          # alle Migrations anwenden
supabase gen types typescript --linked > src/lib/database.types.ts
```

## Wichtige Regeln (Kurzfassung)

- **Domain-Whitelist** auf `@immomio.de` (Tabelle `tournament_settings.allowed_email_domain`)
- **Tipp-Lock** server-seitig 1 Min vor `kickoff_utc` via RLS
- **Fremde Tipps** erst nach Anpfiff sichtbar (RLS-Policy `tips_select_own_or_after_kickoff`)
- **Scoring-Tabelle** ist für Clients read-only; geschrieben nur mit `service_role` aus der Netlify-Cron-Function
- **Admin-Rolle** wird manuell auf einem Profil gesetzt:
  ```sql
  update public.profiles set role = 'admin' where id = 'YOUR-USER-UUID';
  ```

## Nach erstem Magic-Link-Login

Der `enforce_email_domain`-Trigger blockt fremde Domains automatisch. Den ersten Admin legst du selbst per SQL fest (siehe oben).
