"""Static, crawlable game pages built from the validated catalog."""
from html import escape
from pathlib import Path
import json
import xml.etree.ElementTree as ET
from urllib.parse import quote

BASE = "https://ghazanfar-labs.github.io/VibeGameArchive/"
PREFIX = "/VibeGameArchive/"


def esc(value):
    return escape(str(value), quote=True)


def asset(path):
    return PREFIX + quote(path, safe="/")


def render_game(game, developer, theme):
    title = game["title"] + " — VibeGameArchive"
    desc = game["shortDescription"] or game["description"]
    desc = " ".join(desc.split())
    if len(desc) > 160:
        desc = desc[:157].rsplit(" ", 1)[0] + "…"
    canonical = BASE + "games/" + game["id"] + "/"
    cover = game["coverImage"]
    image_meta = ""
    if cover:
        image_url = BASE + quote(cover, safe="/")
        image_meta = f'<meta property="og:image" content="{esc(image_url)}">\n<meta name="twitter:image" content="{esc(image_url)}">'
    card = "summary_large_image" if cover else "summary"
    media = (f'<div class="media r169 big"><img src="{esc(asset(cover))}" alt="{esc(game["title"])} cover"></div>'
             if cover else '<div class="media r169 big"><div class="ph">Cover image not yet added</div></div>')
    shots = "".join(f'<div class="media r169"><img loading="lazy" src="{esc(asset(p))}" alt="{esc(game["title"])} screenshot {i}"></div>'
                    for i, p in enumerate(game["screenshots"], 1))
    screenshots = f'<h2 class="mt">Screenshots</h2><div class="shots">{shots}</div>' if shots else ""
    links = []
    for key, label, cls in (("playUrl", "Play Game", "btn"), ("projectUrl", "View Project", "btn btn-ghost")):
        if game[key]:
            play = f' data-play-id="{esc(game["id"])}"' if key == "playUrl" else ""
            links.append(f'<a class="{cls}" href="{esc(game[key])}" target="_blank" rel="noopener noreferrer"{play}>{label}</a>')
    labels = {"players": {"single": "Single-player", "multiplayer": "Multiplayer", "both": "Single-player & multiplayer"},
              "devices": {"desktop": "Desktop", "mobile": "Mobile", "tablet": "Tablet"},
              "price": {"free": "Free", "paid": "Paid", "freemium": "Free with paid extras"}}
    tools = ", ".join(t["name"] + (f' ({t["note"]})' if t["note"] else "") for t in game["aiTools"])
    facts = [("Players", labels["players"].get(game.get("players"))),
             ("Devices", ", ".join(labels["devices"][d] for d in game.get("devices", []))),
             ("Price", labels["price"].get(game.get("price"))),
             ("Tags", ", ".join(game.get("tags", []))),
             ("AI model / tools", tools), ("Release date", game["releaseDate"]),
             ("Controls", game["controls"]), ("Added to archive", game["dateAdded"])]
    rows = "".join(f'<div class="row"><dt>{esc(k)}</dt><dd>{esc(v)}</dd></div>' for k, v in facts if v)
    badges = ('<span class="tag tag-hot">Hot</span>' if game.get("hot") else "") + \
             ('<span class="tag tag-pop">Popular</span>' if game.get("popular") else "")
    cats = badges + "".join(f'<span class="tag">{esc(c)}</span>' for c in game["categories"])
    if developer and developer.get("credited", True):
        creator = f'<a href="{esc(PREFIX + "#/developer/" + quote(game["developerId"]))}">{esc(developer["name"])}</a>'
    else:
        creator = f'<span>{esc(developer["name"]) if developer else "Creator not credited"}</span>'
    nav = "".join(f'<a href="{PREFIX}#/{route}">{label}</a>' for route, label in
                  (("", "Home"), ("discover", "Discover Games"), ("developers", "Developers"), ("about", "About")))
    return f'''<!doctype html>
<html lang="en" class="theme-ready"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{esc(canonical)}">
<meta property="og:type" content="website">
<meta property="og:url" content="{esc(canonical)}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta name="twitter:card" content="{card}">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
{image_meta}
<link rel="stylesheet" href="{PREFIX}shared/css/base.css">
<link rel="stylesheet" href="{PREFIX}themes/{esc(theme)}/style.css">
<link rel="stylesheet" href="{PREFIX}themes/{esc(theme)}/responsive.css">
</head><body>
<a class="skip" href="#app">Skip to content</a>
<header class="site-header"><div class="wrap bar">
<a class="brand" href="{PREFIX}#/"><span class="brand-name">VibeGameArchive</span></a>
<button class="nav-toggle" aria-expanded="false" aria-controls="nav" aria-label="Toggle navigation"><span></span><span></span><span></span></button>
<nav id="nav" class="nav" aria-label="Main">{nav}</nav></div></header>
<main id="app" tabindex="-1"><article class="wrap page detail">
<a class="back" href="{PREFIX}#/discover">All games</a>
<div class="detail-grid"><div class="detail-main">{media}{screenshots}</div>
<aside class="detail-side"><div class="meta">{cats}</div><h1>{esc(game["title"])}</h1>
<p class="by">by {creator}</p>
<div class="actions">{"".join(links)}</div>
<p class="fine">VibeGameArchive links to the original game or project.</p></aside></div>
<div class="detail-grid below"><div class="detail-main"><h2>About this game</h2>
<p class="body">{esc(game["description"])}</p></div><dl class="facts">{rows}</dl></div>
</article></main>
<footer class="site-footer"><div class="wrap foot"><div><span class="brand-name">VibeGameArchive</span>
<p class="muted">A manually curated archive of games you can play on the web.</p></div>
<nav aria-label="Footer">{nav}</nav></div></footer>
<script src="{PREFIX}shared/js/recent.js"></script>
<script>document.querySelector('.nav-toggle').addEventListener('click', function () {{
var open = document.querySelector('.site-header').classList.toggle('open');
this.setAttribute('aria-expanded', String(open));
}});</script>
</body></html>'''


def generate_pages(out, catalog):
    theme = json.loads((Path(__file__).resolve().parent.parent / "config/site.json").read_text(encoding="utf-8"))["activeTheme"]
    homepage = out / "index.html"
    html = homepage.read_text(encoding="utf-8")
    marker = "<!-- static-game-links -->"
    if html.count(marker) != 1:
        raise ValueError("Missing static game links marker in homepage")
    items = "".join(
        f'<li><a href="{PREFIX}games/{esc(g["id"])}/">{esc(g["title"])}</a></li>'
        for g in catalog["games"])
    section = ('<section class="wrap section" aria-labelledby="archive-entries">'
               '<h2 id="archive-entries">Game archive entries</h2>'
               f'<ul>{items}</ul></section>')
    homepage.write_text(html.replace(marker, section), encoding="utf-8")
    developers = {d["id"]: d for d in catalog["developers"]}
    urls = [BASE]
    seen = set()
    for game in catalog["games"]:
        gid = game["id"]
        if gid in seen:
            raise ValueError(f"Duplicate game ID: {gid}")
        seen.add(gid)
        target = out / "games" / gid / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(render_game(game, developers.get(game["developerId"]), theme), encoding="utf-8")
        urls.append(BASE + "games/" + gid + "/")
    ns = "http://www.sitemaps.org/schemas/sitemap/0.9"
    ET.register_namespace("", ns)
    root = ET.Element(f"{{{ns}}}urlset")
    for url in urls:
        node = ET.SubElement(root, f"{{{ns}}}url")
        ET.SubElement(node, f"{{{ns}}}loc").text = url
    ET.ElementTree(root).write(out / "sitemap.xml", encoding="utf-8", xml_declaration=True)
    (out / "robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: " + BASE + "sitemap.xml\n", encoding="utf-8")
