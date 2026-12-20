# GAME-TEMPLATE (copy me)

This folder is a blank template. It lives OUTSIDE the `games/` folder, so the website never shows it.

## Steps to add a new game

1. **Copy** this whole `GAME-TEMPLATE` folder on your computer.
2. **Rename** the copy to the game's ID: lowercase letters, numbers and dashes only. Example: `shadow-runner`.
3. **Move** the renamed folder inside `games/` (so you have `games/shadow-runner/`).
4. **Replace `cover.webp`** with the game's real cover picture (landscape 16:9). Delete it and set `"coverImage": null` if you have none yet.
5. **Add screenshots** into the `screenshots/` folder (16:9 landscape).
6. **Open `game.json`** in a text editor and change the values (see the field guide below).
7. **Upload** the `games/shadow-runner` folder to GitHub (README section "Upload through the GitHub website"). The site updates itself in a few minutes.

The folder name MUST be the same as `"id"` in game.json.

## Field guide for game.json

| Field | Required? | What to write |
|---|---|---|
| `id` | yes | Same as the folder name. Lowercase letters, numbers, dashes. |
| `title` | yes | The game's name. |
| `description` | yes | Full description. Only true facts. |
| `shortDescription` | no | One line for cards. |
| `category` | yes | One or more names from `data/categories.json` (Action, Adventure, Arcade, Board & Card, Casual, Educational, Fighting, Horror, Idle & Clicker, Music & Rhythm, Platformer, Puzzle, Racing, Roguelike, RPG, Sandbox, Sci-Fi, Shooter, Simulation, Sports, Strategy, Survival, Tower Defense, Trivia & Word, Other). Example: `["Action", "Puzzle"]` |
| `developer.id` | yes | Lowercase-with-dashes id, e.g. `jane-doe`. Use the SAME id for every game by the same person. |
| `developer.name` | yes | Their name. |
| `developer.credited` | no | `true` (default). Write `false` when the real creator is NOT known. The name is then shown as plain text and no developer profile is created. |
| `developer.bio` | no | Short biography, or `""`. |
| `developer.profileImage` | no | A square picture inside this folder, e.g. `"developer.webp"`, or `null`. |
| `developer.website` / `github` / `x` | no | Full link starting with `https://`, or `null`. |
| `developer.otherLinks` | no | List like `[{"label": "Itch.io", "url": "https://..."}]` or `[]`. |
| `aiTools` | no | AI is NOT required. Leave `[]` for games not made with AI (or when unknown). If AI tools were used, list them: Each has `name`, `verified` (true only if the creator or a reliable source says so), `note` (for example `"creator-stated"`), `source` (link to where it was said). Use `[]` if unknown. |
| `releaseDate` | no | `"2026-03-15"` or `null`. |
| `coverImage` | no | `"cover.webp"` or `null`. The file must exist. |
| `screenshots` | no | List of paths, e.g. `["screenshots/screenshot-01.webp"]`, or `[]`. Files must exist. |
| `playUrl` | one of these two | The original playable link. |
| `projectUrl` | one of these two | The creator's project/source page. |
| `controls` | no | Text, or `null`. |
| `status` | yes | `"playable"` (playUrl works) or `"project"` (project page only). |
| `featured` | no | `true` shows it in "Featured games" on the home page. |
| `hot` | no | `true` puts it in "Hot games" on the home page and gives it a **Hot** badge. This is YOUR pick; the site has no visitor counters. |
| `popular` | no | `true` puts it in "Popular games" and gives it a **Popular** badge. Also your pick. Only mark games you know are well known. |
| `players` | no | `"single"`, `"multiplayer"`, `"both"`, or `null` if you are not sure. |
| `devices` | no | List with any of `"desktop"`, `"mobile"`, `"tablet"`. Use `[]` if you are not sure. |
| `price` | no | `"free"`, `"paid"`, `"freemium"` (free with paid extras), or `null` if you are not sure. |
| `tags` | no | Short extra labels, like `["3D", "Pixel Art", "Open Source"]` (up to 12, each up to 30 letters). `[]` for none. |
| `dateAdded` | yes | Today's date as `"YYYY-MM-DD"`. |

Never invent information. Use `null` or `[]` when you do not know.

## Example: a game made with AI (only if it really was)

```json
"aiTools": [
  { "name": "AI Model Name", "verified": true, "note": "creator-stated", "source": "https://link-to-where-they-said-it" }
]
```

`verified` is `true` only when the creator or a reliable source says so, and `source` is the link to that statement. Games that were not made with AI, or where you do not know, keep `"aiTools": []`.
