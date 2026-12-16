"""Generated application entrypoint. Start from the extracted directory."""

import json
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from store import Basket, Constraint, Data, Pricing, access, quote
from store import RowChange as RowChange
from store import records as records

BASE = Path(__file__).parent
CONFIG = json.loads((BASE / "app.json").read_text("utf-8"))
app = FastAPI(title=CONFIG["name"])
DATA_FILE = BASE / "data.sqlite3"


@app.get("/api/data")
def get_data():
    return access(DATA_FILE, CONFIG["initial"])


@app.put("/api/data")
def put_data(body: Data):
    return access(
        DATA_FILE,
        CONFIG["initial"],
        body,
        [Constraint.model_validate(r) for r in CONFIG.get("constraints", [])],
    )


@app.post("/api/quote")
def price(body: Basket):
    return quote(body, Pricing(**CONFIG["pricing"]))


@app.get("/")
def index():
    return FileResponse(BASE / "index.html")
