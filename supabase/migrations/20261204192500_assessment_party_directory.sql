-- Secure display-name lookup for consent-scoped assessment sharing.
-- The SECURITY DEFINER implementation stays in the non-exposed private schema;
-- the public RPC wrapper is SECURITY INVOKER and requires authenticated execution.
BEGIN;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, service_role;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE OR REPLACE FUNCTION private.nexfit_assessment_parties()
RETURNS TABLE (
 party_id uuid,
 display_name text,
 party_role text,
 relationship_status text,
 category text,
 purpose_key text,
 consent_active boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
 SELECT
  professional.id,
  COALESCE(
   NULLIF(pg_catalog.btrim(professional.raw_user_meta_data->>'full_name'),''),
   NULLIF(pg_catalog.btrim(professional.raw_user_meta_data->>'name'),''),
   'Profissional ' || pg_catalog.right(professional.id::text,8)
  ),
  'professional'::text,
  link.status::text,
  consent.category::text,
  consent.purpose_key::text,
  (consent.id IS NOT NULL AND consent.revoked_at IS NULL)
 FROM public.athlete_professional_access link
 JOIN auth.users professional ON professional.id=link.professional_id
 LEFT JOIN public.athlete_assessment_consents consent
  ON consent.athlete_id=link.athlete_id AND consent.professional_id=link.professional_id
 WHERE (SELECT auth.uid()) IS NOT NULL
  AND link.athlete_id=(SELECT auth.uid())

 UNION ALL

 SELECT
  professional.id,
  COALESCE(
   NULLIF(pg_catalog.btrim(professional.raw_user_meta_data->>'full_name'),''),
   NULLIF(pg_catalog.btrim(professional.raw_user_meta_data->>'name'),''),
   'Profissional ' || pg_catalog.right(professional.id::text,8)
  ),
  'professional'::text,
  'missing'::text,
  consent.category::text,
  consent.purpose_key::text,
  (consent.revoked_at IS NULL)
 FROM public.athlete_assessment_consents consent
 JOIN auth.users professional ON professional.id=consent.professional_id
 WHERE (SELECT auth.uid()) IS NOT NULL
  AND consent.athlete_id=(SELECT auth.uid())
  AND NOT EXISTS (
   SELECT 1 FROM public.athlete_professional_access link
   WHERE link.athlete_id=consent.athlete_id
    AND link.professional_id=consent.professional_id
  )

 UNION ALL

 SELECT
  athlete.id,
  COALESCE(
   NULLIF(pg_catalog.btrim(athlete.raw_user_meta_data->>'full_name'),''),
   NULLIF(pg_catalog.btrim(athlete.raw_user_meta_data->>'name'),''),
   'Atleta ' || pg_catalog.right(athlete.id::text,8)
  ),
  'athlete'::text,
  link.status::text,
  consent.category::text,
  consent.purpose_key::text,
  true
 FROM public.athlete_professional_access link
 JOIN public.athlete_assessment_consents consent
  ON consent.athlete_id=link.athlete_id
 AND consent.professional_id=link.professional_id
 AND consent.revoked_at IS NULL
 JOIN auth.users athlete ON athlete.id=link.athlete_id
 WHERE (SELECT auth.uid()) IS NOT NULL
  AND link.professional_id=(SELECT auth.uid())
  AND link.status='active';
$function$;

CREATE OR REPLACE FUNCTION public.nexfit_assessment_parties()
RETURNS TABLE (
 party_id uuid,
 display_name text,
 party_role text,
 relationship_status text,
 category text,
 purpose_key text,
 consent_active boolean
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
 SELECT * FROM private.nexfit_assessment_parties();
$function$;

REVOKE ALL ON FUNCTION private.nexfit_assessment_parties() FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION private.nexfit_assessment_parties() TO authenticated;
REVOKE ALL ON FUNCTION public.nexfit_assessment_parties() FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.nexfit_assessment_parties() TO authenticated;

COMMIT;
