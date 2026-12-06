alter table public.athlete_assessment_consents
  drop constraint if exists athlete_assessment_consents_check;
alter table public.athlete_assessment_consents
  add constraint athlete_assessment_consents_check check (
    (category='body_measurements' and purpose_key in ('progress_tracking','performance_evaluation','professional_entry'))
    or (category='performance_tests' and purpose_key='performance_evaluation')
    or (category='progress_photos' and purpose_key='progress_tracking')
    or (category='health_metrics' and purpose_key in ('health_monitoring','clinical_followup'))
  );

alter table public.athlete_assessments
  drop constraint if exists athlete_assessments_check;
alter table public.athlete_assessments
  add constraint athlete_assessments_check check (
    (category='body_measurements' and purpose_key in ('progress_tracking','performance_evaluation','professional_entry'))
    or (category='performance_tests' and purpose_key='performance_evaluation')
    or (category='health_metrics' and purpose_key in ('health_monitoring','clinical_followup'))
  );

drop policy if exists athlete_assessments_insert_owner_or_consented_professional on public.athlete_assessments;
create policy athlete_assessments_insert_owner_or_consented_professional
on public.athlete_assessments for insert to authenticated
with check (
  (athlete_id=(select auth.uid()) and created_by=(select auth.uid()))
  or (
    created_by=(select auth.uid())
    and category='body_measurements' and purpose_key='professional_entry'
    and exists (
      select 1 from public.athlete_professional_access link
      join public.athlete_assessment_consents consent
        on consent.athlete_id=link.athlete_id
       and consent.professional_id=link.professional_id
       and consent.category='body_measurements'
       and consent.purpose_key='professional_entry'
       and consent.revoked_at is null
      where link.athlete_id=athlete_assessments.athlete_id
        and link.professional_id=(select auth.uid()) and link.status='active'
    )
  )
);

drop policy if exists athlete_assessment_measurements_insert_owner_or_consented_professional on public.athlete_assessment_measurements;
create policy athlete_assessment_measurements_insert_owner_or_consented_professional
on public.athlete_assessment_measurements for insert to authenticated
with check (
  (
    athlete_id=(select auth.uid())
    and exists (select 1 from public.athlete_assessments a
      where a.id=assessment_id and a.athlete_id=(select auth.uid()))
  )
  or exists (
    select 1 from public.athlete_assessments a
    join public.athlete_professional_access link
      on link.athlete_id=a.athlete_id and link.professional_id=(select auth.uid()) and link.status='active'
    join public.athlete_assessment_consents consent
      on consent.athlete_id=a.athlete_id and consent.professional_id=link.professional_id
     and consent.category='body_measurements' and consent.purpose_key='professional_entry'
     and consent.revoked_at is null
    where a.id=athlete_assessment_measurements.assessment_id
      and a.athlete_id=athlete_assessment_measurements.athlete_id
      and a.category='body_measurements' and a.purpose_key='professional_entry'
      and a.created_by=(select auth.uid())
  )
);

drop policy if exists athlete_measurement_preferences_select_consented_entry on public.athlete_measurement_preferences;
create policy athlete_measurement_preferences_select_consented_entry
on public.athlete_measurement_preferences for select to authenticated
using (
  exists (
    select 1 from public.athlete_professional_access link
    join public.athlete_assessment_consents consent
      on consent.athlete_id=link.athlete_id and consent.professional_id=link.professional_id
     and consent.category='body_measurements' and consent.purpose_key='professional_entry'
     and consent.revoked_at is null
    where link.athlete_id=athlete_measurement_preferences.athlete_id
      and link.professional_id=(select auth.uid()) and link.status='active'
  )
);

create or replace function public.nexfit_professional_create_assessment(
  p_athlete_id uuid,
  p_measured_at timestamptz,
  p_protocol_key text,
  p_protocol_version text,
  p_protocol_label text,
  p_notes text,
  p_measurements jsonb
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_assessment_id uuid;
  v_count integer;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;
  if p_athlete_id is null or p_measured_at is null
    or p_measurements is null or pg_catalog.jsonb_typeof(p_measurements)<>'array'
    or pg_catalog.jsonb_array_length(p_measurements)<1
    or pg_catalog.jsonb_array_length(p_measurements)>25 then
    raise exception 'Invalid assessment payload' using errcode='22023';
  end if;
  if p_notes is not null and pg_catalog.char_length(p_notes)>2000 then
    raise exception 'Assessment notes exceed 2000 characters' using errcode='22023';
  end if;
  if p_protocol_label is not null and pg_catalog.char_length(p_protocol_label)>80 then
    raise exception 'Protocol label exceeds 80 characters' using errcode='22023';
  end if;
  if p_protocol_version is not null and pg_catalog.char_length(p_protocol_version)>80 then
    raise exception 'Protocol version exceeds 80 characters' using errcode='22023';
  end if;
  if exists (
    select item.metric_key
    from pg_catalog.jsonb_to_recordset(p_measurements) as item(metric_key text,value numeric,unit text)
    group by item.metric_key having pg_catalog.count(*)>1
  ) then
    raise exception 'Duplicate metric keys are not allowed' using errcode='22023';
  end if;
  if not exists (
    select 1 from public.athlete_professional_access link
    join public.athlete_assessment_consents consent
      on consent.athlete_id=link.athlete_id and consent.professional_id=link.professional_id
     and consent.category='body_measurements' and consent.purpose_key='professional_entry'
     and consent.revoked_at is null
    where link.athlete_id=p_athlete_id
      and link.professional_id=(select auth.uid()) and link.status='active'
  ) then
    raise exception 'Athlete has not authorized professional assessment entry' using errcode='42501';
  end if;
  insert into public.athlete_assessments(
    athlete_id,category,purpose_key,measured_at,protocol_key,protocol_version,protocol_label,notes,created_by
  ) values (
    p_athlete_id,'body_measurements','professional_entry',p_measured_at,p_protocol_key,p_protocol_version,p_protocol_label,p_notes,(select auth.uid())
  ) returning id into v_assessment_id;

  insert into public.athlete_assessment_measurements(assessment_id,athlete_id,metric_key,value,unit)
  select v_assessment_id,p_athlete_id,item.metric_key,item.value,item.unit
  from pg_catalog.jsonb_to_recordset(p_measurements) as item(metric_key text,value numeric,unit text);
  get diagnostics v_count=row_count;
  if v_count=0 then
    raise exception 'At least one measurement is required' using errcode='22023';
  end if;
  return v_assessment_id;
end;
$$;

revoke all on function public.nexfit_professional_create_assessment(uuid,timestamptz,text,text,text,text,jsonb) from public;
grant execute on function public.nexfit_professional_create_assessment(uuid,timestamptz,text,text,text,text,jsonb) to authenticated;
