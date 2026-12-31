# Store screenshots

`vi/` and `en/` hold the five 1280×800 images for each Store listing language.

Regenerate:

1. `unzip dist/zentab-<version>.zip -d store/screenshots/src/ext`
2. `cd store/screenshots/src && npm i playwright-core` (uses Playwright's Chrome for Testing in `~/Library/Caches/ms-playwright`)
3. `node shoot.js` (Vietnamese) and `LANG_UI=en node shoot.js` (English) load the extension with sample data, each shot at its own time of day and on its own wallpaper, and write raw 2240×1400 shots to `out/vi/` and `out/en/` (name shots after the command to take only those; `home-end`, `wrap-up`, `tasks` and `stats` are extras, not used in the listing)
4. `node frame.js ..` adds the headline and a backdrop made from the shot itself, and writes `../vi` and `../en`
