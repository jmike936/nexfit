-- Verify optional VBT persistence remains attached to the existing workout-history security boundary.
do $$
declare v_rls boolean; v_columns integer; v_constraint boolean; v_select boolean; v_insert boolean; v_update boolean;
begin
  select c.relrowsecurity into v_rls from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname='training_set_logs';
  if v_rls is distinct from true then raise exception 'training_set_logs must keep RLS enabled'; end if;
  select count(*) into v_columns from information_schema.columns where table_schema='public' and table_name='training_set_logs' and column_name in ('velocity_reps','velocity_source');
  if v_columns <> 2 then raise exception 'VBT columns are missing'; end if;
  select exists(select 1 from pg_constraint where conrelid='public.training_set_logs'::regclass and conname='training_set_logs_velocity_payload_valid') into v_constraint;
  if not v_constraint then raise exception 'VBT payload constraint is missing'; end if;
  select has_table_privilege('authenticated','public.training_set_logs','select'),has_table_privilege('authenticated','public.training_set_logs','insert'),has_table_privilege('authenticated','public.training_set_logs','update') into v_select,v_insert,v_update;
  if not (v_select and v_insert and v_update) then raise exception 'Authenticated set-log CRUD grants are incomplete'; end if;
  if not exists(select 1 from pg_policies where schemaname='public' and tablename='training_set_logs' and cmd='SELECT') then raise exception 'Existing history SELECT policy is missing'; end if;
  if not exists(select 1 from pg_policies where schemaname='public' and tablename='training_set_logs' and cmd='INSERT') then raise exception 'Existing athlete-owned INSERT policy is missing'; end if;
end
$$;
