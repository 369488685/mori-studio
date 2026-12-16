#!/usr/bin/env bash
cd "$(dirname "$0")" || exit 1
export MORI_OPEN=1
exec bash scripts/serve.sh
