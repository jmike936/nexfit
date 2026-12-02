-- Contract tests for safe personal copies; runs only in ephemeral PostgreSQL CI.
begin;

do $$
declare
  athlete uuid := '20000000-0000-4000-8000-000000000001';
  professional uuid := '20000000-0000-4000-8000-000000000002';
  public_author uuid := '20000000-0000-4000-8000-000000000003';
  assigned_program uuid;
  assigned_version uuid;
  assigned_pending_version uuid;
  assigned_workout uuid;
  assigned_exercise uuid;
  fork_program uuid;
  fork_version uuid;
  fork_archived_version uuid;
  fork_workout uuid;
  fork_exercise uuid;
  public_program uuid;
  public_version uuid;
  public_workout uuid;
  public_exercise uuid;
  public_copy uuid;
  public_copy_retry uuid;
  v_session_id uuid;
  set_log_count integer;
begin
  insert into auth.users(id,email) values
    (athlete,'fork-athlete@example.test'),
    (professional,'fork-professional@example.test'),
    (public_author,'fork-author@example.test');

  insert into public.training_programs(athlete_id,created_by,title,description,status)
  values (athlete,professional,'Programa atribuído','[MODALIDADE: Força] Programa original','active')
  returning id into assigned_program;

  insert into public.training_program_versions(program_id,version_number,created_by,change_note,status)
  values (assigned_program,1,professional,'Original','active')
  returning id into assigned_version;

  update public.training_programs set current_version_id=assigned_version where id=assigned_program;

  insert into public.training_subworkouts(version_id,title,description,position)
  values (assigned_version,'Treino A','Descrição do treino',1)
  returning id into assigned_workout;

  insert into public.training_exercises
    (subworkout_id,name,position,sets,rest_seconds,notes,media_url,execution_instructions,primary_muscles,media_end_url,secondary_muscles)
  values
    (assigned_workout,'Agachamento',1,'[{"reps":8,"load_kg":60}]'::jsonb,90,'Nota','https://example.test/start.gif','Execução controlada',array['quadriceps']::text[],'https://example.test/end.gif',array['glutes']::text[])
  returning id, identity_id into assigned_exercise, fork_exercise;

  -- Keep real session data attached to the assigned source.
  insert into public.training_sessions(athlete_id,program_id,version_id,subworkout_id,status)
  values (athlete,assigned_program,assigned_version,assigned_workout,'completed')
  returning id into v_session_id;

  insert into public.training_set_logs(session_id,exercise_id,set_number,reps_completed,load_kg)
  values (v_session_id,assigned_exercise,1,8,60);

  -- Another authenticated account must not fork this assigned source.
  perform set_config('request.jwt.claim.sub',public_author::text,true);
  begin
    perform public.nexfit_fork_assigned_program(assigned_program);
    raise exception 'An unrelated account was able to fork an assigned program';
  exception when others then
    if sqlerrm = 'An unrelated account was able to fork an assigned program' then
      raise;
    end if;
  end;

  perform set_config('request.jwt.claim.sub',athlete::text,true);

  fork_program := public.nexfit_fork_assigned_program(assigned_program);
  if fork_program is null or fork_program=assigned_program then
    raise exception 'Assigned fork did not create a distinct personal program';
  end if;

  if public.nexfit_fork_assigned_program(assigned_program) is distinct from fork_program then
    raise exception 'Assigned fork retry was not idempotent';
  end if;

  select id into fork_version
  from public.training_program_versions
  where program_id=fork_program and status='active';

  select id into fork_workout
  from public.training_subworkouts
  where version_id=fork_version;

  select id into fork_exercise
  from public.training_exercises
  where subworkout_id=fork_workout;

  if (select identity_id from public.training_subworkouts where id=fork_workout)
       is distinct from (select identity_id from public.training_subworkouts where id=assigned_workout) then
    raise exception 'Assigned fork did not preserve workout identity';
  end if;

  if (select identity_id from public.training_exercises where id=fork_exercise)
       is distinct from (select identity_id from public.training_exercises where id=assigned_exercise) then
    raise exception 'Assigned fork did not preserve exercise identity';
  end if;

  if not exists (
    select 1 from public.training_exercises
    where id=fork_exercise and sets='[{"reps":8,"load_kg":60}]'::jsonb
      and rest_seconds=90 and notes='Nota'
      and execution_instructions='Execução controlada'
      and primary_muscles=array['quadriceps']::text[]
      and secondary_muscles=array['glutes']::text[]
      and media_url='https://example.test/start.gif'
      and media_end_url='https://example.test/end.gif'
  ) then
    raise exception 'Assigned fork lost exercise metadata';
  end if;

  if (select count(*) from public.training_sessions ts where ts.id=v_session_id) <> 1
     or (select count(*) from public.training_set_logs l where l.session_id=v_session_id) <> 1 then
    raise exception 'Assigned fork modified source workout history';
  end if;

  if exists (select 1 from public.training_sessions where program_id=fork_program) then
    raise exception 'Assigned fork copied historical sessions';
  end if;

  -- The professional may publish a new version of the assigned source even after
  -- the athlete has created a personal fork; the two programs remain independent.
  insert into public.training_program_versions(program_id,version_number,created_by,change_note,status)
  values (assigned_program,2,professional,'Nova versão profissional','pending')
  returning id into assigned_pending_version;

  perform public.nexfit_confirm_program_version(assigned_pending_version);

  if (select current_version_id from public.training_programs where id=assigned_program)
       is distinct from assigned_pending_version then
    raise exception 'Athlete could not confirm a new version of the assigned source after creating a personal fork';
  end if;

  if (select status from public.training_programs where id=fork_program) <> 'active' then
    raise exception 'Confirming the assigned source changed the personal fork status';
  end if;

  if (select status from public.training_program_versions where id=assigned_version) <> 'archived' then
    raise exception 'Confirming the assigned source did not archive its previous version';
  end if;

  if (select count(*) from public.training_set_logs where session_id=v_session_id) <> 1 then
    raise exception 'Confirming the assigned source changed historical set logs';
  end if;

  -- A pending version on the fork may be confirmed while the assigned source remains active.
  insert into public.training_program_versions(program_id,version_number,created_by,change_note,status)
  values (fork_program,2,athlete,'Personal edit','pending')
  returning id into fork_version;

  perform public.nexfit_confirm_program_version(fork_version);

  if (select status from public.training_programs where id=assigned_program) <> 'active' then
    raise exception 'Confirming the personal fork changed the assigned source status';
  end if;

  if (select current_version_id from public.training_programs where id=fork_program) is distinct from fork_version then
    raise exception 'Personal fork version was not confirmed';
  end if;

  -- Confirming the same version twice must fail rather than re-notify or re-audit.
  begin
    perform public.nexfit_confirm_program_version(fork_version);
    raise exception 'An already active version was confirmed a second time';
  exception when others then
    if sqlerrm = 'An already active version was confirmed a second time' then
      raise;
    end if;
    if sqlerrm <> 'Somente uma versão pendente pode ser confirmada.' then
      raise exception 'Unexpected repeat-confirmation error: %', sqlerrm;
    end if;
  end;

  -- The previous version was archived by confirmation and must not be reactivated.
  select id into fork_archived_version
  from public.training_program_versions
  where program_id=fork_program and version_number=1;

  begin
    perform public.nexfit_confirm_program_version(fork_archived_version);
    raise exception 'An archived version was confirmed';
  exception when others then
    if sqlerrm = 'An archived version was confirmed' then
      raise;
    end if;
    if sqlerrm <> 'Somente uma versão pendente pode ser confirmada.' then
      raise exception 'Unexpected archived-version error: %', sqlerrm;
    end if;
  end;

  -- A different active program in the same category must still block confirmation.
  insert into public.training_programs(athlete_id,created_by,title,description,status)
  values (athlete,athlete,'Outro programa','[MODALIDADE: Força] Bloqueador','active');
  insert into public.training_program_versions(program_id,version_number,created_by,status)
  values (fork_program,3,athlete,'pending')
  returning id into fork_version;

  begin
    perform public.nexfit_confirm_program_version(fork_version);
    raise exception 'Confirmation ignored an unrelated active program in the same category';
  exception when others then
    if sqlerrm = 'Confirmation ignored an unrelated active program in the same category' then
      raise;
    end if;
  end;

  -- Public-copy retry also returns the same active copy and retains identities.
  insert into public.training_programs(athlete_id,created_by,title,description,status,is_public)
  values (public_author,public_author,'Modelo público','[MODALIDADE: Corrida] Modelo','active',true)
  returning id into public_program;

  insert into public.training_program_versions(program_id,version_number,created_by,status)
  values (public_program,1,public_author,'active')
  returning id into public_version;

  update public.training_programs set current_version_id=public_version where id=public_program;

  insert into public.training_subworkouts(version_id,title,position)
  values (public_version,'Corrida A',1)
  returning id into public_workout;

  insert into public.training_exercises(subworkout_id,name,position)
  values (public_workout,'Corrida leve',1)
  returning id into public_exercise;

  public_copy := public.nexfit_copy_public_program(public_program);
  public_copy_retry := public.nexfit_copy_public_program(public_program);

  if public_copy is null or public_copy_retry is distinct from public_copy then
    raise exception 'Public program copy retry was not idempotent';
  end if;

  if (select identity_id from public.training_subworkouts where version_id=(
       select current_version_id from public.training_programs where id=public_copy
     )) is distinct from (select identity_id from public.training_subworkouts where id=public_workout) then
    raise exception 'Public copy did not preserve workout identity';
  end if;

  if (select e.identity_id from public.training_exercises e
      join public.training_subworkouts s on s.id=e.subworkout_id
      where s.version_id=(select current_version_id from public.training_programs where id=public_copy))
     is distinct from (select identity_id from public.training_exercises where id=public_exercise) then
    raise exception 'Public copy did not preserve exercise identity';
  end if;

  raise notice 'Personal fork contracts passed: idempotency, identities, metadata, source history, and category guard.';
end
$$;

rollback;
