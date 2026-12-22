#!/usr/bin/env bash
# Builds the project here and installs it on a server prepared with server-setup.sh:
#   deploy/deploy.sh root@203.0.113.10
set -euo pipefail

host=${1:?usage: deploy.sh <user@host>}
cd "$(dirname "$0")/.."

npm run build

# Fails before anything changes if the server is not set up. Also keeps the data from before
# the migrations, which run when the service starts.
ssh "$host" systemctl start agrospend-backup.service

rsync -rltz --delete --delete-after --relative --chmod=D755,F644 \
  package.json package-lock.json \
  server/package.json server/dist server/src server/scripts server/drizzle \
  web/package.json web/dist \
  "$host:/opt/agrospend/"

ssh "$host" bash -s <<'REMOTE'
set -euo pipefail
cd /opt/agrospend
npm ci --workspace server --omit=dev --ignore-scripts --no-audit --no-fund
systemctl restart agrospend.service

for _ in {1..20}; do
  if curl -fsS http://127.0.0.1:3000/api/health/ready 2>/dev/null; then
    echo
    echo "Deployed"
    exit 0
  fi
  sleep 1
done

echo "The app did not start:" >&2
journalctl -u agrospend.service -n 40 --no-pager >&2
exit 1
REMOTE
