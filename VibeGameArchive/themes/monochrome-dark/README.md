# Theme: monochrome-dark

The approved black-and-white identity of VibeGameArchive: deep black and charcoal surfaces, white text, soft-grey secondary text, subtle borders, almost no accent colour (it matches the monochrome GA controller logo).

## Files in this theme (and only these belong to it)

| File | What it does |
|---|---|
| `theme.json` | Theme ID, name, and the list of files to load |
| `style.css` | Colours (CSS variables at the top), typography, layout and component looks |
| `responsive.css` | Tablet and phone adjustments |
| `theme.js` | Optional theme script (hooks `init` and `onRoute`) |
| `assets/` | Theme-only images/fonts (currently empty) |

Shared structure that every theme relies on lives in `shared/css/base.css`, not here.

## To change a colour
Open `style.css`. The variables at the very top (`--bg`, `--text`, `--line` ...) control the palette.
