# Immomio WM-Tippspiel 2026

Internes Mitarbeiter-Tippspiel zur FIFA Fußball-WM 2026. Vollständiges Konzept und 3-Wochen-Plan: siehe [`ROADMAP.md`](./ROADMAP.md).

## Quickstart

```bash
# 1. Dependencies
npm install

# 2. Env-Variablen
cp .env.example .env
# Werte ergänzen (Supabase-Projekt wird in Woche 1 angelegt – siehe SETUP.md)

# 3. Dev-Server
npm run dev          # http://localhost:5173
```

## Scripts

| Script | Zweck |
|---|---|
| `npm run dev` | Vite-Dev-Server mit HMR |
| `npm run build` | Production-Build nach `dist/` |
| `npm run preview` | Local-Preview des Production-Builds |
| `npm run lint` | ESLint Check |
| `npm run format` | Prettier Auto-Format |
| `npm run typecheck` | Striktes `tsc --noEmit` |

## Stack

- **Frontend:** Vite · React 18 · TypeScript (strict) · Tailwind v3 · React Router v6 · Lucide Icons · Zustand
- **Backend/DB/Auth:** Supabase (Postgres + Realtime + Magic-Link-Auth, EU-Region Frankfurt)
- **Hosting:** Netlify (Static + Scheduled Functions für Scoring-Cron)
- **Football-Daten:** API-Football Pro (Szenario C, ~19 € einmalig) + `football-data.org` als Fallback

## Verzeichnis-Layout (feature-basiert)

```
src/
  components/        – wiederverwendbare UI-Bausteine (Layout, ProtectedRoute, …)
  features/          – feature-gekapselte Module
    auth/            – Magic-Link-Auth + Domain-Whitelist + Registrierung
    matches/         – Spielplan + Tipp-Eingabe (folgt Woche 2)
    ranking/         – Live-Tabelle + Abteilungs-Ranking (folgt Woche 2)
    admin/           – Admin-Panel (folgt Woche 2)
  lib/               – querschnittliche Helfer (Supabase-Client, env, API-Adapter)
  pages/             – Routen-Seiten
  routes/            – Router-Konfiguration
  styles/            – globale Styles + Tailwind-Tokens
```

## Branding

Brand-Tokens sind als CSS-Variablen in `src/styles/index.css` definiert (`--brand`, `--brand-accent`, `--surface`, `--ink`, …). Final-CI wird durch Überschreiben dieser Variablen umgestellt – kein Code-Refactoring nötig.

## Wichtige Dokumente

- [`ROADMAP.md`](./ROADMAP.md) – 3-Wochen-Plan, Phasen, MVP-Cut-Strategie
- `SETUP.md` (folgt) – Schritt-für-Schritt Supabase-Setup + Migrations ausführen
- `supabase/migrations/` (folgt) – SQL-Schema + RLS-Policies

## Sicherheit / DSGVO (Kurz)

- Service-Role-Key niemals im Frontend; nur in Netlify-Functions
- Supabase-Region EU/Frankfurt (verpflichtend)
- Magic-Link-Login, keine Passwörter, keine geldwerten Preise
- Tipps werden serverseitig 1 Min vor Anpfiff gelockt (RLS, nicht Client-UI)
