-- NEXFIT: explicit IANA time-zone preference for local schedule dates.
-- No default is inferred: adherence remains unavailable until the athlete saves a zone.
begin;

create table if not exists public.athlete_time_zone_preferences (
  athlete_id uuid primary key references auth.users(id) on delete cascade,
  time_zone text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint athlete_time_zone_preferences_nonblank
    check (length(btrim(time_zone)) between 1 and 64)
);

comment on table public.athlete_time_zone_preferences is
  'IANA time zone selected by the athlete to interpret planned dates and completed session timestamps.';
comment on column public.athlete_time_zone_preferences.time_zone is
  'IANA time zone name, validated against pg_timezone_names. No guessed default is stored.';

create or replace function public.nexfit_validate_athlete_time_zone()
returns trigger
language plpgsql
set search_path = pg_catalog
as $timezone_validation$
begin
  if not exists (
    select 1 from pg_timezone_names where name = new.time_zone
  ) then
    raise exception 'Fuso horário IANA inválido.';
  end if;
  new.updated_at := pg_catalog.now();
  return new;
end
$timezone_validation$;
revoke all on function public.nexfit_validate_athlete_time_zone() from public, anon, authenticated, service_role;

drop trigger if exists athlete_time_zone_preferences_validate on public.athlete_time_zone_preferences;
create trigger athlete_time_zone_preferences_validate
before insert or update on public.athlete_time_zone_preferences
for each row execute function public.nexfit_validate_athlete_time_zone();

alter table public.athlete_time_zone_preferences enable row level security;

drop policy if exists athlete_time_zone_preferences_read on public.athlete_time_zone_preferences;
create policy athlete_time_zone_preferences_read
on public.athlete_time_zone_preferences for select to authenticated
using (
  athlete_id = (select auth.uid())
  or exists (
    select 1 from public.athlete_professional_access link
    where link.athlete_id = athlete_time_zone_preferences.athlete_id
      and link.professional_id = (select auth.uid())
      and link.status = 'active'
      and link.can_view_history
  )
);

drop policy if exists athlete_time_zone_preferences_insert_owner on public.athlete_time_zone_preferences;
create policy athlete_time_zone_preferences_insert_owner
on public.athlete_time_zone_preferences for insert to authenticated
with check (athlete_id = (select auth.uid()));

drop policy if exists athlete_time_zone_preferences_update_owner on public.athlete_time_zone_preferences;
create policy athlete_time_zone_preferences_update_owner
on public.athlete_time_zone_preferences for update to authenticated
using (athlete_id = (select auth.uid()))
with check (athlete_id = (select auth.uid()));

revoke all on public.athlete_time_zone_preferences from public, anon, authenticated;
grant select, insert, update (time_zone) on public.athlete_time_zone_preferences to authenticated;
grant all on public.athlete_time_zone_preferences to service_role;

commit;
