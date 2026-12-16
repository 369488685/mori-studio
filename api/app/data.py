from fastapi import APIRouter

from .db import (
    project,
    settings,
    version,
)
from .dependencies import DB, Who, rate
from .runtime.store import Basket, Constraint, Data, Pricing, RowChange, access, quote, records

router = APIRouter(tags=["应用数据"])


def app_db(p):
    return settings().mori_storage / (p.id + ".sqlite3")


@router.get("/api/projects/{pid}/data")
def get_state(pid: str, db: DB, who: Who):
    p = project(db, pid, who, "app")
    return access(app_db(p), version(db, p).payload["initial"])


@router.put("/api/projects/{pid}/data")
def write_state(pid: str, body: Data, db: DB, who: Who):
    p = project(db, pid, who, "app")
    rate((who, "state"), 250, 60)
    cfg = version(db, p).payload
    return access(
        app_db(p),
        cfg["initial"],
        body,
        [Constraint.model_validate(r) for r in cfg.get("constraints", [])],
    )


@router.get("/api/projects/{pid}/records/{name}")
def list_records(pid: str, name: str, db: DB, who: Who):
    p = project(db, pid, who, "app")
    return records(app_db(p), version(db, p).payload, name)


@router.post("/api/projects/{pid}/records/{name}")
def append_record(pid: str, name: str, body: RowChange, db: DB, who: Who):
    p = project(db, pid, who, "app")
    rate((who, "state"), 250, 60)
    return records(app_db(p), version(db, p).payload, name, body=body)


@router.put("/api/projects/{pid}/records/{name}/{index}")
def replace_record(pid: str, name: str, index: int, body: RowChange, db: DB, who: Who):
    p = project(db, pid, who, "app")
    rate((who, "state"), 250, 60)
    return records(app_db(p), version(db, p).payload, name, index=index, body=body)


@router.delete("/api/projects/{pid}/records/{name}/{index}")
def remove_record(pid: str, name: str, index: int, revision: int, db: DB, who: Who):
    p = project(db, pid, who, "app")
    rate((who, "state"), 250, 60)
    return records(app_db(p), version(db, p).payload, name, index=index, remove=revision)


@router.post("/api/projects/{pid}/quote")
def compute_price(pid: str, body: Basket, db: DB, who: Who):
    p = project(db, pid, who, "app")
    return quote(body, Pricing.model_validate(version(db, p).payload["pricing"]))
