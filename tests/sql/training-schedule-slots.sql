-- Persistent schedule slot integrity and RLS isolation.
-- Runs only against the disposable PostgreSQL database in GitHub Actions.
begin;

insert into auth.users(id,email) values
 ('20000000-0000-4000-8000-000000000001','schedule-athlete-a@example.test'),
 ('20000000-0000-4000-8000-000000000002','schedule-athlete-b@example.test'),
 ('20000000-0000-4000-8000-000000000003','schedule-trainer-view@example.test'),
 ('20000000-0000-4000-8000-000000000004','schedule-trainer-manage@example.test'),
 ('20000000-0000-4000-8000-000000000005','schedule-trainer-none@example.test');

insert into public.athlete_professional_access
 (athlete_id,professional_id,can_view_history,can_manage_programs,status)
values
 ('20000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000003',true,false,'active'),
 ('20000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000004',false,true,'active');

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
 exception when insufficient_privilege then denied := true;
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

-- A manager can create a slot but cannot read history without that separate permission.
set role authenticated;
set request.jwt.claim.sub = '20000000-0000-4000-8000-000000000004';
insert into public.training_schedule_slots(athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
values ('20000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','c2000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',current_date+4,auth.uid());
do $$
begin
 if (select count(*) from public.training_schedule_slots) <> 0 then raise exception 'Manager without history permission read schedule rows'; end if;
end $$;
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

-- The authenticated role cannot rewrite attribution, move history or delete slots.
set role authenticated;
set request.jwt.claim.sub = '20000000-0000-4000-8000-000000000001';
do $history_guard$
declare denied boolean := false;
begin
 begin
  update public.training_schedule_slots set created_by=auth.uid()
  where athlete_id=auth.uid();
 exception when insufficient_privilege then denied := true;
 end;
 if not denied then raise exception 'Authenticated user changed slot attribution'; end if;
 denied := false;
 begin
  update public.training_schedule_slots set planned_for=current_date+8
  where athlete_id=auth.uid();
 exception when insufficient_privilege then denied := true;
 end;
 if not denied then raise exception 'Authenticated user moved a historical schedule slot'; end if;
end $history_guard$;
reset role;

rollback;
