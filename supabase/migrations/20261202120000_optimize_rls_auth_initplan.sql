-- Optimize stable auth claims in RLS predicates without changing policy roles,
-- commands, or boolean expressions. Existing scalar SELECT wrappers are preserved.
-- Remove only the verified duplicate athlete DELETE policy on training_set_logs.
BEGIN;

DO $migration$
DECLARE
  policy_row record;
  using_expression text;
  check_expression text;
  using_clause text;
  check_clause text;
BEGIN
  FOR policy_row IN
    SELECT schemaname, tablename, policyname, qual, with_check
    FROM pg_policies
    WHERE schemaname = 'public'
      AND (
        regexp_replace(
          coalesce(qual, ''),
          '\(\s*select\s+auth\.(uid|jwt)\s*\(\s*\)\s*(?:as\s+[a-z_][a-z0-9_]*)?\s*\)',
          '',
          'gi'
        ) ~* 'auth\.(uid|jwt)\s*\('
        OR
        regexp_replace(
          coalesce(with_check, ''),
          '\(\s*select\s+auth\.(uid|jwt)\s*\(\s*\)\s*(?:as\s+[a-z_][a-z0-9_]*)?\s*\)',
          '',
          'gi'
        ) ~* 'auth\.(uid|jwt)\s*\('
      )
  LOOP
    using_expression := policy_row.qual;
    check_expression := policy_row.with_check;

    IF using_expression IS NOT NULL THEN
      -- Protect already-wrapped calls before replacing every remaining occurrence.
      using_expression := regexp_replace(
        using_expression,
        '\(\s*select\s+auth\.uid\s*\(\s*\)\s*(?:as\s+[a-z_][a-z0-9_]*)?\s*\)',
        '__NEXFIT_WRAPPED_AUTH_UID_20261202__',
        'gi'
      );
      using_expression := regexp_replace(
        using_expression,
        '\(\s*select\s+auth\.jwt\s*\(\s*\)\s*(?:as\s+[a-z_][a-z0-9_]*)?\s*\)',
        '__NEXFIT_WRAPPED_AUTH_JWT_20261202__',
        'gi'
      );
      using_expression := regexp_replace(using_expression, 'auth\.uid\s*\(\s*\)', '(select auth.uid())', 'gi');
      using_expression := regexp_replace(using_expression, 'auth\.jwt\s*\(\s*\)', '(select auth.jwt())', 'gi');
      using_expression := replace(using_expression, '__NEXFIT_WRAPPED_AUTH_UID_20261202__', '(select auth.uid())');
      using_expression := replace(using_expression, '__NEXFIT_WRAPPED_AUTH_JWT_20261202__', '(select auth.jwt())');
    END IF;

    IF check_expression IS NOT NULL THEN
      check_expression := regexp_replace(
        check_expression,
        '\(\s*select\s+auth\.uid\s*\(\s*\)\s*(?:as\s+[a-z_][a-z0-9_]*)?\s*\)',
        '__NEXFIT_WRAPPED_AUTH_UID_20261202__',
        'gi'
      );
      check_expression := regexp_replace(
        check_expression,
        '\(\s*select\s+auth\.jwt\s*\(\s*\)\s*(?:as\s+[a-z_][a-z0-9_]*)?\s*\)',
        '__NEXFIT_WRAPPED_AUTH_JWT_20261202__',
        'gi'
      );
      check_expression := regexp_replace(check_expression, 'auth\.uid\s*\(\s*\)', '(select auth.uid())', 'gi');
      check_expression := regexp_replace(check_expression, 'auth\.jwt\s*\(\s*\)', '(select auth.jwt())', 'gi');
      check_expression := replace(check_expression, '__NEXFIT_WRAPPED_AUTH_UID_20261202__', '(select auth.uid())');
      check_expression := replace(check_expression, '__NEXFIT_WRAPPED_AUTH_JWT_20261202__', '(select auth.jwt())');
    END IF;

    using_clause := CASE
      WHEN using_expression IS NULL THEN ''
      ELSE format(' USING (%s)', using_expression)
    END;
    check_clause := CASE
      WHEN check_expression IS NULL THEN ''
      ELSE format(' WITH CHECK (%s)', check_expression)
    END;

    EXECUTE format(
      'ALTER POLICY %I ON %I.%I%s%s',
      policy_row.policyname,
      policy_row.schemaname,
      policy_row.tablename,
      using_clause,
      check_clause
    );
  END LOOP;
END
$migration$;

-- These two policies had the same authenticated DELETE predicate:
-- a set log is deletable iff its parent session belongs to auth.uid().
-- Keep the descriptive policy and remove the redundant legacy alias.
DROP POLICY IF EXISTS logs_delete ON public.training_set_logs;

COMMIT;
