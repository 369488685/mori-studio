import hashlib
import secrets
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import HTTPException, Request
from sqlalchemy import (
    JSON,
    ForeignKey,
    Index,
    String,
    Text,
    UniqueConstraint,
    create_engine,
    event,
    select,
    update,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

from .config import settings


def uid():
    return uuid4().hex


def now():
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds")


class Base(DeclarativeBase):
    pass


class Project(Base):
    __tablename__ = "projects"
    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=uid)
    owner: Mapped[str] = mapped_column(String(64), index=True)
    kind: Mapped[str] = mapped_column(String(10), default="app")
    title: Mapped[str] = mapped_column(String(100))
    memory: Mapped[str] = mapped_column(Text, default="")
    current: Mapped[int] = mapped_column(default=0)
    updated: Mapped[str] = mapped_column(String(40), default=now)
    archived: Mapped[bool] = mapped_column(default=False)
    cover: Mapped[str] = mapped_column(String(32), default="abstract")

    def as_dict(self):
        return {
            k: getattr(self, k)
            for k in ("id", "kind", "title", "current", "updated", "cover", "archived")
        }


class Version(Base):
    __tablename__ = "versions"
    __table_args__ = (UniqueConstraint("project_id", "n"),)
    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=uid)
    project_id: Mapped[str] = mapped_column(ForeignKey("projects.id"), index=True)
    n: Mapped[int]
    message: Mapped[str] = mapped_column(Text)
    summary: Mapped[str] = mapped_column(Text)
    origin: Mapped[str] = mapped_column(String(60))
    created: Mapped[str] = mapped_column(String(40), default=now)
    payload: Mapped[dict] = mapped_column(JSON)
    steps: Mapped[list] = mapped_column(JSON, default=list)

    def meta(self):
        return {k: getattr(self, k) for k in ("n", "message", "summary", "origin", "created", "steps")}


class Knowledge(Base):
    __tablename__ = "knowledge"
    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=uid)
    project_id: Mapped[str] = mapped_column(ForeignKey("projects.id"), index=True)
    name: Mapped[str] = mapped_column(String(150))
    body: Mapped[str] = mapped_column(Text)


class Run(Base):
    __tablename__ = "runs"
    __table_args__ = (Index("ix_project_run_created", "project_id", "created"),)
    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=uid)
    project_id: Mapped[str] = mapped_column(ForeignKey("projects.id"), index=True)
    prompt: Mapped[str] = mapped_column(Text)
    model: Mapped[bool]
    status: Mapped[str] = mapped_column(String(18), default="running")
    context: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    error: Mapped[str] = mapped_column(Text, default="")
    created: Mapped[str] = mapped_column(String(40), default=now)


engine = create_engine(settings().db_url, pool_pre_ping=True)
if engine.dialect.name == "sqlite":

    @event.listens_for(engine, "connect")
    def pragmas(conn, _):
        conn.execute("pragma foreign_keys=ON")
        conn.execute("pragma busy_timeout=10000")


def database():
    with Session(engine, expire_on_commit=False) as db:
        yield db


def owner(req: Request):
    return req.state.owner


def identify(req: Request):
    raw = req.cookies.get("mori_id")
    if not raw or len(raw) != 64 or not raw.isalnum():
        raw = secrets.token_hex(32)
        req.state.new_cookie = raw
    req.state.owner = hashlib.sha256(raw.encode()).hexdigest()


def project(db: Session, pid: str, who: str, kind: str | None = None):
    p = db.get(Project, pid)
    if not p or not secrets.compare_digest(p.owner, who) or (kind and kind != p.kind):
        raise HTTPException(404, "没有找到这个作品，请用创建它的浏览器打开。")
    return p


def version(db, p, n=None):
    v = db.scalar(select(Version).filter_by(project_id=p.id, n=p.current if n is None else n))
    if not v:
        raise HTTPException(404, "版本不存在")
    return v


def save(db, p, base, payload, message, summary, origin, steps=None):
    """Immutable snapshots and a conditional UPDATE protect edits in other tabs."""
    bump = (
        update(Project)
        .where(Project.id == p.id, Project.current == base)
        .values(current=base + 1, updated=now())
    )
    if p.kind == "world":
        story = payload.get("story") if payload.get("mode") == "story" else None
        cover = "set-" + story["scenes"][0]["place"] if story else "island"
        bump = bump.values(cover=cover)
    if db.execute(bump.returning(Project.id)).scalar_one_or_none() is None:
        db.rollback()
        raise HTTPException(409, "另一个窗口已经保存了新版本，请刷新后再修改。")
    v = Version(
        project_id=p.id,
        n=base + 1,
        message=message,
        summary=summary,
        origin=origin,
        payload=payload,
        steps=steps or [],
    )
    db.add(v)
    db.commit()
    return v


class Share(Base):
    __tablename__ = "shares"
    token: Mapped[str] = mapped_column(
        String(64), primary_key=True, default=lambda: secrets.token_hex(24)
    )
    project_id: Mapped[str] = mapped_column(ForeignKey("projects.id"), unique=True)
    version: Mapped[int]
    title: Mapped[str] = mapped_column(String(100))


class DailyRequests(Base):
    """Global outbound model attempts, without prompts or response text."""

    __tablename__ = "daily_requests"
    day: Mapped[str] = mapped_column(String(10), primary_key=True)
    count: Mapped[int]
