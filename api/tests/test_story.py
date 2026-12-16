from copy import deepcopy

import pytest
from pydantic import ValidationError

from api.app import story, world
from api.app.config import settings
from api.app.db import Run, Session, engine


def new(client, template="story"):
    info = client.post("/api/projects", json={"kind": "world", "template": template}).json()
    url = "/api/projects/" + info["id"]
    return url, client.get(url).json()


def test_first_page_and_old_projects(client):
    _, sample = new(client)
    assert sample["payload"]["mode"] == "story"
    assert sample["cover"] == "set-ocean"
    _, paper = new(client, "blank")
    assert paper["cover"] == "set-paper"
    scene = paper["payload"]["story"]["scenes"][0]
    assert scene["place"] == "paper" and not scene["objects"]
    url, item = new(client, "island")
    w = item["payload"]
    del w["mode"], w["story"]
    for t in w["things"]:
        del t["look"], t["original"]
    res = client.post(url + "/world", json={"world": w, "base": 1, "message": "老作品"})
    assert res.status_code == 200
    assert client.get(url).json()["payload"]["mode"] == "island"


def test_drawings_branches_and_conflicts(client):
    path, doc = new(client)
    value = doc["payload"]
    png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
    value["things"].append(
        dict(id="kitty", kind="doodle", x=20, y=31, name="小猫", image=png, look="sky", original=png)
    )
    scene = value["story"]["scenes"][0]
    scene.update(hero="kitty", place="forest", painting=png)
    scene["objects"][0]["source"] = "@kitty"
    scene["magic"] = [dict(id="pass", when="meet", then="portal", object="fish", to="beach")]
    data = {"base": 1, "world": value, "message": "藏了一扇门"}
    response = client.post(path + "/world", json=data)
    assert response.status_code == 200, response.text[:300]
    assert client.post(path + "/world", json=data).status_code == 409
    after = client.get(path).json()
    assert after["current"] == 2
    assert after["cover"] == "set-forest"
    assert after["payload"]["story"]["scenes"][0]["magic"][0]["to"] == "beach"
    assert client.post(path + "/versions/1/restore", json={"base": 2}).status_code == 200
    assert client.get(path).json()["cover"] == "set-ocean"
    assert client.get(path + "?n=2").json()["payload"]["things"][1]["look"] == "sky"


@pytest.mark.parametrize(
    "patch",
    [
        {"hero": "missing"},
        {"place": "unknown"},
        {"start": {"x": -20, "y": 11}},
        {"target": 0},
        {"lives": -1},
        {"painting": "https://invalid.example/picture.png"},
        {"mode": "madeUp"},
        {"objects": []},
        {"steps": []},
        {"exits": [{"label": "回到这里", "to": "begin"}]},
        {"magic": [{"id": "m", "when": "begin", "then": "portal", "to": "begin"}]},
        {"magic": [{"id": "m", "when": "meet", "then": "grow", "object": "nothing"}]},
        {"magic": [{"id": "m", "when": "collect", "then": "unlisted"}]},
    ],
)
def test_validation_stops_broken_stories(patch):
    data = world.first_world(True)
    data["story"]["scenes"][0].update(patch)
    with pytest.raises(ValidationError):
        world.World.model_validate(data)


def test_reference_validation():
    data = world.first_world(True)
    row = data["story"]["scenes"][0]
    row["objects"][0]["source"] = "@missing"
    with pytest.raises(ValidationError):
        world.World.model_validate(data)
    row["objects"][0]["source"] = "fish"
    data["story"]["scenes"].append(deepcopy(row))
    with pytest.raises(ValidationError):
        world.World.model_validate(data)


def test_model_consent_outline_and_data_minimisation(client, monkeypatch):
    path, doc = new(client)
    monkeypatch.setattr(settings(), "llm_base_url", "https://invalid.example")
    monkeypatch.setattr(settings(), "llm_api_key", "fixture")
    seen = []

    async def fake(system, prompt, limit):
        seen.append(prompt)
        entry = dict(
            title="海底藏宝",
            intro="找珍珠",
            finish="找到了",
            mode="find",
            place="ocean",
            prize="pearl",
            target=2,
            choices=[{"label": "出发", "to": 2}],
        )
        return {
            "scenes": [
                entry,
                {**entry, "mode": "movie", "choices": [], "steps": [dict(pose="dance", line="谢谢你")]},
            ]
        }

    monkeypatch.setattr(story, "ask", fake)
    prompt = "在海底收集两颗珍珠，然后跳舞。"
    for body in (
        {"prompt": prompt},
        {"prompt": prompt, "cloud": False},
        {"prompt": prompt, "cloud": True, "world": doc["payload"]},
    ):
        assert client.post(path + "/story", json=body).status_code == 422
    assert not seen
    r = client.post(path + "/story", json={"prompt": prompt, "cloud": True})
    assert r.status_code == 200
    assert seen == [prompt]
    assert len(r.json()["scenes"]) == 2
    assert client.get(path).json()["current"] == 1
    with Session(engine) as db:
        row = db.query(Run).one()
        assert row.prompt == "编排故事草稿" and not row.context and row.status == "done"


def test_ai_rejects_dangling_outlines():
    with pytest.raises(ValidationError):
        story.Outline.model_validate(
            {
                "scenes": [
                    dict(
                        title="森林",
                        intro="",
                        finish="",
                        mode="find",
                        place="forest",
                        choices=[dict(label="出发", to=7)],
                    )
                ]
            }
        )


def test_book_import_custom_scene_trace_and_portable_bag(client):
    _, sample = new(client, "blank")
    world_data = sample["payload"]
    scene = world_data["story"]["scenes"][0]
    scene.update(
        mode="explore",
        place="dream",
        terrain=36,
        biome="isles",
        goal="贝壳",
        objects=[dict(id="fish", x=52, y=62, role="friend", source="fish")],
        magic=[dict(id="cast", when="tap", object="fish", then="gift", gift="贝壳", need="钥匙")],
    )
    scene["steps"][0].update(actor="fish", path=[dict(x=53, y=44), dict(x=65, y=20)])
    req = {"kind": "world", "template": "book", "title": "贝壳小镇", "world": world_data}
    res = client.post("/api/projects", json=req)
    assert res.status_code == 200
    info = res.json()
    assert info["cover"] == "set-dream"
    new_scene = client.get("/api/projects/" + info["id"]).json()["payload"]["story"]["scenes"][0]
    assert new_scene["steps"][0]["actor"] == "fish"
    assert new_scene["magic"][0]["gift"] == "贝壳"
    assert new_scene["terrain"] == 36
    assert new_scene["biome"] == "isles"
    scene["steps"][0]["actor"] = "missing"
    assert client.post("/api/projects", json=req).status_code == 422
    scene["steps"][0]["actor"] = "fish"
    scene["steps"][0]["path"] = [dict(x=101, y=32)]
    assert client.post("/api/projects", json=req).status_code == 422
    assert len(client.get("/api/projects").json()) == 2


def test_missing_actor_and_overlong_route_are_rejected():
    value = world.first_world(True, True)
    beat = value["story"]["scenes"][0]["steps"][0]
    beat["path"] = [{"x": 40, "y": 30}] * 37
    with pytest.raises(ValidationError):
        world.World.model_validate(value)


def test_meeting_goal_finale_and_doll_survive_round_trip(client):
    url, doc = new(client, "blank")
    w = doc["payload"]
    png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
    doll = dict(kind="kitten", colour="auto", expression="wink", accessory="bow")
    w["things"].append(
        dict(
            id="dot",
            kind="doodle",
            name="小点点",
            x=35,
            y=71,
            look="doll",
            original=png,
            image=png,
            doll=doll,
        )
    )
    page = w["story"]["scenes"][0]
    page.update(
        hero="dot",
        mode="explore",
        place="candy",
        meet="pal",
        staged=True,
        intro="遇到一只可爱的小白兔",
        finish="手拉手回家",
        objects=[dict(id="pal", role="friend", source="bunny", x=70, y=69, fromPlot=True)],
        finale=dict(action="home", friend="pal", sky="sunset", rainbow=True),
    )
    res = client.post(url + "/world", json=dict(world=w, base=1, message="登场"))
    assert res.status_code == 200
    saved = client.get(url).json()["payload"]
    assert saved["things"][1]["doll"] == doll
    scene = saved["story"]["scenes"][0]
    assert scene["staged"] and scene["meet"] == scene["finale"]["friend"] == "pal"
    assert scene["objects"][0]["source"] == "bunny"
    for invalid in (
        {"objects": []},
        {"meet": "ghost"},
        {"mode": "movie"},
        {"goal": "钥匙"},
        {"finale": {"friend": "ghost", "action": "home"}},
        {"finale": {"action": "script"}},
        {"objects": [{**scene["objects"][0], "role": "decoration"}]},
    ):
        with pytest.raises(ValidationError):
            story.Scene.model_validate({**scene, **invalid})
    for invalid in (
        {"doll": None},
        {"original": ""},
        {"doll": {**doll, "expression": "other"}},
        {"look": "paper"},
    ):
        with pytest.raises(ValidationError):
            world.Thing.model_validate({**saved["things"][1], **invalid})
