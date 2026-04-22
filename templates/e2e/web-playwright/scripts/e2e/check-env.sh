#!/usr/bin/env sh
set -eu

echo "E2E_BASE_URL=${E2E_BASE_URL:-missing}"
command -v node >/dev/null 2>&1 || { echo "missing: node"; exit 1; }
command -v npx >/dev/null 2>&1 || { echo "missing: npx"; exit 1; }
test -n "${E2E_BASE_URL:-}" || { echo "missing: E2E_BASE_URL"; exit 1; }
echo "ready: web playwright baseline"
