BEGIN;

ALTER TABLE public.training_sessions
 ADD COLUMN IF NOT EXISTS session_rpe numeric(3,1);

DO $session_rpe_constraint$
BEGIN
 IF NOT EXISTS (
  SELECT 1 FROM pg_constraint
  WHERE conrelid='public.training_sessions'::regclass
   AND conname='training_sessions_session_rpe_check'
 ) THEN
  ALTER TABLE public.training_sessions
   ADD CONSTRAINT training_sessions_session_rpe_check
   CHECK (session_rpe IS NULL OR session_rpe BETWEEN 1 AND 10);
 END IF;
END
$session_rpe_constraint$;

COMMENT ON COLUMN public.training_sessions.session_rpe IS
 'Optional athlete-reported whole-session RPE on a 1–10 scale. NULL means not reported.';

COMMIT;
