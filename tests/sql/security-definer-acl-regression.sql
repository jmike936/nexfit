-- Post-migration security regression assertions.
-- Runs after all migrations in the disposable PostgreSQL CI database.
DO $$
DECLARE
  function_signature text;
  public_table text;
BEGIN
  -- All SECURITY DEFINER RPCs found in the production audit must reject anon
  -- while remaining executable by authenticated and service_role.
  IF to_regprocedure('public.nexfit_confirm_program_version(uuid)') IS NULL THEN
    RAISE EXCEPTION 'Required function nexfit_confirm_program_version(uuid) is missing';
  END IF;

  FOREACH function_signature IN ARRAY ARRAY[
    'public.activate_workout_plan(uuid)',
    'public.can_access_workout_plan(uuid,boolean)',
    'public.nexfit_can_manage_program(uuid)',
    'public.nexfit_can_read_program(uuid)',
    'public.nexfit_confirm_program_version(uuid)',
    'public.nexfit_copy_public_program(uuid)',
    'public.nexfit_create_own_program(text,text,text)',
    'public.nexfit_is_admin()',
    'public.share_workout_by_email(uuid,text,text)'
  ] LOOP
    IF to_regprocedure(function_signature) IS NULL THEN
      CONTINUE;
    END IF;
    IF has_function_privilege('anon', function_signature, 'EXECUTE') THEN
      RAISE EXCEPTION 'anon still has EXECUTE on %', function_signature;
    END IF;
    IF NOT has_function_privilege('authenticated', function_signature, 'EXECUTE') THEN
      RAISE EXCEPTION 'authenticated is missing EXECUTE on %', function_signature;
    END IF;
    IF NOT has_function_privilege('service_role', function_signature, 'EXECUTE') THEN
      RAISE EXCEPTION 'service_role is missing EXECUTE on %', function_signature;
    END IF;
  END LOOP;

  -- The authentication guard must be present in the deployed function body.
  IF position('AUTH.UID() IS NULL' in upper(pg_get_functiondef(
    'public.nexfit_confirm_program_version(uuid)'::regprocedure
  ))) = 0 THEN
    RAISE EXCEPTION 'nexfit_confirm_program_version is missing its null-authentication guard';
  END IF;

  -- anon must have no table privileges in public.
  FOR public_table IN
    SELECT format('%I.%I', n.nspname, c.relname)
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind IN ('r','p','v','m','f')
  LOOP
    IF has_table_privilege('anon', public_table, 'SELECT')
       OR has_table_privilege('anon', public_table, 'INSERT')
       OR has_table_privilege('anon', public_table, 'UPDATE')
       OR has_table_privilege('anon', public_table, 'DELETE')
       OR has_table_privilege('anon', public_table, 'TRUNCATE')
       OR has_table_privilege('anon', public_table, 'REFERENCES')
       OR has_table_privilege('anon', public_table, 'TRIGGER') THEN
      RAISE EXCEPTION 'anon retains a table privilege on %', public_table;
    END IF;

    IF has_table_privilege('authenticated', public_table, 'TRUNCATE')
       OR has_table_privilege('authenticated', public_table, 'REFERENCES')
       OR has_table_privilege('authenticated', public_table, 'TRIGGER') THEN
      RAISE EXCEPTION 'authenticated retains an administrative table privilege on %', public_table;
    END IF;
    IF current_setting('server_version_num')::integer >= 170000
       AND (has_table_privilege('anon', public_table, 'MAINTAIN')
            OR has_table_privilege('authenticated', public_table, 'MAINTAIN')) THEN
      RAISE EXCEPTION 'authenticated retains MAINTAIN on %', public_table;
    END IF;
  END LOOP;

  -- Global defaults must not grant PUBLIC EXECUTE; schema defaults must not grant anon/authenticated.
  IF EXISTS (
    SELECT 1
    FROM pg_default_acl d
    CROSS JOIN LATERAL aclexplode(d.defaclacl) acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND d.defaclnamespace = 0
      AND d.defaclobjtype = 'f'
      AND acl.grantee = 0
      AND acl.privilege_type = 'EXECUTE'
  ) THEN
    RAISE EXCEPTION 'postgres global default privileges still grant function EXECUTE to PUBLIC';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_default_acl d
    JOIN pg_namespace n ON n.oid = d.defaclnamespace
    CROSS JOIN LATERAL aclexplode(d.defaclacl) acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND n.nspname = 'public'
      AND d.defaclobjtype = 'f'
      AND acl.grantee IN ('anon'::regrole, 'authenticated'::regrole)
      AND acl.privilege_type = 'EXECUTE'
  ) THEN
    RAISE EXCEPTION 'postgres default privileges still grant function EXECUTE to anon/authenticated';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_roles r
    JOIN pg_default_acl d ON d.defaclrole = r.oid
    CROSS JOIN LATERAL aclexplode(d.defaclacl) acl
    WHERE r.rolname = 'supabase_admin'
      AND d.defaclnamespace = 0
      AND d.defaclobjtype = 'f'
      AND acl.grantee = 0
      AND acl.privilege_type = 'EXECUTE'
  ) THEN
    RAISE EXCEPTION 'supabase_admin global default privileges still grant function EXECUTE to PUBLIC';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_roles r
    JOIN pg_default_acl d ON d.defaclrole = r.oid
    JOIN pg_namespace n ON n.oid = d.defaclnamespace
    CROSS JOIN LATERAL aclexplode(d.defaclacl) acl
    WHERE r.rolname = 'supabase_admin'
      AND n.nspname = 'public'
      AND d.defaclobjtype = 'f'
      AND acl.grantee IN ('anon'::regrole, 'authenticated'::regrole)
      AND acl.privilege_type = 'EXECUTE'
  ) THEN
    RAISE EXCEPTION 'supabase_admin default privileges still grant function EXECUTE to anon/authenticated';
  END IF;
END
$$;

-- A function created after the migration must not inherit anon/authenticated EXECUTE.
CREATE FUNCTION public.__nexfit_acl_default_probe()
RETURNS integer
LANGUAGE sql
AS $probe$ SELECT 1 $probe$;
DO $assert$
BEGIN
  IF has_function_privilege('anon', 'public.__nexfit_acl_default_probe()', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.__nexfit_acl_default_probe()', 'EXECUTE') THEN
    RAISE EXCEPTION 'A newly created function inherited an unreviewed EXECUTE grant';
  END IF;
END
$assert$;
DROP FUNCTION public.__nexfit_acl_default_probe();

-- Confirm an authenticated session without a JWT subject fails closed at the function body.
SET ROLE authenticated;
SET request.jwt.claim.sub = '';
DO $$
BEGIN
  BEGIN
    PERFORM public.nexfit_confirm_program_version('00000000-0000-4000-8000-000000000000');
    RAISE EXCEPTION 'Unauthenticated call unexpectedly succeeded';
  EXCEPTION
    WHEN raise_exception THEN
      IF SQLERRM <> 'Autenticação necessária.' THEN
        RAISE;
      END IF;
  END;
END
$$;
RESET ROLE;


-- Temporary relations must not shadow objects read by SECURITY DEFINER helpers.
-- The fake rows would make the legacy unqualified implementation return true.
CREATE TEMP TABLE training_programs (
  id uuid,
  athlete_id uuid,
  created_by uuid
);
CREATE TEMP TABLE athlete_professional_access (
  athlete_id uuid,
  professional_id uuid,
  status text,
  can_manage_programs boolean
);
INSERT INTO pg_temp.training_programs(id,athlete_id,created_by)
VALUES (
  'f1000000-0000-4000-8000-000000000001',
  'f2000000-0000-4000-8000-000000000001',
  'f3000000-0000-4000-8000-000000000001'
);
INSERT INTO pg_temp.athlete_professional_access(athlete_id,professional_id,status,can_manage_programs)
VALUES (
  'f2000000-0000-4000-8000-000000000001',
  'f3000000-0000-4000-8000-000000000001',
  'active',
  true
);
SET ROLE authenticated;
SET request.jwt.claim.sub = 'f3000000-0000-4000-8000-000000000001';
DO $shadowing$
BEGIN
  IF public.nexfit_can_manage_program('f1000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'nexfit_can_manage_program resolved a temporary shadow relation';
  END IF;
END
$shadowing$;
RESET ROLE;
RESET request.jwt.claim.sub;
DROP TABLE pg_temp.athlete_professional_access;
DROP TABLE pg_temp.training_programs;

-- SECURITY DEFINER functions present in the versioned schema and using
-- fully-qualified references must pin their function-local search_path.
DO $search_path$
DECLARE
  function_signature text;
BEGIN
  FOREACH function_signature IN ARRAY ARRAY[
    'public.nexfit_can_read_program(uuid)',
    'public.nexfit_confirm_program_version(uuid)',
    'public.nexfit_copy_public_program(uuid)',
    'public.nexfit_create_own_program(text,text,text)',
    'public.nexfit_create_program_for_athlete(text,text,text)',
    'public.nexfit_request_access_by_email(text)',
    'public.nexfit_log_athlete_assessment_event()'
  ] LOOP
    IF to_regprocedure(function_signature) IS NULL THEN
      RAISE EXCEPTION 'Required function % is missing', function_signature;
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_proc p
      WHERE p.oid = to_regprocedure(function_signature)
        AND p.prosecdef
        AND EXISTS (
          SELECT 1
          FROM unnest(coalesce(p.proconfig, ARRAY[]::text[])) AS config(setting)
          WHERE config.setting IN ('search_path=""', 'search_path=')
        )
    ) THEN
      RAISE EXCEPTION 'Function % is not SECURITY DEFINER with an empty search_path', function_signature;
    END IF;
  END LOOP;
END
$search_path$;

-- Legacy functions are optional in clean installs. If a legacy signature exists
-- (as it does in upgraded production databases), require SECURITY DEFINER and
-- a pinned empty search_path after the conditional hardening migration.
DO $legacy_search_path$
DECLARE
  function_signature text;
BEGIN
  FOREACH function_signature IN ARRAY ARRAY[
    'public.activate_workout_plan(uuid)',
    'public.can_access_workout_plan(uuid,boolean)',
    'public.nexfit_is_admin()',
    'public.share_workout_by_email(uuid,text,text)'
  ] LOOP
    IF to_regprocedure(function_signature) IS NOT NULL AND NOT EXISTS (
      SELECT 1
      FROM pg_proc p
      WHERE p.oid = to_regprocedure(function_signature)
        AND p.prosecdef
        AND EXISTS (
          SELECT 1
          FROM unnest(coalesce(p.proconfig, ARRAY[]::text[])) AS config(setting)
          WHERE config.setting IN ('search_path=""', 'search_path=')
        )
    ) THEN
      RAISE EXCEPTION 'Legacy function % does not have SECURITY DEFINER with an empty search_path', function_signature;
    END IF;
  END LOOP;
END
$legacy_search_path$;
