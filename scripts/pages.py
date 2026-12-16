"""Build a portable, browser-only edition from public templates and schemas."""

import json
import subprocess
from types import SimpleNamespace
from unittest.mock import patch

from api.app.creation import KITS, Artifact, default_plan, local_kit, source_files
from scripts.package import ROOT, audit

WEB = ROOT / "web"


def catalog():
    # Import only the domain vocabulary. Do not load or serialize the host's settings.
    isolated = SimpleNamespace(db_url="sqlite://", mori_model_concurrency=1)
    with patch("api.app.config.settings", return_value=isolated):
        from api.app.world import World, acts, events, first_world

    kits = {name: local_kit(name, "", None, []).model_dump() for name in KITS}
    examples = ROOT / "api/app/examples"
    replay = [
        Artifact.model_validate_json((examples / f"latte-v{v}.json").read_text()).model_dump()
        for v in (1, 2)
    ]
    common = source_files(kits["coffee"])
    return {
        "templates": kits,
        "plans": {name: default_plan(name, "") for name in KITS},
        "replay": replay,
        "runtime": {"main": common["main.py"], "store": common["store.py"]},
        "worlds": {
            "island": first_world(),
            "story": first_world(True),
            "blank": first_world(True, True),
        },
        "schema": World.model_json_schema(),
        "artifact": Artifact.model_json_schema(),
        "events": events,
        "actions": acts,
    }


def build():
    output = WEB / "src/generated/pages.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    source = json.dumps(catalog(), ensure_ascii=False, separators=(",", ":")).encode()
    audit(source, output.name)
    output.write_bytes(source)
    subprocess.run(["npm", "run", "build:pages"], cwd=WEB, check=True)
    dist = ROOT / ".local/pages/mori-studio"
    (dist / ".nojekyll").touch()
    for folder, directories, files in dist.walk():
        if folder == dist and ".git" in directories:
            # Vite preserves repository metadata when rebuilding a Pages checkout.
            directories.remove(".git")
        for name in directories:
            if (folder / name).is_symlink():
                raise ValueError("Unexpected symlink")
        for name in files:
            path = folder / name
            if path.is_symlink():
                raise ValueError("Unexpected symlink")
            if path.name != ".nojekyll" and path.suffix not in {
                ".css",
                ".html",
                ".js",
                ".woff2",
                ".svg",
                ".webp",
            }:
                raise ValueError(f"Unexpected output {path.name}")
            audit(path.read_bytes(), path.name)
    print("Public browser build:", dist.relative_to(ROOT))


if __name__ == "__main__":
    build()
