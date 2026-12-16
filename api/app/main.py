from base64 import b64encode
from hmac import compare_digest
from pathlib import Path
from urllib.parse import urlparse

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select

from . import data, generation, projects, sharing
from .creation import CompileError
from .db import (
    Project,
    engine,
    identify,
    settings,
)
from .dependencies import DB
from .llm import ModelError, usage

app = FastAPI(
    title="Mori Studio",
    version="1.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    redoc_url=None,
)


@app.middleware("http")
async def session(req: Request, call_next):
    password = settings().mori_demo_password
    if password and req.url.path != "/api/health":
        authorization = req.headers.get("authorization", "")
        scheme, _, token = authorization.partition(" ")
        expected = b64encode(f"reviewer:{password}".encode())
        if scheme.lower() != "basic" or not compare_digest(token.encode(), expected):
            return PlainTextResponse(
                "请使用面试演示账号和口令登录。",
                status_code=401,
                headers={
                    "WWW-Authenticate": 'Basic realm="Mori Review", charset="UTF-8"',
                    "Cache-Control": "no-store",
                },
            )
    if not req.url.path.startswith("/api/"):
        response = await call_next(req)
        if password:
            response.headers["Cache-Control"] = "private, no-store"
        return response
    origin = req.headers.get("origin")
    if req.method not in ("GET", "HEAD", "OPTIONS"):
        if (
            origin
            and origin != settings().mori_origin
            and urlparse(origin).netloc != req.headers.get("host")
        ) or req.headers.get("sec-fetch-site") == "cross-site":
            return JSONResponse({"detail": "请从创作台内操作"}, 403)
        if int(req.headers.get("content-length") or 0) > 3_200_000:
            return JSONResponse({"detail": "请求过大"}, 413)
    if req.url.path != "/api/health":
        identify(req)
    response = await call_next(req)
    response.headers["cache-control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    if getattr(req.state, "new_cookie", None):
        response.set_cookie(
            "mori_id",
            req.state.new_cookie,
            httponly=True,
            max_age=3600 * 24 * 365,
            samesite="lax",
            secure=settings().mori_cookie_secure,
        )
    return response


@app.exception_handler(CompileError)
@app.exception_handler(ModelError)
async def friendly_error(req, err):
    return JSONResponse({"detail": str(err)}, 422)


@app.get("/api/health", include_in_schema=False)
def health(db: DB):
    db.execute(select(Project.id).limit(1))
    if (
        not (settings().mori_web / "index.html").is_file()
        or not Path(settings().mori_esbuild).is_file()
    ):
        raise HTTPException(503, "工作台或编译器尚未安装")
    return {"ready": True}


@app.get("/api/status")
def status(db: DB):
    cfg = settings()
    return {
        "model": cfg.llm_model if cfg.online else None,
        "database": engine.dialect.name,
        "usage": usage(db) if cfg.online else None,
        "retrieval": "RAGFlow"
        if cfg.ragflow_dataset_ids and cfg.ragflow_base_url and cfg.ragflow_api_key
        else "local",
    }


for router in (projects.router, sharing.router, generation.router, data.router):
    app.include_router(router)

dist = settings().mori_web
if dist.exists():
    app.mount("/", StaticFiles(directory=dist, html=True), name="web")
