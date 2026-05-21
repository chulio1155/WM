# Setup-Guide

## 1. Repository klonen & Dependencies

```bash
git clone https://github.com/chulio1155/WM.git
cd WM
npm install
```

## 2. Environment-Variablen

```bash
cp .env.example .env
```

Werte für `.env` (alles aus Supabase-Dashboard → *Project Settings → API*):

| Variable | Wert | Quelle |
|---|---|---|
| `VITE_SUPABASE_URL` | `https://pkjxhubmmdzyrddzsxnh.supabase.co` | Project URL |
| `VITE_SUPABASE_ANON_KEY` | `eyJ…` | anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJ…` | service_role secret (**nie** im Frontend!) |
| `API_FOOTBALL_KEY` | `…` | https://www.api-football.com (Pro-Plan, Szenario C) |
| `FOOTBALL_DATA_KEY` | `…` | https://www.football-data.org (Free, Fallback) |

> ⚠️ **Service-Role-Key niemals committen** und nie in `VITE_*`-Variablen verwenden. Wird ausschließlich in Netlify-Env-Vars der Functions hinterlegt.

## 3. Datenbank-Migrations anwenden

Siehe [`supabase/README.md`](./supabase/README.md). Schnellste Variante: Migrations 0001–0004 nacheinander im **Supabase SQL-Editor** ausführen.

## 4. Auth-Konfiguration im Supabase-Dashboard

- *Authentication → Providers → Email* aktivieren, *Confirm email* OFF (Magic-Link arbeitet ohne Bestätigung)
- *Authentication → URL Configuration*
  - **Site URL:** `http://localhost:5173` (für lokale Entwicklung)
  - **Redirect URLs:** `http://localhost:5173/auth/callback`, später ergänzen: `https://tippspiel.immomio.de/auth/callback`
- *Authentication → Email Templates → Magic Link*: optional auf Deutsch umschreiben

## 5. Ersten Admin anlegen

1. Mit deiner `@immomio.de`-Mail einloggen (Magic-Link).
2. Onboarding ausfüllen (Anzeigename, Abteilung).
3. Im Supabase-Dashboard → *SQL Editor*:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'julius@immomio.de');
   ```

## 6. Dev-Server starten

```bash
npm run dev
# http://localhost:5173
```

## 7. Production-Deploy (Netlify, Woche 1/2)

- Netlify-Site verbinden mit GitHub-Repo
- Build-Command: `npm run build`
- Publish-Directory: `dist`
- Env-Vars in Netlify hinterlegen (siehe Tabelle oben)
- Subdomain `tippspiel.immomio.de` über IT beantragen, CNAME auf Netlify zeigen lassen

## 8. Sicherheits-Checkliste

- [ ] `.env` ist in `.gitignore` und liegt nur lokal
- [ ] Service-Role-Key ist nur in Netlify-Env, nicht im Frontend
- [ ] DB-Passwort nach erstem Migration-Run rotieren
- [ ] Magic-Link-Templates kontrolliert
- [ ] Region des Projekts ist EU (Frankfurt)
