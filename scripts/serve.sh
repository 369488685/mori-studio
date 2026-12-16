#!/usr/bin/env bash
# One worker owns the live build journal. This entry point only binds to loopback.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
export PATH="/opt/homebrew/bin:/opt/homebrew/opt/postgresql@14/bin:/usr/local/bin:$PATH"
port="${MORI_PORT:-8130}"
url="http://127.0.0.1:$port/"
if curl --connect-timeout 1 --max-time 2 -fsS "${url}api/status" 2>/dev/null | grep -q '"retrieval"'; then
    echo "Mori 已在运行 $url"
    if [[ "${MORI_OPEN:-0}" = 1 ]]; then open "$url"; fi
    exit 0
fi
if [[ ! -x .venv/bin/python || ! -x web/node_modules/.bin/esbuild ]]; then
    bash scripts/setup.sh
fi
if [[ ! -f web/dist/index.html || "${MORI_BUILD:-0}" = 1 ]]; then
    npm run build --prefix web
fi
if .venv/bin/python -c 'from api.app.config import settings, ROOT; import sys; sys.exit(0 if str(ROOT/".local"/"pg") in settings().db_url else 1)'; then
    bash scripts/postgres.sh
fi
.venv/bin/python -m alembic upgrade head
echo "打开 $url 体验 Mori。按 Control+C 停止这个服务。"
if [[ "${MORI_OPEN:-0}" = 1 ]]; then
    (for ((i=0; i<50; i++)); do
       if curl -fsS --max-time 1 "${url}api/status" >/dev/null 2>&1; then open "$url"; break; fi
       sleep .4
    done) &
fi
exec .venv/bin/python -m uvicorn api.app.main:app --host 127.0.0.1 --port "$port" --no-access-log
