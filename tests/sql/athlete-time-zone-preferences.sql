-- IANA time-zone preference validation and RLS isolation.
-- Runs only in the disposable PostgreSQL database created by CI.
begin;

insert into auth.users(id,email) values
 ('30000000-0000-4000-8000-000000000001','timezone-athlete-a@example.test'),
 ('30000000-0000-4000-8000-000000000002','timezone-athlete-b@example.test'),
 ('30000000-0000-4000-8000-000000000003','timezone-trainer-view@example.test'),
 ('30000000-0000-4000-8000-000000000004','timezone-trainer-manage@example.test');

insert into public.athlete_professional_access
 (athlete_id,professional_id,can_view_history,can_manage_programs,status)
values
 ('30000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000003',true,false,'active'),
 ('30000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000004',false,true,'active');

-- A time zone is explicit; no row/default is inferred for an athlete.
do $$
begin
 if exists(select 1 from public.athlete_time_zone_preferences) then
  raise exception 'Time-zone preference table unexpectedly contains inferred defaults';
 end if;
end $$;

set role authenticated;
set request.jwt.claim.sub = '30000000-0000-4000-8000-000000000001';
insert into public.athlete_time_zone_preferences(athlete_id,time_zone)
values(auth.uid(),'America/Fortaleza');
do $$
begin
 if (select time_zone from public.athlete_time_zone_preferences where athlete_id=auth.uid()) <> 'America/Fortaleza'
 then raise exception 'Athlete cannot read own time-zone preference'; end if;
end $$;
update public.athlete_time_zone_preferences set time_zone='America/Sao_Paulo' where athlete_id=auth.uid();
reset role;

-- Athlete B sees no row and cannot write a preference for A.
set role authenticated;
set request.jwt.claim.sub = '30000000-0000-4000-8000-000000000002';
do $$
declare denied boolean := false;
begin
 if (select count(*) from public.athlete_time_zone_preferences) <> 0 then
  raise exception 'Athlete B read athlete A time-zone preference';
 end if;
 begin
  insert into public.athlete_time_zone_preferences(athlete_id,time_zone)
  values('30000000-0000-4000-8000-000000000001','America/Fortaleza');
 exception when insufficient_privilege then denied := true;
 end;
 if not denied then raise exception 'Athlete B wrote athlete A time-zone preference'; end if;
end $$;
reset role;

-- History-authorized professional can read but cannot alter the athlete preference.
set role authenticated;
set request.jwt.claim.sub = '30000000-0000-4000-8000-000000000003';
do $$
begin
 if (select count(*) from public.athlete_time_zone_preferences) <> 1 then
  raise exception 'History-authorized professional cannot read time-zone preference';
 end if;
 update public.athlete_time_zone_preferences set time_zone='UTC'
 where athlete_id='30000000-0000-4000-8000-000000000001';
 if found then raise exception 'Professional changed athlete time-zone preference'; end if;
end $$;
reset role;

-- Program-management permission alone does not expose this preference.
set role authenticated;
set request.jwt.claim.sub = '30000000-0000-4000-8000-000000000004';
do $$
begin
 if (select count(*) from public.athlete_time_zone_preferences) <> 0 then
  raise exception 'Manager without history permission read time-zone preference';
 end if;
end $$;
reset role;

-- Reject non-IANA identifiers at the database boundary.
do $$
declare denied boolean := false;
begin
 begin
  insert into public.athlete_time_zone_preferences(athlete_id,time_zone)
  values('30000000-0000-4000-8000-000000000002','Mars/Olympus');
 exception when raise_exception then denied := true;
 end;
 if not denied then raise exception 'Invalid IANA time zone was accepted'; end if;
end $$;

rollback;
