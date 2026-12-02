-- Regression test for SECURITY DEFINER temporary-schema shadowing.
-- Runs after all migrations in the disposable PostgreSQL CI database.
-- A fake row is created only in this session's pg_temp schema. The hardened
-- helper must still consult public.training_programs and return false.
DO $$
DECLARE
  fake_user uuid := 'f1000000-0000-4000-8000-000000000001';
  fake_program uuid := 'f2000000-0000-4000-8000-000000000001';
  function_config text[];
BEGIN
  IF to_regprocedure('public.nexfit_can_manage_program(uuid)') IS NULL THEN
    RAISE EXCEPTION 'Required function nexfit_can_manage_program(uuid) is missing';
  END IF;

  SELECT proconfig INTO function_config
  FROM pg_proc
  WHERE oid = 'public.nexfit_can_manage_program(uuid)'::regprocedure;

  IF NOT coalesce(function_config @> ARRAY['search_path=""'], false) THEN
    RAISE EXCEPTION 'nexfit_can_manage_program must pin an empty search_path; got %', function_config;
  END IF;

  CREATE TEMP TABLE training_programs (
    id uuid PRIMARY KEY,
    athlete_id uuid NOT NULL,
    created_by uuid NOT NULL
  );

  CREATE TEMP TABLE athlete_professional_access (
    athlete_id uuid NOT NULL,
    professional_id uuid NOT NULL,
    status text NOT NULL,
    can_manage_programs boolean NOT NULL
  );

  INSERT INTO pg_temp.training_programs(id, athlete_id, created_by)
  VALUES (fake_program, fake_user, fake_user);

  PERFORM set_config('request.jwt.claim.sub', fake_user::text, true);
  SET LOCAL ROLE authenticated;

  IF public.nexfit_can_manage_program(fake_program) IS DISTINCT FROM false THEN
    RAISE EXCEPTION
      'SECURITY DEFINER helper trusted a temporary training_programs shadow table';
  END IF;

  RESET ROLE;
END
$$;
