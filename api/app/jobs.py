"""SSE subscriptions are disposable. Each build is owned by the app process.

For the single-worker demo the live journal stays in memory. Outcomes and plans
are durable, and a service restart is surfaced as an interrupted run. Never
resubmit a paid model call just because a browser lost its connection.
"""

import asyncio
import json
import logging
from typing import Annotated

from fastapi import HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from . import agent
from .creation import CompileError
from .db import Project, Run, engine, project, save, settings
from .llm import ModelError

logger = logging.getLogger("mori.jobs")


class Task(BaseModel):
    base: int = Field(ge=0)
    prompt: str = Field(min_length=1, max_length=5000)
    cloud: bool = False
    only_plan: bool = False
    approved: list[Annotated[str, Field(min_length=1, max_length=300)]] = Field(
        default_factory=list, max_length=6
    )
    template: str = Field(max_length=30, default="")
    include_docs: bool = True
    team: bool = False
    research: bool = False


def encode(signal):
    return "data: " + json.dumps(signal, ensure_ascii=False) + "\n\n"


def packet(kind, **body):
    return encode({"type": kind, **body})


def stream_response(iterator):
    if settings().mori_buffer_runs:
        # Quick Tunnels do not support SSE. Keep the same event records, but
        # deliver a single ordinary text body once the local build is complete.
        async def batch():
            yield "".join([entry async for entry in iterator])

        return StreamingResponse(batch(), media_type="text/plain")
    return StreamingResponse(
        iterator, media_type="text/event-stream", headers={"X-Accel-Buffering": "no"}
    )


class Job:
    def __init__(self, pid: str, rid: str):
        self.pid = pid
        self.id = rid
        self.steps = {}
        self.changed = asyncio.Event()
        self.done = None
        self.task = None
        self.stop = False

    def emit(self, key, title, detail, done=False):
        self.steps[key] = {"key": key, "title": title, "detail": detail, "done": done}
        self.changed.set()
        self.changed = asyncio.Event()

    async def events(self):
        yield packet("start", id=self.id)
        known = {}
        while True:
            change = self.changed
            current = dict(self.steps)
            outcome = self.done
            for key, step in current.items():
                if known.get(key) != step:
                    yield packet("step", **step)
            known = current
            if outcome:
                yield encode(outcome)
                return
            try:
                await asyncio.wait_for(change.wait(), 12)
            except TimeoutError:
                yield ": keepalive\n\n"

    def cancel(self):
        self.stop = True
        if self.task and not self.task.done() and self.steps:
            self.task.cancel()

    async def work(self, info: Task, who: str, kind: str, memory: str, docs: list, prev):
        status = "failed"
        failure = ""
        outcome = {}
        try:
            if self.stop:
                raise asyncio.CancelledError
            result = await asyncio.wait_for(
                agent.graph.ainvoke(
                    {
                        **info.model_dump(),
                        "kind": kind,
                        "prev": prev,
                        "memory": memory,
                        "docs": docs,
                        "emit": self.emit,
                    }
                ),
                # Individual model stages have their own deadlines. Keep a
                # separate watchdog for the entire job, including non-model work.
                timeout=1800 if info.cloud else 60,
            )
            if self.stop:
                raise asyncio.CancelledError
            refs = [{"name": r["name"], "place": r["place"]} for r in result["refs"]]
            if info.only_plan:
                outcome = {"plan": result["plan"], "refs": refs}
                status = "plan"
            else:
                art = result["output"]
                with Session(engine, expire_on_commit=False) as db:
                    target = project(db, self.pid, who)
                    if not info.base:
                        target.title = art["name"][:60]
                        target.cover = kind
                    v = save(
                        db,
                        target,
                        info.base,
                        art,
                        info.prompt,
                        art["summary"],
                        settings().llm_model if info.cloud else "local",
                        list(self.steps.values()) + [{"key": "sources", "refs": refs}],
                    )
                    outcome = {"n": v.n}
                    status = "done"
        except asyncio.CancelledError:
            status = "cancelled"
            failure = "已停止。修改需求后可再试。"
        except (ModelError, CompileError) as e:
            failure = str(e)
        except HTTPException as e:
            failure = str(e.detail)
        except TimeoutError:
            failure = "构建已达到最长等待时间。已有版本已保留，可以稍后重试。"
        except Exception as e:
            logger.warning("Run %s failed: %s", self.id, type(e).__name__)
            failure = "构建失败。未覆盖上个版本，可以重试。"
        finally:
            try:
                with Session(engine) as db:
                    row = db.get(Run, self.id)
                    if row:
                        row.status = status
                        row.error = failure
                        row.context = {
                            **(row.context or {}),
                            "steps": list(self.steps.values()),
                            "outcome": outcome,
                        }
                        db.commit()
            except Exception as exc:
                logger.warning("Run journal save failed: %s", type(exc).__name__)
            self.done = (
                {"type": "error", "message": failure} if failure else {"type": status, **outcome}
            )
            self.changed.set()
            active.pop(self.pid, None)


active: dict[str, Job] = {}


def pending(db: Session, p: Project):
    if p.kind != "app":
        return None
    row = db.scalar(select(Run).filter_by(project_id=p.id).order_by(Run.created.desc()).limit(1))
    if not row or not row.context or row.status in ("done", "dismissed"):
        return None
    ctx = row.context
    if ctx["base"] != p.current:
        return None
    phase = row.status
    error = row.error
    if phase == "running" and (p.id not in active or active[p.id].id != row.id):
        phase = "failed"
        error = "服务重启中断了上次生成。请核对版本后手动重试。"
    return {"id": row.id, "status": phase, "error": error, **ctx}


def find_run(db, pid, rid):
    row = db.get(Run, rid)
    if not row or row.project_id != pid:
        raise HTTPException(404, "没有找到这个任务。")
    return row


def subscribe(db, pid, rid, *, snapshot=False):
    current = active.get(pid)
    if current and current.id == rid:
        if snapshot:
            return progress(rid, current.steps.values(), current.done)
        return stream_response(current.events())
    row = find_run(db, pid, rid)
    ctx = row.context or {}
    steps = ctx.get("steps", [])
    if row.status in ("plan", "done"):
        result = {"type": row.status, **ctx.get("outcome", {})}
    else:
        result = {"type": "error", "message": row.error or "任务已中断，请刷新版本。"}
    if snapshot:
        return progress(rid, steps, result)

    async def replay():
        yield packet("start", id=rid)
        for step in steps:
            yield packet("step", **step)
        yield encode(result)

    return stream_response(replay())


def progress(rid, steps=(), result=None):
    signals = [{"type": "start", "id": rid}]
    signals.extend({"type": "step", **step} for step in steps)
    if result:
        signals.append(result)
    return {"id": rid, "signals": signals}
