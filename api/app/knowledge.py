"""Small local document index. Parsing and chunk retrieval never require hosted embeddings."""

import csv
import io
import math
import re
import zipfile
from collections import Counter
from pathlib import Path

import httpx
from fastapi import HTTPException

from .config import settings

MAX_UPLOAD = 3_000_000


def extract(name: str, data: bytes) -> str:
    if len(data) > MAX_UPLOAD:
        raise HTTPException(413, "文件不能超过 3 MB")
    ext = Path(name).suffix.lower()
    try:
        if ext == ".pdf":
            from pypdf import PdfReader

            pdf = PdfReader(io.BytesIO(data))
            text = "\n\n".join(
                f"[p.{i + 1}] " + (p.extract_text() or "")[:5000] for i, p in enumerate(pdf.pages[:25])
            )
            if not re.sub(r"\[p\.\d+\]", "", text).strip():
                raise ValueError
        elif ext == ".xlsx":
            from openpyxl import load_workbook

            with zipfile.ZipFile(io.BytesIO(data)) as zf:
                if sum(i.file_size for i in zf.infolist()) > 12_000_000:
                    raise ValueError
            sheet = load_workbook(io.BytesIO(data), read_only=True, data_only=True, keep_links=False)
            dest = io.StringIO()
            csv.writer(dest).writerows(
                sheet.active.iter_rows(
                    max_row=min(501, sheet.active.max_row or 501),
                    max_col=min(32, sheet.active.max_column or 32),
                    values_only=True,
                )
            )
            text = dest.getvalue()
            sheet.close()
        elif ext in {".md", ".txt", ".csv", ".json"}:
            try:
                text = data.decode("utf-8-sig")
            except UnicodeError:
                text = data.decode("gb18030")
        else:
            raise HTTPException(400, "可读取 TXT、Markdown、CSV、Excel、JSON 和文字型 PDF")
        text = text.replace("\x00", "").strip()
        if not text:
            raise ValueError
        return text[:60_000]
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(422, "没有读到文字。请检查文件格式，扫描件请先转成文本。") from None


def tokens(s):
    pieces = re.findall(r"[\u3400-\u9fff]+|[a-z0-9_.-]+", s.lower())
    return [
        t
        for w in pieces
        for t in ([w] if w.isascii() or len(w) == 1 else [w[i : i + 2] for i in range(len(w) - 1)])
    ]


def retrieve(docs, prompt, limit=4, *, matches_only=False):
    chunks = []
    for name, text in docs:
        for offset in range(0, max(1, len(text) - 60), 530):
            frag = text[offset : offset + 600]
            chunks.append((name, frag, offset, Counter(tokens(name + " " + frag))))
    hits = []
    document_frequency = Counter(term for *_, freq in chunks for term in freq)
    search = set(tokens(prompt))
    for name, frag, offset, freq in chunks:
        score = sum(
            (freq[t] / (freq[t] + 1)) * math.log(1 + len(chunks) / document_frequency[t])
            for t in search.intersection(freq)
        )
        if prompt and prompt.casefold() in frag.casefold():
            score += 3
        if matches_only and not score:
            continue
        hits.append(
            (
                score + 0.4 * (offset == 0),
                {"name": name, "place": f"片段 {offset // 530 + 1}", "text": frag},
            )
        )
    return [h[1] for h in sorted(hits, key=lambda h: -h[0])[:limit]]


async def ragflow(prompt: str):
    cfg = settings()
    if not cfg.ragflow_base_url or not cfg.ragflow_api_key or not cfg.ragflow_dataset_ids:
        return []
    try:
        async with httpx.AsyncClient(timeout=6, trust_env=False) as client:
            resp = await client.post(
                cfg.ragflow_base_url.rstrip("/") + "/api/v1/retrieval",
                json={
                    "question": prompt,
                    "dataset_ids": cfg.ragflow_dataset_ids.split(","),
                    "page": 1,
                    "page_size": 3,
                },
                headers={"Authorization": "Bearer " + cfg.ragflow_api_key},
            )
            resp.raise_for_status()
            return [
                {
                    "name": str(c.get("document_keyword", "RAGFlow"))[:100],
                    "text": str(c["content"])[:650],
                    "place": "RAGFlow",
                }
                for c in resp.json()["data"]["chunks"][:3]
            ]
    except (ValueError, KeyError, httpx.HTTPError, TypeError, AttributeError):
        return []
