-- NEXFIT: persistent athlete assessments, granular consent and private progress photos.
-- Additive only: does not modify existing workout/session records.
BEGIN;

CREATE TABLE IF NOT EXISTS public.athlete_assessment_consents (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 athlete_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 professional_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 category text NOT NULL CHECK (category IN ('body_measurements','performance_tests','progress_photos','health_metrics')),
 purpose_key text NOT NULL CHECK (
  (category='body_measurements' AND purpose_key IN ('progress_tracking','performance_evaluation')) OR
  (category='performance_tests' AND purpose_key='performance_evaluation') OR
  (category='progress_photos' AND purpose_key='progress_tracking') OR
  (category='health_metrics' AND purpose_key IN ('health_monitoring','clinical_followup'))
 ),
 policy_version text NOT NULL,
 granted_at timestamptz NOT NULL DEFAULT now(),
 granted_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
 revoked_at timestamptz,
 revoked_by uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
 revocation_reason text,
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (athlete_id<>professional_id),
 CHECK ((revoked_at IS NULL)=(revoked_by IS NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS athlete_assessment_consents_one_active
 ON public.athlete_assessment_consents(athlete_id,professional_id,category,purpose_key)
 WHERE revoked_at IS NULL;
CREATE INDEX IF NOT EXISTS athlete_assessment_consents_professional_lookup
 ON public.athlete_assessment_consents(professional_id,athlete_id,category,purpose_key)
 WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS public.athlete_assessments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 athlete_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 category text NOT NULL CHECK (category IN ('body_measurements','performance_tests','health_metrics')),
 purpose_key text NOT NULL CHECK (
  (category='body_measurements' AND purpose_key IN ('progress_tracking','performance_evaluation')) OR
  (category='performance_tests' AND purpose_key='performance_evaluation') OR
  (category='health_metrics' AND purpose_key IN ('health_monitoring','clinical_followup'))
 ),
 measured_at timestamptz NOT NULL DEFAULT now(),
 protocol_key text CHECK (protocol_key IS NULL OR protocol_key IN ('jackson_pollock_3','jackson_pollock_7','durnin_womersley_4','faulkner_4','isak')),
 protocol_version text,
 created_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(id,athlete_id)
);
CREATE INDEX IF NOT EXISTS athlete_assessments_athlete_measured_idx
 ON public.athlete_assessments(athlete_id,measured_at DESC);

CREATE TABLE IF NOT EXISTS public.athlete_assessment_measurements (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 assessment_id uuid NOT NULL,
 athlete_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 metric_key text NOT NULL CHECK (metric_key IN (
  'body_mass','body_fat_percent','skinfold_biceps','skinfold_triceps','skinfold_subscapular',
  'skinfold_chest','skinfold_midaxillary','skinfold_iliac_crest','skinfold_supraspinale',
  'skinfold_suprailiac','skinfold_abdominal','skinfold_thigh','skinfold_medial_calf',
  'waist','abdomen','hip','chest','arm_left','arm_right','thigh_left','thigh_right','calf_left','calf_right'
 )),
 value numeric(10,3) NOT NULL CHECK (value>0 AND value<=500),
 unit text NOT NULL CHECK (
  (metric_key='body_mass' AND unit='kg') OR
  (metric_key='body_fat_percent' AND unit='%') OR
  (metric_key LIKE 'skinfold\_%' AND unit='mm') OR
  (metric_key NOT IN ('body_mass','body_fat_percent') AND metric_key NOT LIKE 'skinfold\_%' AND unit='cm')
 ),
 CHECK (
  (metric_key<>'body_fat_percent' OR value<=75) AND
  (metric_key NOT LIKE 'skinfold\_%' OR value<=80) AND
  (metric_key IN ('body_mass','body_fat_percent','skinfold_biceps','skinfold_triceps','skinfold_subscapular',
   'skinfold_chest','skinfold_midaxillary','skinfold_iliac_crest','skinfold_supraspinale',
   'skinfold_suprailiac','skinfold_abdominal','skinfold_thigh','skinfold_medial_calf') OR value<=250)
 ),
 FOREIGN KEY(assessment_id,athlete_id) REFERENCES public.athlete_assessments(id,athlete_id) ON DELETE CASCADE,
 UNIQUE(assessment_id,metric_key)
);
CREATE INDEX IF NOT EXISTS athlete_assessment_measurements_athlete_idx
 ON public.athlete_assessment_measurements(athlete_id,assessment_id);

CREATE TABLE IF NOT EXISTS public.athlete_assessment_photos (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 assessment_id uuid NOT NULL,
 athlete_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 object_path text NOT NULL UNIQUE,
 captured_at timestamptz NOT NULL DEFAULT now(),
 created_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (object_path LIKE athlete_id::text || '/' || assessment_id::text || '/%'),
 FOREIGN KEY(assessment_id,athlete_id) REFERENCES public.athlete_assessments(id,athlete_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS athlete_assessment_photos_athlete_idx
 ON public.athlete_assessment_photos(athlete_id,assessment_id);

CREATE TABLE IF NOT EXISTS public.athlete_assessment_audit_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 athlete_id uuid NOT NULL,
 assessment_id uuid,
 category text CHECK (category IS NULL OR category IN ('body_measurements','performance_tests','progress_photos','health_metrics')),
 event_type text NOT NULL CHECK (event_type IN (
  'consent_granted','consent_revoked','assessment_created','assessment_updated','assessment_deleted',
  'measurement_created','measurement_updated','measurement_deleted','photo_registered','photo_removed'
 )),
 occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS athlete_assessment_audit_events_athlete_idx
 ON public.athlete_assessment_audit_events(athlete_id,occurred_at DESC);

CREATE OR REPLACE FUNCTION public.nexfit_guard_athlete_assessment_consent()
RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,public AS $$
BEGIN
 IF OLD.athlete_id IS DISTINCT FROM NEW.athlete_id
 OR OLD.professional_id IS DISTINCT FROM NEW.professional_id
 OR OLD.category IS DISTINCT FROM NEW.category
 OR OLD.purpose_key IS DISTINCT FROM NEW.purpose_key
 OR OLD.policy_version IS DISTINCT FROM NEW.policy_version
 OR OLD.granted_at IS DISTINCT FROM NEW.granted_at
 OR OLD.granted_by IS DISTINCT FROM NEW.granted_by THEN
  RAISE EXCEPTION 'Consent grant metadata is immutable';
 END IF;
 IF OLD.revoked_at IS NOT NULL THEN
  RAISE EXCEPTION 'Revoked consent is immutable; create a new grant';
 END IF;
 IF NEW.revoked_at IS NULL OR NEW.revoked_by IS DISTINCT FROM auth.uid() THEN
  RAISE EXCEPTION 'Only the athlete may revoke an active consent';
 END IF;
 RETURN NEW;
END;
$$;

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

DROP TRIGGER IF EXISTS athlete_assessment_consents_guard ON public.athlete_assessment_consents;
CREATE TRIGGER athlete_assessment_consents_guard BEFORE UPDATE ON public.athlete_assessment_consents
 FOR EACH ROW EXECUTE FUNCTION public.nexfit_guard_athlete_assessment_consent();
DROP TRIGGER IF EXISTS athlete_assessment_consents_audit ON public.athlete_assessment_consents;
CREATE TRIGGER athlete_assessment_consents_audit AFTER INSERT OR UPDATE ON public.athlete_assessment_consents
 FOR EACH ROW EXECUTE FUNCTION public.nexfit_log_athlete_assessment_event();
DROP TRIGGER IF EXISTS athlete_assessments_audit ON public.athlete_assessments;
CREATE TRIGGER athlete_assessments_audit AFTER INSERT OR UPDATE OR DELETE ON public.athlete_assessments
 FOR EACH ROW EXECUTE FUNCTION public.nexfit_log_athlete_assessment_event();
DROP TRIGGER IF EXISTS athlete_assessment_photos_audit ON public.athlete_assessment_photos;
CREATE TRIGGER athlete_assessment_photos_audit AFTER INSERT OR DELETE ON public.athlete_assessment_photos
 FOR EACH ROW EXECUTE FUNCTION public.nexfit_log_athlete_assessment_event();
DROP TRIGGER IF EXISTS athlete_assessment_measurements_audit ON public.athlete_assessment_measurements;
CREATE TRIGGER athlete_assessment_measurements_audit AFTER INSERT OR UPDATE OR DELETE ON public.athlete_assessment_measurements
 FOR EACH ROW EXECUTE FUNCTION public.nexfit_log_athlete_assessment_event();

ALTER TABLE public.athlete_assessment_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.athlete_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.athlete_assessment_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.athlete_assessment_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.athlete_assessment_audit_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS athlete_assessment_consents_select_parties ON public.athlete_assessment_consents;
CREATE POLICY athlete_assessment_consents_select_parties ON public.athlete_assessment_consents
 FOR SELECT TO authenticated USING (athlete_id=(SELECT auth.uid()) OR professional_id=(SELECT auth.uid()));
DROP POLICY IF EXISTS athlete_assessment_consents_insert_athlete ON public.athlete_assessment_consents;
CREATE POLICY athlete_assessment_consents_insert_athlete ON public.athlete_assessment_consents
 FOR INSERT TO authenticated WITH CHECK (athlete_id=(SELECT auth.uid()) AND granted_by=(SELECT auth.uid()) AND revoked_at IS NULL AND revoked_by IS NULL);
DROP POLICY IF EXISTS athlete_assessment_consents_revoke_athlete ON public.athlete_assessment_consents;
CREATE POLICY athlete_assessment_consents_revoke_athlete ON public.athlete_assessment_consents
 FOR UPDATE TO authenticated USING (athlete_id=(SELECT auth.uid()) AND revoked_at IS NULL)
 WITH CHECK (athlete_id=(SELECT auth.uid()) AND revoked_at IS NOT NULL AND revoked_by=(SELECT auth.uid()));

DROP POLICY IF EXISTS athlete_assessments_select_owner_or_consented_professional ON public.athlete_assessments;
CREATE POLICY athlete_assessments_select_owner_or_consented_professional ON public.athlete_assessments
 FOR SELECT TO authenticated USING (
  athlete_id=(SELECT auth.uid()) OR EXISTS (
   SELECT 1 FROM public.athlete_professional_access link
   JOIN public.athlete_assessment_consents consent
    ON consent.athlete_id=link.athlete_id AND consent.professional_id=link.professional_id
   WHERE link.athlete_id=athlete_assessments.athlete_id AND link.professional_id=(SELECT auth.uid())
    AND link.status='active' AND consent.category=athlete_assessments.category
    AND consent.purpose_key=athlete_assessments.purpose_key AND consent.revoked_at IS NULL
  )
 );
DROP POLICY IF EXISTS athlete_assessments_insert_owner ON public.athlete_assessments;
CREATE POLICY athlete_assessments_insert_owner ON public.athlete_assessments
 FOR INSERT TO authenticated WITH CHECK (athlete_id=(SELECT auth.uid()) AND created_by=(SELECT auth.uid()));
DROP POLICY IF EXISTS athlete_assessments_update_owner ON public.athlete_assessments;
CREATE POLICY athlete_assessments_update_owner ON public.athlete_assessments
 FOR UPDATE TO authenticated USING (athlete_id=(SELECT auth.uid()))
 WITH CHECK (athlete_id=(SELECT auth.uid()) AND created_by=(SELECT auth.uid()));
DROP POLICY IF EXISTS athlete_assessments_delete_owner ON public.athlete_assessments;
CREATE POLICY athlete_assessments_delete_owner ON public.athlete_assessments
 FOR DELETE TO authenticated USING (athlete_id=(SELECT auth.uid()));

DROP POLICY IF EXISTS athlete_assessment_measurements_select_owner_or_consented_professional ON public.athlete_assessment_measurements;
CREATE POLICY athlete_assessment_measurements_select_owner_or_consented_professional ON public.athlete_assessment_measurements
 FOR SELECT TO authenticated USING (
  athlete_id=(SELECT auth.uid()) OR EXISTS (
   SELECT 1 FROM public.athlete_assessments a
   JOIN public.athlete_professional_access link ON link.athlete_id=a.athlete_id
    AND link.professional_id=(SELECT auth.uid()) AND link.status='active'
   JOIN public.athlete_assessment_consents consent ON consent.athlete_id=a.athlete_id
    AND consent.professional_id=link.professional_id AND consent.category=a.category
    AND consent.purpose_key=a.purpose_key AND consent.revoked_at IS NULL
   WHERE a.id=athlete_assessment_measurements.assessment_id AND a.athlete_id=athlete_assessment_measurements.athlete_id
  )
 );
DROP POLICY IF EXISTS athlete_assessment_measurements_insert_owner ON public.athlete_assessment_measurements;
CREATE POLICY athlete_assessment_measurements_insert_owner ON public.athlete_assessment_measurements
 FOR INSERT TO authenticated WITH CHECK (
  athlete_id=(SELECT auth.uid()) AND EXISTS (
   SELECT 1 FROM public.athlete_assessments a WHERE a.id=assessment_id AND a.athlete_id=(SELECT auth.uid())
  )
 );
DROP POLICY IF EXISTS athlete_assessment_measurements_update_owner ON public.athlete_assessment_measurements;
CREATE POLICY athlete_assessment_measurements_update_owner ON public.athlete_assessment_measurements
 FOR UPDATE TO authenticated USING (athlete_id=(SELECT auth.uid())) WITH CHECK (
  athlete_id=(SELECT auth.uid()) AND EXISTS (
   SELECT 1 FROM public.athlete_assessments a WHERE a.id=assessment_id AND a.athlete_id=(SELECT auth.uid())
  )
 );
DROP POLICY IF EXISTS athlete_assessment_measurements_delete_owner ON public.athlete_assessment_measurements;
CREATE POLICY athlete_assessment_measurements_delete_owner ON public.athlete_assessment_measurements
 FOR DELETE TO authenticated USING (athlete_id=(SELECT auth.uid()));
DROP POLICY IF EXISTS athlete_assessment_photos_select_owner_or_consented_professional ON public.athlete_assessment_photos;
CREATE POLICY athlete_assessment_photos_select_owner_or_consented_professional ON public.athlete_assessment_photos
 FOR SELECT TO authenticated USING (
  athlete_id=(SELECT auth.uid()) OR EXISTS (
   SELECT 1 FROM public.athlete_professional_access link
   JOIN public.athlete_assessment_consents consent ON consent.athlete_id=link.athlete_id
    AND consent.professional_id=link.professional_id AND consent.category='progress_photos'
    AND consent.purpose_key='progress_tracking' AND consent.revoked_at IS NULL
   WHERE link.athlete_id=athlete_assessment_photos.athlete_id
    AND link.professional_id=(SELECT auth.uid()) AND link.status='active'
  )
 );
DROP POLICY IF EXISTS athlete_assessment_photos_insert_owner ON public.athlete_assessment_photos;
CREATE POLICY athlete_assessment_photos_insert_owner ON public.athlete_assessment_photos
 FOR INSERT TO authenticated WITH CHECK (
  athlete_id=(SELECT auth.uid()) AND created_by=(SELECT auth.uid())
  AND EXISTS (SELECT 1 FROM public.athlete_assessments a
   WHERE a.id=assessment_id AND a.athlete_id=(SELECT auth.uid()) AND a.category='body_measurements')
 );
DROP POLICY IF EXISTS athlete_assessment_photos_delete_owner ON public.athlete_assessment_photos;
CREATE POLICY athlete_assessment_photos_delete_owner ON public.athlete_assessment_photos
 FOR DELETE TO authenticated USING (athlete_id=(SELECT auth.uid()));

DROP POLICY IF EXISTS athlete_assessment_audit_events_select_owner ON public.athlete_assessment_audit_events;
CREATE POLICY athlete_assessment_audit_events_select_owner ON public.athlete_assessment_audit_events
 FOR SELECT TO authenticated USING (athlete_id=(SELECT auth.uid()));

REVOKE ALL ON public.athlete_assessment_consents,public.athlete_assessments,
 public.athlete_assessment_measurements,public.athlete_assessment_photos,public.athlete_assessment_audit_events FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.athlete_professional_access TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.athlete_assessments,public.athlete_assessment_measurements TO authenticated;
GRANT SELECT,INSERT,DELETE ON public.athlete_assessment_photos TO authenticated;
GRANT SELECT,INSERT ON public.athlete_assessment_consents TO authenticated;
GRANT UPDATE(revoked_at,revoked_by,revocation_reason) ON public.athlete_assessment_consents TO authenticated;
GRANT SELECT ON public.athlete_assessment_audit_events TO authenticated;
GRANT ALL ON public.athlete_assessment_consents,public.athlete_assessments,
 public.athlete_assessment_measurements,public.athlete_assessment_photos,public.athlete_assessment_audit_events TO service_role;
REVOKE ALL ON FUNCTION public.nexfit_guard_athlete_assessment_consent() FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION public.nexfit_log_athlete_assessment_event() FROM PUBLIC,anon,authenticated,service_role;

INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
VALUES('athlete-progress-photos','athlete-progress-photos',false,10485760,ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT(id) DO UPDATE SET public=false,file_size_limit=EXCLUDED.file_size_limit,allowed_mime_types=EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS athlete_progress_photos_select_owner_or_consented_professional ON storage.objects;
CREATE POLICY athlete_progress_photos_select_owner_or_consented_professional ON storage.objects
 FOR SELECT TO authenticated USING (
  bucket_id='athlete-progress-photos' AND (
   (storage.foldername(name))[1]=(SELECT auth.uid())::text OR EXISTS (
    SELECT 1 FROM public.athlete_assessment_photos photo
    WHERE photo.object_path=name
     AND photo.athlete_id::text=(storage.foldername(name))[1]
   )
  )
 );
DROP POLICY IF EXISTS athlete_progress_photos_insert_owner ON storage.objects;
CREATE POLICY athlete_progress_photos_insert_owner ON storage.objects
 FOR INSERT TO authenticated WITH CHECK (
  bucket_id='athlete-progress-photos' AND (storage.foldername(name))[1]=(SELECT auth.uid())::text
  AND EXISTS (SELECT 1 FROM public.athlete_assessment_photos photo
   WHERE photo.object_path=name AND photo.athlete_id=(SELECT auth.uid()))
 );
DROP POLICY IF EXISTS athlete_progress_photos_update_owner ON storage.objects;
CREATE POLICY athlete_progress_photos_update_owner ON storage.objects
 FOR UPDATE TO authenticated USING (
  bucket_id='athlete-progress-photos' AND (storage.foldername(name))[1]=(SELECT auth.uid())::text
 ) WITH CHECK (
  bucket_id='athlete-progress-photos' AND (storage.foldername(name))[1]=(SELECT auth.uid())::text
  AND EXISTS (SELECT 1 FROM public.athlete_assessment_photos photo
   WHERE photo.object_path=name AND photo.athlete_id=(SELECT auth.uid()))
 );
DROP POLICY IF EXISTS athlete_progress_photos_delete_owner ON storage.objects;
CREATE POLICY athlete_progress_photos_delete_owner ON storage.objects
 FOR DELETE TO authenticated USING (
  bucket_id='athlete-progress-photos' AND (storage.foldername(name))[1]=(SELECT auth.uid())::text
 );

COMMIT;
