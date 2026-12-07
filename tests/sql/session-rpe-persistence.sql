-- Contract test for optional session RPE: null legacy values and integer 1..10 only.
begin;
do $$
declare
  v_definition text;
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='training_sessions'
      and column_name='session_rpe' and is_nullable='YES'
      and data_type='smallint'
  ) then
    raise exception 'training_sessions.session_rpe must be a nullable smallint column';
  end if;
  select pg_get_constraintdef(oid) into v_definition
    from pg_constraint
   where conrelid='public.training_sessions'::regclass
     and conname='training_sessions_session_rpe_range_check';
  if v_definition is null or v_definition not like '%session_rpe%' or v_definition not like '%>= 1%' or v_definition not like '%<= 10%' then
    raise exception 'session RPE range/integer constraint is missing or incomplete: %', v_definition;
  end if;
  if not exists(select 1 from pg_policies where schemaname='public' and tablename='training_sessions' and policyname='sessions_update' and cmd='UPDATE' and qual like '%athlete_id%' and with_check like '%athlete_id%') then
    raise exception 'session RPE must retain the existing athlete-owned update policy';
  end if;
end
$$;
rollback;
