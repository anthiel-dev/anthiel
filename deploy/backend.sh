#!/usr/bin/env bash
# Builds the backend here and puts it live on the VPS (systemd, behind a Cloudflare Tunnel).
#
#   ./deploy/backend.sh                  # the current commit
#   ./deploy/backend.sh rollback <sha>   # back to a release the server still has
#
# The box is prepared once with deploy/server/setup.sh (see README.md).
# Optional env: SERVER=hibi-sumopod   # an SSH host with sudo
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=./common.sh
source "${SCRIPT_DIR}/common.sh"
SERVER="${SERVER:-hibi-sumopod}"
cd "$APP_ROOT"

if [[ "${1:-}" == rollback ]]; then
  [[ "${2:-}" =~ ^[0-9a-f]{40}$ ]] || die "give the full commit sha to go back to"
  # shellcheck disable=SC2029
  ssh "$SERVER" "sudo /srv/anthiel/bin/deploy rollback $2"
  exit
fi

[[ -z "$(git status --porcelain -- apps/backend package.json bun.lock)" ]] \
  || die "apps/backend has uncommitted changes; a release is always a commit"
sha=$(git rev-parse HEAD)

bun_install
log "Building ${sha}"
(cd apps/backend && bun run typecheck && bun run build)

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/release"
cp apps/backend/dist/server.js apps/backend/dist/migrate.js "$work/release/"
cp -R apps/backend/src/database/migrations "$work/release/migrations"
bun -p 'require("./package.json").devEngines.packageManager.version' >"$work/release/.bun-version"
COPYFILE_DISABLE=1 tar --no-xattrs -czf "$work/release.tar.gz" -C "$work/release" .

log "Sending it to ${SERVER}"
remote="/tmp/anthiel-${sha}.tar.gz"
scp -q "$work/release.tar.gz" "${SERVER}:${remote}"
# shellcheck disable=SC2029
ssh "$SERVER" "sudo /srv/anthiel/bin/deploy ${sha} ${remote}"
log "Backend deploy finished"
