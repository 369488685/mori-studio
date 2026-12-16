import json
import re
import subprocess
from pathlib import Path
from typing import Literal

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from .config import settings
from .runtime.store import Constraint, Pricing, check_fields, resources
from .tables import dataset

ROOT = Path(__file__).parent


class Interaction(BaseModel):
    model_config = ConfigDict(extra="forbid")
    action: Literal["fill", "select", "click", "see", "absent"]
    label: str = Field(min_length=1, max_length=100)
    value: str = Field(default="", max_length=280)

    @model_validator(mode="after")
    def valid(self):
        if not self.label.strip():
            raise ValueError("请注明要操作的控件或需要检查的文字。")
        return self


class Check(BaseModel):
    actions: list[Interaction] = Field(default_factory=list, max_length=8)
    mobile: bool = False
    title: str = Field(min_length=1, max_length=80)
    click: str = Field(default="", max_length=100)
    expect: str = Field(min_length=1, max_length=140)

    @model_validator(mode="after")
    def meaningful(self):
        if not self.expect.strip() or (self.actions and self.click):
            raise ValueError("请给出验收结果。点击与动作序列只选一种。")
        return self


class Artifact(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    summary: str = Field(min_length=1, max_length=500)
    jsx: str = Field(min_length=15, max_length=65_536)
    css: str = Field(default="", max_length=40_960)
    initial: dict = Field(default_factory=dict)
    pricing: Pricing = Field(default_factory=Pricing)
    constraints: list[Constraint] = Field(default_factory=list, max_length=32)
    images: dict[str, str] = Field(default_factory=dict, max_length=12)

    @field_validator("images")
    @classmethod
    def media(cls, images):
        if sum(map(len, images.values())) > 2_000_000:
            raise ValueError("图片总量过大，请先移除一张图片。")
        for key, value in images.items():
            if not re.fullmatch(r"[\w-]{1,32}", key):
                raise ValueError("素材名请使用 1 到 32 个汉字、字母、数字、下划线或横线。")
            if not re.fullmatch(
                r"data:image/(?:webp|jpeg|png);base64,[a-zA-Z0-9+/=]{10,520000}", value
            ):
                raise ValueError("请先将素材转换为本地 PNG、JPEG 或 WebP 图片。")
        return images

    checks: list[Check] = Field(default_factory=list, max_length=8)

    @field_validator("initial")
    @classmethod
    def bound(cls, x):
        if len(json.dumps(x, allow_nan=False)) > 120000:
            raise ValueError("数据太大")
        return x


class CompileError(ValueError):
    pass


def compile_app(app: Artifact):
    try:
        check_fields(app.initial, app.constraints)
    except HTTPException as exc:
        raise CompileError("初始数据与约束不符。" + str(exc.detail)) from None
    if re.search(
        r"(?<![\w.])import\s*[\w{(*'\"]|<\s*(?:iframe|script|object|embed)\b|dangerouslySetInnerHTML",
        app.jsx,
    ):
        raise CompileError("应用只支持内置的 React 与浏览器功能，请移除外部导入或嵌套脚本。")
    source = re.sub(r"export\s+default\s+(?=function\s+App|class\s+App)", "", app.jsx)
    source = re.sub(r"export\s+default\s+App\s*;?\s*$", "", source)
    if not re.search(r"\b(?:(?:function|class)\s+App\b|(?:const|let)\s+App\s*=)", source):
        raise CompileError("请提供一个名为 App 的 React 组件。")
    if re.search(r"(?i)<\s*/\s*style|@import\b", app.css):
        raise CompileError("样式中不能导入远程依赖或包含 HTML。")
    try:
        p = subprocess.run(
            [
                settings().mori_esbuild,
                "--loader=jsx",
                "--target=es2020",
                "--format=iife",
                "--log-limit=2",
                "--legal-comments=none",
                "--charset=utf8",
            ],
            input=source + "\nwindow.MoriEntry = App;",
            capture_output=True,
            encoding="utf-8",
            timeout=8,
            env={"PATH": "/usr/bin:/bin"},
        )
    except (OSError, subprocess.TimeoutExpired):
        raise CompileError("无法调用 esbuild 编译器，请先安装 web 依赖。") from None
    if p.returncode:
        raise CompileError(p.stderr[:650])
    return {**app.model_dump(), "js": p.stdout}


def source_files(payload):
    return {
        "App.jsx": payload["jsx"],
        "style.css": payload["css"],
        "app.json": json.dumps(
            {k: payload.get(k, []) for k in ("name", "pricing", "initial", "constraints", "checks")},
            ensure_ascii=False,
            indent=2,
        ),
        "main.py": (ROOT / "runtime/standalone.py").read_text() + generated_routes(payload),
        "store.py": (ROOT / "runtime/store.py").read_text(),
    }


def generated_routes(payload):
    # Resource names are restricted by resources() to short identifier strings.
    schemas = resources(
        payload["initial"], [Constraint.model_validate(r) for r in payload.get("constraints", [])]
    )
    routes = []
    for name in schemas:
        routes.append(f'''
@app.get("/api/records/{name}")
def list_{name}():
    return records(DATA_FILE,CONFIG,"{name}")

@app.post("/api/records/{name}")
def add_{name}(body: RowChange):
    return records(DATA_FILE,CONFIG,"{name}",body=body)

@app.put("/api/records/{name}/{{index}}")
def replace_{name}(index: int,body: RowChange):
    return records(DATA_FILE,CONFIG,"{name}",index=index,body=body)

@app.delete("/api/records/{name}/{{index}}")
def remove_{name}(index: int,revision: int):
    return records(DATA_FILE,CONFIG,"{name}",index=index,remove=revision)
''')
    return "".join(routes)


def cover(prompt):
    choice = [
        (
            "data",
            r"数据看板|经营看板|图表|可视化|数据分析|数据大屏|excel|csv|仪表盘|销售分析|销售数据|dashboard",
        ),
        ("coffee", r"咖啡|点单|订单|餐厅|奶茶|coffee|菜单|甜品|奶酪|烘焙|外卖|cart|购物车|美食|披萨"),
        ("ledger", r"账|消费|预算|支出|财务|花费|报表|销售|数据|分析|统计|dashboard|expense|收入"),
        ("game", r"游戏|接星|星星|game|打地鼠|接住|小游戏"),
        ("timer", r"计时|专注|番茄|倒数|计秒|timer|钟表|秒表|pomodoro"),
        (
            "portfolio",
            r"摄影|作品|个人|博客|官网|介绍|网站|portfolio|homepage|主页|博客|blog|网页|画廊",
        ),
        ("tasks", r"任务|待办|打卡|计划|目标|清单|看板|todo|备忘|安排|读书"),
    ]
    return next((k for k, r in choice if re.search(r, prompt, re.I)), "abstract")


KITS = {
    "data": ("经营看板", "从表格中识别分组列和数值指标", "按维度聚合和筛选，点图表看明细", "匹配行数"),
    "coffee": (
        "林间咖啡",
        "选择饮品，增减数量并自动结算",
        "把购物车写入数据库，验证总价和优惠",
        "燕麦拿铁",
    ),
    "ledger": ("日常账本", "记录每日收支并汇总分类", "按类别筛选并同步账目", "本月结余"),
    "tasks": ("计划小站", "添加任务，标注完成或移除", "保存清单并跟踪完成进度", "全部"),
    "portfolio": ("山野影集", "排列原创插画，切换作品分类", "点开卡片查看单个项目", "全部"),
    "timer": ("林间专注", "设置时长，开始或暂停专注", "记录完成次数与当日进度", "开始"),
    "game": ("接住星星", "控制篮子收集落下的星星", "计时并保存最佳成绩", "开始游戏"),
}


def default_plan(kind, prompt):
    if kind in KITS:
        name, goal, task, _ = KITS[kind]
        return [f"为「{name}」设计响应式主页面", goal, task]
    return [
        "梳理页面结构、核心操作和数据字段",
        "实现可操作的 React 界面与数据接口",
        "在隔离窗口验证交互，保存可回退版本",
    ]


def local_kit(kind, prompt, previous: dict | None, docs, *, approved=(), memory=""):
    # Give the current request and the accepted plan priority over saved preferences.
    prompt = "\n".join([*approved, prompt, *([memory] if not previous else [])])
    title, goal, task, expect = KITS[kind]
    data = {
        "data": {},
        "coffee": {
            "cart": {},
            "menu": [["燕麦拿铁", 25], ["冰美式", 20], ["抹茶云朵", 30], ["焦糖可颂", 18]],
        },
        "tasks": {
            "tasks": [
                {"id": 1, "text": "试试添加第一个任务", "done": False},
                {"id": 2, "text": "整理本周灵感", "done": True},
            ]
        },
        "game": {"best": 0},
        "portfolio": {"likes": []},
        "timer": {"sessions": 0},
        "ledger": {
            "entries": [
                {"key": 1, "label": "插画稿费", "cat": "收入", "amount": 3500},
                {"key": 2, "label": "咖啡豆", "cat": "餐饮", "amount": -98},
                {"key": 3, "label": "周末看展", "cat": "娱乐", "amount": -150},
            ]
        },
    }[kind]
    if previous:
        art = Artifact.model_validate(previous)
    else:
        art = Artifact(
            name=title,
            summary=goal + "。" + task + "。",
            jsx=(ROOT / f"kits/{kind}.jsx").read_text(),
            css=(ROOT / "kits/core.css").read_text() + "\n" + (ROOT / f"kits/{kind}.css").read_text(),
            initial=data,
            checks=[Check(title="首屏内容", expect=expect)],
        )
        specs = {
            "tasks": [
                ("tasks", "list", 0, 1000, False),
                ("tasks[].id", "number", 0, None, True),
                ("tasks[].text", "string", 1, 120, False),
                ("tasks[].done", "boolean", None, None, False),
            ],
            "ledger": [
                ("entries", "list", 0, 3000, False),
                ("entries[].key", "number", 0, None, True),
                ("entries[].amount", "number", -9999999, 9999999, False),
                ("entries[].label", "string", 1, 30, False),
            ],
            "coffee": [("cart", "object", None, None, False), ("menu", "list", 1, 150, False)],
            "game": [("best", "number", 0, 1000000, False)],
            "portfolio": [("likes", "list", 0, 1000, False)],
            "timer": [("sessions", "number", 0, 1000000, False)],
            "data": [("rows", "list", 1, 500, False), ("columns", "list", 2, 12, False)],
        }
        art.constraints = [
            Constraint(field=k, kind=t, minimum=lo, maximum=hi, unique=unique)
            for k, t, lo, hi, unique in specs.get(kind, [])
        ]
        if kind == "data":
            try:
                art.initial = dataset(docs)
            except (ValueError, TypeError, IndexError, KeyError):
                raise CompileError(
                    "请选择至少一列分组和一列数值的 CSV、XLSX 或对象数组 JSON，首行应为表头。"
                ) from None
            art.checks.append(Check(title="切换图表", click="切换排行", expect="切换柱形"))
            art.summary = f"从 {art.initial['source']} 中读取了 {len(art.initial['rows'])} 行数据。支持切换分组和指标，点击图表查看明细。"
        if kind == "coffee":
            art.checks.append(Check(title="加购后显示一杯", click="加入燕麦拿铁", expect="1 杯"))
        if kind == "timer":
            art.checks.append(Check(title="开始后可暂停", click="开始", expect="暂停"))
        if kind == "tasks":
            art.checks.append(
                Check(
                    title="手机添加、完成并筛选一条任务",
                    mobile=True,
                    actions=[
                        Interaction(action="fill", label="接下来想完成什么？", value="周末看星星"),
                        Interaction(action="click", label="＋ 添加"),
                        Interaction(action="click", label="周末看星星"),
                        Interaction(action="click", label="已完成"),
                        Interaction(action="absent", label="试试添加第一个任务"),
                    ],
                    expect="周末看星星",
                )
            )
        if kind == "game":
            art.checks.append(Check(title="可开始游戏", click="开始游戏", expect="剩余"))
    changes = []
    themed = "--paper" in art.css and "--ac" in art.css
    priced = "pricing.minimum" in art.jsx and "pricing.reduction" in art.jsx
    text = prompt + "\n" + "\n".join(doc[1][:700] for doc in docs)
    discount = re.search(r"满\s*(\d{1,5})\s*元?\s*减\s*(\d{1,5})", text)
    if kind == "coffee" and priced and discount:
        minimum, reduction = map(int, discount.groups())
        art.pricing = Pricing(minimum=minimum, reduction=reduction)
        changes.append(f"满 {minimum} 元减 {reduction} 元，单笔只减一次")
    if kind == "coffee" and priced and re.search("关掉满减|取消优惠|取消满减|移除满减", prompt):
        art.pricing = Pricing()
        changes.append("已移除满减")
    accent = re.search(r"(?:主题色|强调色|主色)[为用选是改成设为：: ]*([蓝紫绿橙粉红黄])", prompt)
    for token, color in [
        ("蓝", "#2766bc"),
        ("紫", "#7352cf"),
        ("绿", "#21765c"),
        ("橙", "#e66331"),
        ("粉", "#cc4c86"),
        ("红", "#c64739"),
        ("黄", "#a6720b"),
    ]:
        if token == accent[1] if accent else token + "色" in prompt or "改成" + token in prompt:
            art.css += (
                "\n:root{--ac:" + color + "}.primary{background-color:var(--ac)}"
                if themed
                else "\n#app h1{color:"
                + color
                + "!important}#app button:not(:disabled){border-color:"
                + color
                + "!important;accent-color:"
                + color
                + "}"
            )
            changes.append(
                "使用" + token + "色强调色" if themed else "标题和按钮边框改为" + token + "色"
            )
            break
    if themed and re.search("暗色|深色|夜间|黑色", prompt):
        art.css += "\n:root{color-scheme:dark;--text:#eae7f8;--paper:#181a27;--panel:#29293c;--line:#464657;--muted:#b2aec4}input,select{color:var(--text)}"
        changes.append("切换深色背景")
    if themed and re.search("浅色|白色|日间", prompt):
        art.css += "\n:root{color-scheme:light;--text:#232736;--paper:#f7f8fa;--panel:white;--line:#e7e8ec;--muted:#767682}"
        changes.append("切换浅色背景")
    rename = re.search(
        r"(?:标题|店名|名字|名称)[改叫为成是取作：: ]+[「“]?([^，。！；\n」”]{1,22})", prompt
    )
    if rename:
        new = rename[1].strip()
        heading = "h2" if kind == "game" else "h1"
        pattern = rf"(<{heading}>)(?:[^<{{]*|\{{\".*?\"\}})(</{heading}>)"
        art.jsx, changed = re.subn(
            pattern,
            lambda m: m[1] + "{" + json.dumps(new, ensure_ascii=False) + "}" + m[2],
            art.jsx,
            count=1,
        )
        if changed:
            if not new:
                raise CompileError("请给作品一个有效标题。")
            for check in art.checks:
                if check.expect == art.name:
                    check.expect = new
            art.name = new
            changes.append("标题改为「" + new + "」")
    audience = re.search(r"面向「([^」\n]{1,35})」", prompt)
    if not previous and audience:
        banner = (
            '<p className="for-whom">{'
            + json.dumps("为" + audience[1] + "而做", ensure_ascii=False)
            + "}</p>"
        )
        art.jsx = art.jsx.replace('<main className="shell">', '<main className="shell">' + banner, 1)
        art.css += "\n.for-whom{font-size:13px;opacity:.8;margin:0 0 14px;letter-spacing:.05em}"
        changes.append("注明目标用户")
    if not previous and kind == "tasks" and docs:
        rows = [r.strip() for r in docs[0][1].splitlines() if r.strip()][:30]
        art.initial["tasks"] = [{"id": i, "text": s[:120], "done": False} for i, s in enumerate(rows)]
        art.checks = art.checks[:1]
        changes.append("导入了 " + str(len(rows)) + " 个清单项目")
    if previous and not changes:
        raise CompileError(
            "没找到可由本地规则调整的内容。可以选中预览里的元素手动修改，或切换云端模型。"
        )
    if changes:
        art.summary = (
            (art.summary if not previous and kind == "data" else "") + "，".join(changes) + "。"
        )
    return art
