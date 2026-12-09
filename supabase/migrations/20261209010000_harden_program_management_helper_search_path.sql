-- Harden the SECURITY DEFINER program-management predicate against temporary-schema shadowing.
-- Preserve the function signature, logic, owner and existing grants.
begin;

create or replace function public.nexfit_can_manage_program(p_program uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.training_programs p
    where p.id = p_program
      and (
        p.athlete_id = auth.uid()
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

commit;
