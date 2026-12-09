-- Pin SECURITY DEFINER functions present in the versioned schema
-- whose relation references are already schema-qualified.
-- This changes function-local configuration only; no bodies, owners, ACLs,
-- triggers, policies, or data rows are changed.

BEGIN;

ALTER FUNCTION public.nexfit_can_read_program(uuid)
  SET search_path = '';

ALTER FUNCTION public.nexfit_confirm_program_version(uuid)
  SET search_path = '';

ALTER FUNCTION public.nexfit_copy_public_program(uuid)
  SET search_path = '';

ALTER FUNCTION public.nexfit_create_own_program(text, text, text)
  SET search_path = '';

ALTER FUNCTION public.nexfit_create_program_for_athlete(text, text, text)
  SET search_path = '';

ALTER FUNCTION public.nexfit_request_access_by_email(text)
  SET search_path = '';

ALTER FUNCTION public.nexfit_log_athlete_assessment_event()
  SET search_path = '';



-- Harden legacy SECURITY DEFINER functions that exist in upgraded databases
-- but are intentionally absent from the clean-install migration chain.
-- Their current bodies were audited and use schema-qualified relations.
DO $legacy_search_path$
DECLARE
  function_signature text;
  function_oid regprocedure;
BEGIN
  FOREACH function_signature IN ARRAY ARRAY[
    'public.activate_workout_plan(uuid)',
    'public.can_access_workout_plan(uuid,boolean)',
    'public.nexfit_is_admin()',
    'public.share_workout_by_email(uuid,text,text)'
  ] LOOP
    function_oid := to_regprocedure(function_signature);
    IF function_oid IS NOT NULL THEN
      EXECUTE format(
        'ALTER FUNCTION %s SET search_path = %L',
        function_oid,
        ''
      );
    END IF;
  END LOOP;
END
$legacy_search_path$;

COMMIT;
