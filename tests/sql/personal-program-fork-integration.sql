-- Integration contract for public and assigned personal program copies.
-- Runs only after all migrations in the disposable PostgreSQL CI database.
BEGIN;

INSERT INTO auth.users(id,email) VALUES
  ('10000000-0000-4000-8000-000000000011','fork-athlete-a@example.test'),
  ('10000000-0000-4000-8000-000000000012','fork-athlete-b@example.test'),
  ('10000000-0000-4000-8000-000000000013','fork-professional@example.test'),
  ('10000000-0000-4000-8000-000000000014','fork-athlete-conflict@example.test');

-- Assigned source is also public in this fixture so both RPCs contend for the
-- exact same athlete/source key. It must produce one personal copy either way.
INSERT INTO public.training_programs
  (id,athlete_id,created_by,title,description,status,is_public)
VALUES
  ('a2000000-0000-4000-8000-000000000011',
   '10000000-0000-4000-8000-000000000011',
   '10000000-0000-4000-8000-000000000013',
   'Programa atribuído', '[MODALIDADE: Musculação]', 'active', true),
  ('a2000000-0000-4000-8000-000000000012',
   '10000000-0000-4000-8000-000000000013',
   '10000000-0000-4000-8000-000000000013',
   'Modelo público', '[MODALIDADE: Corrida]', 'active', true),
  ('a2000000-0000-4000-8000-000000000013',
   '10000000-0000-4000-8000-000000000014',
   '10000000-0000-4000-8000-000000000013',
   'Programa atribuído com conflito', '[MODALIDADE: Musculação]', 'active', false),
  ('a2000000-0000-4000-8000-000000000014',
   '10000000-0000-4000-8000-000000000014',
   '10000000-0000-4000-8000-000000000014',
   'Programa pessoal vigente', '[MODALIDADE: Musculação]', 'active', false);

INSERT INTO public.training_program_versions
  (id,program_id,version_number,created_by,change_note,status)
VALUES
  ('c2000000-0000-4000-8000-000000000011','a2000000-0000-4000-8000-000000000011',1,'10000000-0000-4000-8000-000000000013','Origem atribuída','active'),
  ('c2000000-0000-4000-8000-000000000012','a2000000-0000-4000-8000-000000000012',1,'10000000-0000-4000-8000-000000000013','Modelo público','active'),
  ('c2000000-0000-4000-8000-000000000013','a2000000-0000-4000-8000-000000000013',1,'10000000-0000-4000-8000-000000000013','Origem com conflito','active');

UPDATE public.training_programs SET current_version_id = CASE id
  WHEN 'a2000000-0000-4000-8000-000000000011' THEN 'c2000000-0000-4000-8000-000000000011'::uuid
  WHEN 'a2000000-0000-4000-8000-000000000012' THEN 'c2000000-0000-4000-8000-000000000012'::uuid
  WHEN 'a2000000-0000-4000-8000-000000000013' THEN 'c2000000-0000-4000-8000-000000000013'::uuid
END
WHERE id IN (
  'a2000000-0000-4000-8000-000000000011',
  'a2000000-0000-4000-8000-000000000012',
  'a2000000-0000-4000-8000-000000000013'
);

INSERT INTO public.training_subworkouts
  (id,version_id,title,description,position,identity_id)
VALUES
  ('d2000000-0000-4000-8000-000000000011','c2000000-0000-4000-8000-000000000011','Treino A','Descrição original',1,'d3000000-0000-4000-8000-000000000011'),
  ('d2000000-0000-4000-8000-000000000012','c2000000-0000-4000-8000-000000000012','Corrida','Corrida leve',1,'d3000000-0000-4000-8000-000000000012'),
  ('d2000000-0000-4000-8000-000000000013','c2000000-0000-4000-8000-000000000013','Treino conflito',null,1,'d3000000-0000-4000-8000-000000000013');

INSERT INTO public.training_exercises
  (id,subworkout_id,name,position,sets,rest_seconds,notes,media_url,
   catalog_exercise_id,identity_id,execution_instructions,primary_muscles,
   media_end_url,secondary_muscles)
VALUES
  ('e2000000-0000-4000-8000-000000000011','d2000000-0000-4000-8000-000000000011',
   'Agachamento',1,'[{"reps":8,"load_kg":40}]'::jsonb,90,'Nota original',
   '/exercise-images/custom/agachamento.webp',null,
   'e3000000-0000-4000-8000-000000000011','Desça com controle.',
   ARRAY['Quadríceps','Glúteos'],'/exercise-images/custom/agachamento-end.webp',
   ARRAY['Posterior de coxa']),
  ('e2000000-0000-4000-8000-000000000012','d2000000-0000-4000-8000-000000000012',
   'Corrida leve',1,'[{"duration_seconds":600}]'::jsonb,0,null,null,null,
   'e3000000-0000-4000-8000-000000000012',null,null,null,null),
  ('e2000000-0000-4000-8000-000000000013','d2000000-0000-4000-8000-000000000013',
   'Supino',1,'[{"reps":10}]'::jsonb,60,null,null,null,
   'e3000000-0000-4000-8000-000000000013',null,null,null,null);

-- History belongs only to the assigned source and must never be copied or moved.
INSERT INTO public.training_sessions
  (id,athlete_id,program_id,version_id,subworkout_id,started_at,finished_at,status)
VALUES
  ('f2000000-0000-4000-8000-000000000011',
   '10000000-0000-4000-8000-000000000011',
   'a2000000-0000-4000-8000-000000000011',
   'c2000000-0000-4000-8000-000000000011',
   'd2000000-0000-4000-8000-000000000011',
   '2026-12-01T10:00:00Z','2026-12-01T10:45:00Z','completed');

INSERT INTO public.training_set_logs
  (id,session_id,exercise_id,set_number,reps_completed,load_kg)
VALUES
  ('b2000000-0000-4000-8000-000000000011',
   'f2000000-0000-4000-8000-000000000011',
   'e2000000-0000-4000-8000-000000000011',1,8,40);

-- RPC ACLs must keep anon out and authenticated in.
DO $$
BEGIN
  IF has_function_privilege('anon','public.nexfit_copy_public_program(uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'anon can execute public-copy RPC';
  END IF;
  IF has_function_privilege('anon','public.nexfit_fork_assigned_program(uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'anon can execute assigned-fork RPC';
  END IF;
  IF NOT has_function_privilege('authenticated','public.nexfit_copy_public_program(uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'authenticated cannot execute public-copy RPC';
  END IF;
  IF NOT has_function_privilege('authenticated','public.nexfit_fork_assigned_program(uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'authenticated cannot execute assigned-fork RPC';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname='public'
      AND indexname='training_programs_one_active_personal_fork_uidx'
      AND indexdef LIKE 'CREATE UNIQUE INDEX%'
  ) THEN
    RAISE EXCEPTION 'active personal-fork unique index is missing';
  END IF;
END
$$;

GRANT SELECT ON public.athlete_professional_access, public.training_programs, public.training_program_versions, public.training_subworkouts, public.training_exercises, public.training_sessions, public.training_set_logs TO authenticated;
GRANT INSERT, UPDATE ON public.training_program_versions TO authenticated;

-- Athlete A creates the assigned fork, retries it, then retries through the public
-- RPC. All three calls must return the same id for the same source key.
SET ROLE authenticated;
SET request.jwt.claim.sub = '10000000-0000-4000-8000-000000000011';
DO $$
DECLARE
  first_copy uuid;
  retry_copy uuid;
  public_retry uuid;
  copied_version uuid;
  copied_workout uuid;
  copied_exercise uuid;
  pending_version uuid;
BEGIN
  first_copy := public.nexfit_fork_assigned_program('a2000000-0000-4000-8000-000000000011');
  retry_copy := public.nexfit_fork_assigned_program('a2000000-0000-4000-8000-000000000011');
  public_retry := public.nexfit_copy_public_program('a2000000-0000-4000-8000-000000000011');

  IF first_copy IS DISTINCT FROM retry_copy OR first_copy IS DISTINCT FROM public_retry THEN
    RAISE EXCEPTION 'assigned/public retries did not return the same personal copy';
  END IF;
  IF (SELECT count(*) FROM public.training_programs
      WHERE athlete_id=auth.uid()
        AND source_program_id='a2000000-0000-4000-8000-000000000011'
        AND status='active') <> 1 THEN
    RAISE EXCEPTION 'duplicate active personal copies were created';
  END IF;

  SELECT current_version_id INTO copied_version
  FROM public.training_programs WHERE id=first_copy;
  SELECT id INTO copied_workout
  FROM public.training_subworkouts
  WHERE version_id=copied_version
    AND identity_id='d3000000-0000-4000-8000-000000000011';
  IF copied_workout IS NULL THEN
    RAISE EXCEPTION 'subworkout identity was not preserved';
  END IF;

  SELECT id INTO copied_exercise
  FROM public.training_exercises
  WHERE subworkout_id=copied_workout
    AND identity_id='e3000000-0000-4000-8000-000000000011';
  IF copied_exercise IS NULL THEN
    RAISE EXCEPTION 'exercise identity was not preserved';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.training_exercises
    WHERE id=copied_exercise
      AND name='Agachamento'
      AND sets='[{"reps":8,"load_kg":40}]'::jsonb
      AND rest_seconds=90
      AND notes='Nota original'
      AND media_url='/exercise-images/custom/agachamento.webp'
      AND execution_instructions='Desça com controle.'
      AND primary_muscles=ARRAY['Quadríceps','Glúteos']
      AND media_end_url='/exercise-images/custom/agachamento-end.webp'
      AND secondary_muscles=ARRAY['Posterior de coxa']
  ) THEN
    RAISE EXCEPTION 'exercise metadata was not fully preserved';
  END IF;

  IF (SELECT count(*) FROM public.training_sessions
      WHERE program_id='a2000000-0000-4000-8000-000000000011') <> 1
     OR (SELECT count(*) FROM public.training_set_logs
         WHERE session_id='f2000000-0000-4000-8000-000000000011') <> 1
     OR (SELECT count(*) FROM public.training_sessions WHERE program_id=first_copy) <> 0
     OR (SELECT count(*) FROM public.training_set_logs l
         JOIN public.training_sessions s ON s.id=l.session_id
         WHERE s.program_id=first_copy) <> 0 THEN
    RAISE EXCEPTION 'source history was changed or copied to personal fork';
  END IF;

  -- Confirming a pending version of the fork must ignore only its assigned source.
  INSERT INTO public.training_program_versions
    (program_id,version_number,created_by,change_note,status)
  VALUES (first_copy,2,auth.uid(),'Edição pessoal','pending')
  RETURNING id INTO pending_version;
  PERFORM public.nexfit_confirm_program_version(pending_version);

  IF (SELECT current_version_id FROM public.training_programs WHERE id=first_copy)
      IS DISTINCT FROM pending_version THEN
    RAISE EXCEPTION 'personal fork version was not confirmed';
  END IF;
  IF (SELECT status FROM public.training_program_versions WHERE id=pending_version) <> 'active' THEN
    RAISE EXCEPTION 'personal fork pending version did not become active';
  END IF;
  IF (SELECT status FROM public.training_program_versions WHERE id=copied_version) <> 'archived' THEN
    RAISE EXCEPTION 'previous personal fork version was not archived';
  END IF;
END
$$;
RESET ROLE;

-- Athlete B copies a public model twice; retries must be idempotent.
SET ROLE authenticated;
SET request.jwt.claim.sub = '10000000-0000-4000-8000-000000000012';
DO $$
DECLARE first_copy uuid; retry_copy uuid; copied_version uuid; copied_workout uuid; copied_exercise uuid;
BEGIN
  first_copy := public.nexfit_copy_public_program('a2000000-0000-4000-8000-000000000012');
  retry_copy := public.nexfit_copy_public_program('a2000000-0000-4000-8000-000000000012');
  IF first_copy IS DISTINCT FROM retry_copy THEN
    RAISE EXCEPTION 'public-copy retry did not return the existing personal copy';
  END IF;
  IF (SELECT count(*) FROM public.training_programs
      WHERE athlete_id=auth.uid()
        AND source_program_id='a2000000-0000-4000-8000-000000000012'
        AND status='active') <> 1 THEN
    RAISE EXCEPTION 'public-copy retry created a duplicate';
  END IF;
  SELECT current_version_id INTO copied_version FROM public.training_programs WHERE id=first_copy;
  SELECT id INTO copied_workout FROM public.training_subworkouts
    WHERE version_id=copied_version AND identity_id='d3000000-0000-4000-8000-000000000012';
  SELECT id INTO copied_exercise FROM public.training_exercises
    WHERE subworkout_id=copied_workout AND identity_id='e3000000-0000-4000-8000-000000000012';
  IF copied_workout IS NULL OR copied_exercise IS NULL THEN
    RAISE EXCEPTION 'public-copy stable identities were not preserved';
  END IF;
END
$$;
RESET ROLE;

-- Athlete C already has an active program in the same category; creating a fork
-- must fail without adding a personal copy.
SET ROLE authenticated;
SET request.jwt.claim.sub = '10000000-0000-4000-8000-000000000014';
DO $$
BEGIN
  BEGIN
    PERFORM public.nexfit_fork_assigned_program('a2000000-0000-4000-8000-000000000013');
    RAISE EXCEPTION 'category conflict unexpectedly allowed a personal fork';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM NOT LIKE 'Você já possui um programa vigente nesta categoria:%' THEN
      RAISE;
    END IF;
  END;
  IF (SELECT count(*) FROM public.training_programs
      WHERE athlete_id=auth.uid()
        AND source_program_id='a2000000-0000-4000-8000-000000000013') <> 0 THEN
    RAISE EXCEPTION 'category conflict left a partial personal copy';
  END IF;
END
$$;
RESET ROLE;

ROLLBACK;
