# Themes

One folder per theme. A theme folder holds ONLY that theme's files, so you can always tell what belongs to what.

```
themes/
└── monochrome-dark/        <- theme ID = folder name
    ├── theme.json          id, name, which CSS/JS files to load
    ├── style.css
    ├── responsive.css
    ├── theme.js            (optional)
    ├── assets/             images or fonts used only by this theme
    └── README.md
```

The website loads ONLY the theme named in `config/site.json`:

```json
{ "activeTheme": "monochrome-dark" }
```

## Add a new theme
1. Copy the whole `themes/monochrome-dark` folder and rename the copy, e.g. `themes/midnight-gaming`.
2. Open the new `theme.json` and change `"id"` and `"name"`. The `id` MUST equal the folder name.
3. Open `theme.js` and change the ID inside `window.VGA_THEMES['...']` to the new id (or delete the `"js"` line from theme.json if you do not need a script).
4. Edit `style.css` and `responsive.css` to change colours and looks. Put theme-only images in the new theme's `assets/` folder and refer to them from CSS with a path like `url("assets/background.webp")` (paths in CSS are relative to the CSS file).
5. Update the new theme's `README.md`.
6. To use it, change `activeTheme` in `config/site.json`.

Do not copy theme CSS into `shared/`, and never put two themes' files in one folder.
