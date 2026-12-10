-- RLS inventory and SECURITY DEFINER helper-grant assertions.
-- Runs only in the disposable PostgreSQL database used by GitHub Actions.
-- Regression: mixed expressions must retain existing wrappers and wrap every raw call.
DO $mixed_auth_regression$
DECLARE
  v_expression text := '( SELECT AUTH.UID ( ) AS uid ) = auth.uid() AND auth.jwt() = (select auth.jwt() AS jwt)';
  uid_wrappers integer;
  jwt_wrappers integer;
BEGIN
  IF regexp_replace(
       v_expression,
       '\(\s*select\s+auth\.(uid|jwt)\s*\(\s*\)\s*(?:as\s+[a-z_][a-z0-9_]*)?\s*\)',
       '',
       'gi'
     ) !~* 'auth\.(uid|jwt)\s*\(' THEN
    RAISE EXCEPTION 'Mixed expression detector missed an unwrapped auth call';
  END IF;

  v_expression := regexp_replace(
    v_expression,
    '\(\s*select\s+auth\.uid\s*\(\s*\)\s*(?:as\s+[a-z_][a-z0-9_]*)?\s*\)',
    '__NEXFIT_WRAPPED_AUTH_UID_20261202__',
    'gi'
  );
  v_expression := regexp_replace(
    v_expression,
    '\(\s*select\s+auth\.jwt\s*\(\s*\)\s*(?:as\s+[a-z_][a-z0-9_]*)?\s*\)',
    '__NEXFIT_WRAPPED_AUTH_JWT_20261202__',
    'gi'
  );
  v_expression := regexp_replace(v_expression, 'auth\.uid\s*\(\s*\)', '(select auth.uid())', 'gi');
  v_expression := regexp_replace(v_expression, 'auth\.jwt\s*\(\s*\)', '(select auth.jwt())', 'gi');
  v_expression := replace(v_expression, '__NEXFIT_WRAPPED_AUTH_UID_20261202__', '(select auth.uid())');
  v_expression := replace(v_expression, '__NEXFIT_WRAPPED_AUTH_JWT_20261202__', '(select auth.jwt())');

  IF regexp_replace(
       v_expression,
       '\(\s*select\s+auth\.(uid|jwt)\s*\(\s*\)\s*(?:as\s+[a-z_][a-z0-9_]*)?\s*\)',
       '',
       'gi'
     ) ~* 'auth\.(uid|jwt)\s*\(' THEN
    RAISE EXCEPTION 'Mixed auth expression still contains an unwrapped auth call: %', v_expression;
  END IF;

  uid_wrappers := (length(v_expression) - length(replace(v_expression, '(select auth.uid())', ''))) / length('(select auth.uid())');
  jwt_wrappers := (length(v_expression) - length(replace(v_expression, '(select auth.jwt())', ''))) / length('(select auth.jwt())');
  IF uid_wrappers <> 2 OR jwt_wrappers <> 2 THEN
    RAISE EXCEPTION 'Expected two wrapped calls for each auth function; expression: %', v_expression;
  END IF;
END
$mixed_auth_regression$;

DO $$
DECLARE
  unprotected_tables text;
  tables_without_policies text;
BEGIN
  SELECT string_agg(format('%I.%I',n.nspname,c.relname),', ' ORDER BY c.relname)
  INTO unprotected_tables
  FROM pg_class c
  JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public' AND c.relkind IN ('r','p')
    AND NOT c.relrowsecurity;

  IF unprotected_tables IS NOT NULL THEN
    RAISE EXCEPTION 'Public tables without RLS enabled: %', unprotected_tables;
  END IF;

  SELECT string_agg(format('%I.%I',n.nspname,c.relname),', ' ORDER BY c.relname)
  INTO tables_without_policies
  FROM pg_class c
  JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public' AND c.relkind IN ('r','p')
    AND NOT EXISTS (
      SELECT 1 FROM pg_policies p
      WHERE p.schemaname=n.nspname AND p.tablename=c.relname
    );

  IF tables_without_policies IS NOT NULL THEN
    RAISE EXCEPTION 'Public tables without an RLS policy: %', tables_without_policies;
  END IF;

  IF NOT (SELECT relforcerowsecurity FROM pg_class WHERE oid='public.activities'::regclass) THEN
    RAISE EXCEPTION 'activities must retain FORCE ROW LEVEL SECURITY';
  END IF;

  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='storage.objects'::regclass) THEN
    RAISE EXCEPTION 'storage.objects must have RLS enabled';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='training_set_logs'
      AND policyname='logs_delete'
  ) THEN
    RAISE EXCEPTION 'Duplicate legacy training_set_logs DELETE policy remains';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='training_set_logs'
      AND policyname='NEXFIT athlete can delete own set logs'
      AND cmd='DELETE' AND roles @> ARRAY['authenticated']::name[]
  ) THEN
    RAISE EXCEPTION 'Canonical athlete set-log DELETE policy is missing';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public'
      AND (
        regexp_replace(
          coalesce(qual,''),
          '\(\s*select\s+auth\.(uid|jwt)\s*\(\s*\)\s*(?:as\s+[a-z_][a-z0-9_]*)?\s*\)',
          '',
          'gi'
        ) ~* 'auth\.(uid|jwt)\s*\('
        OR
        regexp_replace(
          coalesce(with_check,''),
          '\(\s*select\s+auth\.(uid|jwt)\s*\(\s*\)\s*(?:as\s+[a-z_][a-z0-9_]*)?\s*\)',
          '',
          'gi'
        ) ~* 'auth\.(uid|jwt)\s*\('
      )) THEN
    RAISE EXCEPTION 'An unwrapped auth.uid/auth.jwt call remains in an RLS policy';
  END IF;

  IF has_function_privilege('anon','public.nexfit_can_manage_program(uuid)','EXECUTE')
     OR has_function_privilege('anon','public.nexfit_can_read_program(uuid)','EXECUTE')
     OR has_function_privilege('anon','public.nexfit_request_access_by_email(text)','EXECUTE') THEN
    RAISE EXCEPTION 'An anon role can execute a protected SECURITY DEFINER helper';
  END IF;

  IF NOT has_function_privilege('authenticated','public.nexfit_can_manage_program(uuid)','EXECUTE')
     OR NOT has_function_privilege('authenticated','public.nexfit_can_read_program(uuid)','EXECUTE')
     OR NOT has_function_privilege('authenticated','public.nexfit_request_access_by_email(text)','EXECUTE') THEN
    RAISE EXCEPTION 'Authenticated role is missing required helper execution grants';
  END IF;

  IF NOT has_function_privilege('service_role','public.nexfit_can_manage_program(uuid)','EXECUTE')
     OR NOT has_function_privilege('service_role','public.nexfit_can_read_program(uuid)','EXECUTE')
     OR NOT has_function_privilege('service_role','public.nexfit_request_access_by_email(text)','EXECUTE') THEN
    RAISE EXCEPTION 'service_role is missing required helper execution grants';
  END IF;
END $$;

SELECT count(*) AS public_tables_with_rls
FROM pg_class c
JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relkind IN ('r','p') AND c.relrowsecurity;
