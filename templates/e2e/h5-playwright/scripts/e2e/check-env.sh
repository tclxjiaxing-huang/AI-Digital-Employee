#!/usr/bin/env sh
set -eu

command -v node >/dev/null 2>&1 || { echo "missing: node"; exit 1; }
test -n "${E2E_BASE_URL:-}" || { echo "missing: E2E_BASE_URL"; exit 1; }
echo "ready: h5 playwright baseline"
