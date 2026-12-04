-- NEXFIT: make assigned professional program sources immutable to athletes.
-- Personal forks remain editable; professionals retain their authorized management path.
-- This migration is for disposable validation/review only until production migration history,
-- backup/restore and PostgREST prerequisites are satisfied.
begin;

create or replace function public.nexfit_can_manage_program(p_program uuid)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $function$
  select exists (
    select 1
    from public.training_programs p
    where p.id = p_program
      and (
        -- Athletes may manage only programs they created themselves, including personal forks.
        (p.athlete_id = auth.uid() and p.created_by = auth.uid())
        -- Professionals retain access to programs they created for an authorized athlete.
        or (
          p.created_by = auth.uid()
          and exists (
            select 1
            from public.athlete_professional_access a
            where a.athlete_id = p.athlete_id
              and a.professional_id = auth.uid()
              and a.status = 'active'
              and a.can_manage_programs
          )
        )
      )
  );
$function$;

revoke all on function public.nexfit_can_manage_program(uuid) from public, anon;
grant execute on function public.nexfit_can_manage_program(uuid) to authenticated, service_role;

-- Programs: remove the overlapping athlete UPDATE path that previously matched
-- every row with athlete_id = auth.uid(), including professional-assigned sources.
drop policy if exists "programs_update" on public.training_programs;
create policy "programs_update"
on public.training_programs
for update
to authenticated
using (public.nexfit_can_manage_program(id))
with check (public.nexfit_can_manage_program(id));

drop policy if exists "NEXFIT athlete can update own programs" on public.training_programs;
create policy "NEXFIT athlete can update own programs"
on public.training_programs
for update
to authenticated
using (athlete_id = auth.uid() and created_by = auth.uid())
with check (athlete_id = auth.uid() and created_by = auth.uid());

-- Versions: every insert/update path must pass the canonical management helper.
drop policy if exists "versions_insert" on public.training_program_versions;
create policy "versions_insert"
on public.training_program_versions
for insert
to authenticated
with check (public.nexfit_can_manage_program(program_id) and created_by = auth.uid());

drop policy if exists "versions_update" on public.training_program_versions;
create policy "versions_update"
on public.training_program_versions
for update
to authenticated
using (public.nexfit_can_manage_program(program_id))
with check (public.nexfit_can_manage_program(program_id));

-- Subworkouts: the ALL policy and the explicit athlete UPDATE/DELETE policies
-- are all tightened. PostgreSQL combines permissive policies with OR.
drop policy if exists "subworkouts_manage" on public.training_subworkouts;
create policy "subworkouts_manage"
on public.training_subworkouts
for all
to authenticated
using (
  exists (
    select 1
    from public.training_program_versions v
    where v.id = training_subworkouts.version_id
      and public.nexfit_can_manage_program(v.program_id)
  )
)
with check (
  exists (
    select 1
    from public.training_program_versions v
    where v.id = training_subworkouts.version_id
      and public.nexfit_can_manage_program(v.program_id)
  )
);

drop policy if exists "NEXFIT athlete can edit own subworkouts" on public.training_subworkouts;
create policy "NEXFIT athlete can edit own subworkouts"
on public.training_subworkouts
for update
to authenticated
using (
  exists (
    select 1
    from public.training_program_versions v
    join public.training_programs p on p.id = v.program_id
    where v.id = training_subworkouts.version_id
      and p.athlete_id = auth.uid()
      and p.created_by = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.training_program_versions v
    join public.training_programs p on p.id = v.program_id
    where v.id = training_subworkouts.version_id
      and p.athlete_id = auth.uid()
      and p.created_by = auth.uid()
  )
);

drop policy if exists "NEXFIT athlete can delete own unused subworkouts" on public.training_subworkouts;
create policy "NEXFIT athlete can delete own unused subworkouts"
on public.training_subworkouts
for delete
to authenticated
using (
  exists (
    select 1
    from public.training_program_versions v
    join public.training_programs p on p.id = v.program_id
    where v.id = training_subworkouts.version_id
      and p.athlete_id = auth.uid()
      and p.created_by = auth.uid()
  )
);

-- Exercises: tighten both the ALL policy and the explicit athlete UPDATE/DELETE
-- policies so no permissive policy can reopen an assigned source.
drop policy if exists "exercises_manage" on public.training_exercises;
create policy "exercises_manage"
on public.training_exercises
for all
to authenticated
using (
  exists (
    select 1
    from public.training_subworkouts s
    join public.training_program_versions v on v.id = s.version_id
    where s.id = training_exercises.subworkout_id
      and public.nexfit_can_manage_program(v.program_id)
  )
)
with check (
  exists (
    select 1
    from public.training_subworkouts s
    join public.training_program_versions v on v.id = s.version_id
    where s.id = training_exercises.subworkout_id
      and public.nexfit_can_manage_program(v.program_id)
  )
);

drop policy if exists "NEXFIT athlete can edit own exercises" on public.training_exercises;
create policy "NEXFIT athlete can edit own exercises"
on public.training_exercises
for update
to authenticated
using (
  exists (
    select 1
    from public.training_subworkouts sw
    join public.training_program_versions v on v.id = sw.version_id
    join public.training_programs p on p.id = v.program_id
    where sw.id = training_exercises.subworkout_id
      and p.athlete_id = auth.uid()
      and p.created_by = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.training_subworkouts sw
    join public.training_program_versions v on v.id = sw.version_id
    join public.training_programs p on p.id = v.program_id
    where sw.id = training_exercises.subworkout_id
      and p.athlete_id = auth.uid()
      and p.created_by = auth.uid()
  )
);

drop policy if exists "NEXFIT athlete can delete own unused exercises" on public.training_exercises;
create policy "NEXFIT athlete can delete own unused exercises"
on public.training_exercises
for delete
to authenticated
using (
  exists (
    select 1
    from public.training_subworkouts sw
    join public.training_program_versions v on v.id = sw.version_id
    join public.training_programs p on p.id = v.program_id
    where sw.id = training_exercises.subworkout_id
      and p.athlete_id = auth.uid()
      and p.created_by = auth.uid()
  )
);

commit;
