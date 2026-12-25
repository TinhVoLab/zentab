# Store screenshots

`vi/` and `en/` hold the five 1280×800 images for each Store listing language.

Regenerate:

1. `unzip dist/zentab-<version>.zip -d store/screenshots/src/ext`
2. `cd store/screenshots/src && npm i playwright-core` (uses Playwright's Chrome for Testing in `~/Library/Caches/ms-playwright`)
3. `node shoot.js` (Vietnamese) and `LANG_UI=en node shoot.js` (English) load the extension with sample data (name, tasks, journal, focus history, birth date) and write raw shots to `out/vi/` and `out/en/`, in that interface language with sample data in that language (`relax-lantern-big` is the enlarged lantern scene; name shots after the command to take only those)
4. `node frame.js ..` adds the caption in each language and writes `../vi` and `../en`
