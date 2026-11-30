#!/usr/bin/env bash
# Vercel Ignore Build Step: exit 0 only when no deployable app files changed.
set -u

previous_sha="${VERCEL_GIT_PREVIOUS_SHA:-}"
if [[ -z "$previous_sha" ]]; then
  echo "Vercel previous commit SHA is unavailable; running the build."
  exit 1
fi

if ! git cat-file -e "${previous_sha}^{commit}" 2>/dev/null; then
  echo "Vercel previous commit is not present in the checkout; running the build."
  exit 1
fi

if git diff --quiet "$previous_sha" HEAD -- . \
  ':(exclude)**/*.md' \
  ':(exclude)docs/**' \
  ':(exclude)supabase/**' \
  ':(exclude)tests/**' \
  ':(exclude).github/**'; then
  echo "No deployable application changes detected; skipping the build."
  exit 0
else
  diff_status=$?
  if [[ "$diff_status" -eq 1 ]]; then
    echo "Deployable application changes detected; running the build. Previous commit: ${previous_sha:0:12}."
    git diff --name-only "$previous_sha" HEAD -- . \\
      ':(exclude)**/*.md' \\
      ':(exclude)docs/**' \\
      ':(exclude)supabase/**' \\
      ':(exclude)tests/**' \\
      ':(exclude).github/**'
  else
    echo "Unable to compare commits (git diff exit $diff_status); running the build."
  fi
  exit 1
fi
