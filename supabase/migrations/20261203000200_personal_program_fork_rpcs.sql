-- NEXFIT: idempotent and serialized copies of public/assigned programs.
-- Production rollout is blocked on migration-history reconciliation, backup/restore rehearsal,
-- source immutability policy review, and explicit approval. Do not apply manually to production.
begin;

-- One active personal copy per athlete/source, regardless of whether the source is public
-- or assigned by a professional. Archived copies may be recreated intentionally.
create unique index if not exists training_programs_one_active_personal_fork_uidx
  on public.training_programs(athlete_id, source_program_id)
  where source_program_id is not null and status = 'active';

comment on index public.training_programs_one_active_personal_fork_uidx is
  'Prevents duplicate active personal copies of the same source program for one athlete.';

create or replace function public.nexfit_copy_public_program(p_program uuid)
returns uuid
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_user uuid;
  v_origin public.training_programs%rowtype;
  v_origin_version uuid;
  v_new_program uuid;
  v_new_version uuid;
  v_new_workout uuid;
  v_category text;
  v_existing_id uuid;
  v_existing_title text;
  v_workout record;
  v_exercise record;
begin
  v_user := auth.uid();
  if v_user is null then
    raise exception 'Faça login para adicionar um programa ao seu perfil.';
  end if;

  -- The per-athlete lock is shared with nexfit_fork_assigned_program. It is
  -- intentionally broader than the source key so category checks are serialized too.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 0));

  -- Return an existing copy before checking source visibility: a retry after a
  -- successful insert remains idempotent even if the source was later unpublished.
  select p.id into v_existing_id
  from public.training_programs p
  where p.athlete_id = v_user
    and p.source_program_id = p_program
    and p.status = 'active'
  for update;

  if v_existing_id is not null then
    return v_existing_id;
  end if;

  select p.* into v_origin
  from public.training_programs p
  where p.id = p_program
    and p.status = 'active'
    and p.is_public = true
  for share;

  if not found then
    raise exception 'Este programa não está público ou não está mais disponível.';
  end if;

  select v.id into v_origin_version
  from public.training_program_versions v
  where v.id = v_origin.current_version_id
    and v.program_id = v_origin.id
    and v.status = 'active'
  for share;

  if v_origin_version is null then
    raise exception 'O programa público ainda não possui uma versão vigente.';
  end if;

  v_category := lower(trim(coalesce(
    substring(v_origin.description from '\[MODALIDADE:\s*([^\]]+)\]'),
    'Musculação'
  )));

  select p.title into v_existing_title
  from public.training_programs p
  where p.athlete_id = v_user
    and p.status = 'active'
    and p.id <> v_origin.id
    and lower(trim(coalesce(
      substring(p.description from '\[MODALIDADE:\s*([^\]]+)\]'),
      'Musculação'
    ))) = v_category
  limit 1;

  if v_existing_title is not null then
    raise exception 'Você já possui um programa vigente nesta categoria: "%". Arquive-o antes de adicionar este modelo.', v_existing_title;
  end if;

  insert into public.training_programs
    (athlete_id, created_by, title, description, status, is_public, source_program_id)
  values
    (v_user, v_user, v_origin.title, v_origin.description, 'active', false, v_origin.id)
  returning id into v_new_program;

  insert into public.training_program_versions
    (program_id, version_number, created_by, change_note, status)
  values
    (v_new_program, 1, v_user, 'Cópia independente de programa público', 'active')
  returning id into v_new_version;

  update public.training_programs
  set current_version_id = v_new_version, updated_at = now()
  where id = v_new_program;

  for v_workout in
    select * from public.training_subworkouts
    where version_id = v_origin_version
    order by position
  loop
    insert into public.training_subworkouts
      (version_id, title, description, position, identity_id)
    values
      (v_new_version, v_workout.title, v_workout.description, v_workout.position, v_workout.identity_id)
    returning id into v_new_workout;

    for v_exercise in
      select * from public.training_exercises
      where subworkout_id = v_workout.id
      order by position
    loop
      insert into public.training_exercises
        (subworkout_id, name, position, sets, rest_seconds, notes, media_url,
         catalog_exercise_id, identity_id, execution_instructions, primary_muscles,
         media_end_url, secondary_muscles)
      values
        (v_new_workout, v_exercise.name, v_exercise.position, v_exercise.sets,
         v_exercise.rest_seconds, v_exercise.notes, v_exercise.media_url,
         v_exercise.catalog_exercise_id, v_exercise.identity_id,
         v_exercise.execution_instructions, v_exercise.primary_muscles,
         v_exercise.media_end_url, v_exercise.secondary_muscles);
    end loop;
  end loop;

  return v_new_program;
end;
$function$;

create or replace function public.nexfit_fork_assigned_program(p_program uuid)
returns uuid
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_user uuid;
  v_origin public.training_programs%rowtype;
  v_origin_version uuid;
  v_new_program uuid;
  v_new_version uuid;
  v_new_workout uuid;
  v_category text;
  v_existing_id uuid;
  v_existing_title text;
  v_workout record;
  v_exercise record;
begin
  v_user := auth.uid();
  if v_user is null then
    raise exception 'Faça login para criar uma cópia pessoal.';
  end if;

  -- Same lock/key space as public copies; no copy RPC can race another copy RPC
  -- for this athlete or bypass the active-category check.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 0));

  select p.id into v_existing_id
  from public.training_programs p
  where p.athlete_id = v_user
    and p.source_program_id = p_program
    and p.status = 'active'
  for update;

  if v_existing_id is not null then
    return v_existing_id;
  end if;

  select p.* into v_origin
  from public.training_programs p
  where p.id = p_program
    and p.athlete_id = v_user
    and p.created_by <> v_user
    and p.source_program_id is null
    and p.status = 'active'
  for share;

  if not found then
    raise exception 'Este programa não está mais atribuído à sua conta.';
  end if;

  select v.id into v_origin_version
  from public.training_program_versions v
  where v.id = v_origin.current_version_id
    and v.program_id = v_origin.id
    and v.status = 'active'
  for share;

  if v_origin_version is null then
    raise exception 'O programa atribuído ainda não possui uma versão vigente.';
  end if;

  v_category := lower(trim(coalesce(
    substring(v_origin.description from '\[MODALIDADE:\s*([^\]]+)\]'),
    'Musculação'
  )));

  select p.title into v_existing_title
  from public.training_programs p
  where p.athlete_id = v_user
    and p.status = 'active'
    and p.id <> v_origin.id
    and lower(trim(coalesce(
      substring(p.description from '\[MODALIDADE:\s*([^\]]+)\]'),
      'Musculação'
    ))) = v_category
  limit 1;

  if v_existing_title is not null then
    raise exception 'Você já possui um programa vigente nesta categoria: "%". Arquive-o antes de criar uma cópia pessoal.', v_existing_title;
  end if;

  insert into public.training_programs
    (athlete_id, created_by, title, description, status, is_public, source_program_id)
  values
    (v_user, v_user, v_origin.title, v_origin.description, 'active', false, v_origin.id)
  returning id into v_new_program;

  insert into public.training_program_versions
    (program_id, version_number, created_by, change_note, status)
  values
    (v_new_program, 1, v_user, 'Cópia pessoal de programa atribuído', 'active')
  returning id into v_new_version;

  update public.training_programs
  set current_version_id = v_new_version, updated_at = now()
  where id = v_new_program;

  for v_workout in
    select * from public.training_subworkouts
    where version_id = v_origin_version
    order by position
  loop
    insert into public.training_subworkouts
      (version_id, title, description, position, identity_id)
    values
      (v_new_version, v_workout.title, v_workout.description, v_workout.position, v_workout.identity_id)
    returning id into v_new_workout;

    for v_exercise in
      select * from public.training_exercises
      where subworkout_id = v_workout.id
      order by position
    loop
      insert into public.training_exercises
        (subworkout_id, name, position, sets, rest_seconds, notes, media_url,
         catalog_exercise_id, identity_id, execution_instructions, primary_muscles,
         media_end_url, secondary_muscles)
      values
        (v_new_workout, v_exercise.name, v_exercise.position, v_exercise.sets,
         v_exercise.rest_seconds, v_exercise.notes, v_exercise.media_url,
         v_exercise.catalog_exercise_id, v_exercise.identity_id,
         v_exercise.execution_instructions, v_exercise.primary_muscles,
         v_exercise.media_end_url, v_exercise.secondary_muscles);
    end loop;
  end loop;

  return v_new_program;
end;
$function$;

-- A personal fork may be confirmed while its assigned source remains active.
-- Other active programs in the same category still block confirmation.
create or replace function public.nexfit_confirm_program_version(p_version uuid)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_program uuid;
  v_athlete uuid;
  v_old uuid;
  v_description text;
  v_source_program uuid;
  v_category text;
begin
  if auth.uid() is null then
    raise exception 'Autenticação necessária.';
  end if;

  select v.program_id, p.athlete_id, p.current_version_id, p.description, p.source_program_id
  into v_program, v_athlete, v_old, v_description, v_source_program
  from public.training_program_versions v
  join public.training_programs p on p.id = v.program_id
  where v.id = p_version
  for update of p;

  if v_program is null or v_athlete is distinct from auth.uid() then
    raise exception 'Apenas o atleta pode confirmar esta versão.';
  end if;

  v_category := lower(trim(coalesce(
    substring(v_description from '\[MODALIDADE:\s*([^\]]+)\]'),
    'Musculação'
  )));

  if exists (
    select 1
    from public.training_programs p
    where p.athlete_id = v_athlete
      and p.id <> v_program
      and p.id is distinct from v_source_program
      and p.status = 'active'
      and lower(trim(coalesce(
        substring(p.description from '\[MODALIDADE:\s*([^\]]+)\]'),
        'Musculação'
      ))) = v_category
  ) then
    raise exception 'Já existe um programa vigente nesta categoria. Arquive o programa atual antes de confirmar o novo.';
  end if;

  update public.training_program_versions
  set status = 'archived'
  where id = v_old and id <> p_version;

  update public.training_program_versions
  set status = 'active', confirmed_at = now()
  where id = p_version and status = 'pending';

  update public.training_programs
  set current_version_id = p_version, status = 'active', updated_at = now()
  where id = v_program;

  insert into public.app_notifications(user_id, type, title, body, entity_id)
  select created_by, 'version_confirmed', 'Versão confirmada',
         'O atleta confirmou o recebimento da nova versão.', v_program
  from public.training_programs
  where id = v_program and created_by <> auth.uid();

  insert into public.training_audit_events(actor_id, athlete_id, program_id, event_type, details)
  values (
    auth.uid(), auth.uid(), v_program, 'version_confirmed',
    jsonb_build_object('version_id', p_version, 'previous_version_id', v_old)
  );
end;
$function$;

revoke all on function public.nexfit_copy_public_program(uuid) from public, anon;
revoke all on function public.nexfit_fork_assigned_program(uuid) from public, anon;
revoke all on function public.nexfit_confirm_program_version(uuid) from public, anon;
grant execute on function public.nexfit_copy_public_program(uuid) to authenticated, service_role;
grant execute on function public.nexfit_fork_assigned_program(uuid) to authenticated, service_role;
grant execute on function public.nexfit_confirm_program_version(uuid) to authenticated, service_role;

commit;
