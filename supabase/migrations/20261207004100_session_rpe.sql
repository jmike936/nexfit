-- Optional session-level perceived exertion (sRPE), distinct from per-set RPE.
alter table public.training_sessions
  add column if not exists session_rpe numeric(3,1);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.training_sessions'::regclass
      and conname = 'training_sessions_session_rpe_range_check'
  ) then
    alter table public.training_sessions
      add constraint training_sessions_session_rpe_range_check
      check (session_rpe is null or (session_rpe between 1 and 10 and session_rpe = trunc(session_rpe)));
  end if;
end
$$;
