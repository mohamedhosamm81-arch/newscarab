#!/usr/bin/env bash
set -euo pipefail
STAGE=$(mktemp -d /tmp/new-scarab-auth.XXXXXX)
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
if bash -c 'echo >/dev/tcp/127.0.0.1/55441' 2>/dev/null; then
  echo 'Disposable auth test port is occupied; refusing to reuse an existing database.'
  exit 1
fi
"${PG[@]}" initdb -D "$STAGE/pg" -U lovable -A trust --no-locale >"$STAGE/init.log"
"${PG[@]}" pg_ctl -D "$STAGE/pg" -l "$STAGE/postgres.log" -o "-p 55441 -h 127.0.0.1 -k $STAGE" start
bun tests/auth/isolated.ts