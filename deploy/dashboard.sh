#!/usr/bin/env bash
# Builds the dashboard and deploys it to Cloudflare Workers (static assets, via Wrangler).
#
#   ./deploy/dashboard.sh
#
# Optional env: VITE_BETTER_AUTH_URL=https://dash-be.an-thiel.com   # the API, baked in at build time
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=./common.sh
source "${SCRIPT_DIR}/common.sh"
# Set here so a local apps/dashboard/.env can't point production at a dev API.
export VITE_BETTER_AUTH_URL="${VITE_BETTER_AUTH_URL:-https://dash-be.an-thiel.com}"

bun_install
cd "${APP_ROOT}/apps/dashboard"
log "Building the dashboard for ${VITE_BETTER_AUTH_URL}"
bun run build
[[ -f dist/client/index.html ]] || die "Build output missing: dist/client/index.html"

log "Deploying with Wrangler"
bun run deploy
log "Dashboard deploy finished"
