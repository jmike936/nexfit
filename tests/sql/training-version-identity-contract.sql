-- NEXFIT: contrato de identidades estáveis e substituição isolada entre versões.
-- Executado apenas no PostgreSQL efêmero do workflow de validação.
-- Não altera dados persistentes: toda a fixture é revertida ao final.

begin;

do $$
declare
  athlete uuid := '10000000-0000-4000-8000-000000000001';
  program uuid;
  version_one uuid;
  version_two uuid;
  workout_one uuid;
  workout_other_one uuid;
  workout_two uuid;
  workout_other_two uuid;
  replacement_workout uuid;
  exercise_one uuid;
  exercise_two uuid;
  exercise_other_one uuid;
  exercise_other_two uuid;
  session_one uuid;
  session_other uuid;
  workout_identity uuid;
  exercise_identity uuid;
  unrelated_workout_identity uuid;
  unrelated_exercise_identity uuid;
  replacement_identity uuid;
begin
  insert into auth.users(id, email)
  values (athlete, 'identity-contract@example.test');

  insert into public.training_programs(athlete_id, created_by, title, description, status)
  values (athlete, athlete, 'Programa de teste', 'Descrição global', 'active')
  returning id into program;

  insert into public.training_program_versions(program_id, version_number, created_by, status)
  values (program, 1, athlete, 'active')
  returning id into version_one;

  insert into public.training_program_versions(program_id, version_number, created_by, status)
  values (program, 2, athlete, 'pending')
  returning id into version_two;

  update public.training_programs
  set current_version_id = version_one
  where id = program;

  -- Sem informar identity_id: o banco deve gerar UUID para treino e exercício.
  insert into public.training_subworkouts(version_id, title, position)
  values (version_one, 'Treino A', 1)
  returning id, identity_id into workout_one, workout_identity;

  if workout_identity is null then
    raise exception 'training_subworkouts.identity_id não recebeu UUID default';
  end if;

  insert into public.training_exercises(subworkout_id, name, position)
  values (workout_one, 'Agachamento', 1)
  returning id, identity_id into exercise_one, exercise_identity;

  if exercise_identity is null then
    raise exception 'training_exercises.identity_id não recebeu UUID default';
  end if;

  insert into public.training_subworkouts(version_id, title, position)
  values (version_one, 'Treino B', 2)
  returning id into workout_other_one;

  insert into public.training_exercises(subworkout_id, name, position)
  values (workout_other_one, 'Supino', 1)
  returning id into exercise_other_one;

  -- Histórico realista na versão vigente: sessões e séries ligadas aos IDs antigos.
  insert into public.training_sessions(athlete_id, program_id, version_id, subworkout_id, status)
  values (athlete, program, version_one, workout_one, 'completed')
  returning id into session_one;

  insert into public.training_set_logs(session_id, exercise_id, set_number, reps_completed, load_kg)
  values (session_one, exercise_one, 1, 10, 40);

  insert into public.training_sessions(athlete_id, program_id, version_id, subworkout_id, status)
  values (athlete, program, version_one, workout_other_one, 'completed')
  returning id into session_other;

  insert into public.training_set_logs(session_id, exercise_id, set_number, reps_completed, load_kg)
  values (session_other, exercise_other_one, 1, 8, 50);

  -- Simula a cópia de A e B para a versão pendente, mantendo as identidades.
  insert into public.training_subworkouts(version_id, identity_id, title, position)
  values (version_two, workout_identity, 'Treino A', 1)
  returning id into workout_two;

  insert into public.training_exercises(subworkout_id, identity_id, name, position)
  values (workout_two, exercise_identity, 'Agachamento', 1)
  returning id into exercise_two;

  insert into public.training_subworkouts(version_id, identity_id, title, position)
  values (version_two, (select identity_id from public.training_subworkouts where id=workout_other_one), 'Treino B', 2)
  returning id into workout_other_two;

  insert into public.training_exercises(subworkout_id, identity_id, name, position)
  values (
    workout_other_two,
    (select identity_id from public.training_exercises where id=exercise_other_one),
    'Supino',
    1
  )
  returning id into exercise_other_two;

  if (select identity_id from public.training_subworkouts where id = workout_two)
       is distinct from workout_identity then
    raise exception 'A cópia do treino não preservou identity_id';
  end if;

  if (select identity_id from public.training_exercises where id = exercise_two)
       is distinct from exercise_identity then
    raise exception 'A cópia do exercício não preservou identity_id';
  end if;

  -- Substituição isolada: remove somente a cópia A da versão pendente.
  delete from public.training_exercises where subworkout_id = workout_two;
  delete from public.training_subworkouts where id = workout_two;

  -- O novo treino recebe identidade nova; a versão antiga não é reescrita.
  insert into public.training_subworkouts(version_id, title, position)
  values (version_two, 'Treino A substituto', 1)
  returning id, identity_id into replacement_workout, replacement_identity;

  if replacement_identity is null or replacement_identity = workout_identity then
    raise exception 'O treino substituto não recebeu identidade lógica nova';
  end if;

  -- B continua na versão pendente com a mesma identidade lógica.
  if not exists (
    select 1 from public.training_subworkouts
    where id=workout_other_two
      and identity_id=(select identity_id from public.training_subworkouts where id=workout_other_one)
  ) then
    raise exception 'A substituição de A afetou o treino B da versão pendente';
  end if;

  -- A e B antigos, as duas sessões e as duas séries precisam permanecer intactas.
  if not exists (select 1 from public.training_subworkouts where id=workout_one and identity_id=workout_identity)
     or not exists (select 1 from public.training_subworkouts where id=workout_other_one) then
    raise exception 'A substituição alterou treinos da versão histórica';
  end if;

  if (select count(*) from public.training_sessions where id in (session_one,session_other)) <> 2 then
    raise exception 'A substituição alterou sessões históricas';
  end if;

  if (select count(*) from public.training_set_logs where session_id in (session_one,session_other)) <> 2 then
    raise exception 'A substituição alterou séries históricas';
  end if;

  if exists (
    select 1 from public.training_sessions
    where id in (session_one,session_other)
      and version_id <> version_one
  ) then
    raise exception 'Sessões antigas foram movidas de versão';
  end if;

  -- Novos itens independentes precisam receber identidades distintas.
  insert into public.training_subworkouts(version_id, title, position)
  values (version_one, 'Treino C', 3)
  returning identity_id into unrelated_workout_identity;

  insert into public.training_exercises(subworkout_id, name, position)
  values (workout_one, 'Elevação lateral', 2)
  returning identity_id into unrelated_exercise_identity;

  if unrelated_workout_identity is null or unrelated_workout_identity = workout_identity then
    raise exception 'Novos treinos independentes não receberam identidades próprias';
  end if;

  if unrelated_exercise_identity is null or unrelated_exercise_identity = exercise_identity then
    raise exception 'Novos exercícios independentes não receberam identidades próprias';
  end if;

  -- As identidades são únicas dentro de cada versão/treino.
  begin
    insert into public.training_subworkouts(version_id, identity_id, title, position)
    values (version_one, workout_identity, 'Duplicado', 4);
    raise exception 'Índice único de identidade do treino não impediu duplicata';
  exception when unique_violation then
    null;
  end;

  begin
    insert into public.training_exercises(subworkout_id, identity_id, name, position)
    values (workout_one, exercise_identity, 'Duplicado', 3);
    raise exception 'Índice único de identidade do exercício não impediu duplicata';
  exception when unique_violation then
    null;
  end;

  -- Nome e descrição pertencem ao programa, não à versão.
  if not exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='training_programs' and column_name='title'
  ) or not exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='training_programs' and column_name='description'
  ) then
    raise exception 'Metadados globais do programa não encontrados';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='training_program_versions'
      and column_name in ('title','description')
  ) then
    raise exception 'O schema passou a versionar title/description sem atualizar o contrato';
  end if;

  raise notice 'Contrato de identidade e substituição isolada validado; sessões e séries históricas preservadas.';
end
$$;

rollback;
