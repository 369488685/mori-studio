#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$PWD/.local/tools:/opt/homebrew/bin:/usr/local/bin:$PATH"
if [[ "${1:-}" == "--model" ]]; then
    echo "Mori Agent 演示 · 使用独立空白数据库，访客凭口令访问，模型调用有每日上限。"
else
    echo "Mori 临时演示 · 单独的空白作品库，模型关闭。"
fi
echo "退出会清空演示数据。请只使用虚构资料。"
if ! command -v cloudflared >/dev/null; then
    echo "首次使用需要先在终端执行 brew install cloudflared，安装好后再双击这里。"
    exit 1
fi
read -r -p "按回车生成临时公网链接，按 Control+C 取消。"
if [[ ! -x .venv/bin/python || ! -x web/node_modules/.bin/esbuild ]]; then
    bash scripts/setup.sh
elif [[ ! -f web/dist/index.html ]]; then
    npm run build --prefix web
fi
exec caffeinate -i .venv/bin/python -m scripts.interview --public "$@"
