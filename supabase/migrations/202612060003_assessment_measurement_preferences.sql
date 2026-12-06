create table if not exists public.athlete_measurement_preferences (
  athlete_id uuid primary key references auth.users(id) on delete cascade,
  enabled_metric_keys text[] not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint athlete_measurement_preferences_keys_count check (cardinality(enabled_metric_keys) between 1 and 32),
  constraint athlete_measurement_preferences_keys_allowed check (
    enabled_metric_keys <@ array['body_mass', 'body_fat_percent', 'skinfold_biceps', 'skinfold_iliac_crest', 'skinfold_supraspinale', 'skinfold_medial_calf', 'skinfold_triceps', 'skinfold_subscapular', 'skinfold_chest', 'skinfold_midaxillary', 'skinfold_suprailiac', 'skinfold_abdominal', 'skinfold_thigh', 'waist', 'abdomen', 'hip', 'chest', 'arm_left', 'arm_right', 'forearm_left', 'forearm_right', 'thigh_left', 'thigh_right', 'calf_left', 'calf_right']::text[]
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
