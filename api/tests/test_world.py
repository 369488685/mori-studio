import pytest

from api.app import world


@pytest.mark.parametrize(
    "prompt,event,result,seconds",
    [
        ("吃了糖果就变大", "candy", "grow", 10),
        ("点一下伙伴就下雨", "tap", "rain", 10),
        ("点一下伙伴就变大", "tap", "grow", 10),
        ("天空下起了糖果雨", "now", "candy", 10),
        ("来一场小雨", "now", "rain", 10),
        ("变小一点", "now", "shrink", 10),
        ("每隔 10 秒下一场糖果雨", "timer", "candy", 10),
        ("每两秒跳一跳", "timer", "jump", 2),
        ("每隔二十五秒长出萝卜", "timer", "carrot", 25),
        ("每过120秒下星星雨", "timer", "stars", 120),
        ("吃到胡萝卜就缩小一点", "carrot", "shrink", 10),
        ("下雨就长蘑菇", "rain", "mushroom", 10),
        ("吃到蘑菇就会飞", "mushroom", "wings", 10),
        ("碰到云朵就下雨", "cloud", "rain", 10),
        ("飞到云端就下雨", "cloud", "rain", 10),
        ("到了晚上就睡觉", "night", "sleep", 10),
        ("天亮了就醒来", "day", "wake", 10),
        ("进不了门就缩小一点", "door", "shrink", 10),
        ("变大后冒出爱心", "big", "heart", 10),
    ],
)
def test_local_rules(prompt, event, result, seconds):
    law = world.parse_local(prompt, "buddy")
    assert (law.when, law.then, law.seconds, law.target) == (event, result, seconds, "buddy")


@pytest.mark.parametrize(
    "prompt", ["不想下雨", "每隔1秒下雨", "每隔2000秒下雨", "吃到蘑菇", "如果糖果来了", "给我一只熊"]
)
def test_incomplete_or_unsupported_rule(prompt):
    assert world.parse_local(prompt) is None


def test_island_default_is_local_and_target_is_checked(client, monkeypatch):
    async def offline(*args, **kwargs):
        pytest.fail("unexpected cloud call")

    monkeypatch.setattr(world, "ask", offline)
    doc = client.post("/api/projects", json={"kind": "world"}).json()
    url = "/api/projects/" + doc["id"]
    r = client.post(url + "/interpret", json={"prompt": "点一下伙伴就下雨"})
    assert r.json()["when"] == "tap"
    r = client.post(url + "/interpret", json={"prompt": "吃糖变大", "target": "不存在", "cloud": True})
    assert r.status_code == 422 and "伙伴" in r.json()["detail"]
    model = client.get(url).json()["payload"]
    model["rules"][0]["target"] = "nobody"
    assert (
        client.post(url + "/world", json={"base": 1, "world": model, "message": "测试"}).status_code
        == 422
    )
    assert client.get(url).json()["current"] == 1


@pytest.mark.asyncio
async def test_cloud_translation_accepts_only_the_vocabulary_and_never_changes_target(monkeypatch):
    async def translation(system, prompt, limit):
        assert prompt == "团子碰一下我就蹦起来"
        return {"when": "tap", "then": "jump", "seconds": 12, "target": "someone"}

    monkeypatch.setattr(world, "ask", translation)
    law = await world.interpret(world.Interpret(prompt="团子碰一下我就蹦起来", cloud=True))
    assert law.target == "momo"

    async def invalid(*args, **kwargs):
        return {"when": "tap", "then": "invented"}

    monkeypatch.setattr(world, "ask", invalid)
    with pytest.raises(world.HTTPException):
        await world.interpret(world.Interpret(prompt="给我一只熊", cloud=True))
