#!/bin/sh
# Builds the server and runs it in the background for endpoint checks. Usage: scripts/dev-server-test.sh <logfile>
pkill -f "dist/server/main.js" 2>/dev/null
npx tsc -p src/server || exit 1
node --enable-source-maps --env-file-if-exists=.env dist/server/main.js > "$1" 2>&1 &
for i in $(seq 1 40); do curl -s localhost:3000/api/health >/dev/null 2>&1 && exit 0; sleep 0.5; done
echo "server did not start"; tail -20 "$1"; exit 1
