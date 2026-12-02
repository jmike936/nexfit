-- NEXFIT: read-only production migration/schema reconciliation inventory.
-- Safe for SQL Editor: SELECT statements only; this does not repair migration history.
with markers(version, description, present, evidence) as (
  values
    ('20261122000100','activities + RLS',to_regclass('public.activities') is not null,
      'public.activities'),
    ('20261122000200','training core',to_regclass('public.training_programs') is not null
      and to_regclass('public.training_program_versions') is not null
      and to_regclass('public.training_sessions') is not null
      and to_regclass('public.training_set_logs') is not null,'core training tables'),
    ('20261122000300','activities RLS isolation',exists (
      select 1 from pg_class c where c.oid=to_regclass('public.activities') and c.relrowsecurity
    ) and exists (select 1 from pg_policies where schemaname='public' and tablename='activities' and policyname='activities_select_own'),
      'activities RLS + own-read policy'),
    ('20261122000400','program management policies/RPCs',to_regprocedure('public.nexfit_confirm_program_version(uuid)') is not null
      and to_regprocedure('public.nexfit_create_program_for_athlete(text,text,text)') is not null,
      'program confirmation and professional-assignment RPCs'),
    ('20261122000500','workout edit policies',exists (
      select 1 from pg_policies where schemaname='public' and tablename='training_exercises' and policyname='exercises_manage'
    ),'training_exercises.exercises_manage policy'),
    ('20261122000600','own-program creation RPC',to_regprocedure('public.nexfit_create_own_program(text,text,text)') is not null,
      'nexfit_create_own_program(text,text,text)'),
    ('20261122000700','public program models',exists (
      select 1 from information_schema.columns where table_schema='public' and table_name='training_programs' and column_name='source_program_id'
    ) and exists (
      select 1 from information_schema.columns where table_schema='public' and table_name='training_programs' and column_name='is_public'
    ) and to_regprocedure('public.nexfit_copy_public_program(uuid)') is not null,
      'public/source columns + public copy RPC'),
    ('20261122000800','single pending version index',to_regclass('public.training_program_versions_one_pending_uidx') is not null,
      'partial unique index on pending versions'),
    ('20261122000900','exercise catalog',to_regclass('public.training_exercise_catalog') is not null,
      'training_exercise_catalog'),
    ('20261122001000','exercise catalog seed',to_regclass('public.training_exercise_catalog') is not null
      and (select count(*) from public.training_exercise_catalog) > 0,
      'catalog exists and has rows; exact seed provenance needs data comparison'),
    ('20261122001100','exercise visual guidance',exists (
      select 1 from information_schema.columns where table_schema='public' and table_name='training_exercises' and column_name='execution_instructions'
    ),'training_exercises.execution_instructions'),
    ('20261122001200','stable training identities',exists (
      select 1 from information_schema.columns where table_schema='public' and table_name='training_subworkouts' and column_name='identity_id'
    ) and exists (
      select 1 from information_schema.columns where table_schema='public' and table_name='training_exercises' and column_name='identity_id'
    ),'identity_id columns and indexes must be checked together'),
    ('20261122001300','workout cancel policies',exists (
      select 1 from pg_policies where schemaname='public' and tablename='training_sessions' and policyname='sessions_delete'
    ),'training_sessions.sessions_delete policy'),
    ('20261122001400','private profile photo Storage',exists (
      select 1 from storage.buckets where id='athlete-avatars' and public=false
    ) and exists (
      select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='athlete avatars select own'
    ),'private athlete-avatars bucket + owner-scoped Storage policy'),
    ('20261122001500','activity/session cleanup trigger',exists (
      select 1 from pg_trigger where tgrelid=to_regclass('public.activities') and tgname='trg_nexfit_cleanup_deleted_workout_activity' and not tgisinternal
    ),'cleanup trigger; search_path is audited separately below'),
    ('20261122001600','exercise alias consolidation',null,
      'DATA MIGRATION: compare catalog aliases and every referencing FK; presence cannot be inferred from schema markers'),
    ('20261122001700','legacy workout identity reconciliation',null,
      'DATA MIGRATION: compare identity mappings against a preserved pre-migration snapshot'),
    ('20261122001800','exercise image library seed',exists (
      select 1 from information_schema.columns where table_schema='public' and table_name='training_exercises' and column_name='media_end_url'
    ) and exists (
      select 1 from information_schema.columns where table_schema='public' and table_name='training_exercise_catalog' and column_name='demonstration_end_image_url'
    ),'end-image columns; row-level seed provenance still needs comparison'),
    ('20261123001900','RLS helper function grants',to_regprocedure('public.nexfit_can_manage_program(uuid)') is not null
      and not has_function_privilege('anon','public.nexfit_can_manage_program(uuid)','EXECUTE')
      and not has_function_privilege('anon','public.nexfit_can_read_program(uuid)','EXECUTE'),
      'helper RPC ACLs'),
    ('20261124000100','public schema privilege hardening',not exists (
      select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='public' and c.relkind in ('r','p') and has_table_privilege('anon',c.oid,'SELECT')
    ),'anon table SELECT grants; supabase_admin default ACL is checked separately'),
    ('20261124170544','optional RPE/RIR',exists (
      select 1 from information_schema.columns where table_schema='public' and table_name='training_set_logs' and column_name='rpe'
    ) and exists (
      select 1 from information_schema.columns where table_schema='public' and table_name='training_set_logs' and column_name='rir'
    ),'training_set_logs.rpe and rir'),
    ('20261125000100','exercise catalog taxonomy',to_regclass('public.training_exercise_groups') is not null
      and to_regclass('public.training_exercise_modalities') is not null
      and to_regclass('public.training_exercise_equipment') is not null
      and to_regclass('public.training_movement_patterns') is not null
      and to_regclass('public.training_exercise_catalog_groups') is not null,
      'taxonomy and relation tables'),
    ('20261125000200','structured exercise guidance',exists (
      select 1 from information_schema.columns where table_schema='public' and table_name='training_exercise_catalog' and column_name='execution_tips'
    ) and exists (
      select 1 from information_schema.columns where table_schema='public' and table_name='training_exercise_catalog' and column_name='common_mistakes'
    ),'structured catalog guidance columns'),
    ('20261127173903','exercise catalog purposes',to_regclass('public.training_exercise_purposes') is not null
      and to_regclass('public.training_exercise_catalog_purposes') is not null,
      'purpose taxonomy and relation tables'),
    ('20261127174607','exercise demonstration video',exists (
      select 1 from information_schema.columns where table_schema='public' and table_name='training_exercise_catalog' and column_name='demonstration_video_url'
    ),'training_exercise_catalog.demonstration_video_url'),
    ('20261127190000','cleanup function search_path hardening',coalesce((
      select array_to_string(proconfig,',') from pg_proc where oid=to_regprocedure('public.nexfit_cleanup_deleted_workout_activity()')
    ),'')='search_path=""','nexfit_cleanup_deleted_workout_activity() proconfig'),
    ('20261202090000','personal program fork hardening',to_regprocedure('public.nexfit_fork_assigned_program(uuid)') is not null
      and to_regclass('public.training_programs_one_active_personal_fork_uidx') is not null,
      'assigned fork RPC + unique active-fork index')
)
select version, description,
       case when present is null then 'MANUAL DATA REVIEW'
            when present then 'PRESENT'
            else 'MISSING OR DRIFTED' end as observed_status,
       evidence
from markers
order by version;

-- Additional drift indicators that must be reviewed independently of migration history.
select
  (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
   where n.nspname='public' and c.relkind in ('r','p') and has_table_privilege('anon',c.oid,'SELECT')) as public_tables_selectable_by_anon,
  (select count(*) from pg_default_acl d cross join lateral aclexplode(d.defaclacl) a
   where d.defaclobjtype='f' and d.defaclnamespace='public'::regnamespace
     and a.grantee=(select oid from pg_roles where rolname='anon')) as public_function_default_acl_entries_for_anon,
  (select coalesce(array_to_string(proconfig,','),'')
   from pg_proc where oid=to_regprocedure('public.nexfit_cleanup_deleted_workout_activity()')) as cleanup_function_proconfig,
  (select count(*) from public.training_subworkouts where identity_id is null) as subworkouts_missing_identity,
  (select count(*) from public.training_exercises where identity_id is null) as exercises_missing_identity;
