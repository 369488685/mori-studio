import asyncio
import re

from fastapi import APIRouter, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from .creation import KITS, cover
from .db import (
    Knowledge,
    Run,
    engine,
    project,
    settings,
    version,
)
from .dependencies import DB, Who, rate
from .jobs import Job, Task, active, find_run, progress, stream_response, subscribe
from .llm import usage
from .story import StoryPrompt, draft_story
from .world import Interpret, interpret

router = APIRouter(tags=["生成任务与法则解读"])


def budget(db, who, cloud):
    rate((who, "run"), 20, 60)
    if not cloud:
        return
    config = settings()
    if not config.online:
        raise HTTPException(422, "尚未配置模型。请使用本地创作。")
    rate("global_cloud", 16, 60)
    if not config.mori_request_daily_limit and not config.mori_model_daily_limit:
        return
    stats = usage(db)
    if stats["request_limit"] and stats["requests"] >= stats["request_limit"]:
        raise HTTPException(429, "今天的模型请求已到上限。可以继续使用本地创作。")
    if stats["task_limit"] and stats["tasks"] >= stats["task_limit"]:
        raise HTTPException(429, "今天的模型任务已到上限。可以继续使用本地创作。")


@router.post("/api/projects/{pid}/interpret")
async def translate(pid: str, req: Interpret, db: DB, who: Who):
    p = project(db, pid, who, "world")
    if not any(
        t["id"] == req.target and t["kind"] in ("momo", "doodle")
        for t in version(db, p).payload["things"]
    ):
        raise HTTPException(422, "请先选择岛上的伙伴。")
    budget(db, who, req.cloud)
    if req.cloud:
        run = Run(project_id=p.id, prompt="解读小岛规则", model=True)
        db.add(run)
        db.commit()
    try:
        res = await interpret(req)
        if req.cloud:
            run.status = "done"
        return res
    finally:
        if req.cloud:
            if run.status != "done":
                run.status = "failed"
            db.commit()


@router.post("/api/projects/{pid}/story")
async def author(pid: str, req: StoryPrompt, db: DB, who: Who):
    p = project(db, pid, who, "world")
    budget(db, who, True)
    record = Run(project_id=p.id, prompt="编排故事草稿", model=True)
    db.add(record)
    db.commit()
    try:
        outline = await draft_story(req)
        record.status = "done"
        return outline
    finally:
        if record.status != "done":
            record.status = "failed"
        db.commit()


@router.post("/api/projects/{pid}/run")
async def run(pid: str, info: Task, who: Who, request: Request):
    if pid in active:
        raise HTTPException(409, "已有一个任务在运行")
    with Session(engine, expire_on_commit=False) as db:
        p = project(db, pid, who, "app")
        if p.current != info.base:
            raise HTTPException(409, "已经有新版本，请刷新后再试。")
        budget(db, who, info.cloud)
        prev = version(db, p).payload if p.current else None
        kind = (
            p.cover if p.current else (info.template if info.template in KITS else cover(info.prompt))
        )
        if not info.cloud and re.search(
            r"(?<![0-9])2048\s*(?:小游戏|游戏|棋盘|$)", info.prompt.strip()
        ):
            raise HTTPException(422, "2048 需要 Agent 生成，请在「生成方式」中选择已配置的模型。")
        if not info.cloud and kind not in KITS and not info.only_plan:
            raise HTTPException(
                422,
                "本地创作支持咖啡点单、收支账本、任务清单、专注计时、插画作品集、接星星和数据看板。其他需求请切换模型。",
            )
        docs = (
            [(d.name, d.body) for d in db.scalars(select(Knowledge).filter_by(project_id=pid))]
            if info.include_docs
            else []
        )
        record = Run(
            project_id=pid,
            prompt=info.prompt,
            model=info.cloud,
            context={"task": info.model_dump(exclude={"base"}), "base": info.base},
        )
        db.add(record)
        db.commit()
        rid = record.id
    job = Job(pid, rid)
    active[pid] = job
    job.task = asyncio.create_task(job.work(info, who, kind, p.memory, docs, prev))
    if settings().mori_buffer_runs and request.headers.get("prefer") == "respond-async":
        return progress(rid)
    return stream_response(job.events())


@router.get("/api/projects/{pid}/runs/{rid}")
async def follow(pid: str, rid: str, who: Who, request: Request):
    with Session(engine, expire_on_commit=False) as db:
        project(db, pid, who, "app")
        snapshot = settings().mori_buffer_runs and request.headers.get("prefer") == "respond-async"
        return subscribe(db, pid, rid, snapshot=snapshot)


@router.post("/api/projects/{pid}/runs/{rid}/cancel")
async def cancel(pid: str, rid: str, who: Who, db: DB):
    project(db, pid, who, "app")
    job = active.get(pid)
    if job and job.id == rid:
        job.cancel()
        return {"stopping": True}
    find_run(db, pid, rid)
    return {"stopping": False}


@router.delete("/api/projects/{pid}/runs/{rid}")
async def dismiss(pid: str, rid: str, who: Who, db: DB):
    project(db, pid, who, "app")
    if active.get(pid) and active[pid].id == rid:
        raise HTTPException(409, "任务仍在运行，请先停止。")
    row = find_run(db, pid, rid)
    row.status = "dismissed"
    db.commit()
    return {"dismissed": True}
