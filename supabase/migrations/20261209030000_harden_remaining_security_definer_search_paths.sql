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

COMMIT;
