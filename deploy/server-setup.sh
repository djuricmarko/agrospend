#!/usr/bin/env bash
# Prepares a fresh Ubuntu 24.04 server. Run it on the server as root, from a copy of this directory:
#   bash server-setup.sh agrospend.example.com
# Running it again is safe: it updates the configuration and keeps the data.
set -euo pipefail

domain=${1:?usage: server-setup.sh <domain>}
cd "$(dirname "$0")"

if [[ ! $domain =~ ^[A-Za-z0-9.-]+$ ]]; then
  echo "Not a domain name: $domain" >&2
  exit 1
fi

if [[ $EUID -ne 0 ]]; then
  echo "Run this as root" >&2
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive

apt-get update
apt-get install -y ca-certificates curl gnupg postgresql rsync ufw unattended-upgrades

# Ubuntu's own Node.js and Caddy packages are too old.
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource.gpg.key |
  gpg --dearmor --yes -o /usr/share/keyrings/nodesource.gpg
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key |
  gpg --dearmor --yes -o /usr/share/keyrings/caddy.gpg
chmod 644 /usr/share/keyrings/{nodesource,caddy}.gpg
echo 'deb [signed-by=/usr/share/keyrings/nodesource.gpg] https://deb.nodesource.com/node_24.x nodistro main' \
  >/etc/apt/sources.list.d/nodesource.list
echo 'deb [signed-by=/usr/share/keyrings/caddy.gpg] https://dl.cloudsmith.io/public/caddy/stable/deb/debian any-version main' \
  >/etc/apt/sources.list.d/caddy.list
apt-get update
apt-get install -y nodejs caddy

# PostgreSQL and the app's port listen only on localhost. The firewall is a second barrier.
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443
ufw --force enable

# The app connects through the local socket, where PostgreSQL checks the system user.
# That is why there is no database password.
if ! id agrospend &>/dev/null; then
  useradd --system --user-group --no-create-home --shell /usr/sbin/nologin agrospend
fi
as_postgres() { (cd / && runuser -u postgres -- "$@"); }
if [[ -z $(as_postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname = 'agrospend'") ]]; then
  as_postgres createuser agrospend
fi
if [[ -z $(as_postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname = 'agrospend'") ]]; then
  as_postgres createdb --owner=agrospend agrospend
fi

install -d -m 755 /opt/agrospend /etc/caddy/sites
install -d -m 700 -o agrospend -g agrospend /var/backups/agrospend

install -m 644 agrospend.service agrospend-backup.service agrospend-backup.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable agrospend.service
systemctl enable --now agrospend-backup.timer

# Other projects on this server add their own file to /etc/caddy/sites.
sed "s/__DOMAIN__/$domain/" agrospend.caddy >/etc/caddy/sites/agrospend.caddy
if ! grep -qxF 'import sites/*.caddy' /etc/caddy/Caddyfile; then
  cp /etc/caddy/Caddyfile /etc/caddy/Caddyfile.orig
  echo 'import sites/*.caddy' >/etc/caddy/Caddyfile
fi
caddy validate --config /etc/caddy/Caddyfile
systemctl reload-or-restart caddy

echo "The server is ready. Now run deploy/deploy.sh on your computer."
