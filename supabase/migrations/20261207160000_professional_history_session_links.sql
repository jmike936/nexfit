-- NEXFIT | Return only session references for explicitly authorized professional history.
-- The function crosses activities RLS without exposing activity notes or other fields.
create or replace function public.nexfit_professional_history_session_links(p_athlete_ids uuid[], p_since timestamptz)
returns table(athlete_id uuid, session_id uuid)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select distinct activity.user_id, session.id
  from public.activities as activity
  join public.athlete_professional_access as link
    on link.athlete_id = activity.user_id
   and link.professional_id = (select auth.uid())
   and link.status = 'active'
   and link.can_view_history = true
  cross join lateral (
    select pg_catalog.substring(
      coalesce(activity.notes, ''),
      '\[NEXFIT_SESSION:([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\]'
    ) as referenced_session_id
  ) as marker
  join public.training_sessions as session
    on session.id = marker.referenced_session_id::uuid
   and session.athlete_id = activity.user_id
   and session.status = 'completed'
   and session.started_at >= greatest(p_since, pg_catalog.now() - interval '60 days')
   and session.started_at <= pg_catalog.now()
  where (select auth.uid()) is not null
    and coalesce(pg_catalog.cardinality(p_athlete_ids), 0) between 1 and 500
    and activity.user_id = any(p_athlete_ids)
    and activity.sport = 'Musculação'
    and marker.referenced_session_id is not null;
$$;

revoke all on function public.nexfit_professional_history_session_links(uuid[], timestamptz) from public;
grant execute on function public.nexfit_professional_history_session_links(uuid[], timestamptz) to authenticated;
