-- NEXFIT: reduce account enumeration and abuse in email-based RPCs.
-- Stores only SHA-256 email fingerprints in a private, short-lived rate-limit table.
begin;

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.nexfit_email_action_limits (
  bucket_name text not null check (
    bucket_name in (
      'actor_global',
      'target_global',
      'target_action:request_access',
      'target_action:create_program',
      'target_action:share_workout'
    )
  ),
  bucket_key bytea not null,
  window_started_at timestamptz not null,
  attempt_count integer not null check (attempt_count > 0),
  primary key (bucket_name, bucket_key)
);

create index if not exists nexfit_email_action_limits_window_idx
  on public.nexfit_email_action_limits(window_started_at);

alter table public.nexfit_email_action_limits enable row level security;

-- Explicit deny-all policy documents that no API role may access this table.
-- The SECURITY DEFINER limiter helper operates as its owner and does not need API policies.
drop policy if exists nexfit_email_action_limits_deny_api on public.nexfit_email_action_limits;
create policy nexfit_email_action_limits_deny_api
  on public.nexfit_email_action_limits
  for all
  to anon, authenticated, service_role
  using (false)
  with check (false);

revoke all on table public.nexfit_email_action_limits from public, anon, authenticated, service_role;

create or replace function public.nexfit_consume_email_action_limit(
  p_action text,
  p_target_hash bytea
)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_actor_hash bytea;
  v_now timestamptz := clock_timestamp();
  v_actor_count integer;
  v_target_count integer;
  v_action_count integer;
  v_action_limit integer;
begin
  if v_actor is null or p_target_hash is null then
    return false;
  end if;

  v_action_limit := case p_action
    when 'request_access' then 5
    when 'create_program' then 3
    when 'share_workout' then 5
    else null
  end;

  if v_action_limit is null then
    return false;
  end if;

  v_actor_hash := extensions.digest(convert_to(v_actor::text, 'UTF8'), 'sha256');

  insert into public.nexfit_email_action_limits as bucket
    (bucket_name, bucket_key, window_started_at, attempt_count)
  values ('actor_global', v_actor_hash, v_now, 1)
  on conflict (bucket_name, bucket_key) do update
    set attempt_count = case
          when bucket.window_started_at <= v_now - interval '1 hour' then 1
          else bucket.attempt_count + 1
        end,
        window_started_at = case
          when bucket.window_started_at <= v_now - interval '1 hour' then v_now
          else bucket.window_started_at
        end
  returning attempt_count into v_actor_count;

  insert into public.nexfit_email_action_limits as bucket
    (bucket_name, bucket_key, window_started_at, attempt_count)
  values ('target_global', p_target_hash, v_now, 1)
  on conflict (bucket_name, bucket_key) do update
    set attempt_count = case
          when bucket.window_started_at <= v_now - interval '1 hour' then 1
          else bucket.attempt_count + 1
        end,
        window_started_at = case
          when bucket.window_started_at <= v_now - interval '1 hour' then v_now
          else bucket.window_started_at
        end
  returning attempt_count into v_target_count;

  insert into public.nexfit_email_action_limits as bucket
    (bucket_name, bucket_key, window_started_at, attempt_count)
  values ('target_action:' || p_action, p_target_hash, v_now, 1)
  on conflict (bucket_name, bucket_key) do update
    set attempt_count = case
          when bucket.window_started_at <= v_now - interval '1 hour' then 1
          else bucket.attempt_count + 1
        end,
        window_started_at = case
          when bucket.window_started_at <= v_now - interval '1 hour' then v_now
          else bucket.window_started_at
        end
  returning attempt_count into v_action_count;

  -- Keep the private limiter bounded without requiring a scheduled job.
  delete from public.nexfit_email_action_limits
  where window_started_at < v_now - interval '30 days';

  return v_actor_count <= 20
     and v_target_count <= 10
     and v_action_count <= v_action_limit;
end;
$function$;

revoke all on function public.nexfit_consume_email_action_limit(text, bytea)
  from public, anon, authenticated, service_role;

create or replace function public.nexfit_request_access_by_email(p_email text)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_athlete uuid;
  v_access uuid;
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_email_hash bytea;
begin
  if v_actor is null then
    raise exception 'Autenticação necessária.';
  end if;

  if v_email = '' or length(v_email) > 320 then
    return null;
  end if;

  v_email_hash := extensions.digest(convert_to(v_email, 'UTF8'), 'sha256');
  if not public.nexfit_consume_email_action_limit('request_access', v_email_hash) then
    raise exception 'Limite de ações por e-mail atingido. Aguarde antes de tentar novamente.';
  end if;

  select u.id into v_athlete
  from auth.users u
  where lower(u.email) = v_email
  limit 1;

  -- Same successful response for unknown and self-addressed emails.
  if v_athlete is null or v_athlete = v_actor then
    return null;
  end if;

  insert into public.athlete_professional_access as existing
    (athlete_id, professional_id, status)
  values (v_athlete, v_actor, 'pending')
  on conflict (athlete_id, professional_id) do update
    set status = 'pending',
        requested_at = now(),
        decided_at = null
    where existing.status = 'revoked'
  returning id into v_access;

  -- An already-pending request is idempotent and must not notify again.
  if v_access is not null then
    insert into public.app_notifications(user_id, type, title, body)
    values (
      v_athlete,
      'professional_access_request',
      'Pedido de acesso profissional',
      'Um profissional solicitou acesso. Revise as permissões antes de aprovar.'
    );
  end if;

  -- Keep the existing UUID return contract, but never expose target existence.
  return null;
end;
$function$;

create or replace function public.nexfit_create_program_for_athlete(
  p_email text,
  p_title text,
  p_description text default null
)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_athlete uuid;
  v_program uuid;
  v_version uuid;
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_email_hash bytea;
begin
  if v_actor is null then
    raise exception 'Autenticação necessária.';
  end if;
  if nullif(trim(p_title), '') is null then
    raise exception 'Informe o nome do programa.';
  end if;
  if v_email = '' or length(v_email) > 320 then
    return null;
  end if;

  v_email_hash := extensions.digest(convert_to(v_email, 'UTF8'), 'sha256');
  if not public.nexfit_consume_email_action_limit('create_program', v_email_hash) then
    raise exception 'Limite de ações por e-mail atingido. Aguarde antes de tentar novamente.';
  end if;

  select u.id into v_athlete
  from auth.users u
  where lower(u.email) = v_email
  limit 1;

  -- Missing accounts, self-targets and accounts without active permission
  -- intentionally share the same null response.
  if v_athlete is null or v_athlete = v_actor then
    return null;
  end if;

  if not exists (
    select 1
    from public.athlete_professional_access a
    where a.athlete_id = v_athlete
      and a.professional_id = v_actor
      and a.status = 'active'
      and a.can_manage_programs
  ) then
    return null;
  end if;

  insert into public.training_programs
    (athlete_id, created_by, title, description, status)
  values
    (v_athlete, v_actor, trim(p_title), nullif(trim(p_description), ''), 'pending')
  returning id into v_program;

  insert into public.training_program_versions
    (program_id, version_number, created_by, change_note, status)
  values
    (v_program, 1, v_actor, 'Versão inicial', 'pending')
  returning id into v_version;

  update public.training_programs
  set current_version_id = v_version, updated_at = now()
  where id = v_program;

  insert into public.app_notifications(user_id, type, title, body, entity_id)
  values (
    v_athlete,
    'program_received',
    'Novo programa recebido',
    'Um profissional enviou um programa para sua análise.',
    v_program
  );

  return null;
end;
$function$;

create or replace function public.share_workout_by_email(
  p_plan_id uuid,
  p_email text,
  p_permission text
)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_actor uuid := auth.uid();
  v_target uuid;
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_email_hash bytea;
begin
  if v_actor is null then
    raise exception 'É necessário estar autenticado.';
  end if;
  if p_permission is null or p_permission not in ('view', 'edit') then
    raise exception 'Permissão inválida.';
  end if;
  if not exists (
    select 1
    from public.workout_plans p
    where p.id = p_plan_id and p.owner_id = v_actor
  ) then
    raise exception 'Você só pode compartilhar suas próprias fichas.';
  end if;
  if v_email = '' or length(v_email) > 320 then
    return null;
  end if;

  v_email_hash := extensions.digest(convert_to(v_email, 'UTF8'), 'sha256');
  if not public.nexfit_consume_email_action_limit('share_workout', v_email_hash) then
    raise exception 'Limite de ações por e-mail atingido. Aguarde antes de tentar novamente.';
  end if;

  select u.id into v_target
  from auth.users u
  where lower(u.email) = v_email
  limit 1;

  if v_target is not null and v_target <> v_actor then
    insert into public.workout_shares
      (plan_id, owner_id, shared_with_user_id, permission, revoked_at)
    values (p_plan_id, v_actor, v_target, p_permission, null)
    on conflict (plan_id, shared_with_user_id) do update
      set permission = excluded.permission, revoked_at = null;
  end if;

  -- Null for both successful and non-matching targets prevents account enumeration.
  return null;
end;
$function$;

revoke all on function public.nexfit_request_access_by_email(text) from public, anon;
revoke all on function public.nexfit_create_program_for_athlete(text, text, text) from public, anon;
revoke all on function public.share_workout_by_email(uuid, text, text) from public, anon;
grant execute on function public.nexfit_request_access_by_email(text) to authenticated, service_role;
grant execute on function public.nexfit_create_program_for_athlete(text, text, text) to authenticated, service_role;
grant execute on function public.share_workout_by_email(uuid, text, text) to authenticated, service_role;

commit;
