-- Integration contract for the real athlete-assessment tables and progress-photo Storage policies.
-- Runs only against the disposable PostgreSQL database in GitHub Actions.
BEGIN;

INSERT INTO auth.users(id,email) VALUES
 ('52000000-0000-4000-8000-000000000001','assessment-owner-a@nexfit.test'),
 ('52000000-0000-4000-8000-000000000002','assessment-owner-b@nexfit.test'),
 ('52000000-0000-4000-8000-000000000003','assessment-professional-a@nexfit.test'),
 ('52000000-0000-4000-8000-000000000004','assessment-professional-b@nexfit.test'),
 ('52000000-0000-4000-8000-000000000005','assessment-professional-photos@nexfit.test');

INSERT INTO public.athlete_professional_access
 (athlete_id,professional_id,can_view_history,can_manage_programs,status)
VALUES
 ('52000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000003',false,false,'active'),
 ('52000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000004',true,true,'active'),
 ('52000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000005',false,false,'active');

DO $performance_index_contract$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='public' AND indexname='athlete_assessment_performance_tests_assessment_athlete_idx') THEN
  RAISE EXCEPTION 'Performance test assessment foreign key index missing';
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='public' AND indexname='athlete_assessment_performance_tests_created_by_idx') THEN
  RAISE EXCEPTION 'Performance test created_by index missing';
 END IF;
END $performance_index_contract$;

-- Athlete A creates body, health and performance assessment categories.
SET ROLE authenticated;
SET request.jwt.claim.sub='52000000-0000-4000-8000-000000000001';
INSERT INTO public.athlete_assessments(id,athlete_id,category,purpose_key,protocol_key,protocol_version,protocol_label,notes)
VALUES
 ('52000000-0000-4000-8000-000000000011','52000000-0000-4000-8000-000000000001','body_measurements','progress_tracking','jackson_pollock_7','2026','Jackson-Pollock 7 pontos','Medição realizada pela manhã.'),
 ('52000000-0000-4000-8000-000000000012','52000000-0000-4000-8000-000000000001','health_metrics','health_monitoring',NULL,NULL,NULL,NULL),
 ('52000000-0000-4000-8000-000000000013','52000000-0000-4000-8000-000000000001','performance_tests','performance_evaluation',NULL,NULL,'Testes de desempenho',NULL);
INSERT INTO public.athlete_assessment_measurements(assessment_id,athlete_id,metric_key,value,unit)
VALUES
 ('52000000-0000-4000-8000-000000000011','52000000-0000-4000-8000-000000000001','body_mass',82.5,'kg'),
 ('52000000-0000-4000-8000-000000000011','52000000-0000-4000-8000-000000000001','skinfold_triceps',12.5,'mm'),
 ('52000000-0000-4000-8000-000000000012','52000000-0000-4000-8000-000000000001','body_fat_percent',18.5,'%');
INSERT INTO public.athlete_assessment_performance_tests(assessment_id,athlete_id,test_key,exercise_name,result_value,unit,protocol_label)
VALUES
 ('52000000-0000-4000-8000-000000000013','52000000-0000-4000-8000-000000000001','one_rep_max','Agachamento livre',120,'kg','1RM direto supervisionado'),
 ('52000000-0000-4000-8000-000000000013','52000000-0000-4000-8000-000000000001','vertical_jump',NULL,42,'cm','Salto com contramovimento');
DO $performance_invalid$
DECLARE rejected boolean:=false;
BEGIN
 BEGIN
  INSERT INTO public.athlete_assessment_performance_tests(assessment_id,athlete_id,test_key,result_value,unit)
  VALUES ('52000000-0000-4000-8000-000000000013','52000000-0000-4000-8000-000000000001','sprint_10m',12,'cm');
 EXCEPTION WHEN check_violation THEN rejected:=true;
 END;
 IF NOT rejected THEN RAISE EXCEPTION 'Performance test accepted an incompatible unit'; END IF;
END $performance_invalid$;
INSERT INTO public.athlete_assessment_consents
 (athlete_id,professional_id,category,purpose_key,policy_version,granted_by)
VALUES
 ('52000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000003','body_measurements','progress_tracking','v1','52000000-0000-4000-8000-000000000001'),
 ('52000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000005','progress_photos','progress_tracking','v1','52000000-0000-4000-8000-000000000001'),
 ('52000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000004','performance_tests','performance_evaluation','v1','52000000-0000-4000-8000-000000000001');
INSERT INTO public.athlete_assessment_photos(assessment_id,athlete_id,object_path,view_position)
VALUES ('52000000-0000-4000-8000-000000000011','52000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000001/52000000-0000-4000-8000-000000000011/front/front.webp','front');
DO $photo_position$
DECLARE rejected boolean:=false;
BEGIN
 BEGIN
  INSERT INTO public.athlete_assessment_photos(assessment_id,athlete_id,object_path,view_position)
  VALUES ('52000000-0000-4000-8000-000000000011','52000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000011/diagonal.webp','diagonal');
 EXCEPTION WHEN check_violation THEN rejected:=true;
 END;
 IF NOT rejected THEN RAISE EXCEPTION 'Unsupported photo position was accepted'; END IF;
END $photo_position$;
INSERT INTO storage.objects(bucket_id,name)
VALUES ('athlete-progress-photos','52000000-0000-4000-8000-000000000001/52000000-0000-4000-8000-000000000011/front/front.webp');
DO $$
BEGIN
 IF (SELECT count(*) FROM public.athlete_assessments)<>3 THEN RAISE EXCEPTION 'Owner cannot read all assessment categories'; END IF;
 IF (SELECT notes FROM public.athlete_assessments WHERE id='52000000-0000-4000-8000-000000000011')<>'Medição realizada pela manhã.' THEN RAISE EXCEPTION 'Assessment notes were not saved'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_measurements)<>3 THEN RAISE EXCEPTION 'Owner cannot read all measurements'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_photos)<>1 THEN RAISE EXCEPTION 'Owner cannot read photo metadata'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_performance_tests)<>2 THEN RAISE EXCEPTION 'Owner cannot read performance test results'; END IF;
 IF (SELECT count(*) FROM storage.objects WHERE bucket_id='athlete-progress-photos')<>1 THEN RAISE EXCEPTION 'Owner cannot read progress photo'; END IF;
END $$;
RESET ROLE;

-- Athlete B cannot read Athlete A's assessment or measurements.
SET ROLE authenticated;
SET request.jwt.claim.sub='52000000-0000-4000-8000-000000000002';
DO $$
BEGIN
 IF (SELECT count(*) FROM public.athlete_assessments)<>0 THEN RAISE EXCEPTION 'Other athlete read assessments'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_measurements)<>0 THEN RAISE EXCEPTION 'Other athlete read measurements'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_performance_tests)<>0 THEN RAISE EXCEPTION 'Other athlete read performance tests'; END IF;
 IF (SELECT count(*) FROM storage.objects WHERE bucket_id='athlete-progress-photos')<>0 THEN RAISE EXCEPTION 'Other athlete read progress photos'; END IF;
END $$;
RESET ROLE;

-- Professional A sees only the category and purpose explicitly granted, plus its photo category.
SET ROLE authenticated;
SET request.jwt.claim.sub='52000000-0000-4000-8000-000000000003';
DO $$
DECLARE changed_rows integer;
BEGIN
 IF (SELECT count(*) FROM public.athlete_assessments)<>1 THEN RAISE EXCEPTION 'Professional saw unconsented assessment category'; END IF;
 IF (SELECT category FROM public.athlete_assessments)<>'body_measurements' THEN RAISE EXCEPTION 'Professional saw wrong category'; END IF;
 IF (SELECT protocol_label FROM public.athlete_assessments)<>'Jackson-Pollock 7 pontos' THEN RAISE EXCEPTION 'Professional cannot read authorized protocol label'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_measurements)<>2 THEN RAISE EXCEPTION 'Professional saw measurements outside consent scope'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_performance_tests)<>0 THEN RAISE EXCEPTION 'Body-measurement consent exposed performance tests'; END IF;
 IF (SELECT count(*) FROM storage.objects WHERE bucket_id='athlete-progress-photos')<>0 THEN RAISE EXCEPTION 'Body-measurement consent incorrectly grants photo access'; END IF;
 UPDATE public.athlete_assessment_measurements SET value=1;
 GET DIAGNOSTICS changed_rows=ROW_COUNT;
 IF changed_rows<>0 THEN RAISE EXCEPTION 'Professional modified athlete measurements'; END IF;
END $$;
RESET ROLE;

-- Professional B has performance-only consent; body measurements and photos remain hidden.
SET ROLE authenticated;
SET request.jwt.claim.sub='52000000-0000-4000-8000-000000000004';
DO $performance_pro_b$
DECLARE changed_rows integer;
BEGIN
 IF (SELECT count(*) FROM public.athlete_assessments)<>1 THEN RAISE EXCEPTION 'Performance consent did not expose its assessment'; END IF;
 IF (SELECT category FROM public.athlete_assessments)<>'performance_tests' THEN RAISE EXCEPTION 'Performance consent exposed the wrong category'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_performance_tests)<>2 THEN RAISE EXCEPTION 'Performance consent did not expose test results'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_measurements)<>0 THEN RAISE EXCEPTION 'Performance consent exposed body measurements'; END IF;
 IF (SELECT count(*) FROM storage.objects WHERE bucket_id='athlete-progress-photos')<>0 THEN RAISE EXCEPTION 'Performance consent exposed progress photos'; END IF;
 UPDATE public.athlete_assessment_performance_tests SET result_value=1;
 GET DIAGNOSTICS changed_rows=ROW_COUNT;
 IF changed_rows<>0 THEN RAISE EXCEPTION 'Professional modified athlete performance tests'; END IF;
END $performance_pro_b$;
RESET ROLE;

-- Professional C has photo-only consent: it exposes the photo, never body measurements.
SET ROLE authenticated;
SET request.jwt.claim.sub='52000000-0000-4000-8000-000000000005';
DO $$
BEGIN
 IF (SELECT count(*) FROM public.athlete_assessments)<>0 THEN RAISE EXCEPTION 'Photo-only consent exposed assessment details'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_measurements)<>0 THEN RAISE EXCEPTION 'Photo-only consent exposed measurements'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_performance_tests)<>0 THEN RAISE EXCEPTION 'Photo-only consent exposed performance tests'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_photos)<>1 THEN RAISE EXCEPTION 'Photo-only consent did not expose photo metadata'; END IF;
 IF (SELECT count(*) FROM storage.objects WHERE bucket_id='athlete-progress-photos')<>1 THEN RAISE EXCEPTION 'Photo-only consent did not expose photo object'; END IF;
END $$;
RESET ROLE;

-- Athlete A revokes both grants. Professional A immediately loses table and Storage access.
SET ROLE authenticated;
SET request.jwt.claim.sub='52000000-0000-4000-8000-000000000001';
UPDATE public.athlete_assessment_consents
SET revoked_at=now(),revoked_by=auth.uid(),revocation_reason='CI revocation test'
WHERE athlete_id=auth.uid();
DO $$
DECLARE changed_rows integer;
BEGIN
 UPDATE public.athlete_assessment_consents SET revoked_at=NULL,revoked_by=NULL
 WHERE athlete_id=auth.uid();
 GET DIAGNOSTICS changed_rows=ROW_COUNT;
 IF changed_rows<>0 THEN RAISE EXCEPTION 'Revoked consent was reactivated'; END IF;
END $$;
RESET ROLE;

SET ROLE authenticated;
SET request.jwt.claim.sub='52000000-0000-4000-8000-000000000003';
DO $$
BEGIN
 IF (SELECT count(*) FROM public.athlete_assessments)<>0 THEN RAISE EXCEPTION 'Revoked consent still exposes assessments'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_measurements)<>0 THEN RAISE EXCEPTION 'Revoked consent still exposes measurements'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_performance_tests)<>0 THEN RAISE EXCEPTION 'Revoked consent still exposes performance tests'; END IF;
 IF (SELECT count(*) FROM storage.objects WHERE bucket_id='athlete-progress-photos')<>0 THEN RAISE EXCEPTION 'Revoked photo consent still exposes photos'; END IF;
END $$;
RESET ROLE;

SET ROLE authenticated;
SET request.jwt.claim.sub='52000000-0000-4000-8000-000000000004';
DO $revoked_performance$
BEGIN
 IF (SELECT count(*) FROM public.athlete_assessments)<>0 THEN RAISE EXCEPTION 'Revoked performance consent still exposes assessments'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_performance_tests)<>0 THEN RAISE EXCEPTION 'Revoked performance consent still exposes test results'; END IF;
END $revoked_performance$;
RESET ROLE;

SET ROLE authenticated;
SET request.jwt.claim.sub='52000000-0000-4000-8000-000000000005';
DO $$
BEGIN
 IF (SELECT count(*) FROM public.athlete_assessment_photos)<>0 THEN RAISE EXCEPTION 'Revoked photo consent still exposes photo metadata'; END IF;
 IF (SELECT count(*) FROM storage.objects WHERE bucket_id='athlete-progress-photos')<>0 THEN RAISE EXCEPTION 'Revoked photo consent still exposes photo object'; END IF;
END $$;
RESET ROLE;

-- A new consent is a new row. Revoking the professional relationship also blocks access.
SET ROLE authenticated;
SET request.jwt.claim.sub='52000000-0000-4000-8000-000000000001';
INSERT INTO public.athlete_assessment_consents
 (athlete_id,professional_id,category,purpose_key,policy_version,granted_by)
VALUES
 ('52000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000003','body_measurements','progress_tracking','v1','52000000-0000-4000-8000-000000000001');
RESET ROLE;
UPDATE public.athlete_professional_access SET status='revoked'
WHERE athlete_id='52000000-0000-4000-8000-000000000001'
 AND professional_id='52000000-0000-4000-8000-000000000003';
SET ROLE authenticated;
SET request.jwt.claim.sub='52000000-0000-4000-8000-000000000003';
DO $$
BEGIN
 IF (SELECT count(*) FROM public.athlete_assessments)<>0 THEN RAISE EXCEPTION 'Revoked relationship still exposes assessments'; END IF;
END $$;
RESET ROLE;

-- Audit is metadata-only and is readable by the athlete, not professionals.
SET ROLE authenticated;
SET request.jwt.claim.sub='52000000-0000-4000-8000-000000000001';
DO $$
BEGIN
 IF (SELECT count(*) FROM public.athlete_assessment_audit_events WHERE event_type='consent_granted')<>4 THEN RAISE EXCEPTION 'Consent grant audit events missing'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_audit_events WHERE event_type='consent_revoked')<>3 THEN RAISE EXCEPTION 'Consent revocation audit events missing'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_audit_events WHERE event_type='photo_registered')<>1 THEN RAISE EXCEPTION 'Photo audit event missing'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_audit_events WHERE event_type='performance_test_created')<>2 THEN RAISE EXCEPTION 'Performance test audit events missing'; END IF;
END $$;
RESET ROLE;

SET ROLE anon;
DO $anon_assessment$
DECLARE denied_assessments boolean:=false; denied_tests boolean:=false;
BEGIN
 BEGIN PERFORM count(*) FROM public.athlete_assessments;
 EXCEPTION WHEN insufficient_privilege THEN denied_assessments:=true; END;
 BEGIN PERFORM count(*) FROM public.athlete_assessment_performance_tests;
 EXCEPTION WHEN insufficient_privilege THEN denied_tests:=true; END;
 IF NOT denied_assessments OR NOT denied_tests THEN RAISE EXCEPTION 'anon unexpectedly accessed assessment data'; END IF;
END $anon_assessment$;
RESET ROLE;

ROLLBACK;
