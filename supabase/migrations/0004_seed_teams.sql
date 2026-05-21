-- =====================================================================
-- 0004_seed_teams.sql
-- Seed der wahrscheinlichsten WM-2026-Teilnehmer (Stand: Qualifikation läuft).
-- Wird beim Import via Football-API mit external_id verknüpft.
-- Idempotent: kein Re-Insert bei vorhandener (name)-Zeile.
-- =====================================================================

insert into public.teams (name, short_name, flag_url, group_name) values
  ('Argentinien',    'ARG', null, null),
  ('Brasilien',      'BRA', null, null),
  ('Frankreich',     'FRA', null, null),
  ('Deutschland',    'GER', null, null),
  ('Spanien',        'ESP', null, null),
  ('England',        'ENG', null, null),
  ('Portugal',       'POR', null, null),
  ('Niederlande',    'NED', null, null),
  ('Belgien',        'BEL', null, null),
  ('Italien',        'ITA', null, null),
  ('Kroatien',       'CRO', null, null),
  ('Schweiz',        'SUI', null, null),
  ('Dänemark',       'DEN', null, null),
  ('Polen',          'POL', null, null),
  ('Österreich',     'AUT', null, null),
  ('USA',            'USA', null, null),
  ('Kanada',         'CAN', null, null),
  ('Mexiko',         'MEX', null, null),
  ('Uruguay',        'URU', null, null),
  ('Kolumbien',      'COL', null, null),
  ('Ecuador',        'ECU', null, null),
  ('Japan',          'JPN', null, null),
  ('Südkorea',       'KOR', null, null),
  ('Australien',     'AUS', null, null),
  ('Iran',           'IRN', null, null),
  ('Marokko',        'MAR', null, null),
  ('Senegal',        'SEN', null, null),
  ('Tunesien',       'TUN', null, null),
  ('Ägypten',        'EGY', null, null),
  ('Nigeria',        'NGA', null, null),
  ('Ghana',          'GHA', null, null),
  ('Algerien',       'ALG', null, null)
on conflict do nothing;
