-- Reference contract for future athlete-assessment consent policies.
-- This creates objects only inside an isolated schema in the disposable PostgreSQL CI DB.
-- It does NOT create or validate the production NEXFIT schema or Supabase policies.
BEGIN;

CREATE SCHEMA assessment_consent_fixture;
GRANT USAGE ON SCHEMA assessment_consent_fixture TO authenticated;

CREATE TABLE assessment_consent_fixture.consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id uuid NOT NULL REFERENCES auth.users(id),
  professional_id uuid NOT NULL REFERENCES auth.users(id),
  category text NOT NULL CHECK (category IN ('body_measurements','performance_tests','progress_photos','health_metrics')),
  purpose_key text NOT NULL,
  policy_version text NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  granted_by uuid NOT NULL REFERENCES auth.users(id),
  revoked_at timestamptz,
  revoked_by uuid REFERENCES auth.users(id),
  revocation_reason text,
  CHECK (athlete_id <> professional_id),
  CHECK ((revoked_at IS NULL) = (revoked_by IS NULL))
);
CREATE UNIQUE INDEX assessment_consent_fixture_one_active_grant
  ON assessment_consent_fixture.consents(athlete_id,professional_id,category,purpose_key)
  WHERE revoked_at IS NULL;

CREATE TABLE assessment_consent_fixture.records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id uuid NOT NULL REFERENCES auth.users(id),
  category text NOT NULL CHECK (category IN ('body_measurements','performance_tests','progress_photos','health_metrics')),
  purpose_key text NOT NULL,
  value numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE assessment_consent_fixture.consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_consent_fixture.records ENABLE ROW LEVEL SECURITY;

CREATE POLICY assessment_consents_read_own_or_recipient
  ON assessment_consent_fixture.consents FOR SELECT TO authenticated
  USING (athlete_id=(select auth.uid()) OR professional_id=(select auth.uid()));

CREATE POLICY assessment_consents_grant_by_athlete
  ON assessment_consent_fixture.consents FOR INSERT TO authenticated
  WITH CHECK (
    athlete_id=(select auth.uid())
    AND granted_by=(select auth.uid())
    AND revoked_at IS NULL
    AND revoked_by IS NULL
  );

CREATE POLICY assessment_consents_revoke_by_athlete
  ON assessment_consent_fixture.consents FOR UPDATE TO authenticated
  USING (athlete_id=(select auth.uid()) AND revoked_at IS NULL)
  WITH CHECK (
    athlete_id=(select auth.uid())
    AND revoked_at IS NOT NULL
    AND revoked_by=(select auth.uid())
  );

CREATE FUNCTION assessment_consent_fixture.prevent_consent_reactivation()
RETURNS trigger LANGUAGE plpgsql AS $consent$
BEGIN
  IF OLD.revoked_at IS NOT NULL AND NEW.revoked_at IS NULL THEN
    RAISE EXCEPTION 'Revoked consent cannot be reactivated; create a new grant';
  END IF;
  RETURN NEW;
END $consent$;
CREATE TRIGGER assessment_consent_no_reactivation
  BEFORE UPDATE ON assessment_consent_fixture.consents
  FOR EACH ROW EXECUTE FUNCTION assessment_consent_fixture.prevent_consent_reactivation();

CREATE POLICY assessment_records_read_owner_or_consented_professional
  ON assessment_consent_fixture.records FOR SELECT TO authenticated
  USING (
    athlete_id=(select auth.uid())
    OR EXISTS (
      SELECT 1
      FROM public.athlete_professional_access link
      JOIN assessment_consent_fixture.consents consent
        ON consent.athlete_id=link.athlete_id
       AND consent.professional_id=link.professional_id
      WHERE link.athlete_id=records.athlete_id
        AND link.professional_id=(select auth.uid())
        AND link.status='active'
        AND consent.category=records.category
        AND consent.purpose_key=records.purpose_key
        AND consent.revoked_at IS NULL
    )
  );

CREATE POLICY assessment_records_insert_owner
  ON assessment_consent_fixture.records FOR INSERT TO authenticated
  WITH CHECK (athlete_id=(select auth.uid()));

CREATE POLICY assessment_records_update_owner
  ON assessment_consent_fixture.records FOR UPDATE TO authenticated
  USING (athlete_id=(select auth.uid()))
  WITH CHECK (athlete_id=(select auth.uid()));

CREATE POLICY assessment_records_delete_owner
  ON assessment_consent_fixture.records FOR DELETE TO authenticated
  USING (athlete_id=(select auth.uid()));

GRANT SELECT,INSERT ON assessment_consent_fixture.consents TO authenticated;
GRANT UPDATE (revoked_at,revoked_by,revocation_reason) ON assessment_consent_fixture.consents TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON assessment_consent_fixture.records TO authenticated;
GRANT SELECT ON public.athlete_professional_access TO authenticated;

INSERT INTO auth.users(id,email) VALUES
 ('51000000-0000-4000-8000-000000000001','consent-athlete-a@nexfit.test'),
 ('51000000-0000-4000-8000-000000000002','consent-athlete-b@nexfit.test'),
 ('51000000-0000-4000-8000-000000000003','consent-trainer-a@nexfit.test'),
 ('51000000-0000-4000-8000-000000000004','consent-trainer-b@nexfit.test'),
 ('51000000-0000-4000-8000-000000000005','consent-trainer-unlinked@nexfit.test');

INSERT INTO public.athlete_professional_access
 (athlete_id,professional_id,can_view_history,can_manage_programs,status)
VALUES
 ('51000000-0000-4000-8000-000000000001','51000000-0000-4000-8000-000000000003',false,false,'active'),
 ('51000000-0000-4000-8000-000000000001','51000000-0000-4000-8000-000000000004',true,true,'active');

-- The athlete owns and edits the assessment, and grants only body-measurement access
-- to trainer A for one explicit purpose.
SET ROLE authenticated;
SET request.jwt.claim.sub = '51000000-0000-4000-8000-000000000001';
INSERT INTO assessment_consent_fixture.consents
 (athlete_id,professional_id,category,purpose_key,policy_version,granted_by)
VALUES
 ('51000000-0000-4000-8000-000000000001','51000000-0000-4000-8000-000000000003',
  'body_measurements','progress_tracking','v1','51000000-0000-4000-8000-000000000001');

INSERT INTO assessment_consent_fixture.records(athlete_id,category,purpose_key,value)
VALUES
 ('51000000-0000-4000-8000-000000000001','body_measurements','progress_tracking',82.5),
 ('51000000-0000-4000-8000-000000000001','health_metrics','health_monitoring',64.0);

UPDATE assessment_consent_fixture.records
SET value=83.0
WHERE athlete_id='51000000-0000-4000-8000-000000000001'
  AND category='body_measurements';
DO $$
BEGIN
  IF (SELECT count(*) FROM assessment_consent_fixture.records WHERE athlete_id=auth.uid()) <> 2
  THEN RAISE EXCEPTION 'Assessment owner cannot read their own records'; END IF;
  IF (SELECT value FROM assessment_consent_fixture.records WHERE athlete_id=auth.uid() AND category='body_measurements') <> 83.0
  THEN RAISE EXCEPTION 'Assessment owner cannot update their own record'; END IF;
END $$;
RESET ROLE;

-- Seed athlete B's own fixture row as the database owner, outside athlete A's session.
INSERT INTO assessment_consent_fixture.records(athlete_id,category,purpose_key,value)
VALUES ('51000000-0000-4000-8000-000000000002','body_measurements','progress_tracking',91.0);

-- Athlete B cannot see or alter athlete A's data, even with the known UUID.
SET ROLE authenticated;
SET request.jwt.claim.sub = '51000000-0000-4000-8000-000000000002';
DO $$
DECLARE changed_rows integer;
BEGIN
  IF (SELECT count(*) FROM assessment_consent_fixture.records) <> 1
  THEN RAISE EXCEPTION 'Athlete B did not see exactly their own record'; END IF;
  UPDATE assessment_consent_fixture.records SET value=1
  WHERE id=(SELECT id FROM assessment_consent_fixture.records WHERE athlete_id='51000000-0000-4000-8000-000000000001');
  GET DIAGNOSTICS changed_rows=ROW_COUNT;
  IF changed_rows <> 0 THEN RAISE EXCEPTION 'Athlete B altered athlete A record'; END IF;
END $$;
RESET ROLE;

-- Trainer A has an active relationship but only one category/purpose consent.
SET ROLE authenticated;
SET request.jwt.claim.sub = '51000000-0000-4000-8000-000000000003';
DO $$
DECLARE changed_rows integer; denied boolean := false;
BEGIN
  IF (SELECT count(*) FROM assessment_consent_fixture.records) <> 1
  THEN RAISE EXCEPTION 'Consent did not expose exactly one category/purpose'; END IF;
  IF (SELECT category FROM assessment_consent_fixture.records) <> 'body_measurements'
  THEN RAISE EXCEPTION 'Consent exposed the wrong category'; END IF;
  UPDATE assessment_consent_fixture.records SET value=2;
  GET DIAGNOSTICS changed_rows=ROW_COUNT;
  IF changed_rows <> 0 THEN RAISE EXCEPTION 'Professional edited athlete measurement'; END IF;

  BEGIN
    INSERT INTO assessment_consent_fixture.consents
      (athlete_id,professional_id,category,purpose_key,policy_version,granted_by)
    VALUES
      ('51000000-0000-4000-8000-000000000001',auth.uid(),'health_metrics','health_monitoring','v1',auth.uid());
  EXCEPTION WHEN insufficient_privilege THEN denied := true;
  END;
  IF NOT denied THEN RAISE EXCEPTION 'Professional created consent on behalf of athlete'; END IF;

  UPDATE assessment_consent_fixture.consents
  SET revoked_at=now(),revoked_by=auth.uid()
  WHERE athlete_id='51000000-0000-4000-8000-000000000001';
  GET DIAGNOSTICS changed_rows=ROW_COUNT;
  IF changed_rows <> 0 THEN RAISE EXCEPTION 'Professional revoked consent on behalf of athlete'; END IF;
END $$;
RESET ROLE;

-- Trainer B is linked too, but has no consent for their own professional identity.
SET ROLE authenticated;
SET request.jwt.claim.sub = '51000000-0000-4000-8000-000000000004';
DO $$
BEGIN
  IF (SELECT count(*) FROM assessment_consent_fixture.records) <> 0
  THEN RAISE EXCEPTION 'Consent granted to trainer A leaked to trainer B'; END IF;
END $$;
RESET ROLE;

-- An unlinked professional cannot read records even when knowing the athlete UUID.
SET ROLE authenticated;
SET request.jwt.claim.sub = '51000000-0000-4000-8000-000000000005';
DO $$
BEGIN
  IF (SELECT count(*) FROM assessment_consent_fixture.records) <> 0
  THEN RAISE EXCEPTION 'Unlinked professional read assessment records'; END IF;
END $$;
RESET ROLE;

-- Athlete revokes the grant. Trainer A immediately loses access in this transaction.
SET ROLE authenticated;
SET request.jwt.claim.sub = '51000000-0000-4000-8000-000000000001';
UPDATE assessment_consent_fixture.consents
SET revoked_at=now(),revoked_by=auth.uid(),revocation_reason='Teste de revogação'
WHERE professional_id='51000000-0000-4000-8000-000000000003'
  AND category='body_measurements' AND purpose_key='progress_tracking'
  AND revoked_at IS NULL;
DO $$
DECLARE changed_rows integer;
BEGIN
  UPDATE assessment_consent_fixture.consents
  SET revoked_at=NULL,revoked_by=NULL,revocation_reason=NULL
  WHERE professional_id='51000000-0000-4000-8000-000000000003';
  GET DIAGNOSTICS changed_rows=ROW_COUNT;
  IF changed_rows <> 0
  THEN RAISE EXCEPTION 'Athlete reactivated a previously revoked consent'; END IF;
  IF (SELECT count(*) FROM assessment_consent_fixture.consents WHERE revoked_at IS NOT NULL) <> 1
  THEN RAISE EXCEPTION 'Athlete could not revoke consent'; END IF;
END $$;
RESET ROLE;

SET ROLE authenticated;
SET request.jwt.claim.sub = '51000000-0000-4000-8000-000000000003';
DO $$
BEGIN
  IF (SELECT count(*) FROM assessment_consent_fixture.records) <> 0
  THEN RAISE EXCEPTION 'Revoked consent still exposes assessment records'; END IF;
END $$;
RESET ROLE;

-- A fresh grant is a new row; an old revoked grant is never reactivated.
SET ROLE authenticated;
SET request.jwt.claim.sub = '51000000-0000-4000-8000-000000000001';
INSERT INTO assessment_consent_fixture.consents
 (athlete_id,professional_id,category,purpose_key,policy_version,granted_by)
VALUES
 ('51000000-0000-4000-8000-000000000001','51000000-0000-4000-8000-000000000003',
  'body_measurements','progress_tracking','v1','51000000-0000-4000-8000-000000000001');
RESET ROLE;
-- Simulate the relationship being revoked by its authorized management path.
UPDATE public.athlete_professional_access SET status='revoked'
WHERE athlete_id='51000000-0000-4000-8000-000000000001'
  AND professional_id='51000000-0000-4000-8000-000000000003';

SET ROLE authenticated;
SET request.jwt.claim.sub = '51000000-0000-4000-8000-000000000003';
DO $$
BEGIN
  IF (SELECT count(*) FROM assessment_consent_fixture.records) <> 0
  THEN RAISE EXCEPTION 'Revoked professional relationship still exposes records'; END IF;
END $$;
RESET ROLE;

-- Anonymous access fails closed at the schema/table privilege boundary.
SET ROLE anon;
DO $$
DECLARE denied boolean := false;
BEGIN
  BEGIN
    PERFORM count(*) FROM assessment_consent_fixture.records;
  EXCEPTION WHEN insufficient_privilege THEN denied := true;
  END;
  IF NOT denied THEN RAISE EXCEPTION 'anon unexpectedly accessed assessment records'; END IF;
END $$;
RESET ROLE;

ROLLBACK;
