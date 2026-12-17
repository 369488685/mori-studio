import asyncio
import json

import httpx
import pytest
from sqlalchemy.orm import Session

from api.app import llm
from api.app.config import settings
from api.app.db import engine


@pytest.fixture
def synthetic(monkeypatch):
    cfg = settings()
    monkeypatch.setattr(cfg, "llm_base_url", "https://model.invalid/v1")
    monkeypatch.setattr(cfg, "llm_api_key", "synthetic-for-local-tests")
    monkeypatch.setattr(cfg, "mori_request_daily_limit", 2)
    return cfg


@pytest.mark.asyncio
async def test_request_budget_limits_model_attempts_and_releases_slots(synthetic, monkeypatch):
    count = 0

    async def mock(*a, **k):
        nonlocal count
        count += 1
        if count == 1:
            raise llm.ModelError("interrupted")
        return {"ok": True}

    monkeypatch.setattr(llm, "ask_provider", mock)
    with pytest.raises(llm.ModelError, match="interrupted"):
        await llm.ask("x", "y")
    assert (await llm.ask("x", "y"))["ok"]
    with pytest.raises(llm.ModelError, match="上限"):
        await llm.ask("x", "y")
    with Session(engine) as db:
        assert llm.usage(db)["requests"] == 2
    assert count == 2


@pytest.mark.asyncio
async def test_interrupted_stream_gets_one_budgeted_retry(synthetic, monkeypatch):
    requests = 0

    def respond(_):
        nonlocal requests
        requests += 1
        if requests == 1:
            return httpx.Response(
                200,
                headers={"content-type": "text/event-stream"},
                text='data: {"error":{"code":"upstream_interrupted"}}\n\n',
            )
        return httpx.Response(200, json={"choices": [{"message": {"content": '{"ok":true}'}}]})

    factory = httpx.AsyncClient
    monkeypatch.setattr(
        httpx, "AsyncClient", lambda **kwargs: factory(transport=httpx.MockTransport(respond), **kwargs)
    )
    monkeypatch.setattr(synthetic, "llm_protocol", "chat")
    assert await llm.ask("测试", "测试") == {"ok": True}
    assert requests == 2
    with Session(engine) as db:
        assert llm.usage(db)["requests"] == 2


@pytest.mark.asyncio
async def test_simultaneous_model_attempts(synthetic, monkeypatch):
    from threading import BoundedSemaphore

    monkeypatch.setattr(llm, "slots", BoundedSemaphore(1))
    pending = asyncio.Event()

    async def wait(*a, **k):
        pending.set()
        await asyncio.Event().wait()

    monkeypatch.setattr(llm, "ask_provider", wait)
    task = asyncio.create_task(llm.ask("a", "b"))
    await asyncio.wait_for(pending.wait(), 2)
    with pytest.raises(llm.ModelError, match="在忙"):
        await llm.ask("a", "b")
    task.cancel()
    with pytest.raises(asyncio.CancelledError):
        await task
    with Session(engine) as db:
        assert llm.usage(db)["requests"] == 1
    assert llm.slots.acquire(blocking=False)
    llm.slots.release()


@pytest.mark.asyncio
async def test_stage_deadline_releases_model_slot(synthetic, monkeypatch):
    async def stalled(*args, **kwargs):
        await asyncio.Event().wait()

    monkeypatch.setattr(llm, "ask_provider", stalled)
    with pytest.raises(llm.ModelError, match="这一阶段"):
        await llm.ask("设计", "测试", timeout=0.01)

    async def provider(*args, **kwargs):
        return {"ok": True}

    monkeypatch.setattr(llm, "ask_provider", provider)
    assert await llm.ask("修复", "测试") == {"ok": True}


@pytest.mark.asyncio
@pytest.mark.parametrize("protocol", ["chat", "responses"])
@pytest.mark.parametrize("stream", [True, False])
async def test_model_protocols_use_isolated_transports(synthetic, monkeypatch, protocol, stream):
    monkeypatch.setattr(synthetic, "llm_protocol", protocol)
    responses = protocol == "responses"

    def fake(req):
        assert req.url.path == ("/v1/responses" if responses else "/v1/chat/completions")
        body = json.loads(req.content)
        assert (body["input"] if responses else body["messages"][1]["content"]) == "虚构测试"
        text = '{"state":"完成"}'
        if stream:
            chunks = [
                {"type": "response.output_text.delta", "delta": v}
                if responses
                else {"choices": [{"delta": {"content": v}}]}
                for v in (text[:4], text[4:])
            ]
            s = "".join("data: " + json.dumps(c) + "\n\n" for c in chunks)
            return httpx.Response(
                200, headers={"content-type": "text/event-stream"}, text=s + "data: [DONE]\n\n"
            )
        obj = (
            {"output": [{"content": [{"text": text}]}]}
            if responses
            else {"choices": [{"message": {"content": text}}]}
        )
        return httpx.Response(200, json=obj)

    factory = httpx.AsyncClient
    monkeypatch.setattr(
        httpx, "AsyncClient", lambda **kwargs: factory(transport=httpx.MockTransport(fake), **kwargs)
    )
    assert await llm.ask("只输出JSON", "虚构测试") == {"state": "完成"}


def test_status_includes_counts_only(client, synthetic):
    state = client.get("/api/status")
    assert synthetic.llm_api_key not in state.text and synthetic.llm_base_url not in state.text
    assert state.json()["usage"]["request_limit"] == 2


@pytest.mark.asyncio
async def test_model_requests_continue_when_daily_limit_is_disabled(synthetic, monkeypatch):
    from api.app.db import DailyRequests, now

    monkeypatch.setattr(synthetic, "mori_request_daily_limit", 0)
    with Session(engine) as db:
        db.add(DailyRequests(day=now()[:10], count=60))
        db.commit()

    async def provider(*args, **kwargs):
        return {"ok": True}

    monkeypatch.setattr(llm, "ask_provider", provider)
    assert await llm.ask("测试", "测试") == {"ok": True}
    with Session(engine) as db:
        assert llm.usage(db)["requests"] == 61
