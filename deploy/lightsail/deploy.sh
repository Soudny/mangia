#!/usr/bin/env bash
# Builds the newest commit on master into its own release folder, switches
# /srv/mangia/current to it and restarts the app; goes back to the previous
# release when the new one doesn't answer its health check. Runs as root from
# mangia-deploy.timer; does nothing when master hasn't moved. FORCE=1 rebuilds.
set -euo pipefail

REPO=https://github.com/Soudny/mangia.git
ROOT=/srv/mangia
KEEP=3

exec 9>/run/mangia-deploy.lock
flock -n 9 || exit 0

sha=$(git ls-remote "$REPO" refs/heads/master | cut -f1)
[[ -n "$sha" ]] || { echo "could not read master" >&2; exit 1; }
previous=$(readlink -f "$ROOT/current" 2>/dev/null || true)
[[ "${FORCE:-0}" != 1 && "$previous" == "$ROOT/releases/$sha" ]] && exit 0

echo "deploying $sha"
release="$ROOT/releases/$sha"
as_mangia() { sudo -u mangia -H env COREPACK_ENABLE_DOWNLOAD_PROMPT=0 NODE_OPTIONS=--max-old-space-size=768 "$@"; }
rm -rf "$release"
as_mangia git clone --quiet --depth 1 --branch master "$REPO" "$release"
as_mangia git -C "$release" checkout --quiet "$sha" 2>/dev/null || true
cd "$release"
as_mangia corepack pnpm install --frozen-lockfile --prod=false --reporter=silent
as_mangia corepack pnpm build

ln -sfn "$release" "$ROOT/current.next" && mv -T "$ROOT/current.next" "$ROOT/current"
systemctl restart mangia

healthy() {
  for _ in $(seq 60); do
    curl -fsS http://127.0.0.1:3000/api/health >/dev/null 2>&1 && return 0
    sleep 2
  done
  return 1
}

if ! healthy; then
  echo "release $sha failed its health check" >&2
  if [[ -n "$previous" && -d "$previous" ]]; then
    ln -sfn "$previous" "$ROOT/current.next" && mv -T "$ROOT/current.next" "$ROOT/current"
    systemctl restart mangia
    echo "rolled back to $(basename "$previous")" >&2
  fi
  exit 1
fi

# The deploy script and units ship with the release: keep the installed ones current.
install -m 755 "$release/deploy/lightsail/deploy.sh" /usr/local/bin/mangia-deploy
for unit in mangia.service mangia-prices.service mangia-prices.timer mangia-backup.service mangia-backup.timer mangia-deploy.service mangia-deploy.timer; do
  install -m 644 "$release/deploy/lightsail/$unit" "/etc/systemd/system/$unit"
done
systemctl daemon-reload

ls -1dt "$ROOT"/releases/*/ | tail -n +$((KEEP + 1)) | xargs -r rm -rf
echo "live: $sha"
