#!/usr/bin/env bash
set -euo pipefail

script="$(cd "$(dirname "$0")/../.." && pwd)/scripts/vercel-ignore-build.sh"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

cat > "$tmp/git" <<'FAKE_GIT'
#!/usr/bin/env bash
case "$1" in
  cat-file) exit "${FAKE_GIT_CAT_STATUS:-0}" ;;
  diff) exit "${FAKE_GIT_DIFF_STATUS:-0}" ;;
  *) exit 99 ;;
esac
FAKE_GIT
chmod +x "$tmp/git"

expect_build() {
  local label="$1"
  shift
  local status=0
  env PATH="$tmp:$PATH" "$@" bash "$script" >/dev/null 2>&1 || status=$?
  if [[ "$status" -ne 1 ]]; then
    echo "FAIL: $label expected build (exit 1), got $status" >&2
    exit 1
  fi
}
expect_skip() {
  local label="$1"
  shift
  local status=0
  env PATH="$tmp:$PATH" "$@" bash "$script" >/dev/null 2>&1 || status=$?
  if [[ "$status" -ne 0 ]]; then
    echo "FAIL: $label expected skip (exit 0), got $status" >&2
    exit 1
  fi
}

expect_build "missing previous SHA" env -u VERCEL_GIT_PREVIOUS_SHA
expect_build "previous commit missing" VERCEL_GIT_PREVIOUS_SHA=abc FAKE_GIT_CAT_STATUS=1
expect_skip "documentation-only diff" VERCEL_GIT_PREVIOUS_SHA=abc FAKE_GIT_CAT_STATUS=0 FAKE_GIT_DIFF_STATUS=0
expect_build "application changes" VERCEL_GIT_PREVIOUS_SHA=abc FAKE_GIT_CAT_STATUS=0 FAKE_GIT_DIFF_STATUS=1
expect_build "diff error" VERCEL_GIT_PREVIOUS_SHA=abc FAKE_GIT_CAT_STATUS=0 FAKE_GIT_DIFF_STATUS=2

echo "Vercel Ignore Build Step behavior tests passed."
