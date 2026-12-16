import io
import json

import httpx
import pytest
from openpyxl import Workbook

from api.app import knowledge
from api.app.config import settings
from api.app.tables import dataset


def test_private_lookup_with_unrelated_document_and_deletion(client):
    first = "第一部分。" * 165 + "周四限定满五十减十，优惠互斥。"
    doc = client.post(
        "/api/projects/with-document",
        data={"title": "本地资料"},
        files={"file": ("说明.md", first.encode())},
    ).json()
    path = "/api/projects/" + doc["id"]
    client.post(path + "/docs", files={"file": ("说明二.txt", "没有相关条款".encode())})
    results = client.post(path + "/search", json={"text": "周四限定"}).json()
    assert results[0]["place"] == "片段 2" and results[0]["name"] == "说明.md"
    assert "优惠互斥" in results[0]["text"]
    assert len(results) == 1
    key = client.get(path).json()["documents"][0]["id"]
    client.delete(path + "/docs/" + key)
    assert not client.post(path + "/search", json={"text": "周四限定"}).json()
    assert not client.post(path + "/search", json={"text": "企鹅"}).json()


def test_bad_upload_creates_neither_document_nor_draft(client):
    response = client.post("/api/projects/with-document", files={"file": ("格式.xlsx", b"invalid")})
    assert response.status_code == 422
    assert client.get("/api/projects").json() == []


def test_two_tabular_formats_have_identical_values():
    buf = io.BytesIO()
    wb = Workbook()
    for row in [["门店", "营收"], ["云朵", "1,052.70"], ["小鹿", 820]]:
        wb.active.append(row)
    wb.save(buf)
    wb.close()
    content = knowledge.extract("toy.xlsx", buf.getvalue())
    sheet = dataset([("toy.xlsx", content)])
    structured = dataset(
        [("toy.json", json.dumps([{"门店": "云朵", "营收": 1052.7}, {"门店": "小鹿", "营收": 820}]))]
    )
    assert sheet["rows"] == structured["rows"] == [["云朵", 1052.7], ["小鹿", 820.0]]
    assert sheet["metrics"] == [1]


@pytest.mark.asyncio
async def test_ragflow_simulated_result_and_recoverable_error(monkeypatch):
    cfg = settings()
    monkeypatch.setattr(cfg, "ragflow_base_url", "https://retrieval.invalid/")
    monkeypatch.setattr(cfg, "ragflow_dataset_ids", "fictional-a,fictional-b")
    monkeypatch.setattr(cfg, "ragflow_api_key", "test-only")

    def mock(req):
        assert req.url.path == "/api/v1/retrieval"
        parts = json.loads(req.content)
        assert parts["dataset_ids"] == ["fictional-a", "fictional-b"]
        if "超时" in parts["question"]:
            raise httpx.ReadTimeout("synthetic")
        return httpx.Response(
            200, json={"data": {"chunks": [{"content": "拿铁25元", "document_keyword": "菜单"}]}}
        )

    factory = httpx.AsyncClient
    monkeypatch.setattr(
        httpx, "AsyncClient", lambda **kw: factory(transport=httpx.MockTransport(mock), **kw)
    )
    assert (await knowledge.ragflow("菜单"))[0]["text"] == "拿铁25元"
    assert not await knowledge.ragflow("模拟超时")
