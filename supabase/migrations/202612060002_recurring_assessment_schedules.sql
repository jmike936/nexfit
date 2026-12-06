-- Gera a próxima data quando um agendamento recorrente é concluído.
create or replace function public.nexfit_complete_assessment_schedule(p_schedule_id uuid)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_schedule public.athlete_assessment_schedules%rowtype;
  v_next_date date;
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
    v_next_date := (v_schedule.scheduled_for + interval '1 month')::date;
  elsif v_schedule.cadence = 'quarterly' then
    v_next_date := (v_schedule.scheduled_for + interval '3 months')::date;
  end if;

  if v_next_date is not null then
    insert into public.athlete_assessment_schedules
      (athlete_id, scheduled_for, cadence, status, notes, created_by)
    values
      (v_schedule.athlete_id, v_next_date, v_schedule.cadence, 'scheduled', v_schedule.notes, (select auth.uid()))
    returning id into v_next_id;
  end if;

  return jsonb_build_object(
    'completed_schedule_id', v_schedule.id,
    'next_schedule_id', v_next_id,
    'next_scheduled_for', v_next_date
  );
end;
$$;

revoke all on function public.nexfit_complete_assessment_schedule(uuid) from public;
grant execute on function public.nexfit_complete_assessment_schedule(uuid) to authenticated;
