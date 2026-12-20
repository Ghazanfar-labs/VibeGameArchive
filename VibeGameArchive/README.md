# VibeGameArchive

An independent, manually curated archive of games you can play in your web browser. (Games made with AI tools are welcome, but AI is not required: it is just one optional detail on a game page.)
It is a static website: HTML, CSS, JavaScript and JSON. There is no server and no database.

**VibeGameArchive does not create, host or own the games it lists.** Every Play button opens the creator's original game or project page.

Live site: https://ghazanfar-labs.github.io/VibeGameArchive/

## A. How the project is organized

```
VibeGameArchive/
├── index.html              the website's single page (you never edit it to add games)
├── favicon.ico
├── config/site.json        which theme is active
├── games/                  ONE FOLDER PER GAME  <- your daily work happens here
│   └── swing-city/
│       ├── game.json       all facts about the game and its developer
│       ├── cover.webp      (optional) 16:9 cover picture
│       └── screenshots/    (optional) 16:9 pictures
├── GAME-TEMPLATE/          blank game folder to copy (never shown on the site)
├── themes/                 ONE FOLDER PER LOOK
│   └── monochrome-dark/    theme.json, style.css, responsive.css, theme.js, assets/, README.md
├── shared/                 code used by every theme
│   ├── css/base.css        structure only (no colours)
│   ├── js/                 app, game-loader, search, filters, gallery, developers, recent (recently played), ...
│   ├── images/logo/        put logo.png here
│   └── icons/
├── data/
│   ├── categories.json     list of categories
│   └── generated/games-index.json   AUTO-GENERATED catalog (do not edit)
├── scripts/                validation, catalog generator, static game pages + sitemap (Python)
└── .github/workflows/deploy.yml     the automatic build and deploy
```

## B. Add a new game (the daily routine)

1. Copy the `GAME-TEMPLATE` folder on your computer.
2. Rename the copy to the game's id, e.g. `shadow-runner` (lowercase letters, numbers, dashes). **Folder name = `id` inside game.json.**
3. Put your pictures in it (sections C and D).
4. Open `game.json` in any text editor (Notepad is fine) and fill in the values. The field-by-field guide is in `GAME-TEMPLATE/README.md`.
5. Upload the folder into `games/` on GitHub (section G).
6. Wait 1–3 minutes. The game appears in Featured (if `"featured": true`), Latest, Categories, Search, Developers and has its own detail page.

You never edit `index.html`, CSS, JavaScript or any list of games.

## C. Cover images
- Save the cover inside the game's folder as `cover.webp` (or `.jpg`/`.png`).
- Landscape 16:9 (for example 1280×720), ideally under 300 KB.
- In `game.json`: `"coverImage": "cover.webp"`. No cover yet? Use `"coverImage": null` and the site shows a neat placeholder.
- Only use pictures supplied by you, by the creator, or free to reuse. Never invent screenshots.

## D. Screenshots
- Put them in `games/<id>/screenshots/` as `screenshot-01.webp`, `screenshot-02.webp`, ... (16:9).
- List each one: `"screenshots": ["screenshots/screenshot-01.webp", "screenshots/screenshot-02.webp"]`
- No screenshots yet? Use `[]`.
- A file named in game.json that does not exist makes the build fail with a message telling you which one.

## E. Developer information
Everything about the developer goes inside the same `game.json` (`"developer": { ... }`). No separate developer file.
If you add a second game by the same person, copy the SAME `developer.id`. The site recognises it and shows ONE profile listing both games. If the details differ between two games, the first game's details are used and the build prints a warning.
Unknown things stay `null` / `""`. Hidden fields are simply not shown.

## F. AI model information and sources (optional)
AI is **optional**. Most games can simply use `"aiTools": []`. Fill this only if the game was made with AI tools and you can show where that was stated.
```json
"aiTools": [
  { "name": "AI Model Name", "verified": true, "note": "creator-stated", "source": "https://link-to-where-they-said-it" }
]
```
- `verified: true` only if the creator (or another reliable source) states it, and give that link in `source`.
- `note` is shown after the name, e.g. "AI Model Name (creator-stated)".
- Not known? Use `"aiTools": []`. Never guess.

## G. Upload a game folder through the GitHub website
1. Open https://github.com/Ghazanfar-labs/VibeGameArchive and click the `games` folder.
2. Click **Add file → Upload files**.
3. Drag your game folder (for example `shadow-runner`) from your computer into the page. GitHub keeps its sub-folders.
4. Scroll down, type a message like `Add Shadow Runner`, choose **Commit directly to the main branch**, click **Commit changes**.
5. Click the **Actions** tab to watch it run. A green tick means the site is updated.

To change a game later, upload the changed files again (same names) or edit `game.json` on GitHub with the pencil icon.

## H. How the automatic deployment works
GitHub Pages cannot look inside folders while a visitor browses, so the catalog is built **before** publishing:

1. You commit to `main`.
2. GitHub Actions starts `.github/workflows/deploy.yml`.
3. `scripts/validate-games.py` checks every game folder. A problem stops the run with a readable message (see section K). **The live site stays exactly as it was.**
4. `scripts/generate-game-index.py` writes `data/generated/games-index.json`.
5. `scripts/build-site.py` copies only the needed files into `_site/` (no template, no scripts) and also creates a plain web page for each game at `games/<id>/` plus `sitemap.xml` and `robots.txt`, so search engines can find every game.
6. The site in `_site/` is deployed to GitHub Pages.

The workflow only has the permissions it needs (read the repository; the deploy job may publish Pages).

### One-time setting: switch Pages to "GitHub Actions"
Do this once, after uploading the new files:
1. Repository **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions** (it currently says "Deploy from a branch").
3. Go to the **Actions** tab. If no run started, open "Build and deploy site" and click **Run workflow**.
4. When it is green, open https://ghazanfar-labs.github.io/VibeGameArchive/

## I. Add a new theme
Short version (full steps in `themes/README.md`):
1. Copy `themes/monochrome-dark` to `themes/<new-name>`.
2. In the new `theme.json` set `"id"` and `"name"` (id = folder name). In `theme.js` change the id inside `window.VGA_THEMES['...']`.
3. Edit `style.css` / `responsive.css`. Put theme-only pictures in the new theme's `assets/` folder.
4. Switch to it (next section).
Each theme lives only in its own folder, and the website loads only the active theme.

## J. Switch the active theme
Open `config/site.json` and change the value:
```json
{ "activeTheme": "monochrome-dark" }
```
to the folder name of another theme. Commit. This is the only place the theme is chosen.

## K. Troubleshooting
When something is wrong, open the **Actions** tab, click the red run, click **build**, and read the red lines. Each starts with `games/<folder>` and says how to fix it. A summary also appears at the top of the run page.

| Message | Meaning / fix |
|---|---|
| `There is no game.json in this folder` | Copy GAME-TEMPLATE's `game.json` into the folder. |
| `game.json is not valid JSON ... line 12` | A missing comma/quote, or a comma after the last item. Paste the file into jsonlint.com. |
| `"id" must be the same as the folder name` | Rename the folder or fix the id. |
| `Duplicate game id` | Two games use the same id. |
| `"coverImage" says "cover.webp" but that file does not exist` | Upload the picture with that exact name (watch upper/lower case) or set it to `null`. |
| `not a valid link` | Links must start with `https://`. |
| `category "X" is not in data/categories.json` | Only a warning. The game is shown under "Other". Add the category to `data/categories.json` if you want it. |
| Site shows "The archive could not be loaded" | Pages is not yet set to GitHub Actions, or the first run has not finished. |
| Logo missing | Put `logo.png` in `shared/images/logo/`. |
| Old version still showing | Press Ctrl+F5 (hard refresh). |

You can also test on your own computer: `python3 scripts/validate-games.py`.

## L. Categories, tags and filters
- **Categories** live in `data/categories.json` (25 now, including Arcade, Shooter, Fighting, Sports, Sci-Fi, Survival, Roguelike, Tower Defense, Idle & Clicker, Music & Rhythm, Board & Card, Trivia & Word, Sandbox, Educational). To add one, add a line like `{"id": "metroidvania", "name": "Metroidvania"}` and use that exact name in a game's `category` list. An unknown category is shown as "Other" with a warning.
- **Extra details per game (all optional):** `players`, `devices`, `price` and `tags`. The Discover page can filter by them. If you leave a detail empty, that game simply does not match that filter, so only fill what you know is true.
- **Discover page options:** search (title, developer, category, tag, description), Category (with counts), Players, Device, Price, AI tool used, Availability, sorting (Newest, Hot & popular first, Recently played, Oldest, A–Z) and quick chips (Hot, Popular, Featured, Recently played).

## M. Hot, Popular and Recently played
- **Hot** and **Popular**: set `"hot": true` and/or `"popular": true` in a game's `game.json`. They appear as badges, as home page sections ("Hot games", "Popular games") and as filters. These are **your curated picks**. A static website cannot count visitors, so there are no automatic or invented numbers. Do not mark a game popular unless it truly is.
- **Recently played:** when a visitor clicks **Play Game**, that game is remembered in *their own browser* (on that device only) and shown in a "Recently played" section on the home page and under the "Recently played" chip. Nothing is sent to any server, there is no account, and the visitor can press **Clear history** any time. A visitor who has never played anything sees no such section.

## Rules of this archive
No invented screenshots, ratings, statistics, release dates, AI-model claims or developer details. Unknown means `null`. If the real creator is not known, set `"credited": false` in the developer block.
