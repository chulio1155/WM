-- =====================================================================
-- 0003_rls_policies.sql
-- Row-Level-Security: konsequent default-deny, Policies explizit pro Tabelle.
-- Kernregel: Fremde Tipps sind erst nach kickoff_utc sichtbar (server-seitig erzwungen).
-- =====================================================================

-- ---------- RLS aktivieren ----------
alter table public.profiles            enable row level security;
alter table public.teams               enable row level security;
alter table public.matches             enable row level security;
alter table public.match_events        enable row level security;
alter table public.tips                enable row level security;
alter table public.bonus_tips          enable row level security;
alter table public.tournament_tips     enable row level security;
alter table public.scores              enable row level security;
alter table public.achievements        enable row level security;
alter table public.leagues             enable row level security;
alter table public.league_members      enable row level security;
alter table public.audit_log           enable row level security;
alter table public.tournament_settings enable row level security;

-- ---------- PROFILES ----------
drop policy if exists profiles_select_all  on public.profiles;
drop policy if exists profiles_insert_self on public.profiles;
drop policy if exists profiles_update_self on public.profiles;
drop policy if exists profiles_update_admin on public.profiles;

-- Alle eingeloggten User dürfen Profile lesen (für Ranking-Anzeige).
create policy profiles_select_all
  on public.profiles for select
  to authenticated
  using (true);

-- Eigene Zeile anlegen (Onboarding). Department darf gesetzt werden, role nicht.
create policy profiles_insert_self
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid() and role = 'user');

-- Eigenes Profil ändern – aber NICHT department (Lock) und NICHT role.
create policy profiles_update_self
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select role from public.profiles where id = auth.uid())
    and (
      department_locked = false
      or department = (select department from public.profiles where id = auth.uid())
    )
  );

-- Admin darf alles ändern.
create policy profiles_update_admin
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- TEAMS ----------
drop policy if exists teams_select_all  on public.teams;
drop policy if exists teams_write_admin on public.teams;

create policy teams_select_all
  on public.teams for select
  to authenticated
  using (true);

create policy teams_write_admin
  on public.teams for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- MATCHES ----------
drop policy if exists matches_select_all  on public.matches;
drop policy if exists matches_write_admin on public.matches;

create policy matches_select_all
  on public.matches for select
  to authenticated
  using (true);

create policy matches_write_admin
  on public.matches for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- MATCH EVENTS ----------
drop policy if exists match_events_select_after_kickoff on public.match_events;
drop policy if exists match_events_write_admin          on public.match_events;

create policy match_events_select_after_kickoff
  on public.match_events for select
  to authenticated
  using (
    exists (
      select 1 from public.matches m
      where m.id = match_events.match_id
        and m.kickoff_utc <= now()
    )
  );

create policy match_events_write_admin
  on public.match_events for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- TIPS ----------
-- Eigene Tipps immer sichtbar; fremde nur nach Anpfiff.
drop policy if exists tips_select_own_or_after_kickoff on public.tips;
drop policy if exists tips_insert_self_before_lock     on public.tips;
drop policy if exists tips_update_self_before_lock     on public.tips;
drop policy if exists tips_delete_admin                on public.tips;

create policy tips_select_own_or_after_kickoff
  on public.tips for select
  to authenticated
  using (
    user_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.matches m
      where m.id = tips.match_id
        and m.kickoff_utc <= now()
    )
  );

-- 1-Minute-Lock vor Anpfiff (server-seitig erzwingen).
create policy tips_insert_self_before_lock
  on public.tips for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.matches m
      where m.id = tips.match_id
        and m.kickoff_utc > now() + interval '1 minute'
        and m.status = 'scheduled'
    )
  );

create policy tips_update_self_before_lock
  on public.tips for update
  to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.matches m
      where m.id = tips.match_id
        and m.kickoff_utc > now() + interval '1 minute'
        and m.status = 'scheduled'
    )
  );

create policy tips_delete_admin
  on public.tips for delete
  to authenticated
  using (public.is_admin());

-- ---------- BONUS TIPS ----------
drop policy if exists bonus_tips_select on public.bonus_tips;
drop policy if exists bonus_tips_write_self_before_lock on public.bonus_tips;

create policy bonus_tips_select
  on public.bonus_tips for select
  to authenticated
  using (
    user_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.matches m
      where m.id = bonus_tips.match_id and m.kickoff_utc <= now()
    )
  );

create policy bonus_tips_write_self_before_lock
  on public.bonus_tips for all
  to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.matches m
      where m.id = bonus_tips.match_id
        and m.kickoff_utc > now() + interval '1 minute'
    )
  );

-- ---------- TOURNAMENT TIPS ----------
drop policy if exists tournament_tips_select on public.tournament_tips;
drop policy if exists tournament_tips_write_self_before_deadline on public.tournament_tips;

create policy tournament_tips_select
  on public.tournament_tips for select
  to authenticated
  using (
    user_id = auth.uid()
    or public.is_admin()
    or (
      select tournament_tip_deadline from public.tournament_settings where id = 1
    ) <= now()
  );

create policy tournament_tips_write_self_before_deadline
  on public.tournament_tips for all
  to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (
      select tournament_tip_deadline from public.tournament_settings where id = 1
    ) > now()
  );

-- ---------- SCORES (read-only für User, geschrieben vom Cron mit service_role) ----------
drop policy if exists scores_select_all on public.scores;

create policy scores_select_all
  on public.scores for select
  to authenticated
  using (true);

-- Kein insert/update/delete-Policy für authenticated → nur service_role kann schreiben.

-- ---------- ACHIEVEMENTS ----------
drop policy if exists achievements_select_all on public.achievements;
create policy achievements_select_all
  on public.achievements for select
  to authenticated
  using (true);

-- ---------- LEAGUES & MEMBERS ----------
drop policy if exists leagues_select_members      on public.leagues;
drop policy if exists leagues_insert_self         on public.leagues;
drop policy if exists leagues_update_owner_admin  on public.leagues;
drop policy if exists league_members_select       on public.league_members;
drop policy if exists league_members_insert_self  on public.league_members;
drop policy if exists league_members_delete_self  on public.league_members;

create policy leagues_select_members
  on public.leagues for select
  to authenticated
  using (
    owner_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.league_members lm
      where lm.league_id = leagues.id and lm.user_id = auth.uid()
    )
  );

create policy leagues_insert_self
  on public.leagues for insert
  to authenticated
  with check (owner_id = auth.uid());

create policy leagues_update_owner_admin
  on public.leagues for update
  to authenticated
  using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());

create policy league_members_select
  on public.league_members for select
  to authenticated
  using (
    user_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.league_members lm
      where lm.league_id = league_members.league_id and lm.user_id = auth.uid()
    )
  );

create policy league_members_insert_self
  on public.league_members for insert
  to authenticated
  with check (user_id = auth.uid());

create policy league_members_delete_self
  on public.league_members for delete
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- ---------- AUDIT LOG ----------
drop policy if exists audit_log_select_admin on public.audit_log;
drop policy if exists audit_log_insert_admin on public.audit_log;

create policy audit_log_select_admin
  on public.audit_log for select
  to authenticated
  using (public.is_admin());

create policy audit_log_insert_admin
  on public.audit_log for insert
  to authenticated
  with check (public.is_admin() and actor_id = auth.uid());

-- ---------- TOURNAMENT SETTINGS ----------
drop policy if exists settings_select_all   on public.tournament_settings;
drop policy if exists settings_update_admin on public.tournament_settings;

create policy settings_select_all
  on public.tournament_settings for select
  to authenticated
  using (true);

create policy settings_update_admin
  on public.tournament_settings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
