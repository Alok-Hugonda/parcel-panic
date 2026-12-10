#!/bin/sh
set -eu
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Install Node.js and npm from https://nodejs.org/" >&2
  exit 1
fi
if [ ! -x node_modules/.bin/vite ]; then
  echo 'Run sh install.sh first.' >&2
  exit 1
fi
exec npm run dev -- --open
