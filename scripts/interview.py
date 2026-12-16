"""Run a separate, disposable demo. No public network unless --public is passed."""

import argparse
import os
import re
import shutil
import signal
import socket
import subprocess
import tempfile
import threading
import time
from pathlib import Path
from urllib.request import ProxyHandler, build_opener


def configure(storage: str, public: bool) -> None:
    # Override .env and the calling shell before importing any app modules.
    root = Path(__file__).resolve().parents[1]
    os.environ.update(
        DATABASE_URL="",
        MORI_STORAGE=storage,
        MORI_WEB=str(root / "web/dist"),
        MORI_ESBUILD=str(root / "web/node_modules/.bin/esbuild"),
        MORI_COOKIE_SECURE=str(public),
        MORI_BUFFER_RUNS="true",
        MORI_ORIGIN="",
        MORI_REQUEST_DAILY_LIMIT="60",
        MORI_MODEL_DAILY_LIMIT="1",
        LLM_API_KEY="",
        LLM_BASE_URL="",
        RAGFLOW_API_KEY="",
        RAGFLOW_BASE_URL="",
        RAGFLOW_DATASET_IDS="",
    )


def tunnel(url: str, server: threading.Thread):
    command = ["cloudflared", "tunnel", "--no-autoupdate", "--url", url]
    link = None
    with subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) as proc:
        try:
            assert proc.stdout
            for line in proc.stdout:
                if not server.is_alive():
                    raise SystemExit("演示服务已退出。")
                match = re.search(r"https://[a-z0-9-]+\.trycloudflare\.com\b", line)
                if match and link is None:
                    link = match[0]
                    print(
                        f"\n临时演示链接  {link}/\n请保持本窗口开启。按 Control+C 关闭演示。\n",
                        flush=True,
                    )
                elif " ERR " in line or "error" in line.lower():
                    print(line.strip(), flush=True)
            if proc.wait() or not link:
                raise SystemExit("未能维持临时隧道。请检查网络和 cloudflared 配置后重试。")
        finally:
            if proc.poll() is None:
                proc.terminate()
                try:
                    proc.wait(5)
                except subprocess.TimeoutExpired:
                    proc.kill()


def serve(public: bool):
    if public and not shutil.which("cloudflared"):
        raise SystemExit("请先安装 cloudflared")
    os.umask(0o077)
    with tempfile.TemporaryDirectory(prefix="mori-interview-") as storage, socket.socket() as sock:
        configure(storage, public)
        import uvicorn
        from alembic import command
        from alembic.config import Config

        from api.app.config import settings

        cfg = settings()
        if cfg.online or cfg.database_url or cfg.mori_storage != Path(storage) or cfg.ragflow_api_key:
            raise SystemExit("未能创建独立的演示环境。")
        command.upgrade(Config("alembic.ini"), "head")
        sock.bind(("127.0.0.1", 0))
        url = f"http://127.0.0.1:{sock.getsockname()[1]}"
        server = uvicorn.Server(
            uvicorn.Config("api.app.main:app", access_log=False, log_level="warning")
        )
        worker = threading.Thread(target=server.run, kwargs={"sockets": [sock]}, daemon=True)
        worker.start()
        try:
            for _ in range(200):
                if server.started or not worker.is_alive():
                    break
                time.sleep(0.05)
            if not server.started:
                raise SystemExit("演示服务没有成功启动。")
            with build_opener(ProxyHandler({})).open(url + "/api/health", timeout=4) as response:
                if response.status != 200:
                    raise SystemExit("演示服务未就绪。")
            if public:
                tunnel(url, worker)
            else:
                print("仅本机预演  " + url + "/", flush=True)
                while worker.is_alive():
                    worker.join(1)
        finally:
            server.should_exit = True
            worker.join(6)


def stop(_sig, _frame):
    raise KeyboardInterrupt


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--public", action="store_true", help="显式开启临时公网访问")
    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGHUP, stop)
    try:
        serve(parser.parse_args().public)
    except KeyboardInterrupt:
        print("已关闭演示。")
