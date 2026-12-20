#!/usr/bin/env python3
"""Read every games/<id>/game.json, validate, and write data/generated/games-index.json.
If any game is invalid, nothing is written and the exit code is 1.
Usage:  python3 scripts/generate-game-index.py"""
import json
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import catalog_lib as lib


def main():
    catalog, rep = lib.build_catalog()
    rep.print()
    if rep.errors:
        print(f"\nFAILED: {len(rep.errors)} problem(s) found. The catalog was NOT changed.")
        return 1
    out = lib.ROOT / "data" / "generated" / "games-index.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"OK: wrote {out.relative_to(lib.ROOT)} with {len(catalog['games'])} game(s) and {len(catalog['developers'])} developer(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
