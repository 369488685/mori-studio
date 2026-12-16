from pathlib import Path
from typing import Annotated, Literal

from fastapi import APIRouter, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import defer

from .config import ROOT
from .creation import KITS, Artifact, compile_app, source_files
from .db import (
    Knowledge,
    Project,
    Version,
    now,
    project,
    save,
    version,
)
from .dependencies import DB, Who, rate
from .jobs import pending
from .knowledge import MAX_UPLOAD, extract, retrieve
from .world import World, first_world

router = APIRouter(tags=["作品与版本"])


class New(BaseModel):
    kind: Literal["app", "world"] = "app"
    title: str = Field(max_length=60, default="")
    template: str = Field(max_length=30, default="")
    world: World | None = None


class Changes(BaseModel):
    title: str | None = Field(min_length=1, max_length=60, default=None)
    memory: str | None = Field(max_length=3000, default=None)
    archived: bool | None = None


@router.post("/api/projects")
def create(info: New, db: DB, who: Who):
    rate((who, "project"), 60, 600)
    is_world = info.kind == "world"
    story = is_world and (
        info.template in ("story", "blank") or info.world is not None and info.world.mode == "story"
    )
    if info.world and not is_world:
        raise HTTPException(422, "请选择小小宇宙作为作品类型")
    p = Project(
        kind=info.kind,
        title=info.title.strip()
        or ("我的小小宇宙" if story else "糖果云小岛" if is_world else "未命名应用"),
        owner=who,
        cover="set-ocean"
        if story
        else "island"
        if is_world
        else (info.template if info.template in KITS else "abstract"),
    )
    db.add(p)
    db.flush()
    if is_world:
        save(
            db,
            p,
            0,
            info.world.model_dump() if info.world else first_world(story, info.template == "blank"),
            "从绘本文件开始" if info.world and info.template == "book" else "开启小小宇宙",
            "画主角，讲故事，做游戏。" if story else "团子在等你帮它创造新法则。",
            "world",
        )
    else:
        db.commit()
    return p.as_dict()


def parse_document(file: UploadFile):
    name = Path(file.filename or "document").name[-150:]
    return name, extract(name, file.file.read(MAX_UPLOAD + 1))


@router.post("/api/projects/with-document")
def create_with_file(
    file: UploadFile, db: DB, who: Who, title: Annotated[str, Form(max_length=60)] = ""
):
    """Commit the draft and its required attachment as one operation."""
    rate((who, "project"), 60, 600)
    rate((who, "files"), 15, 60)
    name, body = parse_document(file)
    p = Project(kind="app", title=title.strip() or "未命名应用", owner=who, cover="abstract")
    db.add(p)
    db.flush()
    db.add(Knowledge(project_id=p.id, name=name, body=body))
    db.commit()
    return p.as_dict()


@router.post("/api/examples/latte")
def replay(db: DB, who: Who):
    rate((who, "project"), 60, 600)
    rate((who, "compile"), 30, 60)
    example = ROOT / "api" / "app" / "examples"
    codes = [
        compile_app(Artifact.model_validate_json((example / f"latte-v{x}.json").read_text()))
        for x in (1, 2)
    ]
    p = Project(kind="app", title="云间咖啡 · 生成回放", owner=who, cover="coffee")
    db.add(p)
    db.flush()
    prompts = [
        "用中文做极简咖啡点单应用，单品拿铁25元，一个加一杯按钮、减一杯按钮、杯数和合计金额，刷新要保留数量。浅奶油色，标题叫云间咖啡。只需要这些功能，不要外部图片。",
        "原样保留上一版购物车数据和按钮。增加总价满50元减10元的优惠，更新合计金额。",
    ]
    for n, code in enumerate(codes, 1):
        db.add(
            Version(
                project_id=p.id,
                n=n,
                origin="生成回放",
                message=prompts[n - 1],
                summary=code["summary"],
                payload=code,
            )
        )
    p.current = 2
    db.commit()
    return p.as_dict()


@router.get("/api/projects")
def projects(db: DB, who: Who):
    return [
        p.as_dict()
        for p in db.scalars(
            select(Project).where(Project.owner == who).order_by(Project.updated.desc())
        )
    ]


@router.patch("/api/projects/{pid}")
def update_project(pid: str, changes: Changes, db: DB, who: Who):
    p = project(db, pid, who)
    for k, v in changes.model_dump(exclude_none=True).items():
        if k == "title" and not v.strip():
            raise HTTPException(422, "作品名不能为空")
        setattr(p, k, v.strip() if isinstance(v, str) else v)
    p.updated = now()
    db.commit()
    return p.as_dict()


@router.get("/api/projects/{pid}")
def detail(pid: str, db: DB, who: Who, n: int | None = None):
    p = project(db, pid, who)
    versions = db.scalars(
        select(Version)
        .filter_by(project_id=pid)
        .options(defer(Version.payload))
        .order_by(Version.n.desc())
        .limit(100)
    ).all()
    docs = db.execute(
        select(Knowledge.id, Knowledge.name, func.length(Knowledge.body)).filter_by(project_id=pid)
    ).all()
    v = version(db, p, n) if p.current else None
    return {
        **p.as_dict(),
        "memory": p.memory,
        "pending": pending(db, p) if not n else None,
        "versions": [x.meta() for x in versions],
        "payload": v.payload if v else None,
        "documents": [{"id": i, "name": name, "size": size} for i, name, size in docs],
        "files": source_files(v.payload) if v and p.kind == "app" else {},
    }


@router.post("/api/projects/{pid}/copy")
def duplicate(pid: str, db: DB, who: Who):
    p = project(db, pid, who)
    item = Project(title=p.title[:55] + " 副本", owner=who, kind=p.kind, cover=p.cover, memory=p.memory)
    db.add(item)
    db.flush()
    if p.current:
        save(
            db,
            item,
            0,
            version(db, p).payload,
            "从副本开始",
            "保留当前作品设计，使用初始数据。",
            "copy",
        )
    else:
        db.commit()
    return item.as_dict()


class Edit(BaseModel):
    base: int = Field(ge=0)


class WorldEdit(Edit):
    world: World
    message: str = Field(min_length=1, max_length=180)


class AppEdit(Edit):
    code: Artifact
    visual: bool = False


@router.get("/api/projects/{pid}/compare/{a}/{b}")
def compare(pid: str, a: int, b: int, db: DB, who: Who):
    from difflib import unified_diff

    p = project(db, pid, who, "app")
    first = source_files(version(db, p, a).payload)
    second = source_files(version(db, p, b).payload)
    diff = {}
    for k, src in first.items():
        if second[k] == src:
            continue
        # Display hunks for source, business configuration and generated routes.
        delta = unified_diff(
            src.splitlines(),
            second[k].splitlines(),
            fromfile=f"v{a}/" + k,
            tofile=f"v{b}/" + k,
            n=2,
            lineterm="",
        )
        diff[k] = list(delta)
    return {"a": a, "b": b, "changes": diff}


@router.post("/api/projects/{pid}/versions/{n}/restore")
def restore(pid: str, n: int, edit: Edit, db: DB, who: Who):
    p = project(db, pid, who)
    v = version(db, p, n)
    return save(
        db,
        p,
        edit.base,
        v.payload,
        f"恢复到 v{n}",
        f"从 v{n} 创建了新的版本，原有历史仍可访问。",
        "restore",
    ).meta()


@router.post("/api/projects/{pid}/world")
def change_world(pid: str, edit: WorldEdit, db: DB, who: Who):
    p = project(db, pid, who, "world")
    return save(
        db,
        p,
        edit.base,
        edit.world.model_dump(),
        edit.message,
        "故事已保存" if edit.world.mode == "story" else "小岛已保存",
        "world",
    ).meta()


class ImageEdit(Edit):
    images: dict[str, str] = Field(max_length=12)


@router.post("/api/projects/{pid}/images")
def edit_images(pid: str, edit: ImageEdit, db: DB, who: Who):
    p = project(db, pid, who, "app")
    rate((who, "files"), 15, 60)
    if not p.current:
        raise HTTPException(422, "请先生成第一版应用")
    current = version(db, p).payload
    try:
        data = Artifact.media(edit.images)
    except ValueError as e:
        raise HTTPException(422, str(e)) from None
    return save(
        db,
        p,
        edit.base,
        {**current, "images": data},
        "修改了图片素材",
        f"这个版本有 {len(data)} 张自定义图片。",
        "edit",
    ).meta()


@router.post("/api/projects/{pid}/edit")
def edit_source(pid: str, edit: AppEdit, db: DB, who: Who):
    p = project(db, pid, who, "app")
    rate((who, "compile"), 30, 60)
    data = compile_app(edit.code)
    return save(
        db,
        p,
        edit.base,
        data,
        "在预览中应用了局部修改" if edit.visual else "编辑了源代码",
        "通过 JSX 编译和配置检查。",
        "edit",
    ).meta()


@router.post("/api/projects/{pid}/docs")
def upload(pid: str, file: UploadFile, db: DB, who: Who):
    p = project(db, pid, who, "app")
    rate((who, "files"), 15, 60)
    if db.scalar(select(func.count()).select_from(Knowledge).filter_by(project_id=pid)) >= 6:
        raise HTTPException(409, "每个项目最多 6 份参考资料")
    name, body = parse_document(file)
    row = Knowledge(project_id=p.id, name=name, body=body)
    db.add(row)
    db.commit()
    return {"id": row.id, "name": name, "size": len(body)}


@router.delete("/api/projects/{pid}/docs/{doc}")
def remove_doc(pid: str, doc: str, db: DB, who: Who):
    project(db, pid, who)
    d = db.scalar(select(Knowledge).filter_by(id=doc, project_id=pid))
    if not d:
        raise HTTPException(404, "资料不存在")
    db.delete(d)
    db.commit()
    return {"removed": True}


class Query(BaseModel):
    text: str = Field(min_length=1, max_length=300)


@router.post("/api/projects/{pid}/search")
def search_docs(pid: str, body: Query, db: DB, who: Who):
    """Let authors inspect local references without triggering an external request."""
    project(db, pid, who, "app")
    rate((who, "search"), 45, 60)
    if not body.text.strip():
        raise HTTPException(422, "请输入要查找的内容")
    docs = db.execute(select(Knowledge.name, Knowledge.body).where(Knowledge.project_id == pid)).all()
    return retrieve(docs, body.text.strip(), limit=6, matches_only=True)
