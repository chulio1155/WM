-- =====================================================================
-- 0001_init_schema.sql
-- Immomio WM-Tippspiel 2026 – Basis-Schema
-- Idempotent gestaltet, damit der Re-Run im SQL-Editor sicher ist.
-- =====================================================================

-- ---------- Extensions ----------
create extension if not exists "pgcrypto";

-- ---------- ENUMs ----------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'department') then
    create type public.department as enum ('dev', 'sales', 'cs', 'marketing', 'leadership');
  end if;
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('user', 'admin');
  end if;
  if not exists (select 1 from pg_type where typname = 'match_stage') then
    create type public.match_stage as enum ('group', 'r16', 'qf', 'sf', 'third', 'final');
  end if;
  if not exists (select 1 from pg_type where typname = 'match_status') then
    create type public.match_status as enum ('scheduled', 'live', 'finished', 'postponed', 'cancelled');
  end if;
  if not exists (select 1 from pg_type where typname = 'match_event_type') then
    create type public.match_event_type as enum ('goal', 'own_goal', 'penalty', 'yellow', 'red', 'sub');
  end if;
  if not exists (select 1 from pg_type where typname = 'bonus_tip_kind') then
    create type public.bonus_tip_kind as enum ('first_scorer', 'btts', 'over_2_5', 'cards_over', 'penalty');
  end if;
end$$;

-- ---------- Helper: updated_at trigger fn ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Profiles (extends auth.users) ----------
create table if not exists public.profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  display_name        text not null,
  avatar_url          text,
  department          public.department not null,
  department_locked   boolean not null default true,
  champion_team_id    uuid,
  role                public.user_role not null default 'user',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists profiles_department_idx on public.profiles(department);

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- ---------- Teams ----------
create table if not exists public.teams (
  id              uuid primary key default gen_random_uuid(),
  external_id     text unique,                  -- z.B. API-Football team id
  name            text not null,
  short_name      text not null,
  flag_url        text,
  group_name      text,                         -- 'A', 'B', ... (null bei Knockout-Eintrag)
  created_at      timestamptz not null default now()
);

alter table public.profiles
  drop constraint if exists profiles_champion_team_fk;
alter table public.profiles
  add constraint profiles_champion_team_fk
  foreign key (champion_team_id) references public.teams(id) on delete set null;

-- ---------- Matches ----------
create table if not exists public.matches (
  id                  uuid primary key default gen_random_uuid(),
  external_id         text unique not null,     -- API-Football fixture id
  kickoff_utc         timestamptz not null,
  stage               public.match_stage not null,
  group_name          text,
  home_team_id        uuid references public.teams(id) on delete restrict,
  away_team_id        uuid references public.teams(id) on delete restrict,
  home_team_label     text,                     -- Platzhalter wie "Sieger A1" wenn Teams noch nicht feststehen
  away_team_label     text,
  home_score          integer,
  away_score          integer,
  status              public.match_status not null default 'scheduled',
  is_finalized        boolean not null default false,
  finalized_at        timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists matches_kickoff_idx on public.matches(kickoff_utc);
create index if not exists matches_status_idx on public.matches(status);

drop trigger if exists matches_updated_at on public.matches;
create trigger matches_updated_at
before update on public.matches
for each row execute function public.set_updated_at();

-- ---------- Match events (Tore, Karten, ...) ----------
create table if not exists public.match_events (
  id              uuid primary key default gen_random_uuid(),
  match_id        uuid not null references public.matches(id) on delete cascade,
  type            public.match_event_type not null,
  minute          integer,
  player_name     text,
  team_id         uuid references public.teams(id),
  raw             jsonb,
  created_at      timestamptz not null default now()
);
create index if not exists match_events_match_idx on public.match_events(match_id);

-- ---------- Tips (Haupttipp pro User+Match) ----------
create table if not exists public.tips (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  match_id        uuid not null references public.matches(id) on delete cascade,
  home_pred       integer not null check (home_pred between 0 and 30),
  away_pred       integer not null check (away_pred between 0 and 30),
  joker_active    boolean not null default false,
  submitted_at    timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (user_id, match_id)
);
create index if not exists tips_match_idx on public.tips(match_id);
create index if not exists tips_user_idx on public.tips(user_id);

drop trigger if exists tips_updated_at on public.tips;
create trigger tips_updated_at
before update on public.tips
for each row execute function public.set_updated_at();

-- ---------- Bonus-Tipps pro Spiel (optional, je nach Match aktivierbar) ----------
create table if not exists public.bonus_tips (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  match_id        uuid not null references public.matches(id) on delete cascade,
  kind            public.bonus_tip_kind not null,
  value           text not null,
  submitted_at    timestamptz not null default now(),
  unique (user_id, match_id, kind)
);
create index if not exists bonus_tips_match_idx on public.bonus_tips(match_id);

-- ---------- Turnier-Tipps (vor Spiel 1 fix) ----------
create table if not exists public.tournament_tips (
  user_id           uuid primary key references auth.users(id) on delete cascade,
  champion_team_id  uuid references public.teams(id),
  finalist_team_id  uuid references public.teams(id),
  top_scorer_name   text,
  locked_at         timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
drop trigger if exists tournament_tips_updated_at on public.tournament_tips;
create trigger tournament_tips_updated_at
before update on public.tournament_tips
for each row execute function public.set_updated_at();

-- ---------- Scores (denormalisiert für Performance) ----------
create table if not exists public.scores (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users(id) on delete cascade,
  match_id          uuid not null references public.matches(id) on delete cascade,
  points_main       integer not null default 0,
  points_bonus      integer not null default 0,
  joker_applied     boolean not null default false,
  calculated_at     timestamptz not null default now(),
  unique (user_id, match_id)
);
create index if not exists scores_user_idx on public.scores(user_id);
create index if not exists scores_match_idx on public.scores(match_id);

-- ---------- Achievements ----------
create table if not exists public.achievements (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  kind            text not null,
  match_id        uuid references public.matches(id) on delete set null,
  earned_at       timestamptz not null default now(),
  unique (user_id, kind, match_id)
);

-- ---------- Mini-Ligen (Post-Launch v2, Tabellen schon mit anlegen) ----------
create table if not exists public.leagues (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  owner_id        uuid not null references auth.users(id) on delete cascade,
  invite_code     text unique not null,
  created_at      timestamptz not null default now()
);

create table if not exists public.league_members (
  league_id       uuid not null references public.leagues(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,
  joined_at       timestamptz not null default now(),
  primary key (league_id, user_id)
);

-- ---------- Audit-Log für Admin-Aktionen ----------
create table if not exists public.audit_log (
  id              uuid primary key default gen_random_uuid(),
  actor_id        uuid references auth.users(id) on delete set null,
  action          text not null,
  target_table    text,
  target_id       uuid,
  payload         jsonb,
  created_at      timestamptz not null default now()
);
create index if not exists audit_log_created_idx on public.audit_log(created_at desc);

-- ---------- Tournament-Settings (Singleton-Row) ----------
create table if not exists public.tournament_settings (
  id                      smallint primary key default 1 check (id = 1),
  name                    text not null default 'WM 2026',
  start_at                timestamptz not null default '2026-06-11 18:00:00+00',
  tournament_tip_deadline timestamptz not null default '2026-06-11 18:00:00+00',
  scoring_exact           integer not null default 6,
  scoring_diff            integer not null default 4,
  scoring_tendency        integer not null default 2,
  ko_multiplier_r16       numeric not null default 1.5,
  ko_multiplier_qf        numeric not null default 1.5,
  ko_multiplier_sf        numeric not null default 2.0,
  ko_multiplier_final     numeric not null default 2.0,
  joker_max               integer not null default 3,
  banner_text             text,
  updated_at              timestamptz not null default now()
);

insert into public.tournament_settings (id) values (1)
on conflict (id) do nothing;

drop trigger if exists tournament_settings_updated_at on public.tournament_settings;
create trigger tournament_settings_updated_at
before update on public.tournament_settings
for each row execute function public.set_updated_at();
