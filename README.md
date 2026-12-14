# VibeGameArchive

An independent, manually curated archive of games made with AI tools. It is a static website (HTML, CSS, JavaScript, JSON). No server, database, or build step is needed.

**VibeGameArchive does not create, host, or own the games listed.** Every Play button opens the creator's original game or project page.

## Project structure

```
VibeGameArchive/
├── index.html              The one page (all views are loaded by JavaScript)
├── favicon.ico             Temporary favicon (see "Logo" below)
├── assets/
│   ├── css/                style.css, responsive.css
│   ├── js/                 app.js (core + routing), games.js, developers.js, game-details.js
│   ├── icons/favicon.svg   Temporary favicon (SVG)
│   └── images/
│       ├── logo/           PUT logo.png HERE
│       ├── games/          game covers and screenshots
│       ├── developers/     developer profile pictures
│       └── ui/
└── data/
    ├── games.json          all games
    ├── developers.json     all developers
    └── categories.json     category list
```

## Logo (action needed)

The logo file was not supplied when this project was built, so no logo is included. The site shows the text name "VibeGameArchive" until you add it.

1. Save your logo as `assets/images/logo/logo.png`.
2. Done. The header, footer, and social preview pick it up automatically. Logos are never stretched.
3. The current `favicon.ico` and `assets/icons/favicon.svg` are plain temporary "GA" icons. Replace them with versions made from your logo.

## Publish on GitHub Pages

1. Unzip the download. Upload the **contents** of the `VibeGameArchive` folder to your repository `Ghazanfar-labs/VibeGameArchive` (`index.html` must be at the top level of the repository). On GitHub: **Add file → Upload files**, drag everything in, then **Commit changes**.
2. Open the repository **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, **Branch** to `main`, and folder to `/ (root)`. Click **Save**.
4. Wait 1–2 minutes. Your site will be at `https://ghazanfar-labs.github.io/VibeGameArchive/`.

All paths are relative, so the site works under the `/VibeGameArchive/` subpath.

## Add a new developer

Open `data/developers.json` and add a block inside the `[ ]` (put a comma between blocks):

```json
{
  "id": "jane-doe",
  "name": "Jane Doe",
  "bio": "",
  "profileImage": "assets/images/developers/jane-doe.webp",
  "website": null,
  "github": null,
  "x": null,
  "otherLinks": [{"label": "Itch.io", "url": "https://janedoe.itch.io/"}]
}
```

- `id`: unique, lowercase, no spaces. Games refer to it.
- Use `null` (or `""` for `bio`) for anything you cannot verify. Empty fields are hidden.
- `profileImage`: square image (1:1). Use `null` to show initials.

## Add a new game

1. Add the developer first (above), if new.
2. Open `data/games.json` and add a block inside the `[ ]`:

```json
{
  "id": "my-game",
  "title": "My Game",
  "description": "Full description.",
  "shortDescription": "Optional one-line summary for cards.",
  "categories": ["Action", "Puzzle"],
  "developerId": "jane-doe",
  "aiTools": ["Model name (creator-stated)"],
  "releaseDate": null,
  "coverImage": "assets/images/games/my-game-cover.webp",
  "screenshots": ["assets/images/games/my-game-01.webp", "assets/images/games/my-game-02.webp"],
  "playUrl": "https://example.com/",
  "projectUrl": null,
  "controls": null,
  "status": "playable",
  "featured": false,
  "dateAdded": "2026-12-14"
}
```

| Field | Meaning |
|---|---|
| `id` | Unique, lowercase, no spaces |
| `title`, `description` | Required |
| `shortDescription` | Optional. Used on cards. Falls back to `description` |
| `categories` | List. Names must match `data/categories.json` |
| `developerId` | Must match an `id` in `developers.json` |
| `aiTools` | List of AI models/tools. Only add what the creator or a reliable source states. Use `[]` if unknown |
| `releaseDate` | `"YYYY-MM-DD"` or `null` |
| `coverImage` | Path to a 16:9 image, or `null` |
| `screenshots` | List of 16:9 image paths. `[]` if none |
| `playUrl` | Original playable link, or `null` |
| `projectUrl` | Creator's project/source page, or `null` |
| `controls` | Text, or `null` |
| `status` | `"playable"` or `"project"`. If `playUrl` is empty the site shows "Project page" |
| `featured` | `true` shows it in the Featured section |
| `dateAdded` | `"YYYY-MM-DD"`. Controls the "newest" order |

Rules: each record needs a comma after it except the last one. Keep quotes straight (`"`). To check your JSON, paste it into https://jsonlint.com/.

## Add images

- Put game images in `assets/images/games/`, named like `my-game-cover.webp`, `my-game-01.webp`, `my-game-02.webp`.
- Developer pictures go in `assets/images/developers/`, named like `jane-doe.webp` (square).
- Use only images supplied by you, supplied by the creator, or free to reuse. Never use invented screenshots.
- Keep each image under about 300 KB (WebP or JPG).
- Then write the path in the JSON. If an image is missing or the path is wrong, the site shows a neutral placeholder instead of a broken image.

## Update categories

Edit `data/categories.json`. Each item needs an `id` and a `name`. The `name` is what you write in a game's `categories` list.

## Check that everything works

Open your GitHub Pages link and check: the games appear, search finds a game, a category filter works, a game page opens, the Play button opens the original game in a new tab, and the developer page shows only the links you provided. Opening `index.html` by double-click will not load the data (browsers block it). Use the GitHub Pages link instead.

## Images still needed

- `assets/images/logo/logo.png` (your logo)
- Swing City: cover image and screenshots, from Jake Fitzgerald or with his permission (`swing-city-cover.webp`, `swing-city-01.webp`, …)
- Optional: Jake Fitzgerald's profile picture and bio
