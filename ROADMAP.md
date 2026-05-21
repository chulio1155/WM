# Immomio WM-Tippspiel 2026 – Roadmap

> **Quelle:** `Immomio_WM-Tippspiel_2026_Konzept.docx` (Stand 21.05.2026)
> **Live-Datum:** 10. Juni 2026 · **Turnier:** 11.06.–19.07.2026 · 48 Teams, 104 Spiele
> **Zielgruppe:** ~66 Immomio-Mitarbeiter (`@immomio.de`)

## 0. Leitplanken

- **Budget:** Free-Tier-Stack; Ausnahme: API-Football Pro (~19 € einmalig) bei Szenario C
- **Stack:** Vite + React + TS + Tailwind · Supabase (EU/Frankfurt) · Netlify (Hosting + Scheduled Functions) · Sentry Free
- **Auth:** Supabase Magic Link + DB-Trigger Domain-Whitelist `@immomio.de`
- **MVP-Cut-Strategie:** Bei Zeitdruck zuerst Bonus-Tipps, Joker, Mini-Ligen, Achievements verschieben

## 1. Offene Gating-Entscheidungen

| # | Entscheidung | Optionen | Empfehlung |
|---|---|---|---|
| 1 | Football-API-Szenario | A strikt free (verzögert) · B free + ESPN-Grauzone · **C 19 € API-Football Pro** | **C** |
| 2 | Supabase-Projekt | Neues 2. Projekt anlegen (EU/Frankfurt) · vorhandenes nutzen | Neu, EU |
| 3 | Branding / CI | Immomio-Farben & Logo vorhanden? | Klären |
| 4 | Domain | `tippspiel.immomio.de` via IT | parallel anfragen |
| 5 | E-Mail-Versand | Supabase eigener Mailer · Resend.com Free | Supabase reicht initial |
| 6 | Datenschutz-Go | Kurz mit DSB abstimmen (AV, EU-Region, Mitarbeiterinfo) | parallel |

## 2. Roadmap – 3-Wochen-Sprint

### Woche 1 · 22.–28. Mai – Setup & Daten

- [ ] Supabase-Projekt 2 anlegen (EU/Frankfurt), Service-Role-Key sicher ablegen
- [ ] DB-Schema + RLS-Policies via SQL-Migrations
- [ ] Magic-Link-Auth aktivieren + DB-Trigger `before-insert` für `@immomio.de`-Whitelist
- [ ] Registrierungs-Flow mit Pflicht-Abteilungsauswahl (`dev/sales/cs/marketing/leadership`), `department_locked = true`
- [ ] Football-API-Adapter (Interface-Pattern: ein Adapter pro Provider), Daten-Import Teams + Spielplan
- [ ] Frontend-Skeleton (Vite + React + TS + Tailwind), CI-Theme, Routing, Layout, Auth-Shell
- [ ] Netlify-Deploy + Subdomain-Setup
- [ ] Sentry-Projekt verkabelt

### Woche 2 · 29. Mai–4. Juni – Core MVP

- [ ] Spielplan-View (chronologisch, Filter: Heute / Mein Tipp fehlt / Gruppen-/KO-Phase)
- [ ] Tipp-Eingabe inkl. **server-seitigem Lock 1 Min vor Anpfiff** (kein Client-Trust)
- [ ] Scoring-Cron (Netlify Scheduled `*/2 * * * *`) → pollt API, schreibt `match_events`, vergibt Punkte
- [ ] Live-Tabelle (Supabase Realtime): Gesamt-Ranking + Spieltag-Ranking + Tendenz-Pfeile
- [ ] Abteilungs-Ranking (Punktedurchschnitt pro Abteilung)
- [ ] Spiel-Detail-Seite (fremde Tipps erst nach Anpfiff sichtbar – via RLS)
- [ ] Admin-Panel v1: Userliste, Reset, Tipp-Override mit Audit-Log
- [ ] Mobile-Optimierung End-to-End

### Woche 3 · 5.–9. Juni – Polish & Test

- [ ] Bonus-Tipps pro Spiel (BTTS, Karten, erster Torschütze – nur in Szenario B/C)
- [ ] Turnier-Tipps (Weltmeister, Vizemeister, Top-Scorer) – Deadline vor Spiel 1
- [ ] Joker-Mechanik (max. 3, pro Phase 1, nur vor Anpfiff aktivierbar)
- [ ] E-Mail-Reminder 2h vor Anpfiff für fehlende Tipps
- [ ] Onboarding-Flow (Login → Wunsch-Champion → 3 erste Spiele tippen, < 90 s)
- [ ] `/rules`-Seite + Datenschutz-Seite + Impressum-Hinweis intern
- [ ] Interne Beta mit 5 Test-Kollegen ab **07.06.**
- [ ] Bugfix-Sprint
- [ ] Launch-Mail / Slack-Announcement vorbereiten

### Launch · 10. Juni

- [ ] Soft-Launch mit Slack-Announcement
- [ ] Smoke-Test Spiel 1: Mexiko vs. tbd am 11. Juni

### Post-Launch v2 · ab 15. Juni

- [ ] Private Mini-Ligen (Invite-Code) zusätzlich zu Abteilungen
- [ ] Achievements / Badges
- [ ] Slack-Recap-Bot (täglicher Top-3-Post)
- [ ] `/tv` Office-Display-Modus (kein Login, Auto-Refresh)
- [ ] PDF-Turnier-Zeugnis am Ende

## 3. Datenmodell (Postgres + RLS)

`users`, `teams`, `matches`, `match_events`, `tips`, `bonus_tips`, `tournament_tips`, `scores`, `rankings_daily`, `leagues`, `league_members`, `achievements`, `audit_log`

**RLS-Kernregeln:**
- Eigene Tipps immer lesbar
- Fremde Tipps erst nach `matches.kickoff_utc`
- Admin-Rolle hat Vollzugriff, jede Mutation landet in `audit_log`
- Bonus-/Turnier-Tipps haben eigene Deadline-Locks

## 4. Scoring (Kurzform)

| Treffer | Punkte |
|---|---|
| Exakter Endstand | 6 |
| Tordifferenz korrekt | 4 |
| Tendenz korrekt | 2 |
| Daneben | 0 |
| KO-Phase | ×1,5 ab Achtelfinale, ×2 ab Halbfinale |
| Joker aktiv | ×2 (max. 3x im Turnier) |
| Turnier-Tipp Weltmeister | 15 |
| Turnier-Tipp Vize / Halbfinalist | 6 / 3 |
| Bonus Torschütze / BTTS | +3 / +1 |

**Tiebreaker:** exakte Tipps → Tendenz-Tipps → Anmeldedatum.

## 5. Risiken (Top 5)

1. **Scope-Creep** → MVP-Cut konsequent durchziehen
2. **API-Ausfall** → Multi-Provider-Adapter + Admin-Manual-Override
3. **Late-Tip-Manipulation** → Server-Lock per RLS, nicht Client-UI
4. **Free-Tier-Limits** → adaptive Polling-Frequenz (häufig nur während Spielen)
5. **DSGVO** → EU-Region, Freiwilligkeit, AV mit DSB klären

## 6. Definition of Done (MVP)

- Login per Magic-Link funktioniert nur mit `@immomio.de`
- 104 Spiele importiert, Tipp-Eingabe und Lock funktionieren
- Scoring läuft automatisch nach Spielende, manueller Override existiert
- Live-Tabelle aktualisiert sich ohne Page-Reload
- Mobile UX ist auf iOS Safari + Android Chrome geprüft
- Datenschutz-Seite ist verlinkt, EU-Region ist nachweislich aktiv
- Sentry erhält Errors, Logs sind in Supabase einsehbar
