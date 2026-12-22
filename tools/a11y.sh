#!/usr/bin/env bash
# Accessibility scan of every page, in three processes. Expects the built site
# on http://localhost:8080. Used by tools/qa.sh and the CI workflow.
set -uo pipefail
cd "$(dirname "$0")/.."
version="${1:?usage: tools/a11y.sh <pa11y-ci version>}"
npx --yes "pa11y-ci@${version}" --version >/dev/null || exit 1   # install once, first
pids=()
for n in 1 2 3; do
  PA11Y_SHARD="$n/3" npx --yes "pa11y-ci@${version}" --config .pa11yci.js &
  pids+=($!)
done
failed=0
for pid in "${pids[@]}"; do wait "$pid" || failed=1; done
exit "$failed"
