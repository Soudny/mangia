#!/usr/bin/env bash
# Prepares a fresh Ubuntu 24.04 Lightsail instance for Mangia: swap, Node 24,
# Postgres, Caddy (HTTPS), the app's systemd units and its env file. Safe to run
# again: it keeps the database, the env file and existing secrets.
# Usage, as root, from a copy of this folder: ./setup.sh <site address> [deploy key]
#   e.g. ./setup.sh 18-199-42-68.sslip.io "ssh-ed25519 AAAA… mangia-deploy"
# The deploy key is the public half of the key GitHub Actions releases with.
set -euo pipefail
SITE=${1:?site address, e.g. 18-199-42-68.sslip.io}
DEPLOY_KEY=${2:-}
HERE=$(cd "$(dirname "$0")" && pwd)
export DEBIAN_FRONTEND=noninteractive

# Swap: the price import can need more than 1 GB at their peak.
if ! swapon --show | grep -q /swapfile; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  grep -q /swapfile /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  echo 'vm.swappiness=10' > /etc/sysctl.d/90-swappiness.conf && sysctl -q --system
fi

apt-get update -q
apt-get install -yq ca-certificates curl gnupg debian-keyring debian-archive-keyring apt-transport-https unattended-upgrades postgresql

if ! command -v node >/dev/null || [[ $(node -v) != v24.* ]]; then
  curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
  apt-get install -yq nodejs
fi

if ! command -v caddy >/dev/null; then
  curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -q && apt-get install -yq caddy
fi

id mangia >/dev/null 2>&1 || useradd --system --create-home --home-dir /srv/mangia --shell /usr/sbin/nologin mangia
install -d -o mangia -g mangia /srv/mangia/releases

# Database: a local role with a generated password, reachable only on localhost.
mkdir -p /etc/mangia && chmod 750 /etc/mangia && chgrp mangia /etc/mangia
if [[ ! -f /etc/mangia/env ]]; then
  dbpass=$(openssl rand -hex 24)
  sudo -u postgres psql -qc "CREATE ROLE mangia LOGIN PASSWORD '$dbpass'"
  sudo -u postgres createdb -O mangia mangia
  umask 077
  cat > /etc/mangia/env <<ENV
NODE_ENV=production
PORT=3000
DATABASE_URL=postgres://mangia:$dbpass@127.0.0.1:5432/mangia
BETTER_AUTH_SECRET=$(openssl rand -base64 48 | tr -d '\n')
BETTER_AUTH_URL=https://$SITE
# Caddy on this machine is the only proxy; it sets X-Forwarded-For.
TRUST_PROXY=loopback
# The mangia-prices timer imports prices, not the web server.
PRICE_IMPORT_INTERVAL_HOURS=0
RECIPE_IMPORT_MODEL=sonnet
S3_BUCKET=mangia-storage
S3_REGION=eu-central-1
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
ANTHROPIC_API_KEY=
SUPADATA_API_KEY=
CIJENE_API_KEY=
ENV
  chgrp mangia /etc/mangia/env && chmod 640 /etc/mangia/env
else
  sed -i "s|^BETTER_AUTH_URL=.*|BETTER_AUTH_URL=https://$SITE|" /etc/mangia/env
fi

"$HERE/setup-caddy.sh" "$SITE"

# GitHub Actions logs in as mangia-deploy, whose key can only run mangia-release.
install -m 755 "$HERE/release.sh" /usr/local/bin/mangia-release
id mangia-deploy >/dev/null 2>&1 || useradd --system --create-home --home-dir /var/lib/mangia-deploy --shell /bin/bash mangia-deploy
echo 'mangia-deploy ALL=(root) NOPASSWD: /usr/local/bin/mangia-release' | install -m 440 /dev/stdin /etc/sudoers.d/mangia-deploy
visudo -cqf /etc/sudoers.d/mangia-deploy
if [[ -n "$DEPLOY_KEY" ]]; then
  install -d -m 700 -o mangia-deploy -g mangia-deploy /var/lib/mangia-deploy/.ssh
  echo "restrict,command=\"sudo /usr/local/bin/mangia-release \\\"\$SSH_ORIGINAL_COMMAND\\\"\" $DEPLOY_KEY" |
    install -m 600 -o mangia-deploy -g mangia-deploy /dev/stdin /var/lib/mangia-deploy/.ssh/authorized_keys
fi

for unit in mangia.service mangia-prices.service mangia-prices.timer mangia-backup.service mangia-backup.timer; do
  install -m 644 "$HERE/$unit" "/etc/systemd/system/$unit"
done
systemctl daemon-reload
systemctl enable mangia.service mangia-prices.timer mangia-backup.timer
systemctl start mangia-prices.timer mangia-backup.timer
# Picks up a changed BETTER_AUTH_URL; does nothing before the first deploy.
systemctl try-restart mangia
echo "Set up for https://$SITE. Fill in the keys in /etc/mangia/env, then: systemctl restart mangia"
