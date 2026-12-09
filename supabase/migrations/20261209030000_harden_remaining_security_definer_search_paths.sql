-- Pin the remaining SECURITY DEFINER functions whose relation references
-- are already schema-qualified. This changes function-local configuration only:
-- no function body, owner, ACL, trigger, policy, or data is changed.

BEGIN;

ALTER FUNCTION public.activate_workout_plan(uuid)
  SET search_path = '';

ALTER FUNCTION public.can_access_workout_plan(uuid, boolean)
  SET search_path = '';

ALTER FUNCTION public.nexfit_can_read_program(uuid)
  SET search_path = '';

ALTER FUNCTION public.nexfit_confirm_program_version(uuid)
  SET search_path = '';

ALTER FUNCTION public.nexfit_copy_public_program(uuid)
  SET search_path = '';

ALTER FUNCTION public.nexfit_create_own_program(text, text, text)
  SET search_path = '';

ALTER FUNCTION public.nexfit_is_admin()
  SET search_path = '';

ALTER FUNCTION public.nexfit_log_athlete_assessment_event()
  SET search_path = '';

COMMIT;
