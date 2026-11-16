# Store screenshots

`vi/` and `en/` hold the five 1280×800 images for each Store listing language.

Regenerate:

1. `unzip dist/zentab-<version>.zip -d store/screenshots/src/ext`
2. `cd store/screenshots/src && npm i playwright-core` (uses Playwright's Chrome for Testing in `~/Library/Caches/ms-playwright`)
3. `node shoot.js` loads the extension with sample data (name, tasks, journal, focus history, birth date) and writes raw shots to `out/` (`BIG=1 node shoot.js relax-lantern` for the enlarged lantern scene, saved as `out/relax-lantern-big.png`)
4. `node frame.js ..` adds the caption in each language and writes `../vi` and `../en`
