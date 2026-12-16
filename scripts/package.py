"""Build a reproducible source archive without relying on Git's staging state."""

import hashlib
import re
import stat
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "artifacts" / "delivery"
ARCHIVE = OUT / "Mori-源码与部署包.zip"
# Deliberately enumerate entry points. Never archive a developer's working directory.
FILES = (
    """
.env.example .gitignore .dockerignore .prettierrc .prettierignore alembic.ini
pyproject.toml Dockerfile compose.yaml compose.configured.yaml 启动Mori.command
面试演示.command scripts/interview.py scripts/pages.py
README.md api/__init__.py api/dev.in api/requirements.in api/requirements.txt
api/app/*.py api/app/runtime/*.py api/app/kits/*.jsx api/app/kits/*.css
api/app/examples/latte-v?.json api/migrations/env.py api/migrations/script.py.mako
api/migrations/versions/*.py api/tests/*.py artwork/*.py
scripts/serve.sh scripts/setup.sh scripts/container.sh scripts/postgres.sh
scripts/verify_story.py scripts/test_server.py scripts/package.py scripts/verify_release.py
web/package.json web/package-lock.json web/index.html web/tsconfig.json web/*.ts web/prepare.mjs
web/src/**/*.css web/src/**/*.tsx web/src/**/*.ts web/src/**/*.jsx web/src/**/*.mjs
web/e2e/*.spec.ts web/pages-tests/*.spec.ts web/public/*.svg web/public/art/*.webp
docs/*.md docs/images/*.webp docs/samples/*.csv docs/samples/*.md
"""
).split()


def audit(data: bytes, path: str):
    if re.search(rb"(?<![\w-])sk-[A-Za-z0-9_-]{18,}|-----BEGIN [A-Z ]*PRIVATE KEY-----", data):
        raise ValueError(f"Found a possible secret in {path}")
    if any(token in data for token in (b"/" + b"Users/", b"feishu.cn" + b"/wiki/", str(ROOT).encode())):
        raise ValueError(f"Private URL or absolute home path in {path}")
    if re.search(rb"(?mi)^(?:LLM_API_KEY|RAGFLOW_API_KEY)[ \t]*=[ \t]*[^ \n\r\t#]{12,}", data):
        raise ValueError(f"Check configuration values in {path}")


def package():
    paths = sorted({p for pattern in FILES for p in ROOT.glob(pattern) if p.is_file()})
    OUT.mkdir(parents=True, exist_ok=True)
    target = ARCHIVE.with_suffix(".tmp")
    with zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in paths:
            if p.is_symlink() or not p.resolve().is_relative_to(ROOT):
                raise ValueError(f"Symlink {p.name}")
            rel = p.relative_to(ROOT)
            if any(
                part.startswith(".")
                and part
                not in (".env.example", ".gitignore", ".dockerignore", ".prettierrc", ".prettierignore")
                for part in rel.parts
            ):
                raise ValueError(f"Unexpected hidden file {rel}")
            data = p.read_bytes()
            audit(data, str(rel))
            entry = zipfile.ZipInfo("Mori/" + rel.as_posix(), date_time=(2026, 1, 1, 0, 0, 0))
            entry.create_system = 3
            mode = 0o755 if p.suffix in {".sh", ".command"} else 0o644
            entry.external_attr = (stat.S_IFREG | mode) << 16
            z.writestr(entry, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(target) as z:
        if z.testzip():
            raise RuntimeError("Archive checksum failed")
        for required in (
            "package-lock.json",
            "tsconfig.json",
            "package.json",
            "prepare.mjs",
            "index.html",
            "src/main.tsx",
        ):
            if "Mori/web/" + required not in z.namelist():
                raise RuntimeError("Missing " + required)
    target.replace(ARCHIVE)
    print(f"Packaged {len(paths)} files ({ARCHIVE.stat().st_size:,} bytes)")
    print(hashlib.sha256(ARCHIVE.read_bytes()).hexdigest(), ARCHIVE.name)


if __name__ == "__main__":
    package()
