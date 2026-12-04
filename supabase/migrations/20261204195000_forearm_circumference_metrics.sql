-- Extend the approved body-measurement catalog with bilateral forearm circumference.
BEGIN;
ALTER TABLE public.athlete_assessment_measurements
 DROP CONSTRAINT IF EXISTS athlete_assessment_measurements_metric_key_check;
ALTER TABLE public.athlete_assessment_measurements
 ADD CONSTRAINT athlete_assessment_measurements_metric_key_check
 CHECK (metric_key = ANY (ARRAY['body_mass'::text, 'body_fat_percent'::text, 'skinfold_biceps'::text, 'skinfold_triceps'::text, 'skinfold_subscapular'::text, 'skinfold_chest'::text, 'skinfold_midaxillary'::text, 'skinfold_iliac_crest'::text, 'skinfold_supraspinale'::text, 'skinfold_suprailiac'::text, 'skinfold_abdominal'::text, 'skinfold_thigh'::text, 'skinfold_medial_calf'::text, 'waist'::text, 'abdomen'::text, 'hip'::text, 'chest'::text, 'arm_left'::text, 'arm_right'::text, 'forearm_left'::text, 'forearm_right'::text, 'thigh_left'::text, 'thigh_right'::text, 'calf_left'::text, 'calf_right'::text]));

CREATE OR REPLACE FUNCTION public.nexfit_update_assessment(
 p_assessment_id uuid,
 p_measured_at timestamptz,
 p_protocol_key text,
 p_protocol_version text,
 p_protocol_label text,
 p_notes text,
 p_measurements jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
 updated_rows integer;
 metric_count integer;
BEGIN
 IF (SELECT auth.uid()) IS NULL THEN
  RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501';
 END IF;
 IF p_measured_at IS NULL OR p_measurements IS NULL
  OR pg_catalog.jsonb_typeof(p_measurements)<>'array'
  OR pg_catalog.jsonb_array_length(p_measurements)<1
  OR pg_catalog.jsonb_array_length(p_measurements)>25 THEN
  RAISE EXCEPTION 'Invalid assessment payload' USING ERRCODE='22023';
 END IF;
 IF p_notes IS NOT NULL AND pg_catalog.char_length(p_notes)>2000 THEN
  RAISE EXCEPTION 'Assessment notes exceed 2000 characters' USING ERRCODE='22023';
 END IF;
 IF p_protocol_label IS NOT NULL AND pg_catalog.char_length(p_protocol_label)>80 THEN
  RAISE EXCEPTION 'Protocol label exceeds 80 characters' USING ERRCODE='22023';
 END IF;
 IF p_protocol_version IS NOT NULL AND pg_catalog.char_length(p_protocol_version)>80 THEN
  RAISE EXCEPTION 'Protocol version exceeds 80 characters' USING ERRCODE='22023';
 END IF;

 SELECT pg_catalog.count(*) INTO metric_count
 FROM (
  SELECT metric_key
  FROM pg_catalog.jsonb_to_recordset(p_measurements) AS item(metric_key text,value numeric,unit text)
  GROUP BY metric_key HAVING pg_catalog.count(*)>1
 ) duplicates;
 IF metric_count>0 THEN
  RAISE EXCEPTION 'Duplicate metric keys are not allowed' USING ERRCODE='22023';
 END IF;

 UPDATE public.athlete_assessments
 SET measured_at=p_measured_at,
     protocol_key=p_protocol_key,
     protocol_version=p_protocol_version,
     protocol_label=p_protocol_label,
     notes=p_notes,
     updated_at=pg_catalog.now()
 WHERE id=p_assessment_id
  AND athlete_id=(SELECT auth.uid())
  AND category='body_measurements'
  AND purpose_key='progress_tracking';
 GET DIAGNOSTICS updated_rows=ROW_COUNT;
 IF updated_rows<>1 THEN
  RAISE EXCEPTION 'Assessment not found or not owned by the current athlete' USING ERRCODE='42501';
 END IF;

 DELETE FROM public.athlete_assessment_measurements
 WHERE assessment_id=p_assessment_id AND athlete_id=(SELECT auth.uid());

 INSERT INTO public.athlete_assessment_measurements
  (assessment_id,athlete_id,metric_key,value,unit)
 SELECT p_assessment_id,(SELECT auth.uid()),item.metric_key,item.value,item.unit
 FROM pg_catalog.jsonb_to_recordset(p_measurements) AS item(metric_key text,value numeric,unit text);
END;
$function$;


COMMIT;
