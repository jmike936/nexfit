#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
script="$root/scripts/vercel-ignore-build.sh"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
repo="$tmp/repo"
mkdir -p "$repo" "$tmp/bin"
real_git="$(command -v git)"

cat > "$tmp/bin/git" <<'FAKE_GIT'
#!/usr/bin/env bash
if [[ "$1" == "diff" && -n "${FAKE_GIT_DIFF_STATUS:-}" ]]; then
  exit "$FAKE_GIT_DIFF_STATUS"
fi
exec "$REAL_GIT" "$@"
FAKE_GIT
chmod +x "$tmp/bin/git"

git -C "$repo" init -q
git -C "$repo" config user.name "NEXFIT CI"
git -C "$repo" config user.email "ci@nexfit.invalid"
mkdir -p "$repo/docs" "$repo/supabase" "$repo/tests/shell" "$repo/.github/workflows"
printf 'app\n' > "$repo/index.html"
printf 'docs\n' > "$repo/ROADMAP.md"
printf 'docs\n' > "$repo/docs/notes.md"
printf 'sql\n' > "$repo/supabase/README.md"
printf 'test\n' > "$repo/tests/shell/sample.sh"
printf 'workflow\n' > "$repo/.github/workflows/sample.yml"
git -C "$repo" add .
git -C "$repo" commit -qm "baseline"
base="$(git -C "$repo" rev-parse HEAD)"

run_script() (
  cd "$repo"
  env PATH="$tmp/bin:$PATH" REAL_GIT="$real_git" "$@" bash "$script"
)

expect_status() {
  local expected="$1" label="$2" status=0 output
  shift 2
  output="$(run_script "$@" 2>&1)" || status=$?
  if [[ "$status" -ne "$expected" ]]; then
    echo "FAIL: $label expected exit $expected, got $status" >&2
    echo "$output" >&2
    exit 1
  fi
  printf '%s\n' "$output"
}

# Root and nested documentation, Supabase, tests and workflows must be ignored.
printf 'updated docs\n' > "$repo/ROADMAP.md"
printf 'updated docs\n' > "$repo/docs/notes.md"
printf 'updated sql\n' > "$repo/supabase/README.md"
printf 'updated test\n' > "$repo/tests/shell/sample.sh"
printf 'updated workflow\n' > "$repo/.github/workflows/sample.yml"
git -C "$repo" add .
git -C "$repo" commit -qm "docs-only changes"
output="$(expect_status 0 "documentation-only diff" "VERCEL_GIT_PREVIOUS_SHA=$base")"
grep -q "No deployable application changes" <<< "$output"

# A real application file must still force a build.
printf 'changed app\n' > "$repo/index.html"
git -C "$repo" add index.html
git -C "$repo" commit -qm "application change"
output="$(expect_status 1 "application change" "VERCEL_GIT_PREVIOUS_SHA=$base")"
grep -q "index.html" <<< "$output"

expect_status 1 "missing previous SHA" env -u VERCEL_GIT_PREVIOUS_SHA >/dev/null
expect_status 1 "previous commit missing" "VERCEL_GIT_PREVIOUS_SHA=deadbeef" >/dev/null
expect_status 1 "git diff error" "VERCEL_GIT_PREVIOUS_SHA=$base" "FAKE_GIT_DIFF_STATUS=2" >/dev/null

echo "Vercel Ignore Build Step real-git behavior tests passed."
