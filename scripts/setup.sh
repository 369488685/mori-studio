#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
umask 077
mkdir -p .local .cache
uv_cache="${UV_CACHE_DIR:-$PWD/.cache/uv}"
npm_cache="${npm_config_cache:-$PWD/.cache/npm}"
if ! command -v npm >/dev/null || ! node -e "const [v,m]=process.versions.node.split('.').map(Number); process.exit(v>=22&& (v>22||m>=12)||v===20&&m>=19?0:1)" ; then
    echo "请先安装 Node.js 20.19+ 或 22.12+ 与 npm。" >&2
    exit 1
fi
if command -v uv >/dev/null; then
    if [[ ! -x .venv/bin/python ]]; then uv venv --cache-dir "$uv_cache" --python 3.13 .venv; fi
    uv pip install --cache-dir "$uv_cache" --python .venv/bin/python -r api/requirements.txt
else
    if [[ ! -x .venv/bin/python ]]; then
        if ! python3 -c 'import sys; sys.exit(sys.version_info[:2] != (3, 13))'; then
            echo "请安装 uv 或 Python 3.13 以使用这套锁定的依赖。" >&2
            exit 1
        fi
        python3 -m venv .venv
    fi
    .venv/bin/python -m pip install -r api/requirements.txt
fi
npm ci --prefix web --cache "$npm_cache" --no-fund --no-audit
npm run build --prefix web
echo 'Mori 已准备好。执行 bash scripts/serve.sh 启动。'
