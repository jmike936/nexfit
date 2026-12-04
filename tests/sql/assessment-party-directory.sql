-- Verifies the public invoker RPC exposes only linked/consented party display names.
BEGIN;

INSERT INTO auth.users(id,email,raw_user_meta_data) VALUES
 ('53000000-0000-4000-8000-000000000001','directory-athlete-a@nexfit.test','{"full_name":"Atleta Um"}'::jsonb),
 ('53000000-0000-4000-8000-000000000002','directory-athlete-b@nexfit.test','{"full_name":"Atleta Dois"}'::jsonb),
 ('53000000-0000-4000-8000-000000000003','directory-pro-a@nexfit.test','{"full_name":"Profissional Alfa"}'::jsonb),
 ('53000000-0000-4000-8000-000000000004','directory-pro-b@nexfit.test','{"full_name":"Profissional Beta"}'::jsonb),
 ('53000000-0000-4000-8000-000000000005','directory-pro-orphan@nexfit.test','{"full_name":"Profissional Sem Vínculo"}'::jsonb);

INSERT INTO public.athlete_professional_access
 (athlete_id,professional_id,can_view_history,can_manage_programs,status)
VALUES
 ('53000000-0000-4000-8000-000000000001','53000000-0000-4000-8000-000000000003',false,false,'active'),
 ('53000000-0000-4000-8000-000000000001','53000000-0000-4000-8000-000000000004',false,false,'active');

INSERT INTO public.athlete_assessment_consents
 (athlete_id,professional_id,category,purpose_key,policy_version,granted_by)
VALUES
 ('53000000-0000-4000-8000-000000000001','53000000-0000-4000-8000-000000000003','body_measurements','progress_tracking','v1','53000000-0000-4000-8000-000000000001'),
 ('53000000-0000-4000-8000-000000000001','53000000-0000-4000-8000-000000000003','progress_photos','progress_tracking','v1','53000000-0000-4000-8000-000000000001'),
 ('53000000-0000-4000-8000-000000000001','53000000-0000-4000-8000-000000000005','performance_tests','performance_evaluation','v1','53000000-0000-4000-8000-000000000001');

SET ROLE authenticated;
SET request.jwt.claim.sub='53000000-0000-4000-8000-000000000001';
UPDATE public.athlete_assessment_consents
SET revoked_at=now(),revoked_by=auth.uid(),revocation_reason='directory test'
WHERE athlete_id=auth.uid()
 AND professional_id='53000000-0000-4000-8000-000000000003'
 AND category='progress_photos';
RESET ROLE;

-- Athlete sees all linked professionals and orphaned prior grants, but no email addresses.
SET ROLE authenticated;
SET request.jwt.claim.sub='53000000-0000-4000-8000-000000000001';
DO $$
DECLARE total_rows integer; active_rows integer; orphan_rows integer; leaked_email integer;
BEGIN
 SELECT count(*) INTO total_rows FROM public.nexfit_assessment_parties();
 IF total_rows<>4 THEN RAISE EXCEPTION 'Athlete directory expected 4 scoped rows, got %',total_rows; END IF;
 SELECT count(*) INTO active_rows FROM public.nexfit_assessment_parties()
  WHERE party_id='53000000-0000-4000-8000-000000000003' AND consent_active=true;
 IF active_rows<>1 THEN RAISE EXCEPTION 'Athlete did not see active consent state'; END IF;
 SELECT count(*) INTO orphan_rows FROM public.nexfit_assessment_parties()
  WHERE party_id='53000000-0000-4000-8000-000000000005' AND relationship_status='missing';
 IF orphan_rows<>1 THEN RAISE EXCEPTION 'Athlete cannot identify orphaned grant for revocation'; END IF;
 SELECT count(*) INTO leaked_email FROM public.nexfit_assessment_parties() WHERE display_name LIKE '%@%';
 IF leaked_email<>0 THEN RAISE EXCEPTION 'Directory unexpectedly exposes email'; END IF;
END $$;
RESET ROLE;

-- Athlete B has no relationship and sees no parties.
SET ROLE authenticated;
SET request.jwt.claim.sub='53000000-0000-4000-8000-000000000002';
DO $$
BEGIN
 IF (SELECT count(*) FROM public.nexfit_assessment_parties())<>0 THEN RAISE EXCEPTION 'Unrelated athlete saw party directory'; END IF;
END $$;
RESET ROLE;

-- Professional A sees Athlete A only while link and consent are both active.
SET ROLE authenticated;
SET request.jwt.claim.sub='53000000-0000-4000-8000-000000000003';
DO $$
DECLARE total_rows integer;
BEGIN
 SELECT count(*) INTO total_rows FROM public.nexfit_assessment_parties();
 IF total_rows<>1 THEN RAISE EXCEPTION 'Professional should see one active consent-scoped athlete'; END IF;
 IF (SELECT display_name FROM public.nexfit_assessment_parties())<>'Atleta Um' THEN RAISE EXCEPTION 'Professional display name incorrect'; END IF;
END $$;
RESET ROLE;

-- Professional B is linked but has no consent; orphaned professional has consent but no link.
SET ROLE authenticated;
SET request.jwt.claim.sub='53000000-0000-4000-8000-000000000004';
DO $$
BEGIN
 IF (SELECT count(*) FROM public.nexfit_assessment_parties())<>0 THEN RAISE EXCEPTION 'Linked professional without consent saw party directory'; END IF;
END $$;
RESET ROLE;
SET ROLE authenticated;
SET request.jwt.claim.sub='53000000-0000-4000-8000-000000000005';
DO $$
BEGIN
 IF (SELECT count(*) FROM public.nexfit_assessment_parties())<>0 THEN RAISE EXCEPTION 'Professional without relationship saw athlete'; END IF;
END $$;
RESET ROLE;

-- Revoke the remaining active consent; the professional directory must immediately become empty.
SET ROLE authenticated;
SET request.jwt.claim.sub='53000000-0000-4000-8000-000000000001';
UPDATE public.athlete_assessment_consents
SET revoked_at=now(),revoked_by=auth.uid(),revocation_reason='directory access revoked'
WHERE athlete_id=auth.uid() AND professional_id='53000000-0000-4000-8000-000000000003'
 AND revoked_at IS NULL;
RESET ROLE;
SET ROLE authenticated;
SET request.jwt.claim.sub='53000000-0000-4000-8000-000000000003';
DO $$
BEGIN
 IF (SELECT count(*) FROM public.nexfit_assessment_parties())<>0 THEN RAISE EXCEPTION 'Revoked consent remains in professional directory'; END IF;
END $$;
RESET ROLE;

-- Verify function placement, fixed search path and grants.
DO $$
DECLARE private_definer boolean; public_definer boolean; fixed_path boolean;
BEGIN
 SELECT prosecdef,COALESCE(proconfig::text,'') LIKE '%search_path=%'
 INTO private_definer,fixed_path
 FROM pg_proc WHERE oid='private.nexfit_assessment_parties()'::regprocedure;
 SELECT prosecdef INTO public_definer FROM pg_proc WHERE oid='public.nexfit_assessment_parties()'::regprocedure;
 IF NOT private_definer OR NOT fixed_path THEN RAISE EXCEPTION 'Private directory function is not a pinned SECURITY DEFINER'; END IF;
 IF public_definer THEN RAISE EXCEPTION 'Public RPC wrapper must remain SECURITY INVOKER'; END IF;
 IF has_function_privilege('anon','public.nexfit_assessment_parties()','EXECUTE') THEN RAISE EXCEPTION 'anon can execute public directory RPC'; END IF;
 IF has_function_privilege('anon','private.nexfit_assessment_parties()','EXECUTE') THEN RAISE EXCEPTION 'anon can execute private directory function'; END IF;
 IF has_function_privilege('service_role','private.nexfit_assessment_parties()','EXECUTE') THEN RAISE EXCEPTION 'service_role has direct private function execution'; END IF;
 IF NOT has_function_privilege('authenticated','public.nexfit_assessment_parties()','EXECUTE') THEN RAISE EXCEPTION 'authenticated cannot execute public wrapper'; END IF;
END $$;

SET ROLE anon;
DO $$
DECLARE denied boolean:=false;
BEGIN
 BEGIN PERFORM * FROM public.nexfit_assessment_parties();
 EXCEPTION WHEN insufficient_privilege THEN denied:=true;
 END;
 IF NOT denied THEN RAISE EXCEPTION 'anon unexpectedly called the directory RPC'; END IF;
END $$;
RESET ROLE;

ROLLBACK;
