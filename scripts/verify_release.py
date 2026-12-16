"""Smoke-test our own archive with fresh storage and no model or external services."""

import argparse
import json
import os
import shutil
import socket
import subprocess
import tempfile
import time
import urllib.request
import zipfile
from contextlib import ExitStack
from pathlib import Path

from scripts.package import ARCHIVE, ROOT, audit


def temporary_postgres(temp, cleanup):
    """Use a fresh private Unix socket. No credentials or existing clusters are used."""
    cluster = Path(temp) / "pg"
    socket_dir = Path(temp) / "socket"
    socket_dir.mkdir(mode=0o700)
    subprocess.run(
        [
            "initdb",
            "-D",
            cluster,
            "-U",
            "mori",
            "--encoding=UTF8",
            "--locale=C",
            "--auth-local=trust",
            "--auth-host=reject",
        ],
        check=True,
        stdout=subprocess.DEVNULL,
    )
    options = f"-c listen_addresses='' -c unix_socket_directories='{socket_dir}' -p 55437"
    subprocess.run(
        ["pg_ctl", "-D", cluster, "-l", Path(temp) / "pg.log", "-o", options, "-w", "start"], check=True
    )
    cleanup.callback(subprocess.run, ["pg_ctl", "-D", cluster, "-m", "fast", "-w", "stop"], check=True)
    from urllib.parse import quote

    return "postgresql+psycopg://mori@/postgres?host=" + quote(str(socket_dir)) + "&port=55437"


def check(postgres=False, full=False):
    base = ROOT / ".local"
    base.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=base, prefix="mori-") as temp, ExitStack() as cleanup:
        with zipfile.ZipFile(ARCHIVE) as z:
            for info in z.infolist():
                if not info.filename.startswith("Mori/") or ".." in info.filename:
                    raise ValueError("Unexpected layout")
                audit(z.read(info), info.filename)
                item = z.extract(info, temp)
                os.chmod(item, (info.external_attr >> 16) & 0o777)
        site = Path(temp) / "Mori"
        assert not (site / ".env").exists() and os.access(site / "启动Mori.command", os.X_OK)
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        url = f"http://127.0.0.1:{port}"
        env = {
            k: v
            for k, v in os.environ.items()
            if not k.startswith(
                ("MORI_", "RAGFLOW_", "LLM_", "DATABASE_URL", "PYTHONPATH", "VIRTUAL_ENV")
            )
        }
        env.update(
            LLM_API_KEY="",
            RAGFLOW_API_KEY="",
            DATABASE_URL=temporary_postgres(temp, cleanup) if postgres else "",
            MORI_PORT=str(port),
            MORI_TEST_BASE=url,
            UV_CACHE_DIR=str(ROOT / ".cache/uv"),
            npm_config_cache=str(ROOT / ".cache/npm"),
        )
        if (ROOT / ".cache/browsers").exists():
            env["PLAYWRIGHT_BROWSERS_PATH"] = str(ROOT / ".cache/browsers")

        def run(*args, cwd=site):
            return subprocess.run(args, cwd=cwd, env=env, check=True, timeout=480)

        run("bash", "scripts/setup.sh")
        if shutil.which("docker"):
            run("docker", "compose", "config", "--quiet")
            shutil.copy(site / ".env.example", site / ".env.container")
            run(
                "docker",
                "compose",
                "-f",
                "compose.yaml",
                "-f",
                "compose.configured.yaml",
                "config",
                "--quiet",
            )

        def ready():
            with urllib.request.urlopen(url + "/api/health", timeout=2) as response:
                assert json.load(response) == {"ready": True}

        def start():
            process = subprocess.Popen(["bash", "scripts/serve.sh"], cwd=site, env=env)
            try:
                for _ in range(100):
                    if process.poll() is not None:
                        raise RuntimeError("Service exited")
                    try:
                        ready()
                        break
                    except OSError:
                        time.sleep(0.3)
                else:
                    raise TimeoutError("Startup timed out")
                with urllib.request.urlopen(url + "/api/status", timeout=5) as response:
                    state = json.load(response)
                    assert (
                        state["database"] == ("postgresql" if postgres else "sqlite")
                        and state["model"] is None
                        and state["retrieval"] == "local"
                    )
                return process
            except BaseException:
                if process.poll() is None:
                    process.terminate()
                process.wait(timeout=10)
                raise

        server = start()
        try:
            run(".venv/bin/python", "-m", "alembic", "check")
            run(
                "node_modules/.bin/playwright",
                "test",
                *([] if full else ["replay", "lab", "reliability", "export"]),
                cwd=site / "web",
            )
        except subprocess.CalledProcessError:
            results = site / "artifacts/test-results"
            if results.is_dir():
                dest = ROOT / "artifacts" / ("release-failure-" + site.parent.name)
                shutil.copytree(results, dest)
                print("Local test diagnostics:", dest.name)
            raise
        finally:
            server.terminate()
            server.wait(timeout=20)
        # Make sure migrations and serving work again with a populated database.
        server = start()
        try:
            check_versions = "from sqlalchemy import text; from api.app.db import engine; print(engine.connect().scalar(text('select count(*) from versions')))"
            count = int(
                subprocess.check_output(
                    [".venv/bin/python", "-c", check_versions], cwd=site, env=env, text=True
                )
            )
            assert count >= 7
            print("Release smoke OK, persisted versions after restart:", count)
        finally:
            server.terminate()
            server.wait(timeout=20)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--postgres", action="store_true", help="start a disposable private PostgreSQL cluster"
    )
    parser.add_argument("--full", action="store_true", help="run all UI checks")
    check(**vars(parser.parse_args()))
