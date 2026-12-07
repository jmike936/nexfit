-- Keep schedule history immutable until timezone-aware rescheduling/cancellation is implemented.
-- The date column is athlete-local; database CURRENT_DATE may not match that timezone.
begin;
drop policy if exists training_schedule_slots_update on public.training_schedule_slots;
revoke update on public.training_schedule_slots from public, anon, authenticated;
commit;
