import json

import pytest
from fastapi.testclient import TestClient

from api.app import agent
from api.app.config import settings
from api.app.creation import KITS
from api.app.jobs import active
from api.app.llm import ModelOutputError
from api.app.main import app


def create(c, kind="app", **kw):
    r = c.post("/api/projects", json=dict(kind=kind, **kw))
    assert r.status_code == 200
    return "/api/projects/" + r.json()["id"]


def packets(r):
    assert r.status_code == 200, r.text[:250]
    return [json.loads(line[6:]) for line in r.text.splitlines() if line.startswith("data: ")]


def run(c, p, base=0, prompt="咖啡店点单", **kw):
    events = packets(c.post(p + "/run", json=dict(base=base, prompt=prompt, **kw)))
    assert events[0]["type"] == "start"
    return events


def test_visitor_projects(client):
    p = create(client)
    assert len(client.get("/api/projects").json()) == 1
    with TestClient(app) as other:
        assert other.get("/api/projects").json() == []
        assert other.get(p).status_code == 404
        assert other.patch(p, json={"title": "其他"}).status_code == 404
        assert other.post(p + "/copy").status_code == 404
        assert other.get(p + "/data").status_code == 404
    assert client.patch(p, json={"title": " "}).status_code == 422
    client.patch(p, json={"title": "我的测试", "memory": "用中文", "archived": True})
    assert client.get(p).json()["memory"] == "用中文"
    assert client.get("/api/projects").json()[0]["archived"]


@pytest.mark.parametrize("kind", list(KITS))
def test_local(client, kind):
    p = create(client)
    events = run(client, p, template=kind)
    assert events[-1] == {"type": "done", "n": 1}, events
    assert all(v["key"] for v in events if v["type"] == "step")
    plan = client.get(p).json()
    assert not plan["pending"]
    assert plan["payload"]["js"] and plan["payload"]["jsx"]
    assert plan["files"]["App.jsx"] == plan["payload"]["jsx"]
    assert "FastAPI" in plan["files"]["main.py"]
    assert client.get(p + "/data").json()["data"] == plan["payload"]["initial"]
    history = packets(client.get(p + "/runs/" + events[0]["id"]))
    assert history[-1] == events[-1]
    assert not active


def test_data_and_versions(client):
    p = create(client)
    run(client, p)
    data = client.get(p + "/data").json()
    data["data"]["cart"] = {"0": 2}
    r = client.put(p + "/data", json=data)
    assert r.json()["revision"] == 1
    assert client.put(p + "/data", json=data).status_code == 409
    assert run(client, p, 1, "加满50减10")[-1]["n"] == 2
    assert client.post(p + "/quote", json={"amounts": [25, 25]}).json()["due"] == 40
    assert client.post(p + "/quote", json={"amounts": [45]}).json()["due"] == 45
    assert client.post(p + "/quote", json={"amounts": [-1]}).status_code == 422
    assert client.get(p + "/data").json()["data"]["cart"] == {"0": 2}
    assert client.get(p + "?n=1").json()["payload"]["pricing"]["reduction"] == 0
    assert client.post(p + "/versions/1/restore", json={"base": 1}).status_code == 409
    assert client.post(p + "/versions/1/restore", json={"base": 2}).json()["n"] == 3
    assert client.post(p + "/quote", json={"amounts": [25, 25]}).json()["due"] == 50
    assert client.get(p + "/data").json()["data"]["cart"] == {"0": 2}
    copy = client.post(p + "/copy").json()
    assert client.get("/api/projects/" + copy["id"] + "/data").json()["data"]["cart"] == {}
    payload = client.get(p).json()["payload"]
    assert client.post(p + "/edit", json={"code": payload, "base": 2}).status_code == 409
    payload["jsx"] = "function App() { return <p>; }"
    assert client.post(p + "/edit", json={"code": payload, "base": 3}).status_code == 422
    assert client.get(p).json()["current"] == 3


@pytest.mark.parametrize("incomplete", [False, True])
def test_agent_repairs_and_saves_generated_draft(client, monkeypatch, incomplete):
    monkeypatch.setattr(settings(), "llm_base_url", "https://model.invalid")
    monkeypatch.setattr(settings(), "llm_api_key", "synthetic")
    valid_jsx = "function App() { return <main>产品目录</main>; }"
    calls = []

    async def ask(system, user, *, timeout, progress, **kwargs):
        assert timeout == agent.CODE_STAGE_TIMEOUT
        ctx = json.loads(user)
        calls.append(ctx)
        progress(240)
        if len(calls) == 1:
            if incomplete:
                raise ModelOutputError("模型没有返回完整的结构化结果")
            return {
                "name": "产品网站",
                "summary": "生成网站",
                "jsx": "function App() {",
                "css": "main {color: navy}",
            }
        assert "validation_error" in ctx
        if incomplete:
            assert "failed_attempt" not in ctx
            return {
                "name": "产品网站",
                "summary": "生成网站",
                "jsx": valid_jsx,
                "css": "main {color: navy}",
            }
        assert "failed_attempt" in ctx
        return {"jsx": valid_jsx}

    monkeypatch.setattr(agent, "ask", ask)
    path = create(client)
    events = run(client, path, prompt="制作产品目录", cloud=True, approved=["显示产品"])
    assert events[-1] == {"type": "done", "n": 1}, events
    assert len(calls) == 2
    assert any(e.get("key") == "repair" and e.get("done") for e in events)
    payload = client.get(path).json()["payload"]
    assert payload["jsx"] == valid_jsx
    assert payload["css"] == "main {color: navy}"


def test_plan_pending_and_failure(client):
    p = create(client)
    e = run(client, p, only_plan=True)
    assert e[-1]["type"] == "plan"
    project = client.get(p).json()
    assert project["current"] == 0
    assert project["pending"]["outcome"]["plan"] == e[-1]["plan"]
    assert client.delete(p + "/runs/" + e[0]["id"]).status_code == 200
    assert not client.get(p).json()["pending"]
    assert run(client, p, approved=e[-1]["plan"])[-1]["n"] == 1
    err = run(client, p, 1, "增加完整用户登录")
    assert err[-1]["type"] == "error"
    assert client.get(p).json()["pending"]["status"] == "failed"
    assert client.get(p).json()["current"] == 1
    assert client.post(p + "/run", json={"base": 0, "prompt": "测试"}).status_code == 409
    assert client.post(p + "/run", json={"base": 1, "prompt": "测试", "cloud": True}).status_code == 422


def test_files(client):
    p = create(client)
    assert client.post(p + "/docs", files={"file": ("bad.txt", b"")}).status_code == 422
    assert client.post(p + "/docs", files={"file": ("raw.doc", b"a")}).status_code == 400
    doc = client.post(p + "/docs", files={"file": ("安排.md", "挑选手帐\n擦窗户".encode())}).json()
    events = run(client, p, prompt="制作任务清单")
    assert events[-1]["type"] == "done"
    detail = client.get(p).json()
    assert detail["payload"]["initial"]["tasks"][1]["text"] == "擦窗户"
    assert detail["versions"][0]["steps"][-1]["refs"][0]["name"] == "安排.md"
    assert client.delete(p + "/docs/" + doc["id"]).status_code == 200
    assert client.get(p).json()["documents"] == []


def test_record_endpoints(client):
    p = create(client)
    run(client, p, prompt="创建任务清单")
    path = p + "/records/tasks"
    row = {"id": 5, "text": "观察云朵", "done": False}
    assert client.get(path).json()["revision"] == 0
    assert client.post(path, json={"revision": 0, "row": row}).json()["revision"] == 1
    assert client.post(path, json={"revision": 1, "row": row}).status_code == 422
    assert client.post(path, json={"revision": 1, "row": {"text": "没有编号"}}).status_code == 422
    assert client.put(path + "/2", json={"revision": 1, "row": {**row, "done": True}}).json()["items"][
        -1
    ]["done"]
    assert client.delete(path + "/2?revision=1").status_code == 409
    assert client.delete(path + "/2?revision=2").json()["revision"] == 3
    assert client.get(p + "/records/missing").status_code == 404
    assert len(client.get(p + "/data").json()["data"]["tasks"]) == 2


def test_share_is_a_version_pin(client):
    p = create(client)
    run(client, p)
    token = client.post(p + "/share", json={"n": 1}).json()["token"]
    run(client, p, 1, "满 50 减 10")
    with TestClient(app) as other:
        link = "/api/view/" + token
        doc = other.get(link).json()
        assert set(doc) == {"title", "n", "kind", "payload"}
        assert doc["payload"]["pricing"]["reduction"] == 0
        assert other.get(p + "/share").status_code == 404
        assert other.delete(p + "/share").status_code == 404
        copy = other.post(link + "/copy").json()
        assert copy["id"] != p.split("/")[-1]
        client.delete(p + "/share")
        assert other.get(link).status_code == 404
        assert other.get("/api/projects/" + copy["id"]).json()["payload"]["pricing"]["reduction"] == 0


def test_images_remain_on_device_and_user_journey_limits(client):
    from api.app.agent import inputs

    path = create(client)
    run(client, path, prompt="制作作品集", template="portfolio")
    data = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
    added = client.post(path + "/images", json={"base": 1, "images": {"展厅": data}})
    assert added.status_code == 200 and added.json()["n"] == 2
    item = client.get(path).json()["payload"]
    request = inputs({"prev": item, "prompt": "请使用展厅素材", "refs": [], "memory": ""})
    assert request["image_slots"] == ["展厅"]
    assert data not in json.dumps(request)
    assert client.post(path + "/images", json={"base": 1, "images": {}}).status_code == 409
    assert (
        client.post(
            path + "/images", json={"base": 2, "images": {"x": "http://invalid.example/image.jpg"}}
        ).status_code
        == 422
    )
    item["checks"] = [
        dict(title="很多步", actions=[dict(action="click", label="确定")] * 9, expect="已保存")
    ]
    assert client.post(path + "/edit", json={"base": 2, "code": item}).status_code == 422


def test_interview_uses_single_text_body_for_build_and_replay(client, monkeypatch):
    from api.app.config import settings

    monkeypatch.setattr(settings(), "mori_buffer_runs", True)
    p = create(client)
    built = client.post(p + "/run", json={"base": 0, "prompt": "咖啡店点单"})
    assert built.headers["content-type"].startswith("text/plain")
    got = packets(built)
    assert got[0]["type"] == "start" and got[-1]["type"] == "done"
    replay = client.get(p + "/runs/" + got[0]["id"])
    assert replay.headers["content-type"].startswith("text/plain")
    assert packets(replay)[-1] == got[-1]


def test_interview_agent_polling_requires_visitor_and_returns_existing_result(client, monkeypatch):
    import time

    from api.app.config import settings

    monkeypatch.setattr(settings(), "mori_buffer_runs", True)
    headers = {"Prefer": "respond-async"}
    p = create(client)
    opened = client.post(p + "/run", json={"base": 0, "prompt": "咖啡店点单"}, headers=headers)
    assert opened.status_code == 200
    started = opened.json()
    rid = started["id"]
    assert started["signals"] == [{"type": "start", "id": rid}]
    path = p + "/runs/" + rid
    with TestClient(app) as other:
        assert other.get(path, headers=headers).status_code == 404
    until = time.monotonic() + 5
    while time.monotonic() < until:
        signals = client.get(path, headers=headers).raise_for_status().json()["signals"]
        if signals[-1]["type"] in ("done", "error"):
            break
        time.sleep(0.04)
    assert signals[-1] == {"type": "done", "n": 1}
    assert client.get(path, headers=headers).json()["signals"] == signals
    assert client.get(p).json()["current"] == 1


def test_review_password_covers_pages_and_api(client, monkeypatch):
    from api.app.config import settings

    monkeypatch.setattr(settings(), "mori_demo_password", "example-review-password")
    assert client.get("/").status_code == 401
    assert client.get("/api/status").status_code == 401
    assert client.get("/api/health").status_code != 401
    assert client.get("/api/status", auth=("reviewer", "wrong")).status_code == 401
    result = client.get("/api/status", auth=("reviewer", "example-review-password"))
    assert result.status_code == 200
    assert result.headers["cache-control"] == "no-store"
