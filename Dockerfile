FROM node:22-bookworm-slim AS web
WORKDIR /build
COPY web/package.json web/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY web/ ./
RUN npm run build && \
    cp -L "$(node -p "require.resolve('@esbuild/linux-'+process.arch+'/bin/esbuild')")" /tmp/esbuild && \
    /tmp/esbuild --version

FROM python:3.13-slim-bookworm AS service
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 \
    MORI_STORAGE=/var/lib/mori MORI_ESBUILD=/usr/local/bin/esbuild \
    MORI_WEB=/srv/mori/web/dist
WORKDIR /srv/mori
COPY api/requirements.txt /tmp/requirements.txt
RUN python -m pip install --no-cache-dir -r /tmp/requirements.txt && \
    python -m pip check && \
    groupadd --gid 10001 mori && \
    useradd --system --uid 10001 --gid mori --home-dir /var/lib/mori mori && \
    install -d -m 700 -o mori -g mori /var/lib/mori
COPY --from=web /tmp/esbuild /usr/local/bin/esbuild
COPY --from=web /build/dist web/dist/
COPY alembic.ini ./
COPY api/ api/
COPY scripts/container.sh scripts/container.sh
USER 10001:10001
EXPOSE 8130
HEALTHCHECK --interval=20s --timeout=5s --start-period=25s --retries=3 \
  CMD ["python","-c","import urllib.request; urllib.request.urlopen('http://127.0.0.1:8130/api/health', timeout=4).read()"]
CMD ["sh", "scripts/container.sh"]
