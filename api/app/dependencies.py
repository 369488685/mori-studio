"""Request identity and per-worker operation limits."""

import time
from collections import defaultdict, deque
from typing import Annotated

from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session

from .db import (
    database,
    owner,
)

DB = Annotated[Session, Depends(database)]
Who = Annotated[str, Depends(owner)]
rates = defaultdict(deque)


def rate(key, n, seconds):
    t = time.monotonic()
    q = rates[key]
    while q and q[0] < t - seconds:
        q.popleft()
    if len(q) >= n:
        raise HTTPException(429, "操作有点快，请稍后再试。")
    q.append(t)
    if len(rates) > 3000:
        for k in [k for k, v in rates.items() if not v or v[-1] < t - 3600]:
            rates.pop(k, None)
