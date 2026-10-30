#!/usr/bin/env bash
set -euo pipefail
STAGE=$(mktemp -d /tmp/new-scarab-load.XXXXXX)
if [ "$(id -u)" = "0" ]; then
  chown 1000:1000 "$STAGE"
  PG=(setpriv --reuid=1000 --regid=1000 --clear-groups)
else
  PG=()
fi
cleanup() {
  "${PG[@]}" pg_ctl -D "$STAGE/pg" stop -m immediate >/dev/null 2>&1 || true
  rm -rf "$STAGE"
}
trap cleanup EXIT
# Fail if occupied: never reuse an existing or production database.
if bash -c 'echo >/dev/tcp/127.0.0.1/55439' 2>/dev/null; then
  echo 'Isolated load-test port already in use; stop that disposable test database first.'
  exit 1
fi
"${PG[@]}" initdb -D "$STAGE/pg" -U lovable -A trust --no-locale >"$STAGE/init.log"
"${PG[@]}" pg_ctl -D "$STAGE/pg" -l "$STAGE/postgres.log" -o "-p 55439 -h 127.0.0.1 -k $STAGE -c max_connections=250" start
bun tests/load/isolated.ts