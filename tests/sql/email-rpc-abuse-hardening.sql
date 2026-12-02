-- Regression coverage for email RPC account-enumeration and abuse controls.
begin;

insert into auth.users(id, email) values
  ('41000000-0000-4000-8000-000000000001', 'professional@example.test'),
  ('41000000-0000-4000-8000-000000000002', 'athlete@example.test'),
  ('41000000-0000-4000-8000-000000000003', 'unrelated@example.test'),
  ('41000000-0000-4000-8000-000000000010', 'rate-actor-10@example.test'),
  ('41000000-0000-4000-8000-000000000011', 'rate-actor-11@example.test'),
  ('41000000-0000-4000-8000-000000000012', 'rate-actor-12@example.test'),
  ('41000000-0000-4000-8000-000000000013', 'rate-actor-13@example.test'),
  ('41000000-0000-4000-8000-000000000014', 'rate-actor-14@example.test'),
  ('41000000-0000-4000-8000-000000000015', 'rate-actor-15@example.test'),
  ('41000000-0000-4000-8000-000000000020', 'global-rate-actor@example.test')
on conflict (id) do nothing;

insert into public.athlete_professional_access
  (athlete_id, professional_id, status, can_view_history, can_manage_programs)
values
  ('41000000-0000-4000-8000-000000000002',
   '41000000-0000-4000-8000-000000000001',
   'active', true, true)
on conflict (athlete_id, professional_id) do update
set status = excluded.status,
    can_view_history = excluded.can_view_history,
    can_manage_programs = excluded.can_manage_programs;

-- The legacy workout-sharing tables are not part of the minimal training migration set.
-- Create transaction-scoped compatibility fixtures only when they are absent.
create table if not exists public.workout_plans (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id),
  athlete_name text not null,
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_active boolean not null default false,
  start_date date
);
create table if not exists public.workout_shares (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.workout_plans(id),
  owner_id uuid not null references auth.users(id),
  shared_with_user_id uuid not null references auth.users(id),
  permission text not null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  unique (plan_id, shared_with_user_id)
);

insert into public.workout_plans(id, owner_id, athlete_name, name)
values (
  '41000000-0000-4000-8000-000000000099',
  '41000000-0000-4000-8000-000000000001',
  'Atleta teste',
  'Ficha teste'
);

insert into public.workout_plans(id, owner_id, athlete_name, name)
values (
  '41000000-0000-4000-8000-000000000098',
  '41000000-0000-4000-8000-000000000020',
  'Atleta limite',
  'Ficha limite'
);

set local role authenticated;
set local request.jwt.claim.sub = '41000000-0000-4000-8000-000000000001';

do $test$
declare
  v_result uuid;
  v_notifications integer;
  v_limited boolean := false;
  v_share_plan uuid;
  v_programs integer;
  v_shares integer;
  i integer;
begin
  -- Missing, self and existing email targets all return the same null payload.
  v_result := public.nexfit_request_access_by_email('missing-account@example.test');
  if v_result is not null then
    raise exception 'Unknown email leaked a non-null request result';
  end if;

  v_result := public.nexfit_request_access_by_email('professional@example.test');
  if v_result is not null then
    raise exception 'Self-addressed request leaked a non-null result';
  end if;

  v_result := public.nexfit_request_access_by_email('unrelated@example.test');
  if v_result is not null then
    raise exception 'Existing email returned a target-identifying value';
  end if;

  -- An already-active relationship must not be downgraded by a repeated request.
  v_result := public.nexfit_request_access_by_email('athlete@example.test');
  if v_result is not null then
    raise exception 'Active relationship leaked a non-null request result';
  end if;

  -- Repeating an already-pending request must not create another notification.
  perform public.nexfit_request_access_by_email('unrelated@example.test');

  -- Unknown and known-but-ineligible emails both return null for program delivery.
  v_result := public.nexfit_create_program_for_athlete(
    'missing-program-target@example.test', 'Programa privado', null
  );
  if v_result is not null then
    raise exception 'Unknown program target leaked a non-null result';
  end if;

  v_result := public.nexfit_create_program_for_athlete(
    'unrelated@example.test', 'Programa privado', null
  );
  if v_result is not null then
    raise exception 'Ineligible program target leaked a non-null result';
  end if;

  -- An eligible target is processed but the RPC still returns null.
  v_result := public.nexfit_create_program_for_athlete(
    'athlete@example.test', 'Programa teste de privacidade', 'Teste'
  );
  if v_result is not null then
    raise exception 'Successful program delivery exposed a program/target identifier';
  end if;

  v_share_plan := '41000000-0000-4000-8000-000000000099';

  -- Missing, self and existing targets all return null from the email share RPC.
  v_result := public.share_workout_by_email(v_share_plan, 'missing-share@example.test', 'view');
  if v_result is not null then
    raise exception 'Unknown share target leaked a non-null result';
  end if;
  v_result := public.share_workout_by_email(v_share_plan, 'professional@example.test', 'view');
  if v_result is not null then
    raise exception 'Self share leaked a non-null result';
  end if;
  v_result := public.share_workout_by_email(v_share_plan, 'unrelated@example.test', 'view');
  if v_result is not null then
    raise exception 'Successful share exposed a target-identifying value';
  end if;

  -- A caller is limited per action, but cannot exhaust another caller's quota
  -- by repeatedly naming the same recipient.
  perform set_config('request.jwt.claim.sub',
    '41000000-0000-4000-8000-000000000015', true);
  v_limited := false;
  for i in 1..11 loop
    begin
      perform public.nexfit_request_access_by_email('same-target@example.test');
      if i = 11 then
        raise exception 'Expected caller/action-specific rate limit was not enforced';
      end if;
    exception when others then
      if i = 11 and sqlerrm = 'Limite de ações atingido. Aguarde antes de tentar novamente.' then
        v_limited := true;
      else
        raise;
      end if;
    end;
  end loop;
  if not v_limited then
    raise exception 'Caller/action-specific rate limit was not observed';
  end if;

  -- A different caller can still act on that exact same target.
  perform set_config('request.jwt.claim.sub',
    '41000000-0000-4000-8000-000000000014', true);
  perform public.nexfit_request_access_by_email('same-target@example.test');

  -- A single caller is capped at twenty email actions per hour across RPCs.
  -- Use two action types at their individual limits, then a third action.
  perform set_config('request.jwt.claim.sub',
    '41000000-0000-4000-8000-000000000020', true);
  v_limited := false;
  for i in 1..10 loop
    perform public.nexfit_request_access_by_email(
      'global-access-' || i::text || '@example.test'
    );
  end loop;
  for i in 1..10 loop
    perform public.nexfit_create_program_for_athlete(
      'global-program-' || i::text || '@example.test',
      'Programa limite',
      null
    );
  end loop;
  begin
    perform public.share_workout_by_email(
      '41000000-0000-4000-8000-000000000098',
      'global-share@example.test',
      'view'
    );
    raise exception 'Expected caller-wide rate limit was not enforced';
  exception when others then
    if sqlerrm = 'Limite de ações atingido. Aguarde antes de tentar novamente.' then
      v_limited := true;
    else
      raise;
    end if;
  end;
  if not v_limited then
    raise exception 'Caller-wide rate limit was not observed';
  end if;
end
$test$;

reset role;

do $assertions$
declare
  v_notifications integer;
  v_programs integer;
  v_shares integer;
begin
  select count(*) into v_notifications
  from public.app_notifications
  where user_id = '41000000-0000-4000-8000-000000000003'
    and type = 'professional_access_request';
  if v_notifications <> 1 then
    raise exception 'Expected exactly one notification for repeated pending access requests; found %', v_notifications;
  end if;

  if not exists (
    select 1
    from public.athlete_professional_access
    where athlete_id = '41000000-0000-4000-8000-000000000002'
      and professional_id = '41000000-0000-4000-8000-000000000001'
      and status = 'active'
      and can_manage_programs = true
  ) then
    raise exception 'An existing active professional relationship was downgraded or its permissions changed';
  end if;

  select count(*) into v_programs
  from public.training_programs
  where athlete_id = '41000000-0000-4000-8000-000000000002'
    and created_by = '41000000-0000-4000-8000-000000000001'
    and title = 'Programa teste de privacidade';
  if v_programs <> 1 then
    raise exception 'Expected one program for the authorized target; found %', v_programs;
  end if;

  select count(*) into v_shares
  from public.workout_shares s
  join public.workout_plans p on p.id = s.plan_id
  where p.owner_id = '41000000-0000-4000-8000-000000000001'
    and s.shared_with_user_id = '41000000-0000-4000-8000-000000000003';
  if v_shares <> 1 then
    raise exception 'Expected one workout share for the existing target; found %', v_shares;
  end if;

  if not (select relrowsecurity from pg_class where oid = 'public.nexfit_email_action_limits'::regclass) then
    raise exception 'Private email rate-limit table must have RLS enabled';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'nexfit_email_action_limits'
      and policyname = 'nexfit_email_action_limits_deny_api'
      and coalesce(qual, '') = 'false'
      and coalesce(with_check, '') = 'false'
  ) then
    raise exception 'Private email rate-limit table must retain its explicit deny-all API policy';
  end if;

  if has_table_privilege('anon', 'public.nexfit_email_action_limits', 'SELECT')
     or has_table_privilege('anon', 'public.nexfit_email_action_limits', 'INSERT')
     or has_table_privilege('anon', 'public.nexfit_email_action_limits', 'UPDATE')
     or has_table_privilege('anon', 'public.nexfit_email_action_limits', 'DELETE')
     or has_table_privilege('authenticated', 'public.nexfit_email_action_limits', 'SELECT')
     or has_table_privilege('authenticated', 'public.nexfit_email_action_limits', 'INSERT')
     or has_table_privilege('authenticated', 'public.nexfit_email_action_limits', 'UPDATE')
     or has_table_privilege('authenticated', 'public.nexfit_email_action_limits', 'DELETE') then
    raise exception 'API roles must not have direct access to the private email rate-limit table';
  end if;

  if has_table_privilege('service_role', 'public.nexfit_email_action_limits', 'SELECT')
     or has_table_privilege('service_role', 'public.nexfit_email_action_limits', 'INSERT')
     or has_table_privilege('service_role', 'public.nexfit_email_action_limits', 'UPDATE')
     or has_table_privilege('service_role', 'public.nexfit_email_action_limits', 'DELETE') then
    raise exception 'Service role must not have direct access to the private email rate-limit table';
  end if;

  if has_function_privilege('anon', 'public.nexfit_consume_email_action_limit(text)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.nexfit_consume_email_action_limit(text)', 'EXECUTE')
     or has_function_privilege('service_role', 'public.nexfit_consume_email_action_limit(text)', 'EXECUTE') then
    raise exception 'The private email limiter helper must not be directly executable by API roles';
  end if;

  if has_function_privilege('anon', 'public.nexfit_request_access_by_email(text)', 'EXECUTE')
     or has_function_privilege('anon', 'public.nexfit_create_program_for_athlete(text,text,text)', 'EXECUTE')
     or has_function_privilege('anon', 'public.share_workout_by_email(uuid,text,text)', 'EXECUTE') then
    raise exception 'Anonymous users must not execute email-based RPCs';
  end if;

  if not has_function_privilege('authenticated', 'public.nexfit_request_access_by_email(text)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.nexfit_create_program_for_athlete(text,text,text)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.share_workout_by_email(uuid,text,text)', 'EXECUTE') then
    raise exception 'Authenticated users must retain execute access to the email RPCs';
  end if;

  if exists (
    select 1
    from pg_proc helper
    where helper.oid = 'public.nexfit_consume_email_action_limit(text)'::regprocedure
      and exists (
        select 1
        from pg_proc rpc
        where rpc.oid in (
          'public.nexfit_request_access_by_email(text)'::regprocedure,
          'public.nexfit_create_program_for_athlete(text,text,text)'::regprocedure,
          'public.share_workout_by_email(uuid,text,text)'::regprocedure
        )
          and rpc.proowner <> helper.proowner
      )
  ) then
    raise exception 'Email RPCs and their private limiter helper must share an owner for SECURITY DEFINER invocation';
  end if;

  if (
    select helper.proowner <> limits_table.relowner
    from pg_proc helper
    cross join pg_class limits_table
    where helper.oid = 'public.nexfit_consume_email_action_limit(text)'::regprocedure
      and limits_table.oid = 'public.nexfit_email_action_limits'::regclass
  ) then
    raise exception 'Private limiter helper must own its RLS-protected table';
  end if;

  if not exists (
    select 1
    from pg_proc p
    where p.oid = 'public.nexfit_consume_email_action_limit(text)'::regprocedure
      and p.prosecdef
      and coalesce(p.proconfig, array[]::text[]) @> array['search_path=""']
  ) then
    raise exception 'Private email limiter helper must be SECURITY DEFINER with an empty search_path';
  end if;

  if exists (
    select 1
    from pg_proc p
    where p.oid in (
      'public.nexfit_request_access_by_email(text)'::regprocedure,
      'public.nexfit_create_program_for_athlete(text,text,text)'::regprocedure,
      'public.share_workout_by_email(uuid,text,text)'::regprocedure
    )
      and (not p.prosecdef or not (coalesce(p.proconfig, array[]::text[]) @> array['search_path=""']))
  ) then
    raise exception 'Email RPCs must be SECURITY DEFINER with an empty search_path';
  end if;
end
$assertions$;

rollback;
