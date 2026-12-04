BEGIN;

CREATE INDEX IF NOT EXISTS athlete_assessment_performance_tests_assessment_athlete_idx
 ON public.athlete_assessment_performance_tests(assessment_id,athlete_id);
CREATE INDEX IF NOT EXISTS athlete_assessment_performance_tests_created_by_idx
 ON public.athlete_assessment_performance_tests(created_by);

COMMENT ON INDEX public.athlete_assessment_performance_tests_assessment_athlete_idx IS
 'Covers the composite assessment/athlete foreign key and assessment-scoped result loading.';
COMMENT ON INDEX public.athlete_assessment_performance_tests_created_by_idx IS
 'Covers the created_by foreign key for account deletion and ownership maintenance.';

COMMIT;
