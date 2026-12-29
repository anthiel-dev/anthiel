#!/usr/bin/env bash
# Prepares the box for the Anthiel backend. Safe to run again: it never touches a filled backend.env,
# nor anything outside /srv/anthiel, /etc/anthiel and the anthiel-backend unit.
#
#   sudo bash setup.sh
set -euo pipefail
[[ $EUID -eq 0 ]] || { echo "setup: run as root" >&2; exit 1; }
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
env_file=/etc/anthiel/backend.env

for tool in curl unzip openssl flock; do
  command -v "$tool" >/dev/null || { echo "setup: $tool is missing" >&2; exit 1; }
done
if [[ ! -f /etc/systemd/system/anthiel-backend.service ]] && [[ -n $(ss -Hltn 'sport = :3005') ]]; then
  echo "setup: something else listens on 3005" >&2
  exit 1
fi

install -d -m 0755 /srv/anthiel /srv/anthiel/bin /srv/anthiel/bun /srv/anthiel/releases
install -d -m 0750 /etc/anthiel
install -m 0755 "$here/deploy" /srv/anthiel/bin/deploy
install -m 0644 "$here/anthiel-backend.service" /etc/systemd/system/anthiel-backend.service

if [[ ! -f $env_file ]]; then
  (umask 077 && cat >"$env_file" <<EOF
DATABASE_URL=
BETTER_AUTH_SECRET=$(openssl rand -hex 32)
BETTER_AUTH_URL=https://dash-be.an-thiel.com
DASHBOARD_URL=https://dash.an-thiel.com
RESEND_API_KEY=
RESEND_FROM_EMAIL="Anthiel <billing@an-thiel.com>"
RESEND_REPLY_TO=hi@an-thiel.com
EOF
  )
  echo "setup: fill DATABASE_URL and RESEND_API_KEY in $env_file"
fi
systemctl daemon-reload
echo "setup: done"
