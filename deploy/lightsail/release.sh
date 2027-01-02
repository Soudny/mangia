#!/usr/bin/env bash
# Puts a release built by GitHub Actions live: unpacks it into its own folder,
# switches /srv/mangia/current to it and restarts the app; goes back to the
# previous release when the new one doesn't answer its health check. Runs as root,
# over SSH from the deploy job, with the archive on stdin:
#   sudo mangia-release <commit sha> < release.tgz
set -euo pipefail

ROOT=/srv/mangia
KEEP=3
sha=${1:-}
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || { echo "usage: mangia-release <commit sha> < release.tgz" >&2; exit 2; }

exec 9>/run/mangia-release.lock
flock -w 300 9 || { echo "another release is still going in" >&2; exit 1; }

previous=$(readlink -f "$ROOT/current" 2>/dev/null || true)
# Its own folder each time, so the same commit can go out again while it is live.
release="$ROOT/releases/$(date -u +%Y%m%dT%H%M%S)-$sha"
echo "unpacking $sha"
sudo -u mangia mkdir "$release"
if ! sudo -u mangia tar xz -m -C "$release" || [[ ! -f "$release/apps/api/dist/main.js" ]]; then
  rm -rf "$release"
  echo "the archive is incomplete; nothing was changed" >&2
  exit 1
fi
touch "$release"

switch_to() {
  ln -sfn "$1" "$ROOT/current.next" && mv -T "$ROOT/current.next" "$ROOT/current"
  systemctl restart mangia
}

healthy() {
  for _ in $(seq 60); do
    curl -fsS http://127.0.0.1:3000/api/health >/dev/null 2>&1 && return 0
    sleep 2
  done
  return 1
}

echo "switching over and waiting for the health check"
switch_to "$release"
if ! healthy; then
  echo "release $sha failed its health check; the app's last log lines:" >&2
  journalctl -u mangia -n 30 --no-pager -o cat >&2
  if [[ -n "$previous" && -d "$previous" ]]; then
    switch_to "$previous"
    echo "rolled back to $(basename "$previous")" >&2
  fi
  exit 1
fi

# This script and the units ship with the release: keep the installed ones current.
install -m 755 "$release/deploy/lightsail/release.sh" /usr/local/bin/mangia-release
for unit in mangia.service mangia-prices.service mangia-prices.timer mangia-backup.service mangia-backup.timer; do
  install -m 644 "$release/deploy/lightsail/$unit" "/etc/systemd/system/$unit"
done
systemctl daemon-reload

ls -1dt "$ROOT"/releases/*/ | tail -n +$((KEEP + 1)) | xargs -r rm -rf
echo "live: $sha"
