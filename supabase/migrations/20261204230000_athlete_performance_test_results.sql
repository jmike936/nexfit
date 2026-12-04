-- NEXFIT: performance-test results, isolated by the existing performance_tests consent category.
BEGIN;

CREATE TABLE IF NOT EXISTS public.athlete_assessment_performance_tests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 assessment_id uuid NOT NULL,
 athlete_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 test_key text NOT NULL CHECK (test_key IN (
  'one_rep_max','vertical_jump','horizontal_jump','sprint_10m','sprint_20m',
  'cooper_12min','plank_hold','pushups_1min'
 )),
 exercise_name text,
 result_value numeric(10,3) NOT NULL CHECK (result_value>0),
 unit text NOT NULL,
 protocol_label text CHECK (protocol_label IS NULL OR length(protocol_label)<=120),
 created_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
 created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(assessment_id,athlete_id)
  REFERENCES public.athlete_assessments(id,athlete_id) ON DELETE CASCADE,
 CHECK (
  (test_key='one_rep_max' AND unit='kg' AND exercise_name IS NOT NULL
   AND length(btrim(exercise_name)) BETWEEN 2 AND 80 AND result_value<=1000)
  OR (test_key='vertical_jump' AND unit='cm' AND exercise_name IS NULL AND result_value<=200)
  OR (test_key='horizontal_jump' AND unit='cm' AND exercise_name IS NULL AND result_value<=500)
  OR (test_key IN ('sprint_10m','sprint_20m') AND unit='s' AND exercise_name IS NULL AND result_value<=120)
  OR (test_key='cooper_12min' AND unit='m' AND exercise_name IS NULL AND result_value<=5000)
  OR (test_key='plank_hold' AND unit='s' AND exercise_name IS NULL AND result_value<=3600)
  OR (test_key='pushups_1min' AND unit='reps' AND exercise_name IS NULL AND result_value<=500)
 )
);

CREATE INDEX IF NOT EXISTS athlete_assessment_performance_tests_athlete_idx
 ON public.athlete_assessment_performance_tests(athlete_id,assessment_id,test_key);
CREATE UNIQUE INDEX IF NOT EXISTS athlete_assessment_performance_tests_one_rm_exercise
 ON public.athlete_assessment_performance_tests(assessment_id,test_key,lower(btrim(exercise_name)))
 WHERE test_key='one_rep_max';
CREATE UNIQUE INDEX IF NOT EXISTS athlete_assessment_performance_tests_one_result
 ON public.athlete_assessment_performance_tests(assessment_id,test_key)
 WHERE test_key<>'one_rep_max';

COMMENT ON TABLE public.athlete_assessment_performance_tests IS
 'Measured athletic performance test results. Access is isolated by performance_tests consent and performance_evaluation purpose.';
COMMENT ON COLUMN public.athlete_assessment_performance_tests.result_value IS
 'Directly measured result. The application does not estimate or infer this value.';

ALTER TABLE public.athlete_assessment_audit_events
 DROP CONSTRAINT IF EXISTS athlete_assessment_audit_events_event_type_check;
ALTER TABLE public.athlete_assessment_audit_events
 ADD CONSTRAINT athlete_assessment_audit_events_event_type_check CHECK (event_type IN (
  'consent_granted','consent_revoked','assessment_created','assessment_updated','assessment_deleted',
  'measurement_created','measurement_updated','measurement_deleted','photo_registered','photo_removed',
  'performance_test_created','performance_test_updated','performance_test_deleted'
 ));

CREATE OR REPLACE FUNCTION public.nexfit_log_athlete_assessment_event()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE v_athlete_id uuid; v_assessment_id uuid; v_category text; v_event_type text;
BEGIN
 IF TG_TABLE_NAME='athlete_assessment_consents' THEN
  v_athlete_id := CASE WHEN TG_OP='DELETE' THEN OLD.athlete_id ELSE NEW.athlete_id END;
  v_category := CASE WHEN TG_OP='DELETE' THEN OLD.category ELSE NEW.category END;
  v_event_type := CASE WHEN TG_OP='INSERT' THEN 'consent_granted'
   WHEN TG_OP='UPDATE' AND OLD.revoked_at IS NULL AND NEW.revoked_at IS NOT NULL THEN 'consent_revoked' END;
 ELSIF TG_TABLE_NAME='athlete_assessments' THEN
  v_athlete_id := CASE WHEN TG_OP='DELETE' THEN OLD.athlete_id ELSE NEW.athlete_id END;
  v_assessment_id := CASE WHEN TG_OP='DELETE' THEN OLD.id ELSE NEW.id END;
  v_category := CASE WHEN TG_OP='DELETE' THEN OLD.category ELSE NEW.category END;
  v_event_type := CASE TG_OP WHEN 'INSERT' THEN 'assessment_created' WHEN 'UPDATE' THEN 'assessment_updated' ELSE 'assessment_deleted' END;
 ELSIF TG_TABLE_NAME='athlete_assessment_photos' THEN
  v_athlete_id := CASE WHEN TG_OP='DELETE' THEN OLD.athlete_id ELSE NEW.athlete_id END;
  v_assessment_id := CASE WHEN TG_OP='DELETE' THEN OLD.assessment_id ELSE NEW.assessment_id END;
  v_category := 'progress_photos';
  v_event_type := CASE TG_OP WHEN 'INSERT' THEN 'photo_registered' ELSE 'photo_removed' END;
 ELSIF TG_TABLE_NAME='athlete_assessment_performance_tests' THEN
  v_athlete_id := CASE WHEN TG_OP='DELETE' THEN OLD.athlete_id ELSE NEW.athlete_id END;
  v_assessment_id := CASE WHEN TG_OP='DELETE' THEN OLD.assessment_id ELSE NEW.assessment_id END;
  v_category := 'performance_tests';
  v_event_type := CASE TG_OP WHEN 'INSERT' THEN 'performance_test_created'
   WHEN 'UPDATE' THEN 'performance_test_updated' ELSE 'performance_test_deleted' END;
 ELSE
  v_athlete_id := CASE WHEN TG_OP='DELETE' THEN OLD.athlete_id ELSE NEW.athlete_id END;
  v_assessment_id := CASE WHEN TG_OP='DELETE' THEN OLD.assessment_id ELSE NEW.assessment_id END;
  SELECT a.category INTO v_category FROM public.athlete_assessments a
   WHERE a.id=v_assessment_id AND a.athlete_id=v_athlete_id;
  v_event_type := CASE TG_OP WHEN 'INSERT' THEN 'measurement_created' WHEN 'UPDATE' THEN 'measurement_updated' ELSE 'measurement_deleted' END;
 END IF;
 IF v_event_type IS NOT NULL THEN
  INSERT INTO public.athlete_assessment_audit_events(actor_id,athlete_id,assessment_id,category,event_type)
  VALUES(auth.uid(),v_athlete_id,v_assessment_id,v_category,v_event_type);
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS athlete_assessment_performance_tests_audit ON public.athlete_assessment_performance_tests;
CREATE TRIGGER athlete_assessment_performance_tests_audit
 AFTER INSERT OR UPDATE OR DELETE ON public.athlete_assessment_performance_tests
 FOR EACH ROW EXECUTE FUNCTION public.nexfit_log_athlete_assessment_event();

ALTER TABLE public.athlete_assessment_performance_tests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS athlete_assessment_performance_tests_select_owner_or_consented_professional
 ON public.athlete_assessment_performance_tests;
CREATE POLICY athlete_assessment_performance_tests_select_owner_or_consented_professional
 ON public.athlete_assessment_performance_tests FOR SELECT TO authenticated USING (
  athlete_id=(SELECT auth.uid()) OR EXISTS (
   SELECT 1 FROM public.athlete_assessments a
   JOIN public.athlete_professional_access link
    ON link.athlete_id=a.athlete_id AND link.professional_id=(SELECT auth.uid()) AND link.status='active'
   JOIN public.athlete_assessment_consents consent
    ON consent.athlete_id=a.athlete_id AND consent.professional_id=link.professional_id
    AND consent.category='performance_tests' AND consent.purpose_key='performance_evaluation'
    AND consent.revoked_at IS NULL
   WHERE a.id=athlete_assessment_performance_tests.assessment_id
    AND a.athlete_id=athlete_assessment_performance_tests.athlete_id
    AND a.category='performance_tests' AND a.purpose_key='performance_evaluation'
  )
 );

DROP POLICY IF EXISTS athlete_assessment_performance_tests_insert_owner
 ON public.athlete_assessment_performance_tests;
CREATE POLICY athlete_assessment_performance_tests_insert_owner
 ON public.athlete_assessment_performance_tests FOR INSERT TO authenticated WITH CHECK (
  athlete_id=(SELECT auth.uid()) AND created_by=(SELECT auth.uid()) AND EXISTS (
   SELECT 1 FROM public.athlete_assessments a
   WHERE a.id=assessment_id AND a.athlete_id=(SELECT auth.uid())
    AND a.category='performance_tests' AND a.purpose_key='performance_evaluation'
  )
 );

DROP POLICY IF EXISTS athlete_assessment_performance_tests_update_owner
 ON public.athlete_assessment_performance_tests;
CREATE POLICY athlete_assessment_performance_tests_update_owner
 ON public.athlete_assessment_performance_tests FOR UPDATE TO authenticated
 USING (athlete_id=(SELECT auth.uid()))
 WITH CHECK (
  athlete_id=(SELECT auth.uid()) AND created_by=(SELECT auth.uid()) AND EXISTS (
   SELECT 1 FROM public.athlete_assessments a
   WHERE a.id=assessment_id AND a.athlete_id=(SELECT auth.uid())
    AND a.category='performance_tests' AND a.purpose_key='performance_evaluation'
  )
 );

DROP POLICY IF EXISTS athlete_assessment_performance_tests_delete_owner
 ON public.athlete_assessment_performance_tests;
CREATE POLICY athlete_assessment_performance_tests_delete_owner
 ON public.athlete_assessment_performance_tests FOR DELETE TO authenticated
 USING (athlete_id=(SELECT auth.uid()));

REVOKE ALL ON public.athlete_assessment_performance_tests FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.athlete_assessment_performance_tests TO authenticated;
GRANT ALL ON public.athlete_assessment_performance_tests TO service_role;

REVOKE ALL ON FUNCTION public.nexfit_log_athlete_assessment_event() FROM PUBLIC,anon,authenticated,service_role;

COMMIT;
