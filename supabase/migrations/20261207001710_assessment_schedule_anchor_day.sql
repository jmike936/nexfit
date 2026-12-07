-- Preserve the original day-of-month across monthly and quarterly assessment cycles.
-- Example: Jan 31 -> Feb 28 -> Mar 31 (not Mar 28).

alter table public.athlete_assessment_schedules
  add column if not exists recurrence_anchor_day smallint;

update public.athlete_assessment_schedules
   set recurrence_anchor_day = extract(day from scheduled_for)::smallint
 where recurrence_anchor_day is null;

alter table public.athlete_assessment_schedules
  alter column recurrence_anchor_day set not null;

-- The table is RLS-protected; authenticated clients also need SQL privileges
-- for the owner-scoped policies to authorize schedule CRUD operations.
grant select, insert, update, delete on public.athlete_assessment_schedules to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conrelid = 'public.athlete_assessment_schedules'::regclass
       and conname = 'athlete_assessment_schedules_anchor_day_valid'
  ) then
    alter table public.athlete_assessment_schedules
      add constraint athlete_assessment_schedules_anchor_day_valid
      check (recurrence_anchor_day between 1 and 31);
  end if;
end
$$;

create or replace function public.nexfit_set_assessment_schedule_anchor_day()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.recurrence_anchor_day is null then
    new.recurrence_anchor_day := extract(day from new.scheduled_for)::smallint;
  end if;
  return new;
end;
$$;

drop trigger if exists nexfit_assessment_schedule_anchor_day on public.athlete_assessment_schedules;
create trigger nexfit_assessment_schedule_anchor_day
before insert on public.athlete_assessment_schedules
for each row execute function public.nexfit_set_assessment_schedule_anchor_day();

create or replace function public.nexfit_complete_assessment_schedule(p_schedule_id uuid)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_schedule public.athlete_assessment_schedules%rowtype;
  v_next_date date;
  v_next_month date;
  v_month_count integer;
  v_last_day integer;
  v_next_id uuid;
begin
  select schedule.*
    into v_schedule
    from public.athlete_assessment_schedules as schedule
   where schedule.id = p_schedule_id
     and schedule.athlete_id = (select auth.uid())
     and schedule.status = 'scheduled'
   for update;

  if not found then
    raise exception 'Agendamento não encontrado ou já finalizado.' using errcode = 'P0002';
  end if;

  update public.athlete_assessment_schedules
     set status = 'completed'
   where id = v_schedule.id;

  if v_schedule.cadence = 'monthly' then
    v_month_count := 1;
  elsif v_schedule.cadence = 'quarterly' then
    v_month_count := 3;
  end if;

  if v_month_count is not null then
    v_next_month := (
      date_trunc('month', v_schedule.scheduled_for::timestamp)
      + make_interval(months => v_month_count)
    )::date;
    v_last_day := extract(day from (v_next_month + interval '1 month - 1 day'))::integer;
    v_next_date := v_next_month + (least(v_schedule.recurrence_anchor_day, v_last_day) - 1);
  end if;

  if v_next_date is not null then
    insert into public.athlete_assessment_schedules
      (athlete_id, scheduled_for, cadence, status, notes, created_by, recurrence_anchor_day)
    values
      (v_schedule.athlete_id, v_next_date, v_schedule.cadence, 'scheduled',
       v_schedule.notes, (select auth.uid()), v_schedule.recurrence_anchor_day)
    returning id into v_next_id;
  end if;

  return jsonb_build_object(
    'completed_schedule_id', v_schedule.id,
    'next_schedule_id', v_next_id,
    'next_scheduled_for', v_next_date
  );
end;
$$;

revoke all on function public.nexfit_set_assessment_schedule_anchor_day() from public;
revoke all on function public.nexfit_complete_assessment_schedule(uuid) from public;
grant execute on function public.nexfit_complete_assessment_schedule(uuid) to authenticated;
