"""Never touch a developer's database, uploaded files or model while testing."""

import os
import tempfile

import pytest
from fastapi.testclient import TestClient

storage = tempfile.TemporaryDirectory(prefix="mori-unit-")
os.environ.update(
    MORI_STORAGE=storage.name,
    DATABASE_URL="",
    MORI_COOKIE_SECURE="false",
    LLM_API_KEY="",
    LLM_BASE_URL="",
    RAGFLOW_API_KEY="",
    RAGFLOW_BASE_URL="",
    RAGFLOW_DATASET_IDS="",
)
from api.app.db import Base, engine
from api.app.dependencies import rates
from api.app.main import app


@pytest.fixture(autouse=True)
def fresh():
    Base.metadata.create_all(engine)
    rates.clear()
    yield
    Base.metadata.drop_all(engine)


@pytest.fixture
def client():
    with TestClient(app) as c:
        c.get("/api/status")
        yield c
