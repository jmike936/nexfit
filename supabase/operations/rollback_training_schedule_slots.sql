-- Manual rollback for 20261207120000_training_schedule_slots.sql.
-- Run only after the application has stopped reading/writing schedule slots and any
-- dependent objects have been removed. This script intentionally fails if another
-- object still depends on one of the candidate keys.
begin;

drop table if exists public.training_schedule_slots;
drop function if exists public.nexfit_touch_training_schedule_slot();

alter table public.training_subworkouts
  drop constraint if exists training_subworkouts_id_version_id_key;
alter table public.training_program_versions
  drop constraint if exists training_program_versions_id_program_id_key;
alter table public.training_programs
  drop constraint if exists training_programs_id_athlete_id_key;

commit;
