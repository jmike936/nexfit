-- Authenticated RLS contract: assigned source is read-only to the athlete,
-- while personal forks remain editable and the professional retains management.
BEGIN;

INSERT INTO auth.users(id,email) VALUES
  ('10000000-0000-4000-8000-000000000031','source-immutable-athlete@example.test'),
  ('10000000-0000-4000-8000-000000000032','source-immutable-professional@example.test');

INSERT INTO public.athlete_professional_access
  (athlete_id,professional_id,status,can_manage_programs,can_view_history)
VALUES
  ('10000000-0000-4000-8000-000000000031',
   '10000000-0000-4000-8000-000000000032','active',true,true);

INSERT INTO public.training_programs
  (id,athlete_id,created_by,title,description,status,is_public)
VALUES
  ('a4000000-0000-4000-8000-000000000031',
   '10000000-0000-4000-8000-000000000031',
   '10000000-0000-4000-8000-000000000032',
   'Programa atribuído','[MODALIDADE: Musculação]','active',false);

INSERT INTO public.training_program_versions
  (id,program_id,version_number,created_by,change_note,status)
VALUES
  ('c4000000-0000-4000-8000-000000000031',
   'a4000000-0000-4000-8000-000000000031',1,
   '10000000-0000-4000-8000-000000000032','Versão original','active'),
  ('c4000000-0000-4000-8000-000000000032',
   'a4000000-0000-4000-8000-000000000031',2,
   '10000000-0000-4000-8000-000000000032','Atualização do profissional','pending');

UPDATE public.training_programs
SET current_version_id='c4000000-0000-4000-8000-000000000031'
WHERE id='a4000000-0000-4000-8000-000000000031';

INSERT INTO public.training_subworkouts
  (id,version_id,title,description,position,identity_id)
VALUES
  ('d4000000-0000-4000-8000-000000000031',
   'c4000000-0000-4000-8000-000000000031','Treino A','Original',1,
   'd5000000-0000-4000-8000-000000000031'),
  ('d4000000-0000-4000-8000-000000000032',
   'c4000000-0000-4000-8000-000000000032','Treino A','Atualizado',1,
   'd5000000-0000-4000-8000-000000000031');

INSERT INTO public.training_exercises
  (id,subworkout_id,name,position,sets,rest_seconds,identity_id)
VALUES
  ('e4000000-0000-4000-8000-000000000031',
   'd4000000-0000-4000-8000-000000000031','Agachamento',1,'[{"reps":8}]'::jsonb,90,
   'e5000000-0000-4000-8000-000000000031'),
  ('e4000000-0000-4000-8000-000000000032',
   'd4000000-0000-4000-8000-000000000032','Agachamento',1,'[{"reps":10}]'::jsonb,90,
   'e5000000-0000-4000-8000-000000000031');

-- The compatibility test role receives table privileges; RLS must make the decision.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.training_programs TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.training_program_versions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.training_subworkouts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.training_exercises TO authenticated;
GRANT SELECT, INSERT ON public.training_sessions, public.training_set_logs TO authenticated;
GRANT SELECT ON public.athlete_professional_access TO authenticated;

-- The athlete may acknowledge a pending professional version as a controlled
-- workflow transition before creating a personal fork.
SET ROLE authenticated;
SET request.jwt.claim.sub = '10000000-0000-4000-8000-000000000031';
DO $$
BEGIN
  IF NOT public.nexfit_can_manage_program('a4000000-0000-4000-8000-000000000031') THEN
    RAISE EXCEPTION 'assigned source incorrectly appears manageable to athlete';
  END IF;
  PERFORM public.nexfit_confirm_program_version('c4000000-0000-4000-8000-000000000032');
  IF (SELECT current_version_id FROM public.training_programs
      WHERE id='a4000000-0000-4000-8000-000000000031')
      IS DISTINCT FROM 'c4000000-0000-4000-8000-000000000032'::uuid THEN
    RAISE EXCEPTION 'controlled pending-version confirmation failed';
  END IF;
END
$$;

-- Athlete can still read and start training on the assigned source.
DO $$
DECLARE session_id uuid := 'f4000000-0000-4000-8000-000000000031';
BEGIN
  IF (SELECT count(*) FROM public.training_programs
      WHERE id='a4000000-0000-4000-8000-000000000031') <> 1 THEN
    RAISE EXCEPTION 'athlete cannot read assigned source';
  END IF;
  INSERT INTO public.training_sessions
    (id,athlete_id,program_id,version_id,subworkout_id,started_at,status)
  VALUES
    (session_id,auth.uid(),'a4000000-0000-4000-8000-000000000031',
     'c4000000-0000-4000-8000-000000000032',
     'd4000000-0000-4000-8000-000000000032',now(),'in_progress');
  INSERT INTO public.training_set_logs
    (id,session_id,exercise_id,set_number,reps_completed,load_kg)
  VALUES
    ('b4000000-0000-4000-8000-000000000031',session_id,
     'e4000000-0000-4000-8000-000000000032',1,10,40);
END
$$;

-- The assigned source is now forked. The personal copy remains athlete-manageable.
DO $$
DECLARE fork_id uuid;
BEGIN
  fork_id := public.nexfit_fork_assigned_program('a4000000-0000-4000-8000-000000000031');
  IF NOT public.nexfit_can_manage_program(fork_id) THEN
    RAISE EXCEPTION 'personal fork is not manageable by its athlete';
  END IF;
  IF public.nexfit_can_manage_program('a4000000-0000-4000-8000-000000000031') THEN
    RAISE EXCEPTION 'assigned source is still manageable by athlete';
  END IF;
END
$$;

-- Direct athlete-originated mutations on the assigned source must be blocked.
DO $$
DECLARE affected integer; fork_id uuid; fork_version uuid; fork_workout uuid; fork_exercise uuid; pending uuid;
BEGIN
  UPDATE public.training_programs SET title='HACKED' WHERE id='a4000000-0000-4000-8000-000000000031';
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 0 THEN RAISE EXCEPTION 'athlete updated assigned source program'; END IF;

  DELETE FROM public.training_programs WHERE id='a4000000-0000-4000-8000-000000000031';
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 0 THEN RAISE EXCEPTION 'athlete deleted assigned source program'; END IF;

  UPDATE public.training_program_versions SET change_note='HACKED'
  WHERE id='c4000000-0000-4000-8000-000000000032';
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 0 THEN RAISE EXCEPTION 'athlete updated assigned source version'; END IF;

  BEGIN
    INSERT INTO public.training_program_versions
      (program_id,version_number,created_by,change_note,status)
    VALUES ('a4000000-0000-4000-8000-000000000031',3,auth.uid(),'HACKED','pending');
    RAISE EXCEPTION 'athlete inserted a version into assigned source';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  UPDATE public.training_subworkouts SET title='HACKED'
  WHERE id='d4000000-0000-4000-8000-000000000032';
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 0 THEN RAISE EXCEPTION 'athlete updated assigned source subworkout'; END IF;

  DELETE FROM public.training_subworkouts WHERE id='d4000000-0000-4000-8000-000000000032';
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 0 THEN RAISE EXCEPTION 'athlete deleted assigned source subworkout'; END IF;

  BEGIN
    INSERT INTO public.training_subworkouts(version_id,title,position,identity_id)
    VALUES ('c4000000-0000-4000-8000-000000000032','HACKED',2,gen_random_uuid());
    RAISE EXCEPTION 'athlete inserted a subworkout into assigned source';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  UPDATE public.training_exercises SET name='HACKED'
  WHERE id='e4000000-0000-4000-8000-000000000032';
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 0 THEN RAISE EXCEPTION 'athlete updated assigned source exercise'; END IF;

  DELETE FROM public.training_exercises WHERE id='e4000000-0000-4000-8000-000000000032';
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 0 THEN RAISE EXCEPTION 'athlete deleted assigned source exercise'; END IF;

  BEGIN
    INSERT INTO public.training_exercises(subworkout_id,name,position,sets,identity_id)
    VALUES ('d4000000-0000-4000-8000-000000000032','HACKED',2,'[]'::jsonb,gen_random_uuid());
    RAISE EXCEPTION 'athlete inserted an exercise into assigned source';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  SELECT id,current_version_id INTO fork_id,fork_version
  FROM public.training_programs
  WHERE athlete_id=auth.uid()
    AND source_program_id='a4000000-0000-4000-8000-000000000031'
    AND status='active';
  SELECT id INTO fork_workout FROM public.training_subworkouts
  WHERE version_id=fork_version;
  SELECT id INTO fork_exercise FROM public.training_exercises
  WHERE subworkout_id=fork_workout;

  UPDATE public.training_programs SET title='Minha cópia pessoal' WHERE id=fork_id;
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 1 THEN RAISE EXCEPTION 'athlete cannot edit personal fork program'; END IF;

  UPDATE public.training_program_versions SET change_note='Edição pessoal'
  WHERE id=fork_version;
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 1 THEN RAISE EXCEPTION 'athlete cannot edit personal fork version'; END IF;

  UPDATE public.training_subworkouts SET title='Treino pessoal' WHERE id=fork_workout;
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 1 THEN RAISE EXCEPTION 'athlete cannot edit personal fork subworkout'; END IF;

  UPDATE public.training_exercises SET name='Agachamento pessoal' WHERE id=fork_exercise;
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 1 THEN RAISE EXCEPTION 'athlete cannot edit personal fork exercise'; END IF;

  INSERT INTO public.training_program_versions
    (program_id,version_number,created_by,change_note,status)
  VALUES (fork_id,2,auth.uid(),'Versão pendente pessoal','pending')
  RETURNING id INTO pending;
  PERFORM public.nexfit_confirm_program_version(pending);

  IF (SELECT status FROM public.training_program_versions WHERE id=pending) <> 'active' THEN
    RAISE EXCEPTION 'athlete cannot confirm a pending personal-fork version';
  END IF;

  IF (SELECT count(*) FROM public.training_sessions
      WHERE id='f4000000-0000-4000-8000-000000000031'
        AND program_id='a4000000-0000-4000-8000-000000000031') <> 1
     OR (SELECT count(*) FROM public.training_set_logs
         WHERE session_id='f4000000-0000-4000-8000-000000000031') <> 1
     OR (SELECT count(*) FROM public.training_sessions WHERE program_id=fork_id) <> 0 THEN
    RAISE EXCEPTION 'source workout history was changed or copied';
  END IF;
END
$$;
RESET ROLE;

-- The professional who owns the assigned source retains authorized edit access.
SET ROLE authenticated;
SET request.jwt.claim.sub = '10000000-0000-4000-8000-000000000032';
DO $$
DECLARE affected integer;
BEGIN
  UPDATE public.training_programs
  SET title='Atualizado pelo profissional'
  WHERE id='a4000000-0000-4000-8000-000000000031';
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 1 THEN RAISE EXCEPTION 'professional lost source program management'; END IF;

  UPDATE public.training_subworkouts
  SET title='Treino atualizado pelo profissional'
  WHERE id='d4000000-0000-4000-8000-000000000032';
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 1 THEN RAISE EXCEPTION 'professional lost source subworkout management'; END IF;

  UPDATE public.training_exercises
  SET name='Agachamento atualizado pelo profissional'
  WHERE id='e4000000-0000-4000-8000-000000000032';
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 1 THEN RAISE EXCEPTION 'professional lost source exercise management'; END IF;
END
$$;
RESET ROLE;

ROLLBACK;
