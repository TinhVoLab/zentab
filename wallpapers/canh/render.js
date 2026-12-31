// Draws the shader wallpapers (moonlit bay, aurora, rice terraces, temple veranda, bamboo grove) and writes ../<name>.webp and ../thumb/<name>.webp.
// Usage: node wallpapers/canh/render.js [dem-trang cuc-quang binh-minh hien-chua rung-truc]     Needs Chrome, cwebp and store/screenshots/src/node_modules.
const { chromium } = require('../../store/screenshots/src/node_modules/playwright-core');
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const FILES = { 'dem-trang': 'moon.glsl', 'cuc-quang': 'aurora.glsl', 'binh-minh': 'sunrise.glsl', 'hien-chua': 'temple.glsl', 'rung-truc': 'bamboo.glsl' }, SCALE = +process.env.SCALE || 3; // drawn at 4320 wide, kept at 2880: smooth edges
function draw([src, S]) { // in the page: small tiles, so no single draw holds the GPU for long
  const c = document.createElement('canvas'); c.width = 1440 * S; c.height = 900 * S;
  const gl = c.getContext('webgl2', { preserveDrawingBuffer: true }), p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}'], [gl.FRAGMENT_SHADER, src]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o));
    gl.attachShader(p, o);
  }
  gl.linkProgram(p); gl.useProgram(p); gl.uniform1f(gl.getUniformLocation(p, 'S'), S); gl.enable(gl.SCISSOR_TEST);
  const n = 180 * S, px = new Uint8Array(4);
  for (let y = 0; y < c.height; y += n) for (let x = 0; x < c.width; x += n) { gl.scissor(x, y, n, n); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
  return c.toDataURL('image/png');
}
(async () => {
  const names = process.argv.slice(2), tmp = process.env.OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'canh-'));
  const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'] });
  for (const n of names.length ? names : Object.keys(FILES)) {
    const page = await browser.newPage(), png = path.join(tmp, n + '.png'), out = path.join(__dirname, '..');
    fs.writeFileSync(png, Buffer.from((await page.evaluate(draw, [read('common.glsl') + read(FILES[n]), SCALE])).split(',')[1], 'base64'));
    if (process.env.OUT) continue; // a draft: PNG only
    execFileSync('cwebp', ['-quiet', '-q', '78', '-m', '6', '-sharp_yuv', '-resize', '2880', '1800', png, '-o', `${out}/${n}.webp`]);
    execFileSync('cwebp', ['-quiet', '-q', '82', '-m', '6', '-resize', '320', '200', png, '-o', `${out}/thumb/${n}.webp`]);
    console.log(`${n} ${Math.round(fs.statSync(`${out}/${n}.webp`).size / 1024)} KB`);
  }
  await browser.close(); if (!process.env.OUT) fs.rmSync(tmp, { recursive: true });
})().catch(e => { console.error(String(e.message).slice(0, 900)); process.exit(1); });
