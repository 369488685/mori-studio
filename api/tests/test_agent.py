import asyncio
import json

import pytest

from api.app import agent
from api.app.creation import local_kit
from api.app.db import Project, Run, Session, engine
from api.app.jobs import Job, Task, active
from api.app.llm import ModelError


@pytest.mark.asyncio
async def test_repair_and_peer_review(monkeypatch):
    seen = []

    async def fake(instruction, body, **kw):
        seen.append(instruction)
        if instruction == agent.DESIGN:
            return {"name": "已有项目", "steps": ["保留购物车", "按钮验收"]}
        if instruction == agent.ANALYST:
            return {"items": ["[1] 拿铁 25 元", "[9] 无关摘录"]}
        if instruction == agent.ARCHITECT:
            return {"items": ["保留字段 cart"]}
        if instruction == agent.BUILD:
            assert json.loads(body)["engineering_notes"] == ["保留字段 cart"]
            return {
                **local_kit("coffee", "咖啡点单", None, []).model_dump(),
                "jsx": "function App(){return <p> }",
            }
        if instruction.endswith(agent.REPAIR):
            context = json.loads(body)
            assert context["validation_error"]
            assert context["failed_attempt"]["initial"]["cart"] == {}
            return {"jsx": local_kit("coffee", "咖啡点单", None, []).jsx}
        if instruction == agent.REVIEW:
            return {"items": ["复核重复点击和清空购物车"]}
        raise AssertionError

    monkeypatch.setattr(agent, "ask", fake)
    steps = []
    start = Task(base=0, prompt="咖啡店", team=True, cloud=True, research=True).model_dump()
    result = await agent.graph.ainvoke(
        {
            **start,
            "kind": "coffee",
            "prev": None,
            "memory": "使用中文",
            "emit": lambda *s: steps.append(s),
            "docs": [("定价.txt", "拿铁25元")],
        }
    )
    assert seen == [
        agent.ANALYST,
        agent.DESIGN,
        agent.ARCHITECT,
        agent.BUILD,
        agent.BUILD + "\n" + agent.REPAIR,
        agent.REVIEW,
    ]
    assert result["insights"] == ["[1] 拿铁 25 元"]
    assert result["attempt"] == 2
    assert any(s[0] == "repair" and s[-1] is True for s in steps)
    assert result["output"]["initial"]["cart"] == {}


@pytest.mark.asyncio
async def test_one_attempt_budget_for_exhausted_build(monkeypatch):
    attempts = []

    async def fake(*args, **kw):
        attempts.append(1)
        raise ModelError("模型服务暂时不可用")

    monkeypatch.setattr(agent, "ask", fake)
    start = Task(base=0, prompt="咖啡", cloud=True, approved=["已同意"]).model_dump()
    with pytest.raises(ModelError):
        await agent.graph.ainvoke(
            {**start, "kind": "coffee", "prev": None, "memory": "", "emit": lambda *s: None, "docs": []}
        )
    assert len(attempts) == 1


@pytest.mark.asyncio
async def test_subscriber_reconnect_and_abort(monkeypatch):
    release = asyncio.Event()
    entered = asyncio.Event()

    async def slow(instruction, *args, **kw):
        entered.set()
        await release.wait()
        return {"steps": ["先停一下"]}

    monkeypatch.setattr(agent, "ask", slow)
    with Session(engine, expire_on_commit=False) as db:
        p = Project(owner="guest", kind="app", title="测试")
        db.add(p)
        db.flush()
        run = Run(project_id=p.id, prompt="咖啡店", model=True)
        db.add(run)
        db.commit()
    job = Job(p.id, run.id)
    active[p.id] = job
    job.task = asyncio.create_task(
        job.work(Task(base=0, prompt=run.prompt, cloud=True), "guest", "coffee", "", [], None)
    )
    first = job.events()
    assert "start" in await anext(first)
    await asyncio.wait_for(entered.wait(), 3)
    await first.aclose()
    assert not job.task.done()
    second = job.events()
    assert run.id in await anext(second)
    assert "research" in await anext(second)
    job.cancel()
    await asyncio.wait_for(job.task, 3)
    assert "已停止" in "".join([s async for s in second])
    with Session(engine) as db:
        assert db.get(Run, run.id).status == "cancelled"
        assert db.get(Project, p.id).current == 0
    assert not active
