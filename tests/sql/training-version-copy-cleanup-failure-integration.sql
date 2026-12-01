-- NEXFIT: falhas injetadas na limpeza de cópia parcial de versão.
-- Executado somente no PostgreSQL efêmero do CI; fixture revertida ao final.
-- Exercita as mesmas operações e a mesma ordem usadas por newVersion() no cliente.
-- O teste de integração SQL não substitui uma simulação do adaptador Supabase no JavaScript.

begin;

create or replace function public.nexfit_test_inject_cleanup_failure()
returns trigger
language plpgsql
as $function$
begin
  if current_setting('nexfit.test_fail_cleanup_stage', true) = TG_TABLE_NAME || ':' || TG_OP then
    if TG_TABLE_NAME = 'training_program_versions' then
      if NEW.status = 'archived' then
        raise exception 'NEXFIT_TEST_INJECTED_FAILURE at %:%', TG_TABLE_NAME, TG_OP;
      end if;
    else
      raise exception 'NEXFIT_TEST_INJECTED_FAILURE at %:%', TG_TABLE_NAME, TG_OP;
    end if;
  end if;
  if TG_OP = 'DELETE' then
    return OLD;
  end if;
  return NEW;
end
$function$;

create trigger nexfit_test_fail_exercise_cleanup
before delete on public.training_exercises
for each row execute function public.nexfit_test_inject_cleanup_failure();

create trigger nexfit_test_fail_subworkout_cleanup
before delete on public.training_subworkouts
for each row execute function public.nexfit_test_inject_cleanup_failure();

create trigger nexfit_test_fail_version_archive
before update on public.training_program_versions
for each row execute function public.nexfit_test_inject_cleanup_failure();

do $block$
declare
  athlete uuid := '10000000-0000-4000-8000-000000000091';
  program uuid;
  active_version uuid;
  pending_version uuid;
  active_workout uuid;
  pending_workout uuid;
  active_exercise uuid;
  pending_exercise uuid;
  v_session_id uuid;
begin
  insert into auth.users(id, email)
  values (athlete, 'copy-cleanup-failure@example.test');

  insert into public.training_programs(athlete_id, created_by, title, description, status)
  values (athlete, athlete, 'Programa de falha injetada', 'Fixture isolada', 'active')
  returning id into program;

  insert into public.training_program_versions(program_id, version_number, created_by, status)
  values (program, 1, athlete, 'active')
  returning id into active_version;

  insert into public.training_program_versions(program_id, version_number, created_by, status)
  values (program, 2, athlete, 'pending')
  returning id into pending_version;

  update public.training_programs
  set current_version_id = active_version
  where id = program;

  insert into public.training_subworkouts(version_id, title, position)
  values (active_version, 'Treino vigente', 1)
  returning id into active_workout;

  insert into public.training_exercises(subworkout_id, name, position)
  values (active_workout, 'Exercício histórico', 1)
  returning id into active_exercise;

  insert into public.training_sessions(athlete_id, program_id, version_id, subworkout_id, status)
  values (athlete, program, active_version, active_workout, 'completed')
  returning id into v_session_id;

  insert into public.training_set_logs(session_id, exercise_id, set_number, reps_completed, load_kg)
  values (v_session_id, active_exercise, 1, 10, 42.5);

  insert into public.training_subworkouts(version_id, identity_id, title, position)
  select pending_version, identity_id, title, position
  from public.training_subworkouts
  where id = active_workout
  returning id into pending_workout;

  insert into public.training_exercises(subworkout_id, identity_id, name, position)
  select pending_workout, identity_id, name, position
  from public.training_exercises
  where id = active_exercise
  returning id into pending_exercise;

  if pending_workout is null or pending_exercise is null then
    raise exception 'Fixture de cópia incompleta não foi criada';
  end if;

  -- Primeira etapa: falha ao apagar exercícios. A limpeza deve parar aqui.
  perform set_config('nexfit.test_fail_cleanup_stage', 'training_exercises:DELETE', true);
  begin
    delete from public.training_exercises where subworkout_id = pending_workout;
    raise exception 'Falha injetada na exclusão de exercícios não foi disparada';
  exception when others then
    if sqlerrm not like '%NEXFIT_TEST_INJECTED_FAILURE%' then
      raise;
    end if;
  end;

  if not exists (select 1 from public.training_exercises where id = pending_exercise)
     or not exists (select 1 from public.training_subworkouts where id = pending_workout)
     or (select status from public.training_program_versions where id = pending_version) <> 'pending' then
    raise exception 'Falha na primeira etapa não interrompeu a limpeza com segurança';
  end if;

  -- Segunda etapa: exercícios são removidos; falha ao apagar o treino.
  perform set_config('nexfit.test_fail_cleanup_stage', 'training_subworkouts:DELETE', true);
  delete from public.training_exercises where subworkout_id = pending_workout;

  begin
    delete from public.training_subworkouts where id = pending_workout;
    raise exception 'Falha injetada na exclusão de treino não foi disparada';
  exception when others then
    if sqlerrm not like '%NEXFIT_TEST_INJECTED_FAILURE%' then
      raise;
    end if;
  end;

  if exists (select 1 from public.training_exercises where id = pending_exercise)
     or not exists (select 1 from public.training_subworkouts where id = pending_workout)
     or (select status from public.training_program_versions where id = pending_version) <> 'pending' then
    raise exception 'Falha na segunda etapa deixou estado inesperado';
  end if;

  -- Terceira etapa: treinos são removidos; falha ao arquivar a versão.
  perform set_config('nexfit.test_fail_cleanup_stage', 'training_program_versions:UPDATE', true);
  delete from public.training_subworkouts where id = pending_workout;

  begin
    update public.training_program_versions
    set status = 'archived',
        change_note = 'Versão descartada automaticamente após falha ao copiar os treinos.'
    where id = pending_version and program_id = program;
    raise exception 'Falha injetada no arquivamento não foi disparada';
  exception when others then
    if sqlerrm not like '%NEXFIT_TEST_INJECTED_FAILURE%' then
      raise;
    end if;
  end;

  if exists (select 1 from public.training_subworkouts where id = pending_workout)
     or (select status from public.training_program_versions where id = pending_version) <> 'pending' then
    raise exception 'Falha no arquivamento deixou estado inesperado';
  end if;

  -- Em todos os estágios, versão vigente, sessão e série antigas permanecem intactas.
  if (select status from public.training_program_versions where id = active_version) <> 'active'
     or (select current_version_id from public.training_programs where id = program) <> active_version
     or not exists (select 1 from public.training_subworkouts where id = active_workout)
     or not exists (select 1 from public.training_exercises where id = active_exercise)
     or not exists (select 1 from public.training_sessions where id = v_session_id and version_id = active_version)
     or not exists (select 1 from public.training_set_logs where training_set_logs.session_id = v_session_id and exercise_id = active_exercise and load_kg = 42.5) then
    raise exception 'Falha de limpeza afetou a versão vigente ou o histórico';
  end if;

  raise notice 'Falhas injetadas nas três etapas interromperam a limpeza; versão vigente e histórico preservados.';
end
$block$;

rollback;
