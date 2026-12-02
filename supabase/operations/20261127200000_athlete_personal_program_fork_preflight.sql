-- NEXFIT — prévia read-only para a migration de cópia pessoal de programa.
-- Somente SELECTs; não cria índice, função, tabela nem altera registros.
-- Executar antes de instalar 20261127200000_athlete_personal_program_fork.sql.

-- 1) Integridade da chave que será protegida pelo índice parcial único.
with active_forks as (
  select athlete_id, source_program_id
  from public.training_programs
  where source_program_id is not null
    and status = 'active'
),
duplicate_keys as (
  select athlete_id, source_program_id, count(*) as row_count
  from active_forks
  group by athlete_id, source_program_id
  having count(*) > 1
)
select
  (select count(*) from active_forks) as active_fork_rows,
  (select count(*) from duplicate_keys) as duplicate_active_fork_keys,
  (select coalesce(sum(row_count - 1), 0) from duplicate_keys) as excess_active_fork_rows;

-- 2) Distribuição agregada das cópias ativas por tipo de programa de origem.
select
  count(*) as active_fork_rows,
  count(*) filter (
    where source.athlete_id = fork.athlete_id
      and source.created_by <> source.athlete_id
  ) as copies_of_assigned_programs,
  count(*) filter (
    where source.athlete_id <> fork.athlete_id
  ) as copies_of_other_owner_programs,
  count(*) filter (where source.is_public is true) as copies_of_public_sources,
  count(*) filter (where source.id is null) as copies_with_missing_source
from public.training_programs fork
left join public.training_programs source
  on source.id = fork.source_program_id
where fork.source_program_id is not null
  and fork.status = 'active';

-- 3) Programas ativos duplicados por atleta/categoria.
-- A regra replica a expressão usada pelas RPCs de cópia/confirmacão.
with active_categories as (
  select
    athlete_id,
    lower(trim(coalesce(
      substring(description from '\[MODALIDADE:\s*([^\]]+)\]'),
      'Musculação'
    ))) as category
  from public.training_programs
  where status = 'active'
),
duplicate_categories as (
  select athlete_id, category, count(*) as row_count
  from active_categories
  group by athlete_id, category
  having count(*) > 1
)
select
  count(*) as duplicate_athlete_category_groups,
  coalesce(sum(row_count - 1), 0) as excess_active_program_rows
from duplicate_categories;

-- 4) Quantos programas compartilhados atribuídos já têm cópia ativa do mesmo atleta.
select count(*) as assigned_programs_with_existing_active_copy
from public.training_programs source
where source.source_program_id is null
  and source.created_by <> source.athlete_id
  and source.status = 'active'
  and exists (
    select 1
    from public.training_programs fork
    where fork.athlete_id = source.athlete_id
      and fork.created_by = source.athlete_id
      and fork.source_program_id = source.id
      and fork.status = 'active'
  );

-- 5) Confirma os pré-requisitos de schema/RPC sem presumir que a migration já foi aplicada.
select
  exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'training_programs'
      and column_name = 'source_program_id'
  ) as source_program_id_column_exists,
  to_regprocedure('public.nexfit_fork_assigned_program(uuid)') is not null
    as assigned_program_fork_rpc_already_installed,
  exists (
    select 1
    from pg_indexes
    where schemaname = 'public'
      and indexname = 'training_programs_one_active_personal_fork_uidx'
  ) as active_personal_fork_unique_index_exists;
