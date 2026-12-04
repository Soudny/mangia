#!/usr/bin/env bash
# Dumps the database and uploads it to s3://$S3_BUCKET/backups/; the bucket's
# lifecycle rule deletes backups after 14 days. Runs nightly from mangia-backup.timer.
set -euo pipefail
file=$(mktemp --suffix=.sql.gz)
trap 'rm -f "$file"' EXIT
pg_dump --no-owner --no-acl "$DATABASE_URL" | gzip -9 > "$file"
cd /srv/mangia/current/apps/api
node /srv/mangia/current/deploy/lightsail/upload-backup.mjs "$file" "backups/mangia-$(date -u +%Y-%m-%dT%H%M).sql.gz"
