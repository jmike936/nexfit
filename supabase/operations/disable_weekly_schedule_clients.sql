-- Data-preserving emergency disable for weekly schedule clients.
-- Roll back the application first, then run this script if client access must be stopped.
-- Tables, RLS definitions, constraints and all user data are preserved.
begin;
revoke all privileges on public.training_schedule_slots from anon, authenticated;
revoke all privileges on public.athlete_time_zone_preferences from anon, authenticated;
commit;
