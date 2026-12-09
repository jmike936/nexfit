-- Persistent schedule slot integrity and RLS isolation.
-- Runs only against the disposable PostgreSQL database in GitHub Actions.
begin;

insert into auth.users(id,email) values
 ('20000000-0000-4000-8000-000000000001','schedule-athlete-a@example.test'),
 ('20000000-0000-4000-8000-000000000002','schedule-athlete-b@example.test'),
 ('20000000-0000-4000-8000-000000000003','schedule-trainer-view@example.test'),
 ('20000000-0000-4000-8000-000000000004','schedule-trainer-manage@example.test'),
 ('20000000-0000-4000-8000-000000000005','schedule-trainer-none@example.test'),
 ('20000000-0000-4000-8000-000000000006','schedule-trainer-full@example.test');

insert into public.athlete_professional_access
 (athlete_id,professional_id,can_view_history,can_manage_programs,status)
values
 ('20000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000003',true,false,'active'),
 ('20000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000004',false,true,'active'),
 ('20000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000006',true,true,'active');

insert into public.athlete_time_zone_preferences(athlete_id,time_zone) values
 ('20000000-0000-4000-8000-000000000001','America/Fortaleza'),
 ('20000000-0000-4000-8000-000000000002','America/Sao_Paulo');

insert into public.training_programs(id,athlete_id,created_by,title,status) values
 ('a2000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','Agenda A','active'),
 ('a2000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000002','Agenda B','active');

insert into public.training_program_versions(id,program_id,version_number,created_by,status) values
 ('c2000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001',1,'20000000-0000-4000-8000-000000000001','active'),
 ('c2000000-0000-4000-8000-000000000002','a2000000-0000-4000-8000-000000000002',1,'20000000-0000-4000-8000-000000000002','active');

insert into public.training_subworkouts(id,version_id,title,position) values
 ('d2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','Treino A',1),
 ('d2000000-0000-4000-8000-000000000002','c2000000-0000-4000-8000-000000000002','Treino B',1);

-- The athlete can create and read only their own schedule.
set role authenticated;
set request.jwt.claim.sub = '20000000-0000-4000-8000-000000000001';
insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
values ('20000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',current_date+1,auth.uid());
do $$
begin
 if (select count(*) from public.training_schedule_slots) <> 1 then raise exception 'Athlete A cannot read own schedule'; end if;
end $$;
reset role;

-- A different athlete cannot read or insert into A's schedule.
set role authenticated;
set request.jwt.claim.sub = '20000000-0000-4000-8000-000000000002';
do $$
begin
 if (select count(*) from public.training_schedule_slots) <> 0 then raise exception 'Athlete B read athlete A schedule'; end if;
end $$;
do $$
declare denied boolean := false;
begin
 begin
  insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
  values ('20000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',current_date+2,auth.uid());
 exception when insufficient_privilege or raise_exception then denied := true;
 end;
 if not denied then raise exception 'Athlete B inserted into athlete A schedule'; end if;
end $$;
reset role;

-- A professional with history permission can read, but cannot write.
set role authenticated;
set request.jwt.claim.sub = '20000000-0000-4000-8000-000000000003';
do $$
begin
 if (select count(*) from public.training_schedule_slots) <> 1 then raise exception 'History professional cannot read athlete schedule'; end if;
end $$;
do $$
declare denied boolean := false;
begin
 begin
  insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
  values ('20000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',current_date+3,auth.uid());
 exception when insufficient_privilege then denied := true;
 end;
 if not denied then raise exception 'History-only professional inserted a schedule slot'; end if;
end $$;
reset role;

-- Program management without history permission is insufficient to read or write agenda.
set role authenticated;
set request.jwt.claim.sub = '20000000-0000-4000-8000-000000000004';
do $manager_only_guard$
declare denied boolean := false;
begin
 if (select count(*) from public.training_schedule_slots) <> 0 then raise exception 'Manager without history permission read schedule rows'; end if;
 begin
  insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
  values ('20000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',current_date+4,auth.uid());
 exception when insufficient_privilege or raise_exception then denied := true;
 end;
 if not denied then raise exception 'Manager without history permission inserted schedule slot'; end if;
end $manager_only_guard$;
reset role;

-- A professional with both permissions can read and create an athlete schedule slot.
set role authenticated;
set request.jwt.claim.sub = '20000000-0000-4000-8000-000000000006';
insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
values ('20000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',current_date+4,auth.uid());
do $full_professional$
begin
 if (select count(*) from public.training_schedule_slots) <> 2 then raise exception 'Professional with both permissions cannot read schedule'; end if;
end $full_professional$;
reset role;

-- Duplicate slots and mismatched composite relationships are rejected by PostgreSQL.
do $$
declare denied boolean;
begin
 denied := false;
 begin
  insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
  values ('20000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',current_date+1,'20000000-0000-4000-8000-000000000001');
 exception when unique_violation then denied := true;
 end;
 if not denied then raise exception 'Duplicate athlete/date/workout slot was accepted'; end if;

 denied := false;
 begin
  insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
  values ('20000000-0000-4000-8000-000000000002','a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',current_date+5,'20000000-0000-4000-8000-000000000002');
 exception when foreign_key_violation then denied := true;
 end;
 if not denied then raise exception 'Program/athlete mismatch was accepted'; end if;

 denied := false;
 begin
  insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
  values ('20000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000002','d2000000-0000-4000-8000-000000000002',current_date+6,'20000000-0000-4000-8000-000000000001');
 exception when foreign_key_violation then denied := true;
 end;
 if not denied then raise exception 'Version/program mismatch was accepted'; end if;

 denied := false;
 begin
  insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
  values ('20000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000002',current_date+7,'20000000-0000-4000-8000-000000000001');
 exception when foreign_key_violation then denied := true;
 end;
 if not denied then raise exception 'Subworkout/version mismatch was accepted'; end if;
end $$;

-- The athlete can reschedule and cancel future slots; the database stamps cancellation metadata.
set role authenticated;
set request.jwt.claim.sub = '20000000-0000-4000-8000-000000000001';
do $history_guard$
declare changed integer;
begin
 update public.training_schedule_slots set planned_for=current_date+2
 where athlete_id=auth.uid() and planned_for=current_date+1 and status='planned';
 get diagnostics changed = row_count;
 if changed <> 1 then raise exception 'Athlete could not reschedule a future slot'; end if;

 update public.training_schedule_slots set status='cancelled'
 where athlete_id=auth.uid() and planned_for=current_date+2 and status='planned';
 get diagnostics changed = row_count;
 if changed <> 1 then raise exception 'Athlete could not cancel a future slot'; end if;
 if not exists(select 1 from public.training_schedule_slots where athlete_id=auth.uid() and planned_for=current_date+2 and status='cancelled' and cancelled_at is not null and cancelled_by=auth.uid())
 then raise exception 'Cancellation audit metadata was not stamped by the database'; end if;

 -- A cancelled row is terminal; it cannot be reactivated.
 begin
  update public.training_schedule_slots set status='planned'
  where athlete_id=auth.uid() and planned_for=current_date+2 and status='cancelled';
  raise exception 'Cancelled slot was reactivated';
 exception when raise_exception then
  if sqlerrm='Cancelled slot was reactivated' then raise; end if;
 end;
end $history_guard$;

-- Replanning the same athlete/date/workout is allowed only after the old slot is cancelled.
insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
values ('20000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',current_date+2,'20000000-0000-4000-8000-000000000001');

-- Past records are immutable even when an authenticated owner tries to create or move them.
reset role;
reset request.jwt.claim.sub;
insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
values ('20000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',(now() at time zone 'America/Fortaleza')::date-2,'20000000-0000-4000-8000-000000000001');
set role authenticated;
set request.jwt.claim.sub = '20000000-0000-4000-8000-000000000001';
do $past_insert_guard$
declare denied boolean := false;
begin
 begin
  insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
  values (auth.uid(),'a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',(now() at time zone 'America/Fortaleza')::date-1,auth.uid());
 exception when raise_exception then denied := true;
 end;
 if not denied then raise exception 'Authenticated user inserted a past schedule slot'; end if;
end $past_insert_guard$;
do $past_guard$
declare denied boolean := false;
begin
 begin
  update public.training_schedule_slots set planned_for=current_date+3
  where athlete_id=auth.uid() and planned_for=(now() at time zone 'America/Fortaleza')::date-2;
 exception when raise_exception then denied := true;
 end;
 if not denied then raise exception 'Past schedule slot was editable'; end if;
end $past_guard$;

-- Attribution and lifecycle columns cannot be forged on insert or edited directly.
do $immutable_columns$
declare denied boolean := false;
begin
 begin
  update public.training_schedule_slots set created_by=auth.uid() where athlete_id=auth.uid();
 exception when insufficient_privilege then denied := true;
 end;
 if not denied then raise exception 'Authenticated user changed slot attribution'; end if;
 denied := false;
 begin
  insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by,status)
  values (auth.uid(),'a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',current_date+9,auth.uid(),'cancelled');
 exception when insufficient_privilege then denied := true;
 end;
 if not denied then raise exception 'Authenticated user forged cancelled status on insert'; end if;
 denied := false;
 begin
  delete from public.training_schedule_slots where athlete_id=auth.uid();
 exception when insufficient_privilege then denied := true;
 end;
 if not denied then raise exception 'Authenticated user deleted schedule history'; end if;
end $immutable_columns$;
reset role;

-- A professional with management but without history permission cannot update agenda rows.
set role authenticated;
set request.jwt.claim.sub = '20000000-0000-4000-8000-000000000004';
do $manager_guard$
begin
 update public.training_schedule_slots set status='cancelled'
 where athlete_id='20000000-0000-4000-8000-000000000001';
 if found then raise exception 'Manager without history permission changed athlete schedule'; end if;
end $manager_guard$;
reset role;

rollback;
