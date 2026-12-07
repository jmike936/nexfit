-- Regression tests for monthly/quarterly assessment cadence near month ends.
-- Runs after all migrations against the disposable PostgreSQL database.
begin;

insert into auth.users(id,email)
values ('53000000-0000-4000-8000-000000000001','assessment-recurrence@nexfit.test');

set role authenticated;
set request.jwt.claim.sub = '53000000-0000-4000-8000-000000000001';

insert into public.athlete_assessment_schedules(id,athlete_id,scheduled_for,cadence,status,created_by)
values
 ('53000000-0000-4000-8000-000000000011','53000000-0000-4000-8000-000000000001','2026-01-31','monthly','scheduled','53000000-0000-4000-8000-000000000001'),
 ('53000000-0000-4000-8000-000000000021','53000000-0000-4000-8000-000000000001','2026-01-31','quarterly','scheduled','53000000-0000-4000-8000-000000000001');

do $$
declare
  v_result jsonb;
  v_next_id uuid;
  v_anchor smallint;
begin
  v_result := public.nexfit_complete_assessment_schedule('53000000-0000-4000-8000-000000000011');
  if v_result->>'next_scheduled_for' <> '2026-02-28' then
    raise exception 'Monthly recurrence should clamp Jan 31 to Feb 28; got %', v_result->>'next_scheduled_for';
  end if;
  v_next_id := (v_result->>'next_schedule_id')::uuid;

  select recurrence_anchor_day into v_anchor
    from public.athlete_assessment_schedules where id=v_next_id;
  if v_anchor <> 31 then
    raise exception 'Monthly recurrence lost original anchor day; got %', v_anchor;
  end if;

  v_result := public.nexfit_complete_assessment_schedule(v_next_id);
  if v_result->>'next_scheduled_for' <> '2026-03-31' then
    raise exception 'Monthly recurrence drifted after February; expected Mar 31, got %', v_result->>'next_scheduled_for';
  end if;

  v_result := public.nexfit_complete_assessment_schedule('53000000-0000-4000-8000-000000000021');
  if v_result->>'next_scheduled_for' <> '2026-04-30' then
    raise exception 'Quarterly recurrence should clamp Jan 31 to Apr 30; got %', v_result->>'next_scheduled_for';
  end if;
  v_next_id := (v_result->>'next_schedule_id')::uuid;

  v_result := public.nexfit_complete_assessment_schedule(v_next_id);
  if v_result->>'next_scheduled_for' <> '2026-07-31' then
    raise exception 'Quarterly recurrence drifted after April; expected Jul 31, got %', v_result->>'next_scheduled_for';
  end if;
end
$$;

reset role;
rollback;
