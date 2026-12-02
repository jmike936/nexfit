-- Disposable PostgREST integration fixture. Run only in the CI PostgreSQL service.
insert into auth.users(id,email) values
  ('30000000-0000-4000-8000-000000000001','postgrest-athlete@example.test'),
  ('30000000-0000-4000-8000-000000000002','postgrest-professional@example.test'),
  ('30000000-0000-4000-8000-000000000003','postgrest-unrelated@example.test');


insert into public.athlete_professional_access(athlete_id,professional_id,can_view_history,can_manage_programs,status)
values (
  '30000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000002',
  true,
  true,
  'active'
);

insert into public.training_programs(athlete_id,created_by,title,description,status)
values (
  '30000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000002',
  'Programa PostgREST',
  '[MODALIDADE: Força] Fixture de integração',
  'active'
);

insert into public.training_program_versions(program_id,version_number,created_by,change_note,status)
select id,1,'30000000-0000-4000-8000-000000000002','Fixture PostgREST','active'
from public.training_programs
where athlete_id='30000000-0000-4000-8000-000000000001'
  and title='Programa PostgREST';

update public.training_programs p
set current_version_id=v.id
from public.training_program_versions v
where v.program_id=p.id
  and p.athlete_id='30000000-0000-4000-8000-000000000001'
  and p.title='Programa PostgREST'
  and v.version_number=1;

insert into public.training_program_versions(program_id,version_number,created_by,change_note,status)
select id,2,'30000000-0000-4000-8000-000000000002','Nova versão profissional','pending'
from public.training_programs
where athlete_id='30000000-0000-4000-8000-000000000001'
  and title='Programa PostgREST';

insert into public.training_subworkouts(version_id,title,position)
select current_version_id,'Treino de integração',1
from public.training_programs
where athlete_id='30000000-0000-4000-8000-000000000001'
  and title='Programa PostgREST';

insert into public.training_exercises(subworkout_id,name,position)
select s.id,'Agachamento',1
from public.training_subworkouts s
join public.training_program_versions v on v.id=s.version_id
join public.training_programs p on p.current_version_id=v.id
where p.athlete_id='30000000-0000-4000-8000-000000000001'
  and p.title='Programa PostgREST';

notify pgrst, 'reload schema';


-- This second source is intentionally both assigned and public. CI races both RPCs
-- against the same athlete/source key to verify their shared transaction lock.
insert into public.training_programs(athlete_id,created_by,title,description,status,is_public)
values (
  '30000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000002',
  'Programa concorrente PostgREST',
  '[MODALIDADE: Mobilidade] Fixture de concorrência',
  'active',
  true
);

insert into public.training_program_versions(program_id,version_number,created_by,change_note,status)
select id,1,'30000000-0000-4000-8000-000000000002','Fixture de concorrência','active'
from public.training_programs
where athlete_id='30000000-0000-4000-8000-000000000001'
  and title='Programa concorrente PostgREST';

update public.training_programs p
set current_version_id=v.id
from public.training_program_versions v
where v.program_id=p.id
  and p.athlete_id='30000000-0000-4000-8000-000000000001'
  and p.title='Programa concorrente PostgREST'
  and v.version_number=1;


-- Two different public sources in the same category exercise the category lock:
-- only one may become an active personal copy for this athlete.
insert into auth.users(id,email) values
  ('30000000-0000-4000-8000-000000000004','postgrest-public-owner-a@example.test'),
  ('30000000-0000-4000-8000-000000000005','postgrest-public-owner-b@example.test');

insert into public.training_programs(athlete_id,created_by,title,description,status,is_public)
values
  ('30000000-0000-4000-8000-000000000004','30000000-0000-4000-8000-000000000004','Modelo público A','[MODALIDADE: Alongamento] Fonte A','active',true),
  ('30000000-0000-4000-8000-000000000005','30000000-0000-4000-8000-000000000005','Modelo público B','[MODALIDADE: Alongamento] Fonte B','active',true);

insert into public.training_program_versions(program_id,version_number,created_by,change_note,status)
select id,1,created_by,'Fixture de categoria','active'
from public.training_programs
where id in (
  select id from public.training_programs where title in ('Modelo público A','Modelo público B')
);

update public.training_programs p
set current_version_id=v.id
from public.training_program_versions v
where v.program_id=p.id
  and p.title in ('Modelo público A','Modelo público B')
  and v.version_number=1;

-- Match the production table-level grants so PostgREST tests exercise RLS
-- rather than failing early at the SQL privilege layer.
grant select on public.athlete_professional_access to authenticated;
grant select, insert, update, delete on public.training_programs to authenticated;
grant select, insert, update, delete on public.training_program_versions to authenticated;
grant select, insert, update, delete on public.training_subworkouts to authenticated;
grant select, insert, update, delete on public.training_exercises to authenticated;

notify pgrst, 'reload schema';
