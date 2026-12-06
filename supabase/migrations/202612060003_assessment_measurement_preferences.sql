create table if not exists public.athlete_measurement_preferences (
  athlete_id uuid primary key references auth.users(id) on delete cascade,
  enabled_metric_keys text[] not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint athlete_measurement_preferences_keys_count check (cardinality(enabled_metric_keys) between 1 and 32),
  constraint athlete_measurement_preferences_keys_unique check (
    cardinality(enabled_metric_keys) = cardinality(array(select distinct unnest(enabled_metric_keys)))
  )
);

alter table public.athlete_measurement_preferences enable row level security;

drop policy if exists athlete_measurement_preferences_select_owner on public.athlete_measurement_preferences;
create policy athlete_measurement_preferences_select_owner
  on public.athlete_measurement_preferences for select to authenticated
  using ((select auth.uid()) = athlete_id);

drop policy if exists athlete_measurement_preferences_insert_owner on public.athlete_measurement_preferences;
create policy athlete_measurement_preferences_insert_owner
  on public.athlete_measurement_preferences for insert to authenticated
  with check ((select auth.uid()) = athlete_id);

drop policy if exists athlete_measurement_preferences_update_owner on public.athlete_measurement_preferences;
create policy athlete_measurement_preferences_update_owner
  on public.athlete_measurement_preferences for update to authenticated
  using ((select auth.uid()) = athlete_id)
  with check ((select auth.uid()) = athlete_id);

grant select, insert, update on public.athlete_measurement_preferences to authenticated;

create or replace function public.nexfit_set_athlete_measurement_preferences_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists athlete_measurement_preferences_updated_at on public.athlete_measurement_preferences;
create trigger athlete_measurement_preferences_updated_at
before update on public.athlete_measurement_preferences
for each row execute function public.nexfit_set_athlete_measurement_preferences_updated_at();
