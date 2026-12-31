// Draws the three lotus wallpapers (one lake at dawn, dusk and night) and writes ../sen-*.webp and ../thumb/sen-*.webp.
// Usage: node wallpapers/sen/render.js [som chieu ngoc]     Needs Chrome, cwebp and store/screenshots/src/node_modules.
const { chromium } = require('../../store/screenshots/src/node_modules/playwright-core');
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
(async () => {
  const names = process.argv.slice(2), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sen-'));
  const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'] });
  await Promise.all((names.length ? names : ['som', 'chieu', 'ngoc']).map(async n => {
    const page = await browser.newPage();
    await page.addScriptTag({ content: `window.SCALE = 2; window.WATER_SHADER = ${JSON.stringify(read('water.glsl'))};` });
    await page.addScriptTag({ content: read('pond.js') });
    const png = path.join(tmp, n + '.png'), out = path.join(__dirname, '..');
    fs.writeFileSync(png, Buffer.from((await page.evaluate(n => window.render(n), n)).split(',')[1], 'base64'));
    execFileSync('cwebp', ['-quiet', '-q', '78', '-m', '6', '-sharp_yuv', png, '-o', `${out}/sen-${n}.webp`]);
    execFileSync('cwebp', ['-quiet', '-q', '82', '-m', '6', '-resize', '320', '200', png, '-o', `${out}/thumb/sen-${n}.webp`]);
    console.log(`sen-${n} ${Math.round(fs.statSync(`${out}/sen-${n}.webp`).size / 1024)} KB`);
  }));
  await browser.close(); fs.rmSync(tmp, { recursive: true });
})();
