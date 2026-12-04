-- Disposable PostgreSQL concurrency fixture; invoked only by CI.
INSERT INTO auth.users(id,email) VALUES
  ('10000000-0000-4000-8000-000000000021','fork-concurrency-athlete@example.test'),
  ('10000000-0000-4000-8000-000000000022','fork-concurrency-professional@example.test');

INSERT INTO public.training_programs
  (id,athlete_id,created_by,title,description,status,is_public)
VALUES
  ('a3000000-0000-4000-8000-000000000021',
   '10000000-0000-4000-8000-000000000021',
   '10000000-0000-4000-8000-000000000022',
   'Programa de concorrência','[MODALIDADE: Musculação]','active',true);

INSERT INTO public.training_program_versions
  (id,program_id,version_number,created_by,change_note,status)
VALUES
  ('c3000000-0000-4000-8000-000000000021',
   'a3000000-0000-4000-8000-000000000021',1,
   '10000000-0000-4000-8000-000000000022','Fixture concorrente','active');

UPDATE public.training_programs
SET current_version_id='c3000000-0000-4000-8000-000000000021'
WHERE id='a3000000-0000-4000-8000-000000000021';

-- Hold the first copy transaction inside its insert trigger while the second
-- RPC is waiting for the shared per-athlete advisory transaction lock.
CREATE OR REPLACE FUNCTION public.test_delay_personal_program_copy()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.athlete_id='10000000-0000-4000-8000-000000000021'
     AND NEW.source_program_id='a3000000-0000-4000-8000-000000000021' THEN
    PERFORM pg_sleep(0.8);
  END IF;
  RETURN NEW;
END
$$;

CREATE TRIGGER test_delay_personal_program_copy
BEFORE INSERT ON public.training_programs
FOR EACH ROW EXECUTE FUNCTION public.test_delay_personal_program_copy();
