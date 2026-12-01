-- NEXFIT: contrato de identidades estáveis entre versões.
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
  workout_two uuid;
  exercise_one uuid;
  exercise_two uuid;
  workout_identity uuid;
  exercise_identity uuid;
  unrelated_workout_identity uuid;
  unrelated_exercise_identity uuid;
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

  -- Sem informar identity_id: o banco deve gerar UUID para o treino.
  insert into public.training_subworkouts(version_id, title, position)
  values (version_one, 'Treino A', 1)
  returning id, identity_id into workout_one, workout_identity;

  if workout_identity is null then
    raise exception 'training_subworkouts.identity_id não recebeu UUID default';
  end if;

  -- Sem informar identity_id: o banco deve gerar UUID para o exercício.
  insert into public.training_exercises(subworkout_id, name, position)
  values (workout_one, 'Agachamento', 1)
  returning id, identity_id into exercise_one, exercise_identity;

  if exercise_identity is null then
    raise exception 'training_exercises.identity_id não recebeu UUID default';
  end if;

  -- Simula a cópia feita pelo versionador: identidade lógica preservada.
  insert into public.training_subworkouts(version_id, identity_id, title, position)
  values (version_two, workout_identity, 'Treino A', 1)
  returning id into workout_two;

  insert into public.training_exercises(subworkout_id, identity_id, name, position)
  values (workout_two, exercise_identity, 'Agachamento', 1)
  returning id into exercise_two;

  if (select identity_id from public.training_subworkouts where id = workout_two)
       is distinct from workout_identity then
    raise exception 'A cópia do treino não preservou identity_id';
  end if;

  if (select identity_id from public.training_exercises where id = exercise_two)
       is distinct from exercise_identity then
    raise exception 'A cópia do exercício não preservou identity_id';
  end if;

  -- Novos itens independentes precisam receber identidades distintas.
  insert into public.training_subworkouts(version_id, title, position)
  values (version_one, 'Treino B', 2)
  returning identity_id into unrelated_workout_identity;

  insert into public.training_exercises(subworkout_id, name, position)
  values (workout_one, 'Supino', 2)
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
    values (version_one, workout_identity, 'Duplicado', 3);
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

  raise notice 'Contrato de identidade entre versões validado.';
end
$$;

rollback;
