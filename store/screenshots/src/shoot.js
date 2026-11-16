const { chromium } = require('playwright-core');
const fs = require('fs');
const S = __dirname, OUT = S + '/out';
const only = process.argv.slice(2);
const d = (off) => { const t = new Date(); t.setDate(t.getDate() + off); return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`; };
(async () => {
  fs.rmSync(S + '/profile', { recursive: true, force: true });
  const ctx = await chromium.launchPersistentContext(S + '/profile', {
    executablePath: process.env.HOME + '/Library/Caches/ms-playwright/chromium-1223/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
    headless: false, viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, locale: 'vi-VN',
    args: [`--disable-extensions-except=${S}/ext`, `--load-extension=${S}/ext`, '--window-position=-2400,0', '--lang=vi'],
  });
  const p = await ctx.newPage();
  await p.goto('chrome://newtab').catch(()=>{});
  await p.waitForTimeout(1500);
  const now = Date.now();
  const history = {}; [12,25,50,75,40,100,62].forEach((m,i)=> history[d(i-7)] = { sessions: Math.round(m/25), minutes: m });
  const journal = [-3,-2,-1].map(o => ({ date: d(o), entry: ['Hoàn thành bản nháp báo cáo','Đọc 30 trang sách','Gọi điện cho mẹ'][o+3], honored: true, createdAt: now }));
  const pages = { [d(0)]: { mood: 4, did: 'Hoàn thành bản nháp báo cáo quý và gửi cho nhóm góp ý.\nĐi bộ 20 phút quanh hồ sau bữa trưa.', grateful: 'Một buổi sáng yên tĩnh, ly cà phê ấm và cuộc gọi dài với mẹ. #biết_ơn', tomorrow: 'Chỉnh lại slide trình bày, bắt đầu sớm hơn 30 phút.', notes: '', updatedAt: now },
    [d(-1)]: { mood: 5, did: 'Đọc xong chương 3.', grateful: 'Trời mát.', updatedAt: now }, [d(-2)]: { mood: 3, notes: 'Hơi mệt.', updatedAt: now }, [d(-4)]: { mood: 4, notes: 'Tập yoga.', updatedAt: now } };
  await p.evaluate(({history, journal, pages, today}) => new Promise(r => {
    chrome.storage.sync.set({ userName: 'Minh',
      birth: { year: 1995, month: 8, day: 21, hour: 9, gender: 'male' },
      tasks: [
        { text: 'Hoàn thiện slide trình bày quý', done: false, createdAt: Date.now(), category: 'Công việc', time: '09:00' },
        { text: 'Trả lời email khách hàng', done: true, createdAt: Date.now(), category: 'Công việc', time: '10:30' },
        { text: 'Đọc 30 trang "Đắc nhân tâm"', done: false, createdAt: Date.now(), category: 'Phát triển bản thân', time: '20:00' },
        { text: 'Đi bộ 20 phút', done: true, createdAt: Date.now(), category: 'Phát triển bản thân', time: '12:30' } ],
      habits: [ { text: 'Uống đủ nước', done: true, date: today }, { text: 'Thiền 10 phút', done: true, date: today }, { text: 'Không lướt mạng sau 22h', done: false, date: today } ],
      journal }, () => chrome.storage.local.set({ zenHintSeen: true, focusHistory: history, focusStats: { date: today, sessions: 2, minutes: 50 }, journalPages: pages }, r));
  }), { history, journal, pages, today: d(0) });

  const shot = async (name, fn) => {
    if (only.length && !only.includes(name)) return;
    await p.goto(p.url()); await p.waitForTimeout(1800);
    await fn(); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${OUT}/${name}.png` }); console.log(name);
  };
  const zen = (on) => p.evaluate(on => new Promise(r => chrome.storage.local.set({ zenActive: on }, r)), on);
  const tab = (t) => p.evaluate(t => document.querySelector(`.nav-item[data-tab="${t}"]`).click(), t);

  await shot('home', async () => { await zen(true); await p.goto(p.url()); await p.waitForTimeout(1800); });
  await shot('dashboard', async () => { await zen(false); await p.goto(p.url()); await p.waitForTimeout(1800); });
  await shot('focus', async () => { await zen(false); await p.goto(p.url()); await p.waitForTimeout(1500); await tab('focus'); });
  await shot('journal', async () => { await zen(false); await p.goto(p.url()); await p.waitForTimeout(1500); await tab('journal'); });
  for (const act of ['lantern','stones','garden','breath']) await shot('relax-'+act, async () => {
    await zen(false); await p.goto(p.url()); await p.waitForTimeout(1500); await tab('focus'); await p.waitForTimeout(500);
    await p.click('[data-mode="short"]'); await p.waitForTimeout(500);
    await p.evaluate(a => document.querySelector(`[data-relax-open="${a}"]`).click(), act); await p.waitForTimeout(1200);
    if (process.env.BIG) { await p.click('#relaxSizeBtn'); await p.waitForTimeout(800); }
    const box = await p.locator('.relax-pane:not([hidden]) .relax-stage').boundingBox().catch(()=>null);
    if (act === 'lantern') for (const w of ['Áp lực deadline', 'Một lời nói vội', 'Nỗi lo ngày mai']) {
      await p.fill('.relax-pane:not([hidden]) input', w); await p.keyboard.press('Enter'); await p.waitForTimeout(1600);
    }
    if (act === 'stones' && box) for (let i = 0; i < 4; i++) {
      // follow the hanging stone until it is over the stack, then drop
      await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.3); await p.waitForTimeout(1500);
      await p.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.3); await p.waitForTimeout(2200);
    }
    if (act === 'garden' && box) { await p.mouse.move(box.x+box.width*0.15, box.y+box.height*0.5); await p.mouse.down();
      for (let t = 0; t <= 60; t++) await p.mouse.move(box.x+box.width*(0.15+0.7*t/60), box.y+box.height*(0.5+0.25*Math.sin(t/6)), { steps: 2 });
      await p.mouse.up(); }
    await p.waitForTimeout(2500);
  });
  await shot('tuvi', async () => { await zen(false); await p.goto(p.url()); await p.waitForTimeout(2000); await p.evaluate(() => document.getElementById('openAstroDetailsBtn').click()); await p.waitForTimeout(1500); });
  await ctx.close();
})();
