-- Pin SECURITY DEFINER functions that are present in the versioned schema
-- and already use fully-qualified relation/function references.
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

ALTER FUNCTION public.nexfit_is_admin()
  SET search_path = '';

ALTER FUNCTION public.nexfit_log_athlete_assessment_event()
  SET search_path = '';

COMMIT;
