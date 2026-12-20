"""Shared logic for validating game folders and building the catalog.
Used by validate-games.py, generate-game-index.py and build-site.py.
Only the Python standard library is needed."""
import datetime
import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
IMAGE_EXT = {".webp", ".jpg", ".jpeg", ".png", ".gif", ".avif"}
ID_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
RELEASE_RE = re.compile(r"^\d{4}(-\d{2}(-\d{2})?)?$")
STATUSES = ("playable", "project")
GAME_KEYS = {"id", "title", "description", "shortDescription", "category", "categories", "developer",
             "aiTools", "releaseDate", "coverImage", "screenshots", "playUrl", "projectUrl",
             "controls", "status", "featured", "dateAdded", "tags", "players", "devices", "price", "hot", "popular"}
DEV_KEYS = {"id", "name", "bio", "profileImage", "website", "github", "x", "otherLinks", "credited"}
PLAYERS = ("single", "multiplayer", "both")
DEVICES = ("desktop", "mobile", "tablet")
PRICES = ("free", "paid", "freemium")
AI_KEYS = {"name", "verified", "note", "source"}


class Report:
    def __init__(self):
        self.errors, self.warnings = [], []

    def error(self, folder, msg, fix=None):
        self.errors.append((folder, msg, fix))

    def warn(self, folder, msg):
        self.warnings.append((folder, msg))

    def print(self):
        for f, m in self.warnings:
            print(f"WARNING  games/{f}: {m}")
        for f, m, fix in self.errors:
            print(f"ERROR    games/{f}: {m}")
            if fix:
                print(f"         How to fix: {fix}")
            if os.environ.get("GITHUB_ACTIONS"):
                print(f"::error file=games/{f}/game.json::{m}")
        summary = os.environ.get("GITHUB_STEP_SUMMARY")
        if summary and (self.errors or self.warnings):
            with open(summary, "a", encoding="utf-8") as fh:
                if self.errors:
                    fh.write("## A game folder has a problem, so the site was NOT updated\n\n")
                    fh.write("The website that is already online is unchanged. Fix the items below and commit again.\n\n")
                    for f, m, fix in self.errors:
                        fh.write(f"- **games/{f}**: {m}" + (f"  \n  How to fix: {fix}" if fix else "") + "\n")
                if self.warnings:
                    fh.write("\n### Warnings (the site still builds)\n\n")
                    for f, m in self.warnings:
                        fh.write(f"- games/{f}: {m}\n")


def is_url(v):
    try:
        u = urlparse(v)
    except Exception:
        return False
    return u.scheme in ("http", "https") and "." in (u.netloc or "") and " " not in v


def load_categories(root=ROOT):
    with open(root / "data" / "categories.json", encoding="utf-8") as fh:
        return [c["name"] for c in json.load(fh)]


def _s(v):
    return v.strip() if isinstance(v, str) else v


def check_url(rep, folder, label, v):
    """Return a clean url string or None. Records an error for a bad (non-empty) value."""
    v = _s(v)
    if v in (None, ""):
        return None
    if not isinstance(v, str) or not is_url(v):
        rep.error(folder, f'"{label}" is not a valid link ({v!r}).',
                  'Use a full link that starts with https:// , or write null if there is none.')
        return None
    return v


def check_image(rep, folder, gdir, label, v):
    """Return path relative to the game folder (posix) or None."""
    v = _s(v)
    if v in (None, ""):
        return None
    if not isinstance(v, str):
        rep.error(folder, f'"{label}" must be text such as "cover.webp".')
        return None
    p = (gdir / v).resolve()
    try:
        p.relative_to(gdir.resolve())
    except ValueError:
        rep.error(folder, f'"{label}" ({v}) points outside the game folder.', "Keep every image inside this game's folder.")
        return None
    if p.suffix.lower() not in IMAGE_EXT:
        rep.error(folder, f'"{label}" ({v}) is not an image type I know.', "Use .webp, .jpg, .png, .gif or .avif.")
        return None
    if not p.is_file():
        rep.error(folder, f'"{label}" says "{v}" but that file does not exist in games/{folder}/.',
                  "Add the image file with exactly that name, or set the field to null (or remove it from the list).")
        return None
    return p.relative_to(gdir.resolve()).as_posix()


def validate_game(rep, folder, gdir, categories):
    gj = gdir / "game.json"
    if not gj.is_file():
        rep.error(folder, "There is no game.json in this folder.",
                  "Copy GAME-TEMPLATE/game.json into this folder. (Folders starting with _ are ignored.)")
        return None
    try:
        raw = json.loads(gj.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        rep.error(folder, f"game.json is not valid JSON: {e.msg} at line {e.lineno}, column {e.colno}.",
                  "Check for a missing comma, a missing quote, or a comma after the last item. You can paste the file into https://jsonlint.com/")
        return None
    except UnicodeDecodeError:
        rep.error(folder, "game.json is not saved as UTF-8 text.", "Save the file again as UTF-8.")
        return None
    if not isinstance(raw, dict):
        rep.error(folder, "game.json must be one JSON object starting with { and ending with }.")
        return None
    for k in raw:
        if k not in GAME_KEYS:
            rep.warn(folder, f'unknown field "{k}" is ignored (check the spelling).')

    n0 = len(rep.errors)
    gid = _s(raw.get("id"))
    if not isinstance(gid, str) or not ID_RE.match(gid or ""):
        rep.error(folder, f'"id" must be lowercase letters, numbers and dashes (got {gid!r}).', 'Example: "shadow-runner"')
    elif gid != folder:
        rep.error(folder, f'"id" ("{gid}") must be the same as the folder name ("{folder}").',
                  f'Rename the folder to "{gid}" or change "id" to "{folder}".')
    title, desc = _s(raw.get("title")), _s(raw.get("description"))
    if not title or not isinstance(title, str):
        rep.error(folder, 'Required field "title" is missing or empty.')
    if not desc or not isinstance(desc, str):
        rep.error(folder, 'Required field "description" is missing or empty.')
    short = _s(raw.get("shortDescription")) or None
    if short is not None and not isinstance(short, str):
        rep.error(folder, '"shortDescription" must be text or null.')
        short = None

    cats = raw.get("category", raw.get("categories"))
    if isinstance(cats, str):
        cats = [cats]
    if not isinstance(cats, list) or not cats or not all(isinstance(c, str) and c.strip() for c in cats):
        rep.error(folder, 'Required field "category" must be a list with at least one name, like ["Action"].')
        cats = []
    out_cats = []
    for c in cats:
        c = c.strip()
        match = next((k for k in categories if k.lower() == c.lower()), None)
        if match is None:
            rep.warn(folder, f'category "{c}" is not in data/categories.json, so it is shown as "Other".')
            match = "Other"
        if match not in out_cats:
            out_cats.append(match)

    dev = raw.get("developer")
    dev_out = None
    if not isinstance(dev, dict):
        rep.error(folder, 'Required field "developer" is missing. It needs at least "id" and "name".')
    else:
        for k in dev:
            if k not in DEV_KEYS:
                rep.warn(folder, f'unknown developer field "{k}" is ignored.')
        did, dname = _s(dev.get("id")), _s(dev.get("name"))
        if not isinstance(did, str) or not ID_RE.match(did or ""):
            rep.error(folder, f'"developer.id" must be lowercase letters, numbers and dashes (got {did!r}).', 'Example: "jane-doe"')
        if not dname or not isinstance(dname, str):
            rep.error(folder, 'Required field "developer.name" is missing or empty.')
        cred = dev.get("credited", True)
        if not isinstance(cred, bool):
            rep.error(folder, '"developer.credited" must be true or false (no quotes).')
            cred = True
        other = []
        ol = dev.get("otherLinks") or []
        if not isinstance(ol, list):
            rep.error(folder, '"developer.otherLinks" must be a list.')
            ol = []
        for i, l in enumerate(ol):
            if not isinstance(l, dict) or not _s(l.get("label")):
                rep.error(folder, f'developer.otherLinks item {i+1} needs a "label" and a "url".')
                continue
            u = check_url(rep, folder, f"developer.otherLinks[{i+1}].url", l.get("url"))
            if u:
                other.append({"label": _s(l["label"]), "url": u})
        bio = _s(dev.get("bio")) or ""
        dev_out = {"id": did, "name": dname, "credited": cred, "bio": bio if isinstance(bio, str) else "",
                   "profileImage": check_image(rep, folder, gdir, "developer.profileImage", dev.get("profileImage")),
                   "website": check_url(rep, folder, "developer.website", dev.get("website")),
                   "github": check_url(rep, folder, "developer.github", dev.get("github")),
                   "x": check_url(rep, folder, "developer.x", dev.get("x")),
                   "otherLinks": other}

    tools = raw.get("aiTools") or []
    if isinstance(tools, str):
        tools = [tools]
    if not isinstance(tools, list):
        rep.error(folder, '"aiTools" must be a list.')
        tools = []
    tools_out = []
    for i, t in enumerate(tools):
        if isinstance(t, str):
            t = {"name": t, "verified": False}
        if not isinstance(t, dict) or not _s(t.get("name")):
            rep.error(folder, f'aiTools item {i+1} needs a "name".')
            continue
        for k in t:
            if k not in AI_KEYS:
                rep.warn(folder, f'unknown aiTools field "{k}" is ignored.')
        src = check_url(rep, folder, f"aiTools[{i+1}].source", t.get("source"))
        ver = t.get("verified") is True
        if ver and not src:
            rep.warn(folder, f'AI tool "{t["name"]}" is marked verified but has no "source" link.')
        tools_out.append({"name": _s(t["name"]), "verified": ver, "note": _s(t.get("note")) or None, "source": src})

    rel = _s(raw.get("releaseDate")) or None
    if rel is not None and not (isinstance(rel, str) and RELEASE_RE.match(rel)):
        rep.error(folder, f'"releaseDate" must look like "2026-03-15" or be null (got {rel!r}).')
        rel = None
    added = _s(raw.get("dateAdded"))
    ok_date = False
    if isinstance(added, str) and DATE_RE.match(added):
        try:
            datetime.date.fromisoformat(added)
            ok_date = True
        except ValueError:
            pass
    if not ok_date:
        rep.error(folder, f'Required field "dateAdded" must be a real date like "2026-12-14" (got {added!r}).')

    status = _s(raw.get("status"))
    if status not in STATUSES:
        rep.error(folder, f'"status" must be "playable" or "project" (got {status!r}).')
    play = check_url(rep, folder, "playUrl", raw.get("playUrl"))
    proj = check_url(rep, folder, "projectUrl", raw.get("projectUrl"))
    if not play and not proj:
        rep.error(folder, 'Add at least one of "playUrl" or "projectUrl" so visitors can reach the original game.')
    if status == "playable" and not play:
        rep.error(folder, '"status" is "playable" but "playUrl" is empty.', 'Add the play link or change status to "project".')
    feat = raw.get("featured", False)
    if not isinstance(feat, bool):
        rep.error(folder, '"featured" must be true or false (no quotes).')
        feat = False
    ctl = _s(raw.get("controls")) or None
    if ctl is not None and not isinstance(ctl, str):
        rep.error(folder, '"controls" must be text or null.')
        ctl = None

    tags, tags_in = [], raw.get("tags") or []
    if not isinstance(tags_in, list):
        rep.error(folder, '"tags" must be a list like ["3D", "Pixel Art"].')
    else:
        for t in tags_in:
            t = _s(t)
            if not isinstance(t, str) or not t or len(t) > 30:
                rep.error(folder, f'each tag must be short text (30 letters at most), got {t!r}.')
            elif t.lower() not in [x.lower() for x in tags]:
                tags.append(t)
        if len(tags) > 12:
            rep.warn(folder, "only the first 12 tags are used.")
            tags = tags[:12]
    players = _s(raw.get("players")) or None
    if players is not None and players not in PLAYERS:
        rep.error(folder, f'"players" must be one of {", ".join(PLAYERS)} or null (got {players!r}).')
        players = None
    dev_in = raw.get("devices") or []
    if isinstance(dev_in, str):
        dev_in = [dev_in]
    devices = []
    if not isinstance(dev_in, list):
        rep.error(folder, '"devices" must be a list like ["desktop", "mobile"].')
    else:
        for d in dev_in:
            d = _s(d).lower() if isinstance(_s(d), str) else d
            if d not in DEVICES:
                rep.error(folder, f'"devices" can only contain {", ".join(DEVICES)} (got {d!r}).')
            elif d not in devices:
                devices.append(d)
    price = _s(raw.get("price")) or None
    if price is not None and price not in PRICES:
        rep.error(folder, f'"price" must be one of {", ".join(PRICES)} or null (got {price!r}).')
        price = None
    flags = {}
    for k in ("hot", "popular"):
        v = raw.get(k, False)
        if not isinstance(v, bool):
            rep.error(folder, f'"{k}" must be true or false (no quotes).')
            v = False
        flags[k] = v

    cover = check_image(rep, folder, gdir, "coverImage", raw.get("coverImage"))
    shots_in = raw.get("screenshots") or []
    shots = []
    if not isinstance(shots_in, list):
        rep.error(folder, '"screenshots" must be a list like ["screenshots/screenshot-01.webp"].')
    else:
        for i, s in enumerate(shots_in):
            p = check_image(rep, folder, gdir, f"screenshots[{i+1}]", s)
            if p:
                shots.append(p)

    if len(rep.errors) > n0:
        return None
    base = f"games/{folder}/"
    return ({"id": gid, "title": title, "shortDescription": short, "description": desc, "categories": out_cats,
             "developerId": dev_out["id"], "aiTools": tools_out, "releaseDate": rel,
             "coverImage": base + cover if cover else None, "screenshots": [base + s for s in shots],
             "playUrl": play, "projectUrl": proj, "controls": ctl, "status": status,
             "featured": feat, "hot": flags["hot"], "popular": flags["popular"], "tags": tags, "players": players,
             "devices": devices, "price": price, "dateAdded": added}, dev_out, folder)


def merge_developers(rep, items):
    """items: list of (developer_dict, folder). Same id => same developer (merged, never duplicated)."""
    devs, first = {}, {}
    for d, folder in items:
        d = dict(d)
        if d["profileImage"]:
            d["profileImage"] = f"games/{folder}/{d['profileImage']}"
        cur = devs.get(d["id"])
        if cur is None:
            devs[d["id"]], first[d["id"]] = d, folder
            continue
        for k in ("name", "bio", "profileImage", "website", "github", "x"):
            if not cur[k] and d[k]:
                cur[k] = d[k]
            elif cur[k] and d[k] and cur[k] != d[k]:
                rep.warn(folder, f'developer "{d["id"]}": "{k}" differs from games/{first[d["id"]]}/game.json. Using the first one. Make them match to remove this warning.')
        urls = {l["url"] for l in cur["otherLinks"]}
        cur["otherLinks"] += [l for l in d["otherLinks"] if l["url"] not in urls]
    return sorted(devs.values(), key=lambda x: x["name"].lower())


def build_catalog(root=ROOT):
    """Return (catalog_dict_or_None, Report)."""
    rep = Report()
    gdir = root / "games"
    categories = load_categories(root)
    games, devs, seen = [], [], {}
    folders = sorted(p for p in gdir.iterdir() if p.is_dir() and not p.name.startswith((".", "_"))) if gdir.is_dir() else []
    # Spot ids that are used by more than one folder (gives a clearer message than "id must equal folder name")
    claimed = {}
    for p in folders:
        try:
            raw = json.loads((p / "game.json").read_text(encoding="utf-8"))
            claimed.setdefault(str(raw.get("id", "")).strip().lower(), []).append(p.name)
        except Exception:
            pass  # problems in this file are reported below
    for gid, names in claimed.items():
        if gid and len(names) > 1:
            for n in names:
                others = ", ".join("games/" + o for o in names if o != n)
                rep.error(n, f'Duplicate game id "{gid}": the same id is also used by {others}.', "Every game needs its own unique id (and the folder name must match it).")
    for p in folders:
        res = validate_game(rep, p.name, p, categories)
        if not res:
            continue
        g, d, folder = res
        key = g["id"].lower()
        if key in seen:
            rep.error(folder, f'Duplicate game id "{g["id"]}": it is already used by games/{seen[key]}.', "Every game needs its own unique id.")
            continue
        seen[key] = folder
        games.append(g)
        devs.append((d, folder))
    if rep.errors:
        return None, rep
    games.sort(key=lambda g: (g["dateAdded"], g["id"]), reverse=False)
    games.sort(key=lambda g: g["dateAdded"], reverse=True)
    return {"schemaVersion": 1, "games": games, "developers": merge_developers(rep, devs)}, rep


def check_links(catalog):
    """Optional: ask each external link if it answers. Only prints warnings (sites can be slow or block bots)."""
    import urllib.request
    urls = set()
    for g in catalog["games"]:
        for k in ("playUrl", "projectUrl"):
            if g[k]:
                urls.add((g["id"], g[k]))
    for d in catalog["developers"]:
        for k in ("website", "github", "x"):
            if d[k]:
                urls.add((d["id"], d[k]))
    bad = 0
    for who, u in sorted(urls):
        try:
            req = urllib.request.Request(u, method="HEAD", headers={"User-Agent": "VibeGameArchive-link-check"})
            with urllib.request.urlopen(req, timeout=10) as r:
                code = r.status
        except Exception as e:
            code = getattr(e, "code", None) or str(e)
        if not isinstance(code, int) or code >= 400:
            if code in (403, 405, 429, 999):
                continue  # site refuses bots; not necessarily broken
            bad += 1
            print(f"LINK?    {who}: {u} -> {code}")
    print(f"Link check finished: {bad} link(s) need a look.")
