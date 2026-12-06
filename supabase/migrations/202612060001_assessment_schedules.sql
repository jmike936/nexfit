-- NEXFIT: agendamento de reavaliações físicas
create table if not exists public.athlete_assessment_schedules (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references auth.users(id) on delete cascade,
  scheduled_for date not null,
  cadence text not null default 'custom' check (cadence in ('monthly','quarterly','custom')),
  status text not null default 'scheduled' check (status in ('scheduled','completed','cancelled')),
  notes text null check (char_length(notes) <= 500),
  completed_assessment_id uuid null references public.athlete_assessments(id) on delete set null,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint athlete_assessment_schedules_date_valid check (scheduled_for >= date '2000-01-01')
);

create index if not exists athlete_assessment_schedules_athlete_date_idx
  on public.athlete_assessment_schedules (athlete_id, scheduled_for asc)
  where status = 'scheduled';
create index if not exists athlete_assessment_schedules_status_date_idx
  on public.athlete_assessment_schedules (status, scheduled_for asc);

create or replace function public.nexfit_set_assessment_schedule_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists nexfit_assessment_schedule_updated_at on public.athlete_assessment_schedules;
create trigger nexfit_assessment_schedule_updated_at
before update on public.athlete_assessment_schedules
for each row execute function public.nexfit_set_assessment_schedule_updated_at();

alter table public.athlete_assessment_schedules enable row level security;

drop policy if exists athlete_assessment_schedules_select_authorized on public.athlete_assessment_schedules;
create policy athlete_assessment_schedules_select_authorized
on public.athlete_assessment_schedules for select to authenticated
using (
  athlete_id = (select auth.uid())
  or exists (
    select 1
    from public.athlete_professional_access link
    join public.athlete_assessment_consents consent
      on consent.athlete_id = link.athlete_id
     and consent.professional_id = link.professional_id
    where link.athlete_id = athlete_assessment_schedules.athlete_id
      and link.professional_id = (select auth.uid())
      and link.status = 'active'
      and consent.category = 'body_measurements'
      and consent.purpose_key = 'progress_tracking'
      and consent.revoked_at is null
  )
);

drop policy if exists athlete_assessment_schedules_insert_owner on public.athlete_assessment_schedules;
create policy athlete_assessment_schedules_insert_owner
on public.athlete_assessment_schedules for insert to authenticated
with check (athlete_id = (select auth.uid()) and created_by = (select auth.uid()));

drop policy if exists athlete_assessment_schedules_update_owner on public.athlete_assessment_schedules;
create policy athlete_assessment_schedules_update_owner
on public.athlete_assessment_schedules for update to authenticated
using (athlete_id = (select auth.uid()))
with check (athlete_id = (select auth.uid()) and created_by = (select auth.uid()));

drop policy if exists athlete_assessment_schedules_delete_owner on public.athlete_assessment_schedules;
create policy athlete_assessment_schedules_delete_owner
on public.athlete_assessment_schedules for delete to authenticated
using (athlete_id = (select auth.uid()));

comment on table public.athlete_assessment_schedules is
  'Agendamentos de reavaliação física criados pelo atleta e visíveis a profissionais somente com vínculo ativo e consentimento de medidas corporais.';
