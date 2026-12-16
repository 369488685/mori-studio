"""Convert the selected part of a document to a bounded, rectangular dataset."""

import csv
import io
import json
import math
import re

SAMPLE = """月份,门店,品类,销售额,订单数
一月,西湖,咖啡,8200,305
二月,西湖,咖啡,9100,378
三月,西湖,咖啡,13200,427
四月,西湖,咖啡,11400,396
五月,西湖,咖啡,15600,510
六月,西湖,咖啡,16900,537
一月,北山,烘焙,5700,270
二月,北山,烘焙,7600,325
三月,北山,烘焙,9400,370
四月,北山,烘焙,8100,364
五月,北山,烘焙,12200,476
六月,北山,烘焙,13300,515"""


def numeric(s):
    raw = str(s).strip().replace(",", "").removeprefix("¥").removeprefix("￥")
    if not re.fullmatch(r"[+-]?(?:\d{1,14}\.?\d*|\.\d+)", raw):
        return None
    n = float(raw)
    return n if math.isfinite(n) else None


def dataset(docs):
    matches = [d for d in docs if d[0].lower().endswith((".csv", ".xlsx", ".json"))]
    name, body = matches[-1] if matches else ("半年度经营示例.csv", SAMPLE)
    if name.lower().endswith(".json"):
        records = json.loads(body)
        if (
            not isinstance(records, list)
            or not records
            or not all(isinstance(r, dict) for r in records)
        ):
            raise ValueError
        keys = list(records[0].keys())[:12]
        rows = [keys] + [[r.get(k, "") for k in keys] for r in records[:500]]
    else:
        sep = "\t" if "\t" in body.splitlines()[0] else ","
        rows = list(csv.reader(io.StringIO(body), delimiter=sep))
    if not rows or len(rows[0]) < 2:
        raise ValueError
    columns = [str(x).strip()[:28] or "列 " + str(i + 1) for i, x in enumerate(rows[0][:12])]
    data = []
    for row in rows[1:501]:
        if not any(str(v).strip() for v in row):
            continue
        vals = [str(v).strip()[:72] for v in row[: len(columns)]]
        data.append(vals + [""] * (len(columns) - len(vals)))
    if not data:
        raise ValueError
    metrics = []
    for idx, col in enumerate(columns):
        values = [r[idx] for r in data if r[idx]]
        if values and all(numeric(v) is not None for v in values):
            if re.search("编号|年份|日期|电话|手机|序号|ID", col, re.I):
                continue
            metrics.append(idx)
            for row in data:
                row[idx] = numeric(row[idx]) if row[idx] else None
    if not metrics:
        raise ValueError
    if len(metrics) == len(columns) and len(columns) > 1:
        metrics.remove(0)
    while data and len(json.dumps(data)) > 106000:
        data = data[: int(len(data) * 0.85)]
    return {
        "columns": columns,
        "rows": data,
        "metrics": metrics,
        "source": name,
        "truncated": len(data) < len(rows) - 1,
    }
