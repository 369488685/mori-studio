"""World data is declarative. Only explicit rule text can reach a configured model."""

import re
from typing import Literal

from fastapi import HTTPException
from pydantic import BaseModel, Field, ValidationError, model_validator

from .llm import ask
from .story import Animal, Part, Story, first_story

Trigger = Literal[
    "now", "timer", "tap", "rain", "candy", "carrot", "mushroom", "cloud", "night", "day", "door", "big"
]
Action = Literal[
    "rain",
    "candy",
    "flower",
    "mushroom",
    "grow",
    "shrink",
    "wings",
    "jump",
    "rainbow",
    "sleep",
    "wake",
    "night",
    "day",
    "snow",
    "reset",
    "stars",
    "home",
    "carrot",
    "heart",
    "sun",
]


class Law(BaseModel):
    when: Trigger
    then: Action
    seconds: int = Field(ge=2, le=120, default=10)
    target: str = Field(max_length=40, default="momo", pattern=r"^[\w-]+$")


class Rule(Law):
    id: str = Field(max_length=40, pattern=r"^[\w-]+$")
    enabled: bool = True


class DollRecipe(Part):
    kind: Animal | Literal["free"]
    colour: Literal["auto", "clay", "mint", "sunny", "berry", "sky"]
    expression: Literal["smile", "wink", "laugh", "sleep"]
    accessory: Literal["auto", "scarf", "bow", "flower", "none"]


class Thing(BaseModel):
    id: str = Field(max_length=40, pattern=r"^[\w-]+$")
    kind: Literal[
        "momo", "doodle", "tree1", "tree2", "tree4", "hut", "mushroom", "flowers", "pond", "rock"
    ]
    name: str = Field(min_length=1, max_length=18)
    x: float = Field(ge=0, le=100)
    y: float = Field(ge=0, le=100)
    image: str = Field(
        default="", max_length=95000, pattern=r"^(?:data:image/png;base64,[a-zA-Z0-9+/=]+)?$"
    )

    original: str = Field(
        default="", max_length=180000, pattern=r"^(?:data:image/png;base64,[a-zA-Z0-9+/=]+)?$"
    )
    look: Literal["paper", "clay", "mint", "sunny", "berry", "sky", "doll"] = "paper"
    doll: DollRecipe | None = None

    @model_validator(mode="after")
    def doll_matches_art(self):
        if self.look == "doll":
            if self.kind != "doodle" or not self.doll or not self.original:
                raise ValueError("玩偶需要原画和造型信息")
        elif self.doll is not None:
            raise ValueError("只有玩偶才需要造型信息")
        return self


class World(BaseModel):
    mode: Literal["island", "story"] = "island"
    story: Story | None = None
    rules: list[Rule] = Field(max_length=32)
    things: list[Thing] = Field(min_length=1, max_length=35)
    theme: Literal["spring", "sunset", "night"] = "spring"

    @model_validator(mode="after")
    def valid(self):
        ids = {o.id for o in self.things}
        actors = {o.id for o in self.things if o.kind in ["momo", "doodle"]}
        if len([t for t in self.things if t.kind == "momo"]) != 1 or not any(
            t.kind == "momo" and t.id == "momo" for t in self.things
        ):
            raise ValueError("请保留小岛上的团子")
        if any((t.kind == "doodle") != bool(t.image) for t in self.things):
            raise ValueError("仅手绘伙伴需要有效的画作")
        if (
            len(ids) != len(self.things)
            or "momo" not in actors
            or len({r.id for r in self.rules}) != len(self.rules)
            or any(r.target not in actors for r in self.rules)
        ):
            raise ValueError("无效的角色或法则编号")
        if self.mode == "story" and not self.story:
            raise ValueError("先加一幕故事吧")
        if any(t.original and t.kind != "doodle" for t in self.things):
            raise ValueError("只有手绘角色可以保存原稿")
        size = sum(len(t.image) + len(t.original) for t in self.things)
        if self.story:
            for scene in self.story.scenes:
                size += len(scene.painting)
                if scene.hero not in actors or any(
                    obj.source.startswith("@") and obj.source[1:] not in actors for obj in scene.objects
                ):
                    raise ValueError("故事里的角色没有找到")
        if size > 2_500_000:
            raise ValueError("画作空间已满，先清掉一张不用的背景画吧")
        return self


def first_world(story=False, blank=False):
    draft = first_story() if story else None
    if draft and blank:
        from .story import Beat, Point, Scene

        draft.scenes = [
            Scene(
                id="begin",
                title="我的故事",
                place="paper",
                weather="clear",
                mode="movie",
                hero="momo",
                start=Point(x=26, y=71),
                objects=[],
                steps=[Beat(x=68, y=71, pose="walk")],
                seed=432,
            )
        ]
    return World(
        mode="story" if story else "island",
        story=draft,
        things=[Thing(id="momo", kind="momo", name="团子", x=49.5, y=66.4)],
        rules=[
            Rule(id="a", when="candy", then="grow"),
            Rule(id="b", when="tap", then="jump"),
        ],
    ).model_dump()


# Find the first event in the sentence, then identify an action in its
# remainder. For example, in "点一下伙伴就下雨" rain is the result.
events = [
    (r"(?:吃|碰|捡|咬|拿|尝|接)[^，,。就]{0,7}?(?:糖果|糖|甜食)|糖果被吃", "candy"),
    (r"(?:吃|碰|捡|咬|拿|尝)[^，,。就]{0,7}?(?:胡萝卜|萝卜|胡箩卜)", "carrot"),
    (r"(?:吃|碰|捡|咬|拿|尝)[^，,。就]{0,7}?(?:蘑菇|菌子)", "mushroom"),
    (r"(?:碰|飞|摸|撞|触)[^，,。就]{0,5}?云朵?", "cloud"),
    (r"下(?:起|了|一场)?(?:小|大)?雨|雨天|雨滴|落雨", "rain"),
    (r"夜晚|天黑|夜里|晚上|夜幕|黑夜", "night"),
    (r"白天|天亮|早上|太阳升起", "day"),
    (r"进不了|进不去|卡在|门口|门太小|卡住", "door"),
    (r"长大|变大|长高", "big"),
    (r"(?<![一小大])点(?:击|一下|了|点)?|摸|按|戳|拍", "tap"),
]
acts = [
    (r"糖果雨|糖雨|(?:下|落|掉|飘|撒|发)[^，,。就]{0,6}?糖", "candy"),
    (r"彩虹", "rainbow"),
    (r"向日葵|开(?:出|满)?(?:小|鲜)?花|花朵|长花|鲜花|花海", "flower"),
    (r"翅膀|飞|腾空", "wings"),
    (r"变小|缩小|变矮|变迷你|小一点|变瘦", "shrink"),
    (r"变大|长大|长高|变高|大一点|变胖|巨大", "grow"),
    (r"蘑菇|菌子", "mushroom"),
    (r"胡萝卜|萝卜", "carrot"),
    (r"跳|蹦", "jump"),
    (r"雪", "snow"),
    (r"流星|星星|星光", "stars"),
    (r"睡|休息", "sleep"),
    (r"醒", "wake"),
    (r"黑夜|天黑|晚上|夜晚|夜里|黑天", "night"),
    (r"放晴|晴天|停雨|雨停|太阳出来", "sun"),
    (r"白天|天亮|早上", "day"),
    (r"(?:下|来)(?:起|了|一场|点)?(?:小|大)?雨|降雨|落雨|雨滴", "rain"),
    (r"恢复|正常|原样", "reset"),
    (r"回家|进屋|进门", "home"),
    (r"爱心|心心", "heart"),
]


def number(s):
    if s.isdecimal():
        return int(s)
    s = s.replace("两", "二")
    digits = "零一二三四五六七八九"
    if s in digits and len(s) == 1:
        return digits.index(s)
    if re.fullmatch(r"[一二三四五六七八九]?十[一二三四五六七八九]?", s):
        a, b = s.split("十")
        return (digits.index(a) if a else 1) * 10 + (digits.index(b) if b else 0)
    return None


def first_action(s):
    candidates = [
        (m.start(), i, action)
        for i, (pattern, action) in enumerate(acts)
        if (m := re.search(pattern, s))
    ]
    return min(candidates)[2] if candidates else None


def parse_local(prompt, target="momo"):
    s = re.sub(r"\s", "", prompt)
    if re.search(r"不要|取消|不许|别再|停止|不再|不想|禁止", s):
        return None
    timer = re.match(r".*?每(?:隔|过)?([0-9零一二两三四五六七八九十]{1,3})秒", s)
    if timer:
        seconds = number(timer[1])
        then = first_action(s[timer.end() :])
        if seconds is None or not then or not 2 <= seconds <= 120:
            return None
        return Law(when="timer", seconds=seconds, then=then, target=target)
    if "每" in s and "秒" in s:
        return None
    candidates = []
    for i, (pattern, when) in enumerate(events):
        m = re.search(pattern, s)
        if not m:
            continue
        then = first_action(s[m.end() :])
        if then:
            candidates.append((m.start(), i, when, then))
    if candidates:
        _, _, when, then = min(candidates)
        return Law(when=when, then=then, target=target)
    if re.search(r"如果|就|吃到|吃了|每隔|的时候", s):
        return None
    then = first_action(s)
    return Law(when="now", then=then, target=target) if then else None


class Interpret(BaseModel):
    prompt: str = Field(min_length=1, max_length=240)
    target: str = Field(max_length=40, default="momo", pattern=r"^[\w-]+$")
    cloud: bool = False


async def interpret(req: Interpret):
    rule = parse_local(req.prompt, req.target)
    if rule and not req.cloud:
        return rule
    if req.cloud:
        result = await ask(
            """将孩子的一句话翻译为一条岛上规则。只输出 JSON 对象 {"when":"事件","then":"动作","seconds":10}，无法表达输出 {}。事件枚举 now 立即,timer 定时,tap 点击角色,rain 下雨,candy 吃糖,carrot 吃胡萝卜,mushroom 吃蘑菇,cloud 飞到云,night 天黑,day 白天,door 进不了门,big 变大后。动作枚举 rain 下雨,candy 糖果雨,flower 开花,mushroom 长蘑菇,grow 长大,shrink 缩小,wings 飞到云,jump 跳跃,rainbow 彩虹,sleep 睡觉,wake 苏醒,night 夜晚,day 白天,snow 下雪,reset 恢复大小,stars 星雨,home 回家,carrot 长出胡萝卜,heart 爱心,sun 放晴。秒数在 2 到 120。禁止输出其他内容。""",
            req.prompt,
            limit=450,
        )
        if result:
            try:
                return Law.model_validate({**result, "target": req.target})
            except ValidationError:
                pass
        if rule:
            return rule
    raise HTTPException(422, "我还没听明白，试试「吃到糖果就变大」，或从法则书里选两张图。")
