# scripts/

Small Python programs (Python 3.8+, no extra installs). GitHub runs them for you; you only need them on your own computer if you want to test before uploading.

| File | What it does |
|---|---|
| `validate-games.py` | Checks every folder in `games/` and prints plain-English problems. Exit code 1 = a problem was found. Add `--check-links` to also ping external links (warnings only). |
| `generate-game-index.py` | Runs the same checks, then writes `data/generated/games-index.json`. Writes nothing if any game is invalid. |
| `build-site.py` | Copies only the files the website needs into `_site/` (leaves out GAME-TEMPLATE, scripts, READMEs, game.json). |
| `catalog_lib.py` | The shared checking code used by the three scripts above. |

Run on your computer (optional):

    python3 scripts/validate-games.py
    python3 scripts/generate-game-index.py

## What is checked
`game.json` exists and is valid JSON; `id` is unique and equals the folder name; required fields exist; `cover` and screenshot files exist; links look like `https://...`; categories are known (unknown ones become "Other" with a warning); developer data is valid; the same developer `id` in several games is merged into ONE profile (a warning appears if their details disagree).

Folders in `games/` whose name starts with `_` or `.` are ignored, so you can park a draft as `games/_my-draft`.
