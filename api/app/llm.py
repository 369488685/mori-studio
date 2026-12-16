import json
import re
from threading import BoundedSemaphore

import httpx
from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from sqlalchemy.orm import Session

from .config import settings
from .db import DailyRequests, Run, engine, now


class ModelError(Exception):
    pass


slots = BoundedSemaphore(settings().mori_model_concurrency)


def usage(db: Session):
    today = now()[:10]
    amount = db.get(DailyRequests, today)
    return {
        "tasks": db.scalar(select(func.count(Run.id)).where(Run.model.is_(True), Run.created >= today)),
        "requests": amount.count if amount else 0,
        "task_limit": settings().mori_model_daily_limit,
        "request_limit": settings().mori_request_daily_limit,
    }


def reserve():
    # Reserve before sending. Even cancelled or interrupted requests can incur a charge.
    limit = settings().mori_request_daily_limit
    insert = sqlite_insert if engine.dialect.name == "sqlite" else pg_insert
    query = (
        insert(DailyRequests)
        .values(day=now()[:10], count=1)
        .on_conflict_do_update(
            index_elements=[DailyRequests.day],
            set_={"count": DailyRequests.count + 1},
            where=DailyRequests.count < limit if limit else None,
        )
    )
    with engine.begin() as conn:
        # PostgreSQL's driver can report an unknown rowcount for this upsert.
        if conn.execute(query.returning(DailyRequests.count)).scalar_one_or_none() is None:
            raise ModelError("今天的模型请求已到上限。请使用本地创作。")


async def ask(system: str, user: str, *, limit=5500, progress=None) -> dict:
    if not settings().online:
        raise ModelError("没有配置模型，请使用本地创作。")
    if not slots.acquire(blocking=False):
        raise ModelError("模型在忙，请稍后重试。")
    try:
        reserve()
        return await ask_provider(system, user, limit=limit, progress=progress)
    finally:
        slots.release()


async def ask_provider(system: str, user: str, *, limit=5500, progress=None) -> dict:
    s = settings()
    base = s.llm_base_url.strip().rstrip("/")
    responses = s.llm_protocol == "responses"
    params = {"model": s.llm_model, "stream": True}
    if responses:
        params.update(instructions=system, input=user, max_output_tokens=limit)
    else:
        params.update(
            messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
            max_tokens=limit,
        )
    url = base + ("/responses" if responses else "/chat/completions")
    text = ""
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(125, connect=12), trust_env=False) as c:
            async with c.stream(
                "POST", url, json=params, headers={"Authorization": "Bearer " + s.llm_api_key}
            ) as r:
                if r.status_code >= 400:
                    raise ModelError(
                        "模型服务暂时不可用（HTTP %d）。可切换本地创作或稍后重试。" % r.status_code
                    )
                if "event-stream" in r.headers.get("content-type", ""):
                    report = 0
                    async for line in r.aiter_lines():
                        if not line.startswith("data:"):
                            continue
                        raw = line[5:].strip()
                        if raw == "[DONE]":
                            break
                        if not raw:
                            continue
                        chunk = json.loads(raw)
                        if chunk.get("error") or chunk.get("type") in ("error", "response.failed"):
                            raise ModelError("模型提前中断了生成。请稍后重试。")
                        if responses:
                            if chunk.get("type") == "response.output_text.delta":
                                text += chunk.get("delta", "")
                        else:
                            for choice in chunk.get("choices") or []:
                                text += choice.get("delta", {}).get("content") or ""
                        if len(text) > 100000:
                            raise ModelError("生成内容过长，请缩小需求范围。")
                        if progress and len(text) - report >= 220:
                            report = len(text)
                            progress(report)
                else:
                    data = json.loads(await r.aread())
                    if responses:
                        text = "".join(
                            a.get("text", "") for o in data["output"] for a in o.get("content", [])
                        )
                    else:
                        text = data["choices"][0]["message"]["content"]
        text = re.sub(r"^\s*```(?:json)?\s*|\s*```\s*$", "", text)
        start = text.find("{")
        obj = json.JSONDecoder().raw_decode(text[start:])[0]
        if not isinstance(obj, dict):
            raise ValueError
        return obj
    except httpx.TimeoutException:
        raise ModelError("模型响应超时。原版本已保留，可以缩小需求范围后重试。") from None
    except httpx.HTTPError:
        raise ModelError("模型连接失败，请检查网络或切换到本地创作。") from None
    except (ValueError, TypeError, KeyError, IndexError, AttributeError):
        raise ModelError("模型没有返回完整的结构化结果，请重试。") from None
