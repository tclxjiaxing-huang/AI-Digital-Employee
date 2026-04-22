#!/usr/bin/env sh
set -eu

command -v node >/dev/null 2>&1 || { echo "missing: node"; exit 1; }
test -d "${E2E_APP_DIR:-dist}" || { echo "missing: electron app dir"; exit 1; }
echo "ready: electron playwright baseline"
