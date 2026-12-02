-- NEXFIT: idempotent personal forks for public and assigned programs.
-- Additive schema change; never copies sessions or set logs.
begin;

-- One active personal copy per athlete/source. Archived copies remain as history.
create unique index if not exists training_programs_one_active_personal_fork_uidx
  on public.training_programs(athlete_id, source_program_id)
  where source_program_id is not null and status = 'active';

create or replace function public.nexfit_copy_public_program(p_program uuid)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user uuid := auth.uid();
  v_origin public.training_programs%rowtype;
  v_origin_version uuid;
  v_new_program uuid;
  v_new_version uuid;
  v_new_workout uuid;
  v_category text;
  v_existing_program uuid;
  v_existing_title text;
  v_workout record;
  v_exercise record;
begin
  if v_user is null then
    raise exception 'Faça login para adicionar um programa ao seu perfil.';
  end if;

  -- Shared lock key also used by assigned-program copies.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text || ':' || p_program::text, 0));

  select * into v_origin
  from public.training_programs p
  where p.id = p_program
    and p.status = 'active'
    and p.is_public = true;

  if not found then
    raise exception 'Este programa não está público ou não está mais disponível.';
  end if;

  select p.id, p.title into v_existing_program, v_existing_title
  from public.training_programs p
  where p.athlete_id = v_user
    and p.source_program_id = v_origin.id
    and p.status = 'active'
  limit 1;

  if v_existing_program is not null then
    return v_existing_program;
  end if;

  select v.id into v_origin_version
  from public.training_program_versions v
  where v.id = v_origin.current_version_id
    and v.program_id = v_origin.id
    and v.status = 'active';

  if v_origin_version is null then
    raise exception 'O programa público ainda não possui uma versão vigente.';
  end if;

  v_category := lower(trim(coalesce(
    substring(v_origin.description from '\[MODALIDADE:\s*([^\]]+)\]'),
    'Musculação'
  )));

  perform pg_advisory_xact_lock(hashtextextended(v_user::text || ':category:' || v_category, 0));

  select p.title into v_existing_title
  from public.training_programs p
  where p.athlete_id = v_user
    and p.id <> v_origin.id
    and p.status = 'active'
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
    insert into public.training_subworkouts(version_id, identity_id, title, description, position)
    values (v_new_version, v_workout.identity_id, v_workout.title, v_workout.description, v_workout.position)
    returning id into v_new_workout;

    for v_exercise in
      select * from public.training_exercises
      where subworkout_id = v_workout.id
      order by position
    loop
      insert into public.training_exercises
        (subworkout_id, identity_id, name, position, sets, rest_seconds, notes, media_url,
         catalog_exercise_id, execution_instructions, primary_muscles, media_end_url, secondary_muscles)
      values
        (v_new_workout, v_exercise.identity_id, v_exercise.name, v_exercise.position,
         v_exercise.sets, v_exercise.rest_seconds, v_exercise.notes, v_exercise.media_url,
         v_exercise.catalog_exercise_id, v_exercise.execution_instructions, v_exercise.primary_muscles,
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
set search_path to ''
as $function$
declare
  v_user uuid := auth.uid();
  v_origin public.training_programs%rowtype;
  v_origin_version uuid;
  v_new_program uuid;
  v_new_version uuid;
  v_new_workout uuid;
  v_category text;
  v_existing_title text;
  v_workout record;
  v_exercise record;
begin
  if v_user is null then
    raise exception 'Autenticação necessária.';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_user::text || ':' || p_program::text, 0));

  select * into v_origin
  from public.training_programs p
  where p.id = p_program
    and p.athlete_id = v_user
    and p.created_by <> v_user
    and p.source_program_id is null
    and p.status = 'active'
  for share;

  if not found then
    raise exception 'Este programa atribuído não está disponível para cópia.';
  end if;

  select p.id into v_new_program
  from public.training_programs p
  where p.athlete_id = v_user
    and p.source_program_id = v_origin.id
    and p.status = 'active'
  limit 1;

  if v_new_program is not null then
    return v_new_program;
  end if;

  select v.id into v_origin_version
  from public.training_program_versions v
  where v.id = v_origin.current_version_id
    and v.program_id = v_origin.id
    and v.status = 'active';

  if v_origin_version is null then
    raise exception 'O programa recebido ainda não possui uma versão vigente.';
  end if;

  v_category := lower(trim(coalesce(
    substring(v_origin.description from '\[MODALIDADE:\s*([^\]]+)\]'),
    'Musculação'
  )));

  perform pg_advisory_xact_lock(hashtextextended(v_user::text || ':category:' || v_category, 0));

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
    raise exception 'Você já possui outro programa vigente nesta categoria: "%". Arquive-o antes de criar a cópia pessoal.', v_existing_title;
  end if;

  insert into public.training_programs
    (athlete_id, created_by, title, description, status, is_public, source_program_id)
  values
    (v_user, v_user, v_origin.title, v_origin.description, 'active', false, v_origin.id)
  returning id into v_new_program;

  insert into public.training_program_versions
    (program_id, version_number, created_by, change_note, status)
  values
    (v_new_program, 1, v_user, 'Cópia pessoal independente do programa atribuído', 'active')
  returning id into v_new_version;

  update public.training_programs
  set current_version_id = v_new_version, updated_at = now()
  where id = v_new_program;

  for v_workout in
    select * from public.training_subworkouts
    where version_id = v_origin_version
    order by position
  loop
    insert into public.training_subworkouts(version_id, identity_id, title, description, position)
    values (v_new_version, v_workout.identity_id, v_workout.title, v_workout.description, v_workout.position)
    returning id into v_new_workout;

    for v_exercise in
      select * from public.training_exercises
      where subworkout_id = v_workout.id
      order by position
    loop
      insert into public.training_exercises
        (subworkout_id, identity_id, name, position, sets, rest_seconds, notes, media_url,
         catalog_exercise_id, execution_instructions, primary_muscles, media_end_url, secondary_muscles)
      values
        (v_new_workout, v_exercise.identity_id, v_exercise.name, v_exercise.position,
         v_exercise.sets, v_exercise.rest_seconds, v_exercise.notes, v_exercise.media_url,
         v_exercise.catalog_exercise_id, v_exercise.execution_instructions, v_exercise.primary_muscles,
         v_exercise.media_end_url, v_exercise.secondary_muscles);
    end loop;
  end loop;

  return v_new_program;
end;
$function$;

-- Confirming a pending version on a personal fork may coexist with its assigned source,
-- but no unrelated active program in the same category is exempted.
create or replace function public.nexfit_confirm_program_version(p_version uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_program uuid;
  v_athlete uuid;
  v_old uuid;
  v_description text;
  v_source_program uuid;
  v_target_status text;
  v_category text;
begin
  if auth.uid() is null then
    raise exception 'Autenticação necessária.';
  end if;

  select v.program_id, p.athlete_id, p.current_version_id, p.description, p.source_program_id, v.status
  into v_program, v_athlete, v_old, v_description, v_source_program, v_target_status
  from public.training_program_versions v
  join public.training_programs p on p.id = v.program_id
  where v.id = p_version
  for update of p;

  if v_program is null or v_athlete is distinct from auth.uid() then
    raise exception 'Apenas o atleta pode confirmar esta versão.';
  end if;

  if v_target_status is distinct from 'pending' then
    raise exception 'Somente uma versão pendente pode ser confirmada.';
  end if;

  v_category := lower(trim(coalesce(
    substring(v_description from '\[MODALIDADE:\s*([^\]]+)\]'),
    'Musculação'
  )));

  perform pg_advisory_xact_lock(hashtextextended(v_athlete::text || ':category:' || v_category, 0));

  if exists (
    select 1
    from public.training_programs p
    where p.athlete_id = v_athlete
      and p.id <> v_program
      and p.id is distinct from v_source_program
      and p.source_program_id is distinct from v_program
      and p.status = 'active'
      and lower(trim(coalesce(
        substring(p.description from '\[MODALIDADE:\s*([^\]]+)\]'),
        'Musculação'
      ))) = v_category
  ) then
    raise exception 'Já existe outro programa vigente nesta categoria. Arquive-o antes de confirmar o novo.';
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
         'O atleta confirmou o recebimento de uma nova versão.', v_program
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


-- The assigned source is read-only for the athlete at the database boundary.
-- Client-side guards are not authorization: every permissive write policy must
-- distinguish an athlete-owned program from a professional-assigned source.
create or replace function public.nexfit_can_manage_program(p_program uuid)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select exists (
    select 1
    from public.training_programs p
    where p.id = p_program
      and (
        (p.athlete_id = auth.uid() and p.created_by = auth.uid())
        or (
          p.created_by = auth.uid()
          and exists (
            select 1
            from public.athlete_professional_access a
            where a.athlete_id = p.athlete_id
              and a.professional_id = auth.uid()
              and a.status = 'active'
              and a.can_manage_programs
          )
        )
      )
  );
$function$;

revoke all on function public.nexfit_can_manage_program(uuid) from public, anon;
grant execute on function public.nexfit_can_manage_program(uuid) to authenticated, service_role;

-- This direct athlete policy overlaps programs_update, so both paths must be safe.
drop policy if exists "NEXFIT athlete can update own programs" on public.training_programs;
create policy "NEXFIT athlete can update own programs"
on public.training_programs for update to authenticated
using (athlete_id = auth.uid() and created_by = auth.uid())
with check (athlete_id = auth.uid() and created_by = auth.uid());

-- These direct athlete policies overlap the ALL policies that call
-- nexfit_can_manage_program; narrow them too because permissive policies OR together.
drop policy if exists "NEXFIT athlete can edit own subworkouts" on public.training_subworkouts;
create policy "NEXFIT athlete can edit own subworkouts"
on public.training_subworkouts for update to authenticated
using (exists (
  select 1
  from public.training_program_versions v
  join public.training_programs p on p.id = v.program_id
  where v.id = training_subworkouts.version_id
    and p.athlete_id = auth.uid()
    and p.created_by = auth.uid()
))
with check (exists (
  select 1
  from public.training_program_versions v
  join public.training_programs p on p.id = v.program_id
  where v.id = training_subworkouts.version_id
    and p.athlete_id = auth.uid()
    and p.created_by = auth.uid()
));

drop policy if exists "NEXFIT athlete can delete own unused subworkouts" on public.training_subworkouts;
create policy "NEXFIT athlete can delete own unused subworkouts"
on public.training_subworkouts for delete to authenticated
using (exists (
  select 1
  from public.training_program_versions v
  join public.training_programs p on p.id = v.program_id
  where v.id = training_subworkouts.version_id
    and p.athlete_id = auth.uid()
    and p.created_by = auth.uid()
));

drop policy if exists "NEXFIT athlete can edit own exercises" on public.training_exercises;
create policy "NEXFIT athlete can edit own exercises"
on public.training_exercises for update to authenticated
using (exists (
  select 1
  from public.training_subworkouts sw
  join public.training_program_versions v on v.id = sw.version_id
  join public.training_programs p on p.id = v.program_id
  where sw.id = training_exercises.subworkout_id
    and p.athlete_id = auth.uid()
    and p.created_by = auth.uid()
))
with check (exists (
  select 1
  from public.training_subworkouts sw
  join public.training_program_versions v on v.id = sw.version_id
  join public.training_programs p on p.id = v.program_id
  where sw.id = training_exercises.subworkout_id
    and p.athlete_id = auth.uid()
    and p.created_by = auth.uid()
));

drop policy if exists "NEXFIT athlete can delete own unused exercises" on public.training_exercises;
create policy "NEXFIT athlete can delete own unused exercises"
on public.training_exercises for delete to authenticated
using (exists (
  select 1
  from public.training_subworkouts sw
  join public.training_program_versions v on v.id = sw.version_id
  join public.training_programs p on p.id = v.program_id
  where sw.id = training_exercises.subworkout_id
    and p.athlete_id = auth.uid()
    and p.created_by = auth.uid()
));

commit;
