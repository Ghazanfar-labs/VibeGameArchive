#!/usr/bin/env python3
"""Check every folder in games/ and print readable problems. Exit code 1 if any game is invalid.
Usage:  python3 scripts/validate-games.py [--check-links]"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import catalog_lib as lib


def main():
    catalog, rep = lib.build_catalog()
    rep.print()
    if rep.errors:
        print(f"\nFAILED: {len(rep.errors)} problem(s) found. Nothing was published.")
        return 1
    print(f"OK: {len(catalog['games'])} game(s) and {len(catalog['developers'])} developer(s) are valid.")
    if "--check-links" in sys.argv:
        lib.check_links(catalog)
    return 0


if __name__ == "__main__":
    sys.exit(main())
