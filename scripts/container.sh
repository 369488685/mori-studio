#!/bin/sh
set -eu
umask 077
python -m alembic upgrade head
exec python -m uvicorn api.app.main:app --host 0.0.0.0 --port 8130 --workers 1 --no-access-log
