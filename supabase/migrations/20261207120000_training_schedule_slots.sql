-- NEXFIT: persistent weekly training schedule slots.
-- Additive only: preserves existing programs, versions and workout history.
begin;

-- Composite candidate keys let PostgreSQL enforce ownership/version coherence.
do $$
begin
  if not exists (select 1 from pg_constraint where conrelid='public.training_programs'::regclass and conname='training_programs_id_athlete_id_key') then
    alter table public.training_programs
      add constraint training_programs_id_athlete_id_key unique (id, athlete_id);
  end if;
  if not exists (select 1 from pg_constraint where conrelid='public.training_program_versions'::regclass and conname='training_program_versions_id_program_id_key') then
    alter table public.training_program_versions
      add constraint training_program_versions_id_program_id_key unique (id, program_id);
  end if;
  if not exists (select 1 from pg_constraint where conrelid='public.training_subworkouts'::regclass and conname='training_subworkouts_id_version_id_key') then
    alter table public.training_subworkouts
      add constraint training_subworkouts_id_version_id_key unique (id, version_id);
  end if;
end
$$;

create table if not exists public.training_schedule_slots (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references auth.users(id) on delete restrict,
  program_id uuid not null,
  version_id uuid not null,
  subworkout_id uuid not null,
  planned_for date not null,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint training_schedule_slots_program_athlete_fk
    foreign key (program_id, athlete_id)
    references public.training_programs(id, athlete_id) on delete restrict,
  constraint training_schedule_slots_version_program_fk
    foreign key (version_id, program_id)
    references public.training_program_versions(id, program_id) on delete restrict,
  constraint training_schedule_slots_subworkout_version_fk
    foreign key (subworkout_id, version_id)
    references public.training_subworkouts(id, version_id) on delete restrict,
  constraint training_schedule_slots_athlete_date_subworkout_key
    unique (athlete_id, planned_for, subworkout_id)
);

create index if not exists training_schedule_slots_athlete_date_idx
  on public.training_schedule_slots (athlete_id, planned_for);

create or replace function public.nexfit_touch_training_schedule_slot()
returns trigger
language plpgsql
set search_path = pg_catalog
as $function$
begin
  new.updated_at := pg_catalog.now();
  return new;
end
$function$;
revoke all on function public.nexfit_touch_training_schedule_slot() from public, anon, authenticated, service_role;

drop trigger if exists training_schedule_slots_touch_updated_at on public.training_schedule_slots;
create trigger training_schedule_slots_touch_updated_at
before update on public.training_schedule_slots
for each row execute function public.nexfit_touch_training_schedule_slot();

alter table public.training_schedule_slots enable row level security;

drop policy if exists training_schedule_slots_read on public.training_schedule_slots;
create policy training_schedule_slots_read
on public.training_schedule_slots for select to authenticated
using (
  athlete_id = (select auth.uid())
  or exists (
    select 1 from public.athlete_professional_access link
    where link.athlete_id = training_schedule_slots.athlete_id
      and link.professional_id = (select auth.uid())
      and link.status = 'active'
      and link.can_view_history
  )
);

drop policy if exists training_schedule_slots_insert on public.training_schedule_slots;
create policy training_schedule_slots_insert
on public.training_schedule_slots for insert to authenticated
with check (
  created_by = (select auth.uid())
  and (
    athlete_id = (select auth.uid())
    or exists (
      select 1 from public.athlete_professional_access link
      where link.athlete_id = training_schedule_slots.athlete_id
        and link.professional_id = (select auth.uid())
        and link.status = 'active'
        and link.can_manage_programs
    )
  )
);

drop policy if exists training_schedule_slots_update on public.training_schedule_slots;
create policy training_schedule_slots_update
on public.training_schedule_slots for update to authenticated
using (
  athlete_id = (select auth.uid())
  or exists (
    select 1 from public.athlete_professional_access link
    where link.athlete_id = training_schedule_slots.athlete_id
      and link.professional_id = (select auth.uid())
      and link.status = 'active'
      and link.can_manage_programs
  )
)
with check (
  athlete_id = (select auth.uid())
  or exists (
    select 1 from public.athlete_professional_access link
    where link.athlete_id = training_schedule_slots.athlete_id
      and link.professional_id = (select auth.uid())
      and link.status = 'active'
      and link.can_manage_programs
  )
);

-- created_by and relationship columns are immutable to authenticated clients.
-- No DELETE grant is issued in this first schema slice; cancellation semantics and
-- timezone-safe protection of past dates will be introduced with the scheduling UI.
revoke all on public.training_schedule_slots from public, anon, authenticated;
grant select, insert on public.training_schedule_slots to authenticated;
grant update (planned_for) on public.training_schedule_slots to authenticated;
grant all on public.training_schedule_slots to service_role;

-- The admin helper exists in the audited production project but is not part of every
-- historical clean-install chain. Add the admin policy only where that helper exists.
do $admin_policy$
begin
  if to_regprocedure('public.nexfit_is_admin()') is not null then
    execute 'drop policy if exists training_schedule_slots_admin_all on public.training_schedule_slots';
    execute 'create policy training_schedule_slots_admin_all on public.training_schedule_slots for all to authenticated using (public.nexfit_is_admin()) with check (public.nexfit_is_admin())';
  end if;
end
$admin_policy$;

commit;
