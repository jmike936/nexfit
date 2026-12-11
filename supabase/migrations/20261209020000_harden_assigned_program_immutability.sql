-- Prevent athletes from mutating a professional-authored source program.
-- Personal programs and athlete-owned forks remain editable; linked professionals
-- retain management access. Read/start and the athlete confirmation RPC are preserved.
-- This migration changes function/policy definitions only; it does not modify rows.

BEGIN;

CREATE OR REPLACE FUNCTION public.nexfit_can_manage_program(p_program uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.training_programs p
    WHERE p.id = p_program
      AND (
        (
          p.athlete_id = (SELECT auth.uid())
          AND p.created_by = (SELECT auth.uid())
        )
        OR (
          p.created_by = (SELECT auth.uid())
          AND EXISTS (
            SELECT 1
            FROM public.athlete_professional_access a
            WHERE a.athlete_id = p.athlete_id
              AND a.professional_id = (SELECT auth.uid())
              AND a.status = 'active'
              AND a.can_manage_programs
          )
        )
      )
  );
$function$;

DROP POLICY IF EXISTS "NEXFIT athlete can update own programs" ON public.training_programs;
CREATE POLICY "NEXFIT athlete can update own programs"
ON public.training_programs
FOR UPDATE TO authenticated
USING (
  athlete_id = (SELECT auth.uid())
  AND created_by = (SELECT auth.uid())
)
WITH CHECK (
  athlete_id = (SELECT auth.uid())
  AND created_by = (SELECT auth.uid())
);

DROP POLICY IF EXISTS "NEXFIT athlete can edit own subworkouts" ON public.training_subworkouts;
CREATE POLICY "NEXFIT athlete can edit own subworkouts"
ON public.training_subworkouts
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.training_program_versions v
    JOIN public.training_programs p ON p.id = v.program_id
    WHERE v.id = training_subworkouts.version_id
      AND p.athlete_id = (SELECT auth.uid())
      AND p.created_by = (SELECT auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.training_program_versions v
    JOIN public.training_programs p ON p.id = v.program_id
    WHERE v.id = training_subworkouts.version_id
      AND p.athlete_id = (SELECT auth.uid())
      AND p.created_by = (SELECT auth.uid())
  )
);

DROP POLICY IF EXISTS "NEXFIT athlete can delete own unused subworkouts" ON public.training_subworkouts;
CREATE POLICY "NEXFIT athlete can delete own unused subworkouts"
ON public.training_subworkouts
FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.training_program_versions v
    JOIN public.training_programs p ON p.id = v.program_id
    WHERE v.id = training_subworkouts.version_id
      AND p.athlete_id = (SELECT auth.uid())
      AND p.created_by = (SELECT auth.uid())
  )
);

DROP POLICY IF EXISTS "NEXFIT athlete can edit own exercises" ON public.training_exercises;
CREATE POLICY "NEXFIT athlete can edit own exercises"
ON public.training_exercises
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.training_subworkouts sw
    JOIN public.training_program_versions v ON v.id = sw.version_id
    JOIN public.training_programs p ON p.id = v.program_id
    WHERE sw.id = training_exercises.subworkout_id
      AND p.athlete_id = (SELECT auth.uid())
      AND p.created_by = (SELECT auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.training_subworkouts sw
    JOIN public.training_program_versions v ON v.id = sw.version_id
    JOIN public.training_programs p ON p.id = v.program_id
    WHERE sw.id = training_exercises.subworkout_id
      AND p.athlete_id = (SELECT auth.uid())
      AND p.created_by = (SELECT auth.uid())
  )
);

DROP POLICY IF EXISTS "NEXFIT athlete can delete own unused exercises" ON public.training_exercises;
CREATE POLICY "NEXFIT athlete can delete own unused exercises"
ON public.training_exercises
FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.training_subworkouts sw
    JOIN public.training_program_versions v ON v.id = sw.version_id
    JOIN public.training_programs p ON p.id = v.program_id
    WHERE sw.id = training_exercises.subworkout_id
      AND p.athlete_id = (SELECT auth.uid())
      AND p.created_by = (SELECT auth.uid())
  )
);

COMMIT;
