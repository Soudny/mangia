#!/usr/bin/env bash
# Puts Mangia's site in its own Caddy file, /etc/caddy/sites/mangia.caddy, next to
# those of the other apps on the server, which it leaves alone. Checks the whole
# config before loading it and puts the old one back when it is not valid. Safe
# to run again. Usage, as root: ./setup-caddy.sh <site address>
set -euo pipefail
SITE=${1:?site address, e.g. mangia.example.com}
HERE=$(cd "$(dirname "$0")" && pwd)
MAIN=/etc/caddy/Caddyfile
MANGIA=/etc/caddy/sites/mangia.caddy

old=$(mktemp -d)
trap 'rm -rf "$old"' EXIT
for file in "$MAIN" "$MANGIA"; do
  if [[ -f "$file" ]]; then cp -p "$file" "$old/"; fi
done

install -d -m 755 /etc/caddy/sites
sed "s|{\$SITE_ADDRESS}|$SITE|g" "$HERE/mangia.caddy" > "$old/new"
install -m 644 "$old/new" "$MANGIA"
if ! grep -qF 'import /etc/caddy/sites/*.caddy' "$MAIN" 2>/dev/null; then
  if [[ -f "$MAIN" ]]; then
    cp -p "$MAIN" "$MAIN.before-sites"
    echo "The old Caddy config is kept in $MAIN.before-sites; a site of another app in it needs its own file in /etc/caddy/sites."
  fi
  install -m 644 "$HERE/Caddyfile" "$MAIN"
fi

# As the user Caddy runs as, so a file it may not read fails here too.
if ! sudo -u caddy caddy validate --adapter caddyfile --config "$MAIN"; then
  for file in "$MAIN" "$MANGIA"; do
    rm -f "$file"
    if [[ -f "$old/$(basename "$file")" ]]; then cp -p "$old/$(basename "$file")" "$file"; fi
  done
  echo "The Caddy config is not valid, so nothing was changed." >&2
  exit 1
fi
systemctl reload-or-restart caddy
echo "Caddy serves https://$SITE from $MANGIA"
