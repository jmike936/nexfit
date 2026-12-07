-- Store optional per-repetition VBT observations atomically with the workout set.
-- Existing set logs remain untouched and inherit the existing history RLS policies.
alter table public.training_set_logs
  add column if not exists velocity_reps jsonb,
  add column if not exists velocity_source text;

-- The existing RLS policies continue to decide which athlete-owned rows are accessible.
grant select, insert, update, delete on public.training_set_logs to authenticated;

do $$
begin
  if not exists (select 1 from pg_constraint where conrelid='public.training_set_logs'::regclass and conname='training_set_logs_velocity_payload_valid') then
    alter table public.training_set_logs
      add constraint training_set_logs_velocity_payload_valid
      check (
        case
          when velocity_reps is null then velocity_source is null
          when jsonb_typeof(velocity_reps) <> 'array' then false
          when jsonb_array_length(velocity_reps) = 0 then velocity_source is null
          else jsonb_array_length(velocity_reps) <= 50
            and velocity_source in ('manual','bluetooth','camera')
        end
      );
  end if;
end
$$;

comment on column public.training_set_logs.velocity_reps is
  'Optional VBT observations: JSON array of rep_number, mean_velocity_mps and nullable peak_velocity_mps.';
comment on column public.training_set_logs.velocity_source is
  'Origin of velocity observations: manual, bluetooth or camera; null when no observations exist.';
