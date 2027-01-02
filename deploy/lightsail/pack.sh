#!/usr/bin/env bash
# Packs a built checkout into release.tgz: what the server runs, with only the
# API's production dependencies. Replaces node_modules, so it is for CI.
set -euo pipefail
cd "$(dirname "$0")/../.."
rm -rf node_modules apps/*/node_modules packages/*/node_modules
# No install scripts: none of the production dependencies needs one, and the git hooks are for development.
pnpm install --prod --frozen-lockfile --ignore-scripts --filter '@mangia/api...'
tar czf release.tgz package.json node_modules deploy \
  apps/api/{package.json,dist,drizzle,scripts,node_modules} apps/web/dist \
  packages/contracts/{package.json,dist,node_modules}
ls -lh release.tgz
