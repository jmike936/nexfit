-- NEXFIT — prévia read-only da reconciliação de identidades legadas
-- Espelha os critérios da migration 20261122001700_reconcile_legacy_workout_identities.sql.
-- Este arquivo contém somente SELECTs: não cria tabelas, não altera dados e não executa a migration.
-- Executar no projeto/ambiente a ser avaliado e guardar os resultados para revisão.
-- Recalcular imediatamente antes de qualquer janela de mudança.
--
-- Resultado 1: treinos/subtreinos elegíveis, identidade atual e identidade canônica proposta.
-- Resultado 2: exercícios elegíveis, identidade atual e identidade canônica proposta.
-- Linhas com current_identity_id = proposed_identity_id são elegíveis, mas não exigem UPDATE.

with exercise_keys as (
  select
    e.subworkout_id,
    case
      when e.catalog_exercise_id is not null
        then 'catalog:' || e.catalog_exercise_id::text
      else 'name:' || lower(regexp_replace(trim(e.name), '[[:space:]]+', ' ', 'g'))
    end as exercise_key
  from public.training_exercises e
),
workout_signatures as (
  select
    subworkout_id,
    count(*) as exercise_count,
    count(distinct exercise_key) as distinct_exercise_count,
    md5(string_agg(length(exercise_key)::text || ':' || exercise_key, '|' order by exercise_key)) as signature
  from exercise_keys
  group by subworkout_id
  having count(*) > 0
     and count(*) = count(distinct exercise_key)
),
workout_rows as (
  select
    sw.id as subworkout_id,
    sw.identity_id,
    sw.version_id,
    v.program_id,
    v.version_number,
    sw.position,
    lower(regexp_replace(trim(sw.title), '[[:space:]]+', ' ', 'g')) as title_key,
    sig.signature,
    sig.exercise_count
  from public.training_subworkouts sw
  join public.training_program_versions v on v.id = sw.version_id
  join workout_signatures sig on sig.subworkout_id = sw.id
  where nullif(trim(sw.title), '') is not null
),
eligible_groups as (
  select program_id, title_key, signature
  from workout_rows
  group by program_id, title_key, signature
  having count(*) > 1
     and count(*) = count(distinct version_id)
),
workout_map as (
  select
    w.*,
    first_value(w.identity_id) over (
      partition by w.program_id, w.title_key, w.signature
      order by w.version_number, w.position, w.subworkout_id
    ) as proposed_identity_id
  from workout_rows w
  join eligible_groups g
    on g.program_id = w.program_id
   and g.title_key = w.title_key
   and g.signature = w.signature
)
select
  'subworkout' as entity_type,
  wm.program_id,
  wm.version_id,
  wm.version_number,
  wm.subworkout_id as row_id,
  wm.title_key as normalized_workout_title,
  wm.exercise_count,
  wm.signature as workout_signature,
  wm.identity_id as current_identity_id,
  wm.proposed_identity_id,
  (wm.identity_id is distinct from wm.proposed_identity_id) as requires_update
from workout_map wm
order by wm.program_id, wm.title_key, wm.version_number, wm.position, wm.subworkout_id;

with exercise_keys as (
  select
    e.subworkout_id,
    case
      when e.catalog_exercise_id is not null
        then 'catalog:' || e.catalog_exercise_id::text
      else 'name:' || lower(regexp_replace(trim(e.name), '[[:space:]]+', ' ', 'g'))
    end as exercise_key
  from public.training_exercises e
),
workout_signatures as (
  select
    subworkout_id,
    count(*) as exercise_count,
    count(distinct exercise_key) as distinct_exercise_count,
    md5(string_agg(length(exercise_key)::text || ':' || exercise_key, '|' order by exercise_key)) as signature
  from exercise_keys
  group by subworkout_id
  having count(*) > 0
     and count(*) = count(distinct exercise_key)
),
workout_rows as (
  select
    sw.id as subworkout_id,
    sw.identity_id,
    sw.version_id,
    v.program_id,
    v.version_number,
    sw.position,
    lower(regexp_replace(trim(sw.title), '[[:space:]]+', ' ', 'g')) as title_key,
    sig.signature
  from public.training_subworkouts sw
  join public.training_program_versions v on v.id = sw.version_id
  join workout_signatures sig on sig.subworkout_id = sw.id
  where nullif(trim(sw.title), '') is not null
),
eligible_groups as (
  select program_id, title_key, signature
  from workout_rows
  group by program_id, title_key, signature
  having count(*) > 1
     and count(*) = count(distinct version_id)
),
workout_map as (
  select
    w.*,
    first_value(w.identity_id) over (
      partition by w.program_id, w.title_key, w.signature
      order by w.version_number, w.position, w.subworkout_id
    ) as canonical_workout_identity_id
  from workout_rows w
  join eligible_groups g
    on g.program_id = w.program_id
   and g.title_key = w.title_key
   and g.signature = w.signature
),
exercise_rows as (
  select
    wm.program_id,
    wm.title_key,
    wm.signature as workout_signature,
    wm.version_id,
    wm.version_number,
    wm.subworkout_id,
    e.id as exercise_id,
    e.identity_id,
    e.position,
    e.name as exercise_name,
    e.catalog_exercise_id,
    case
      when e.catalog_exercise_id is not null
        then 'catalog:' || e.catalog_exercise_id::text
      else 'name:' || lower(regexp_replace(trim(e.name), '[[:space:]]+', ' ', 'g'))
    end as exercise_key
  from workout_map wm
  join public.training_exercises e on e.subworkout_id = wm.subworkout_id
),
eligible_exercises as (
  select program_id, title_key, workout_signature, exercise_key
  from exercise_rows
  group by program_id, title_key, workout_signature, exercise_key
  having count(*) > 1
     and count(*) = count(distinct version_id)
),
exercise_map as (
  select
    e.*,
    first_value(e.identity_id) over (
      partition by e.program_id, e.title_key, e.workout_signature, e.exercise_key
      order by e.version_number, e.position, e.exercise_id
    ) as proposed_identity_id
  from exercise_rows e
  join eligible_exercises x
    on x.program_id = e.program_id
   and x.title_key = e.title_key
   and x.workout_signature = e.workout_signature
   and x.exercise_key = e.exercise_key
)
select
  'exercise' as entity_type,
  em.program_id,
  em.version_id,
  em.version_number,
  em.subworkout_id,
  em.exercise_id as row_id,
  em.title_key as normalized_workout_title,
  em.exercise_name,
  em.catalog_exercise_id,
  em.exercise_key,
  em.identity_id as current_identity_id,
  em.proposed_identity_id,
  (em.identity_id is distinct from em.proposed_identity_id) as requires_update
from exercise_map em
order by em.program_id, em.title_key, em.version_number, em.subworkout_id, em.position, em.exercise_id;
