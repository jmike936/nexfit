-- Safe rescheduling and cancellation: only future slots can change in the athlete's IANA zone.
begin;

alter table public.training_schedule_slots
  add column if not exists status text not null default 'planned';
alter table public.training_schedule_slots
  add column if not exists cancelled_at timestamptz;
alter table public.training_schedule_slots
  add column if not exists cancelled_by uuid references auth.users(id) on delete restrict;

do $status_check$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid='public.training_schedule_slots'::regclass
      and conname='training_schedule_slots_status_check'
  ) then
    alter table public.training_schedule_slots
      add constraint training_schedule_slots_status_check
      check (status in ('planned','cancelled'));
  end if;
end
$status_check$;

alter table public.training_schedule_slots
  drop constraint if exists training_schedule_slots_athlete_date_subworkout_key;

create unique index if not exists training_schedule_slots_active_athlete_date_subworkout_uidx
  on public.training_schedule_slots (athlete_id, planned_for, subworkout_id)
  where status='planned';

create or replace function public.nexfit_guard_training_schedule_slot_change()
returns trigger
language plpgsql
set search_path = pg_catalog
as $slot_guard$
declare
  v_time_zone text;
  v_today date;
begin
  -- Trusted service-role maintenance is not subject to end-user scheduling rules.
  if auth.uid() is null then
    if tg_op='UPDATE' and new.status='cancelled' and old.status is distinct from new.status then
      new.cancelled_at := pg_catalog.now();
      new.cancelled_by := null;
    end if;
    return new;
  end if;

  if tg_op='INSERT' then
    select preference.time_zone
      into v_time_zone
    from public.athlete_time_zone_preferences preference
    where preference.athlete_id=new.athlete_id;

    if v_time_zone is null then
      raise exception 'Confirme o fuso horário do atleta antes de planejar a agenda.';
    end if;
    v_today := (pg_catalog.now() at time zone v_time_zone)::date;
    if new.planned_for < v_today then
      raise exception 'Não é permitido criar um planejamento em uma data passada.';
    end if;
    if new.status <> 'planned' then
      raise exception 'Um novo slot deve iniciar como planejado.';
    end if;
    new.cancelled_at := null;
    new.cancelled_by := null;
    return new;
  end if;

  if old.status='cancelled' then
    raise exception 'Um treino cancelado não pode ser reativado ou alterado.';
  end if;

  select preference.time_zone
    into v_time_zone
  from public.athlete_time_zone_preferences preference
  where preference.athlete_id=old.athlete_id;

  if v_time_zone is null then
    raise exception 'Confirme o fuso horário do atleta antes de alterar a agenda.';
  end if;

  v_today := (pg_catalog.now() at time zone v_time_zone)::date;
  if old.planned_for <= v_today or new.planned_for <= v_today then
    raise exception 'Somente treinos futuros podem ser remarcados ou cancelados.';
  end if;

  if new.status='cancelled' then
    new.cancelled_at := pg_catalog.now();
    new.cancelled_by := auth.uid();
  else
    new.cancelled_at := null;
    new.cancelled_by := null;
  end if;
  return new;
end
$slot_guard$;
revoke all on function public.nexfit_guard_training_schedule_slot_change() from public, anon, authenticated, service_role;

drop trigger if exists training_schedule_slots_guard_changes on public.training_schedule_slots;
create trigger training_schedule_slots_guard_changes
before insert or update on public.training_schedule_slots
for each row execute function public.nexfit_guard_training_schedule_slot_change();

drop policy if exists training_schedule_slots_insert on public.training_schedule_slots;
create policy training_schedule_slots_insert
on public.training_schedule_slots for insert to authenticated
with check (
  created_by=(select auth.uid())
  and (
    athlete_id=(select auth.uid())
    or exists (
      select 1 from public.athlete_professional_access link
      where link.athlete_id=training_schedule_slots.athlete_id
        and link.professional_id=(select auth.uid())
        and link.status='active'
        and link.can_manage_programs
        and link.can_view_history
    )
  )
);

drop policy if exists training_schedule_slots_update on public.training_schedule_slots;
create policy training_schedule_slots_update
on public.training_schedule_slots for update to authenticated
using (
  athlete_id=(select auth.uid())
  or exists (
    select 1 from public.athlete_professional_access link
    where link.athlete_id=training_schedule_slots.athlete_id
      and link.professional_id=(select auth.uid())
      and link.status='active'
      and link.can_manage_programs
      and link.can_view_history
  )
)
with check (
  athlete_id=(select auth.uid())
  or exists (
    select 1 from public.athlete_professional_access link
    where link.athlete_id=training_schedule_slots.athlete_id
      and link.professional_id=(select auth.uid())
      and link.status='active'
      and link.can_manage_programs
      and link.can_view_history
  )
);

-- Keep INSERT columns explicit: clients cannot create pre-cancelled rows or forge audit fields.
revoke insert, update on public.training_schedule_slots from public, anon, authenticated;
grant insert (athlete_id,program_id,version_id,subworkout_id,planned_for,created_by)
  on public.training_schedule_slots to authenticated;
grant update (planned_for,status) on public.training_schedule_slots to authenticated;

commit;
