-- Verifies atomic, owner-only editing of assessment metadata and metric rows.
BEGIN;

INSERT INTO auth.users(id,email,raw_user_meta_data) VALUES
 ('54000000-0000-4000-8000-000000000001','edit-athlete-a@nexfit.test','{"full_name":"Atleta Editável"}'::jsonb),
 ('54000000-0000-4000-8000-000000000002','edit-athlete-b@nexfit.test','{"full_name":"Outro Atleta"}'::jsonb),
 ('54000000-0000-4000-8000-000000000003','edit-professional@nexfit.test','{"full_name":"Profissional"}'::jsonb);

INSERT INTO public.athlete_professional_access
 (athlete_id,professional_id,can_view_history,can_manage_programs,status)
VALUES ('54000000-0000-4000-8000-000000000001','54000000-0000-4000-8000-000000000003',false,false,'active');

INSERT INTO public.athlete_assessment_consents
 (athlete_id,professional_id,category,purpose_key,policy_version,granted_by)
VALUES ('54000000-0000-4000-8000-000000000001','54000000-0000-4000-8000-000000000003','body_measurements','progress_tracking','v1','54000000-0000-4000-8000-000000000001');

SET ROLE authenticated;
SET request.jwt.claim.sub='54000000-0000-4000-8000-000000000001';
INSERT INTO public.athlete_assessments
 (id,athlete_id,category,purpose_key,measured_at,protocol_key,protocol_version,protocol_label,notes)
VALUES ('54000000-0000-4000-8000-000000000011','54000000-0000-4000-8000-000000000001','body_measurements','progress_tracking','2026-11-01T12:00:00Z','jackson_pollock_3','1','Jackson-Pollock 3 pontos','Registro inicial');
INSERT INTO public.athlete_assessment_measurements(assessment_id,athlete_id,metric_key,value,unit)
VALUES
 ('54000000-0000-4000-8000-000000000011','54000000-0000-4000-8000-000000000001','body_mass',80,'kg'),
 ('54000000-0000-4000-8000-000000000011','54000000-0000-4000-8000-000000000001','waist',90,'cm');

-- Owner edits date, protocol, notes and the complete metric set atomically.
SELECT public.nexfit_update_assessment(
 '54000000-0000-4000-8000-000000000011',
 '2026-11-08T12:00:00Z',
 'jackson_pollock_7',
 '1',
 'Jackson-Pollock 7 pontos',
 'Registro corrigido',
 '[{"metric_key":"body_mass","value":78.5,"unit":"kg"},{"metric_key":"waist","value":88,"unit":"cm"},{"metric_key":"skinfold_triceps","value":12.5,"unit":"mm"},{"metric_key":"forearm_left","value":28,"unit":"cm"},{"metric_key":"forearm_right","value":27.5,"unit":"cm"}]'::jsonb
);
DO $$
BEGIN
 IF (SELECT notes FROM public.athlete_assessments WHERE id='54000000-0000-4000-8000-000000000011')<>'Registro corrigido'
 THEN RAISE EXCEPTION 'Owner edit did not update assessment notes'; END IF;
 IF (SELECT protocol_key FROM public.athlete_assessments WHERE id='54000000-0000-4000-8000-000000000011')<>'jackson_pollock_7'
 THEN RAISE EXCEPTION 'Owner edit did not update protocol'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_measurements WHERE assessment_id='54000000-0000-4000-8000-000000000011')<>5
 THEN RAISE EXCEPTION 'Owner edit did not replace metric set'; END IF;
 IF (SELECT value FROM public.athlete_assessment_measurements WHERE assessment_id='54000000-0000-4000-8000-000000000011' AND metric_key='body_mass')<>78.5
 THEN RAISE EXCEPTION 'Owner edit did not update metric value'; END IF;
 IF (SELECT value FROM public.athlete_assessment_measurements WHERE assessment_id='54000000-0000-4000-8000-000000000011' AND metric_key='forearm_left')<>28
 THEN RAISE EXCEPTION 'Left forearm measurement was not accepted'; END IF;
 IF (SELECT value FROM public.athlete_assessment_measurements WHERE assessment_id='54000000-0000-4000-8000-000000000011' AND metric_key='forearm_right')<>27.5
 THEN RAISE EXCEPTION 'Right forearm measurement was not accepted'; END IF;
END $$;

-- A constraint failure after DELETE/UPDATE must roll back the entire function call.
DO $$
DECLARE rejected boolean:=false;
BEGIN
 BEGIN
  PERFORM public.nexfit_update_assessment(
   '54000000-0000-4000-8000-000000000011',
   '2026-11-09T12:00:00Z',NULL,NULL,'Método manual','Não deve persistir',
   '[{"metric_key":"body_mass","value":999,"unit":"kg"}]'::jsonb
  );
 EXCEPTION WHEN check_violation THEN rejected:=true;
 END;
 IF NOT rejected THEN RAISE EXCEPTION 'Invalid metric value was accepted'; END IF;
 IF (SELECT notes FROM public.athlete_assessments WHERE id='54000000-0000-4000-8000-000000000011')<>'Registro corrigido'
 THEN RAISE EXCEPTION 'Failed update did not roll back assessment metadata'; END IF;
 IF (SELECT count(*) FROM public.athlete_assessment_measurements WHERE assessment_id='54000000-0000-4000-8000-000000000011')<>5
 THEN RAISE EXCEPTION 'Failed update did not restore original metric set'; END IF;
END $$;
RESET ROLE;

-- A linked professional may read with consent but cannot edit through the RPC.
SET ROLE authenticated;
SET request.jwt.claim.sub='54000000-0000-4000-8000-000000000003';
DO $$
DECLARE denied boolean:=false;
BEGIN
 IF (SELECT count(*) FROM public.athlete_assessments WHERE id='54000000-0000-4000-8000-000000000011')<>1
 THEN RAISE EXCEPTION 'Professional consent read precondition failed'; END IF;
 BEGIN
  PERFORM public.nexfit_update_assessment(
   '54000000-0000-4000-8000-000000000011','2026-11-10T12:00:00Z',NULL,NULL,'Pro edit','',
   '[{"metric_key":"body_mass","value":70,"unit":"kg"}]'::jsonb
  );
 EXCEPTION WHEN insufficient_privilege THEN denied:=true;
 END;
 IF NOT denied THEN RAISE EXCEPTION 'Professional edited athlete assessment'; END IF;
END $$;
RESET ROLE;

-- Unrelated athlete cannot edit another athlete's record.
SET ROLE authenticated;
SET request.jwt.claim.sub='54000000-0000-4000-8000-000000000002';
DO $$
DECLARE denied boolean:=false;
BEGIN
 BEGIN
  PERFORM public.nexfit_update_assessment(
   '54000000-0000-4000-8000-000000000011','2026-11-10T12:00:00Z',NULL,NULL,'Other','',
   '[{"metric_key":"body_mass","value":70,"unit":"kg"}]'::jsonb
  );
 EXCEPTION WHEN insufficient_privilege THEN denied:=true;
 END;
 IF NOT denied THEN RAISE EXCEPTION 'Unrelated athlete edited assessment'; END IF;
END $$;
RESET ROLE;

DO $$
DECLARE definer boolean; fixed_path boolean;
BEGIN
 SELECT prosecdef,COALESCE(proconfig::text,'') LIKE '%search_path=%'
 INTO definer,fixed_path FROM pg_proc
 WHERE oid='public.nexfit_update_assessment(uuid,timestamptz,text,text,text,text,jsonb)'::regprocedure;
 IF definer THEN RAISE EXCEPTION 'Assessment update RPC must be SECURITY INVOKER'; END IF;
 IF NOT fixed_path THEN RAISE EXCEPTION 'Assessment update RPC must pin search_path'; END IF;
 IF has_function_privilege('anon','public.nexfit_update_assessment(uuid,timestamptz,text,text,text,text,jsonb)','EXECUTE')
 THEN RAISE EXCEPTION 'anon can execute assessment update RPC'; END IF;
 IF has_function_privilege('service_role','public.nexfit_update_assessment(uuid,timestamptz,text,text,text,text,jsonb)','EXECUTE')
 THEN RAISE EXCEPTION 'service_role has direct update RPC execution'; END IF;
 IF NOT has_function_privilege('authenticated','public.nexfit_update_assessment(uuid,timestamptz,text,text,text,text,jsonb)','EXECUTE')
 THEN RAISE EXCEPTION 'authenticated cannot execute assessment update RPC'; END IF;
END $$;

SET ROLE anon;
DO $$
DECLARE denied boolean:=false;
BEGIN
 BEGIN
  PERFORM public.nexfit_update_assessment(
   '54000000-0000-4000-8000-000000000011','2026-11-10T12:00:00Z',NULL,NULL,'Anon','',
   '[{"metric_key":"body_mass","value":70,"unit":"kg"}]'::jsonb
  );
 EXCEPTION WHEN insufficient_privilege THEN denied:=true;
 END;
 IF NOT denied THEN RAISE EXCEPTION 'anon unexpectedly executed assessment update RPC'; END IF;
END $$;
RESET ROLE;

ROLLBACK;
