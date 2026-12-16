"""Run a self-contained E2E server with a disposable database and no cloud access."""

import os
import shutil
from tempfile import TemporaryDirectory

import uvicorn
from alembic import command
from alembic.config import Config

if __name__ == "__main__":
    with TemporaryDirectory(prefix="mori-e2e-") as directory:
        os.environ.update(
            DATABASE_URL="",
            MORI_STORAGE=directory,
            MORI_WEB=shutil.copytree(".local/test-dist", os.path.join(directory, "web")),
            LLM_API_KEY="",
            RAGFLOW_API_KEY="",
            MORI_COOKIE_SECURE="false",
        )
        command.upgrade(Config("alembic.ini"), "head")
        uvicorn.run("api.app.main:app", host="127.0.0.1", port=8131, access_log=False)
