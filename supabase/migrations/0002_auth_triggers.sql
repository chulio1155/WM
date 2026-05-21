-- =====================================================================
-- 0002_auth_triggers.sql
-- Domain-Whitelist @immomio.de + automatische Profil-Anlage.
--
-- Konzept:
--  - Wir blocken Signups mit fremden Domains direkt im before-insert-Trigger auf auth.users.
--  - Beim Login per Magic-Link wird der User in auth.users angelegt; wir legen DIREKT
--    keine profile-Row an, weil das Pflichtfeld "department" eine User-Eingabe braucht.
--    Stattdessen muss der Client nach dem ersten Login das Onboarding ausfüllen.
-- =====================================================================

-- ---------- Allowed-Domain im Setting hinterlegen ----------
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'tournament_settings'
      and column_name = 'allowed_email_domain'
  ) then
    alter table public.tournament_settings
      add column allowed_email_domain text not null default 'immomio.de';
  end if;
end$$;

-- ---------- Trigger-Funktion: Domain-Whitelist ----------
create or replace function public.enforce_email_domain()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  allowed text;
begin
  select allowed_email_domain into allowed from public.tournament_settings where id = 1;
  if allowed is null then
    allowed := 'immomio.de';
  end if;

  if new.email is null or lower(split_part(new.email, '@', 2)) <> lower(allowed) then
    raise exception 'EMAIL_DOMAIN_NOT_ALLOWED: Nur @% E-Mail-Adressen sind zugelassen.', allowed
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- ---------- Trigger auf auth.users ----------
drop trigger if exists enforce_email_domain_on_users on auth.users;
create trigger enforce_email_domain_on_users
before insert on auth.users
for each row execute function public.enforce_email_domain();

-- ---------- Helper-View für RLS-Tests: ist aktuell eingeloggter User Admin? ----------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role = 'admin' from public.profiles where id = auth.uid()),
    false
  );
$$;
