-- Guarded full rollback for the weekly schedule schema.
-- This is intentionally destructive and refuses to run after any athlete data exists.
begin;

do $rollback_guard$
begin
  if to_regclass('public.training_schedule_slots') is not null
     and exists(select 1 from public.training_schedule_slots limit 1) then
    raise exception 'Rollback aborted: training_schedule_slots contains data. Export/archive it first or use the data-preserving disable script.';
  end if;
  if to_regclass('public.athlete_time_zone_preferences') is not null
     and exists(select 1 from public.athlete_time_zone_preferences limit 1) then
    raise exception 'Rollback aborted: athlete_time_zone_preferences contains data. Export/archive it first or use the data-preserving disable script.';
  end if;
end
$rollback_guard$;

drop table if exists public.training_schedule_slots;
drop table if exists public.athlete_time_zone_preferences;

drop function if exists public.nexfit_guard_training_schedule_slot_change();
drop function if exists public.nexfit_touch_training_schedule_slot();
drop function if exists public.nexfit_validate_athlete_time_zone();

-- These candidate keys were added solely for the schedule composite foreign keys.
-- PostgreSQL will fail safely if another object has since started depending on them.
alter table public.training_subworkouts
  drop constraint if exists training_subworkouts_id_version_id_key;
alter table public.training_program_versions
  drop constraint if exists training_program_versions_id_program_id_key;
alter table public.training_programs
  drop constraint if exists training_programs_id_athlete_id_key;

commit;
