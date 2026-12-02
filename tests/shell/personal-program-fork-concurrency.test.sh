#!/usr/bin/env bash
set -euo pipefail

athlete_id='30000000-0000-4000-8000-000000000001'
source_id="$(psql -v ON_ERROR_STOP=1 -Atq -c "select id from public.training_programs where athlete_id='${athlete_id}' and title='Programa concorrente PostgREST'")"
if [[ -z "$source_id" ]]; then
  echo "Concurrency fixture source program was not found" >&2
  exit 1
fi

tmp_dir="$(mktemp -d)"
trap 'rm -rf "$tmp_dir"' EXIT

run_assigned_copy() {
  psql -v ON_ERROR_STOP=1 -XAtq <<SQL
begin;
set local request.jwt.claim.sub = '${athlete_id}';
select pg_sleep(0.25);
select public.nexfit_fork_assigned_program('${source_id}');
commit;
SQL
}

run_public_copy() {
  psql -v ON_ERROR_STOP=1 -XAtq <<SQL
begin;
set local request.jwt.claim.sub = '${athlete_id}';
select pg_sleep(0.25);
select public.nexfit_copy_public_program('${source_id}');
commit;
SQL
}

run_assigned_copy >"$tmp_dir/assigned.out" 2>&1 &
assigned_pid=$!
run_public_copy >"$tmp_dir/public.out" 2>&1 &
public_pid=$!

if ! wait "$assigned_pid"; then
  cat "$tmp_dir/assigned.out" >&2
  exit 1
fi
if ! wait "$public_pid"; then
  cat "$tmp_dir/public.out" >&2
  exit 1
fi

assigned_copy_id="$(grep -E '^[0-9a-f-]{36}$' "$tmp_dir/assigned.out" | tail -n 1)"
public_copy_id="$(grep -E '^[0-9a-f-]{36}$' "$tmp_dir/public.out" | tail -n 1)"

if [[ -z "$assigned_copy_id" || "$assigned_copy_id" != "$public_copy_id" ]]; then
  echo "Public and assigned RPCs did not converge on the same active personal copy" >&2
  cat "$tmp_dir/assigned.out" "$tmp_dir/public.out" >&2
  exit 1
fi

active_copies="$(psql -v ON_ERROR_STOP=1 -Atq -c "select count(*) from public.training_programs where athlete_id='${athlete_id}' and source_program_id='${source_id}' and status='active'")"
if [[ "$active_copies" != "1" ]]; then
  echo "Expected exactly one active personal copy; found $active_copies" >&2
  exit 1
fi

echo "Concurrent public/assigned copy RPCs converged on $assigned_copy_id"
