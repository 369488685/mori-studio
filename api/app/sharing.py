from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import (
    Project,
    Share,
    project,
    save,
    version,
)
from .dependencies import DB, Who, rate

router = APIRouter(tags=["版本分享与再创作"])


def share_status(db: Session, pid: str):
    item = db.scalar(select(Share).filter_by(project_id=pid))
    return {"token": item.token, "n": item.version, "title": item.title} if item else None


@router.get("/api/projects/{pid}/share")
def shared(pid: str, db: DB, who: Who):
    project(db, pid, who)
    return share_status(db, pid)


class Publish(BaseModel):
    n: int = Field(gt=0)


@router.post("/api/projects/{pid}/share")
def publish(pid: str, body: Publish, db: DB, who: Who):
    p = project(db, pid, who)
    version(db, p, body.n)
    from sqlalchemy import delete

    db.execute(delete(Share).where(Share.project_id == pid))
    db.add(Share(project_id=pid, version=body.n, title=p.title))
    db.commit()
    return share_status(db, pid)


@router.delete("/api/projects/{pid}/share")
def revoke(pid: str, db: DB, who: Who):
    project(db, pid, who)
    from sqlalchemy import delete

    db.execute(delete(Share).where(Share.project_id == pid))
    db.commit()
    return {"revoked": True}


def public_version(db, token):
    item = db.get(Share, token)
    if not item:
        raise HTTPException(404, "链接已失效，请联系作品主人。")
    p = db.get(Project, item.project_id)
    return item, p, version(db, p, item.version)


@router.get("/api/view/{token}")
def published(token: str, db: DB):
    item, p, v = public_version(db, token)
    payload = (
        v.payload
        if p.kind == "world"
        else {k: v.payload[k] for k in ("js", "css", "pricing", "initial", "images") if k in v.payload}
    )
    return {"kind": p.kind, "n": v.n, "title": item.title, "payload": payload}


@router.post("/api/view/{token}/copy")
def remix(token: str, db: DB, who: Who):
    rate((who, "project"), 60, 600)
    item, p, v = public_version(db, token)
    new = Project(title=item.title[:50] + " · 再创作", cover=p.cover, kind=p.kind, owner=who)
    db.add(new)
    db.flush()
    save(db, new, 0, v.payload, "从分享作品开始", "这是你的独立副本。", "copy")
    return new.as_dict()
