#!/usr/bin/env python3
"""Copy only the files the live website needs into the _site/ folder (used by the deploy workflow).
Leaves out GAME-TEMPLATE, scripts, READMEs, game.json files and the .github folder.
Usage:  python3 scripts/build-site.py [output-folder]"""
import json
import shutil
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from catalog_lib import ROOT, build_catalog
from game_pages import generate_pages

SKIP_NAMES = {"README.md", "README.txt", "game.json", ".gitkeep", ".DS_Store", "Thumbs.db"}


def copy_tree(src, dst):
    for p in src.rglob("*"):
        if p.is_file() and p.name not in SKIP_NAMES:
            t = dst / p.relative_to(src)
            t.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, t)


def main():
    catalog, report = build_catalog()
    if report.errors:
        report.print()
        raise SystemExit("Invalid catalog")
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "_site"
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    for f in ("index.html", "favicon.ico"):
        shutil.copy2(ROOT / f, out / f)
    for d in ("config", "shared", "themes", "games"):
        copy_tree(ROOT / d, out / d)
    (out / "data").mkdir()
    shutil.copy2(ROOT / "data" / "categories.json", out / "data" / "categories.json")
    generated = out / "data" / "generated"
    generated.mkdir()
    (generated / "games-index.json").write_text(
        json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    generate_pages(out, catalog)
    (out / ".nojekyll").write_text("")
    print(f"Site built in {out}")


if __name__ == "__main__":
    main()
