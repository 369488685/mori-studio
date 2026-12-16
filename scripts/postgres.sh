#!/usr/bin/env bash
# Optional private Postgres cluster. No TCP listener, only this user's Unix socket.
set -eu
cd "$(dirname "$0")/.."
base="$PWD/.local/pg"
mkdir -p "$base"
chmod 700 "$base"
if [ "${1:-}" = stop ]; then pg_ctl -D "$base/data" stop; exit; fi
if [ ! -f "$base/data/PG_VERSION" ]; then
    initdb -D "$base/data" -U mori --encoding UTF8 --locale C --auth-host=reject --auth-local=trust > "$base/init.log"
fi
if ! pg_ctl -D "$base/data" status >/dev/null; then
    pg_ctl -D "$base/data" -l "$base/postgres.log" -o "-c listen_addresses='' -c unix_socket_directories='$base' -p 55436" start
fi
echo "postgresql+psycopg://mori@/postgres?host=$base&port=55436" > "$base/url"
