"""Runtime shared by the hosted preview and exported FastAPI apps.
Only bounded JSON values and an optimistic revision cross the sandbox boundary.
"""

from __future__ import annotations

import json
import re
import sqlite3
from contextlib import closing
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path
from typing import Any, Literal

from fastapi import HTTPException
from pydantic import BaseModel, Field


class Data(BaseModel):
    revision: int = Field(ge=0)
    data: dict[str, Any]


class Pricing(BaseModel):
    minimum: float = Field(ge=0, le=1e8, default=0)
    reduction: float = Field(ge=0, le=1e8, default=0)


class Basket(BaseModel):
    amounts: list[float] = Field(max_length=500)


def quote(basket: Basket, pricing: Pricing):
    if any(not 0 <= v <= 1e8 for v in basket.amounts):
        raise HTTPException(422, "金额超出范围")
    total = sum((Decimal(str(x)) for x in basket.amounts), Decimal(0)).quantize(
        Decimal(".01"), rounding=ROUND_HALF_UP
    )
    discount = (
        min(Decimal(str(pricing.reduction)), total)
        if total >= Decimal(str(pricing.minimum))
        else Decimal(0)
    )
    return {"total": float(total), "discount": float(discount), "due": float(total - discount)}


def encode(data):
    try:
        body = json.dumps(data, ensure_ascii=False, allow_nan=False)
    except (ValueError, TypeError, RecursionError):
        raise HTTPException(422, "数据不是有效的 JSON") from None
    if len(body.encode()) > 1024 * 1024:
        raise HTTPException(413, "作品数据超过 1 MB，请先导出。")
    return body


def access(
    path: Path, initial: dict, request: Data | None = None, rules: list[Constraint] | None = None
):
    if request is not None and rules:
        check_fields({**initial, **request.data}, rules)
    with closing(sqlite3.connect(str(path), timeout=5)) as db, db:
        db.execute(
            "create table if not exists app_state (id integer primary key, rev integer, body text)"
        )
        db.execute("insert or ignore into app_state values (1, 0, ?)", (encode(initial),))
        if request is not None:
            n = db.execute(
                "update app_state set body=?,rev=rev+1 where id=1 and rev=?",
                (encode(request.data), request.revision),
            )
            if n.rowcount != 1:
                raise HTTPException(409, "数据已经在另一个预览中更新，请重新加载。")
        rev, raw = db.execute("select rev,body from app_state where id=1").fetchone()
        return {"revision": rev, "data": {**initial, **json.loads(raw)}}


# Generated projects expose typed business resources with bounded operations.
class Constraint(BaseModel):
    field: str = Field(pattern=r"^[A-Za-z][A-Za-z0-9_]{0,39}(?:\[\]\.[A-Za-z][A-Za-z0-9_]{0,39})?$")
    kind: Literal["string", "number", "boolean", "list", "object"]
    required: bool = True
    minimum: float | None = Field(default=None, allow_inf_nan=False)
    maximum: float | None = Field(default=None, allow_inf_nan=False)
    unique: bool = False


def check_fields(data: dict, rules: list[Constraint]):
    for r in rules:
        key, sep, sub = r.field.partition("[].")
        parent = data.get(key)
        if sep and parent is None and not r.required:
            continue
        if sep and not isinstance(parent, list):
            raise HTTPException(422, f"{key} 必须是列表")
        items = parent if sep else [data]
        seen = set()
        for item in items:
            if not isinstance(item, dict):
                raise HTTPException(422, f"{key} 每一项需为记录")
            value = item.get(sub or key)
            if value is None and not r.required:
                continue
            if value is None:
                raise HTTPException(422, f"请填写 {r.field}")
            valid = {
                "string": isinstance(value, str),
                "number": type(value) in (int, float),
                "boolean": isinstance(value, bool),
                "list": isinstance(value, list),
                "object": isinstance(value, dict),
            }
            if not valid[r.kind]:
                raise HTTPException(422, f"{r.field} 应为 {r.kind} 类型")
            if r.kind in ("number", "list", "string"):
                val = value if r.kind == "number" else len(value)
                if r.minimum is not None and val < r.minimum:
                    raise HTTPException(422, f"{r.field} 不得小于 {r.minimum:g}")
                if r.maximum is not None and val > r.maximum:
                    raise HTTPException(422, f"{r.field} 不得大于 {r.maximum:g}")
            if r.unique and sep and r.kind not in ("list", "object"):
                if value in seen:
                    raise HTTPException(422, f"{r.field} 不能重复")
                seen.add(value)


def resources(initial: dict, rules: list[Constraint]):
    available = {}
    for name, examples in initial.items():
        if not isinstance(examples, list) or not re.fullmatch(r"[A-Za-z][A-Za-z0-9_]{0,39}", name):
            continue
        if not all(isinstance(x, dict) for x in examples):
            continue
        fields = {k for x in examples[:30] for k in x}
        fields.update(r.field.split("[].")[1] for r in rules if r.field.startswith(name + "[]."))
        available[name] = sorted(fields)[:40]
    return available


class RowChange(BaseModel):
    revision: int = Field(ge=0)
    row: dict[str, Any]


def records(
    path: Path,
    config: dict,
    name: str,
    *,
    index: int | None = None,
    body: RowChange | None = None,
    remove: int | None = None,
):
    rules = [Constraint.model_validate(r) for r in config.get("constraints", [])]
    if name not in resources(config["initial"], rules):
        raise HTTPException(404, "没有这个集合")
    snapshot = access(path, config["initial"])
    rows = snapshot["data"][name]
    if not isinstance(rows, list):
        raise HTTPException(409, "此数据集不再是列表")
    if index is not None and not 0 <= index < len(rows):
        raise HTTPException(404, "记录不存在")
    if body is not None:
        if index is None:
            rows.append(body.row)
        else:
            rows[index] = body.row
    elif remove is not None and index is not None:
        rows.pop(index)
    else:
        return {"revision": snapshot["revision"], "items": rows}
    rev = body.revision if body is not None else remove
    if rev != snapshot["revision"]:
        raise HTTPException(409, "数据已更新，请重新读取")
    result = access(path, config["initial"], Data(revision=rev, data=snapshot["data"]), rules)
    return {"revision": result["revision"], "items": result["data"][name]}
