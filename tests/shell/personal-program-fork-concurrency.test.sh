#!/usr/bin/env bash
set -euo pipefail

# The PostgreSQL service used by this workflow is disposable; this fixture is
# intentionally left in that database until the job ends.
athlete_id='10000000-0000-4000-8000-000000000021'
source_id='a3000000-0000-4000-8000-000000000021'
out_public="$(mktemp)"
out_assigned="$(mktemp)"

psql -v ON_ERROR_STOP=1 -f tests/sql/personal-program-fork-concurrency-setup.sql

psql -X -v ON_ERROR_STOP=1 -Atq -c "
  SET ROLE authenticated;
  SET request.jwt.claim.sub = '$athlete_id';
  SELECT public.nexfit_copy_public_program('$source_id');
" >"$out_public" &
public_pid=$!

psql -X -v ON_ERROR_STOP=1 -Atq -c "
  SET ROLE authenticated;
  SET request.jwt.claim.sub = '$athlete_id';
  SELECT public.nexfit_fork_assigned_program('$source_id');
" >"$out_assigned" &
assigned_pid=$!

wait "$public_pid"
wait "$assigned_pid"

public_copy="$(tr -d '[:space:]' <"$out_public")"
assigned_copy="$(tr -d '[:space:]' <"$out_assigned")"
if [[ -z "$public_copy" || "$public_copy" != "$assigned_copy" ]]; then
  echo "Public and assigned copy RPCs returned different IDs: '$public_copy' vs '$assigned_copy'" >&2
  exit 1
fi

count="$(psql -X -v ON_ERROR_STOP=1 -Atq -c "
  SELECT count(*)
  FROM public.training_programs
  WHERE athlete_id='$athlete_id'
    AND source_program_id='$source_id'
    AND status='active';
")"
if [[ "$count" != "1" ]]; then
  echo "Expected one active personal copy after concurrent RPC calls, got $count" >&2
  exit 1
fi

rm -f "$out_public" "$out_assigned"
echo "Concurrent public/assigned copy RPCs returned the same ID and created one active copy."
