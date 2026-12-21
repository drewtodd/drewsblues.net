#!/usr/bin/env bash
# Run the same four QA checks as CI, locally, against a production build.
#
#   tools/qa.sh            # all checks
#   tools/qa.sh links html # just some: links, html, a11y, perf
#
# Needs: hugo, node/npx, Google Chrome, Java (brew install openjdk) and
# vnu.jar, plus a lychee binary. Override paths with the variables below.
# Keep tool versions in step with .github/workflows/deploy.yml.
set -euo pipefail
cd "$(dirname "$0")/.."

JAVA="${JAVA:-/opt/homebrew/opt/openjdk/bin/java}"
VNU_JAR="${VNU_JAR:-$HOME/.local/lib/vnu/vnu.jar}"
LYCHEE="${LYCHEE:-$(command -v lychee || echo "$HOME/.local/bin/lychee")}"
export CHROME_PATH="${CHROME_PATH:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
export PUPPETEER_SKIP_DOWNLOAD=true
PA11Y_CI_VERSION=5.0.0
LHCI_VERSION=0.15.1
PORT=8080

if [[ $# -eq 0 ]]; then checks=(links html a11y perf); else checks=("$@"); fi
want() { [[ " ${checks[*]} " == *" $1 "* ]]; }

echo "==> Build"
rm -rf public
hugo --minify --baseURL "https://drewsblues.net/"

if want links; then
  echo "==> Links (lychee)"
  "$LYCHEE" --offline --no-progress --include-fragments --index-files index.html \
    --root-dir "$PWD/public" 'public/**/*.html'
fi

if want html; then
  echo "==> HTML validity (W3C vnu)"
  "$JAVA" -jar "$VNU_JAR" --skip-non-html --errors-only public
fi

if want a11y || want perf; then
  python3 -m http.server "$PORT" --directory public >/dev/null 2>&1 &
  server=$!
  trap 'kill $server 2>/dev/null' EXIT
  for _ in $(seq 60); do curl -sf "http://localhost:$PORT/" >/dev/null && break; sleep 0.5; done
fi

if want a11y; then
  echo "==> Accessibility (pa11y-ci, WCAG 2.2 AA)"
  tools/a11y.sh "$PA11Y_CI_VERSION"
fi

if want perf; then
  echo "==> Performance (Lighthouse CI)"
  npx --yes "@lhci/cli@${LHCI_VERSION}" autorun
fi

echo "==> All requested checks passed"
