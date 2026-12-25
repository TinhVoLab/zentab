const { chromium } = require('playwright-core');
const fs = require('fs');
const S = __dirname, LANG = process.env.LANG_UI === 'en' ? 'en' : 'vi', OUT = S + '/out/' + LANG;
const EN = LANG === 'en';
fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
const d = (off) => { const t = new Date(); t.setDate(t.getDate() + off); return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`; };
(async () => {
  fs.rmSync(S + '/profile-' + LANG, { recursive: true, force: true });
  const ctx = await chromium.launchPersistentContext(S + '/profile-' + LANG, {
    executablePath: process.env.HOME + '/Library/Caches/ms-playwright/chromium-1223/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
    headless: false, /* --headless=new below: extensions load, no window */ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, locale: EN ? 'en-US' : 'vi-VN',
    args: [`--disable-extensions-except=${S}/ext`, `--load-extension=${S}/ext`, '--headless=new', EN ? '--lang=en-US' : '--lang=vi'],
  });
  const p = await ctx.newPage();
  await p.goto('chrome://newtab').catch(()=>{});
  await p.waitForTimeout(1500);
  // Interface language, fixed so the shots never depend on the machine's Chrome language
  await p.evaluate(l => { localStorage.setItem('zt-lang', l); localStorage.setItem('zt-lang-checked', '1'); }, LANG);
  const now = Date.now();
  const history = {}; [12,25,50,75,40,100,62].forEach((m,i)=> history[d(i-7)] = { sessions: Math.round(m/25), minutes: m });
  const journal = [-3,-2,-1].map(o => ({ date: d(o), entry: (EN ? ['Finish the report draft','Read 30 pages','Call Mom'] : ['Hoàn thành bản nháp báo cáo','Đọc 30 trang sách','Gọi điện cho mẹ'])[o+3], honored: true, createdAt: now }));
  const pages = EN ? { [d(0)]: { mood: 4, did: 'Finished the quarterly report draft and sent it to the team for feedback.\nWalked around the lake for 20 minutes after lunch.', grateful: 'A quiet morning, a warm coffee and a long call with Mom. #gratitude', tomorrow: 'Polish the slides and start 30 minutes earlier.', notes: '', updatedAt: now },
    [d(-1)]: { mood: 5, did: 'Finished chapter 3.', grateful: 'Cool weather.', updatedAt: now }, [d(-2)]: { mood: 3, notes: 'A bit tired.', updatedAt: now }, [d(-4)]: { mood: 4, notes: 'Yoga.', updatedAt: now } } : { [d(0)]: { mood: 4, did: 'Hoàn thành bản nháp báo cáo quý và gửi cho nhóm góp ý.\nĐi bộ 20 phút quanh hồ sau bữa trưa.', grateful: 'Một buổi sáng yên tĩnh, ly cà phê ấm và cuộc gọi dài với mẹ. #biết_ơn', tomorrow: 'Chỉnh lại slide trình bày, bắt đầu sớm hơn 30 phút.', notes: '', updatedAt: now },
    [d(-1)]: { mood: 5, did: 'Đọc xong chương 3.', grateful: 'Trời mát.', updatedAt: now }, [d(-2)]: { mood: 3, notes: 'Hơi mệt.', updatedAt: now }, [d(-4)]: { mood: 4, notes: 'Tập yoga.', updatedAt: now } };
  await p.evaluate(({history, journal, pages, today, EN}) => new Promise(r => {
    chrome.storage.sync.set({ userName: EN ? 'Alex' : 'Minh',
      birth: { year: 1995, month: 8, day: 21, hour: 9, gender: 'male' },
      tasks: EN ? [
        { text: 'Finish the quarterly slides', done: false, createdAt: Date.now() },
        { text: 'Reply to client emails', done: true, createdAt: Date.now() },
        { text: 'Read 30 pages of "Deep Work"', done: false, createdAt: Date.now() },
        { text: 'Walk for 20 minutes', done: true, createdAt: Date.now() } ] : [
        { text: 'Hoàn thiện slide trình bày quý', done: false, createdAt: Date.now() },
        { text: 'Trả lời email khách hàng', done: true, createdAt: Date.now() },
        { text: 'Đọc 30 trang "Đắc nhân tâm"', done: false, createdAt: Date.now() },
        { text: 'Đi bộ 20 phút', done: true, createdAt: Date.now() } ],
      habits: EN ? [ { text: 'Drink enough water', done: true, date: today }, { text: 'Meditate 10 minutes', done: true, date: today }, { text: 'No scrolling after 10 pm', done: false, date: today } ] : [ { text: 'Uống đủ nước', done: true, date: today }, { text: 'Thiền 10 phút', done: true, date: today }, { text: 'Không lướt mạng sau 22h', done: false, date: today } ],
      journal }, () => chrome.storage.local.set({ zenHintSeen: true, greetState: { date: today, milestones: [] }, focusHistory: history, focusStats: { date: today, sessions: 2, minutes: 50 }, journalPages: pages }, r));
  }), { history, journal, pages, today: d(0), EN });

  const shot = async (name, fn) => {
    if (only.length && !only.includes(name)) return;
    await p.goto(p.url()); await p.waitForTimeout(1800);
    await fn(); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${OUT}/${name}.png` }); console.log(name);
  };
  const zen = (on) => p.evaluate(on => new Promise(r => chrome.storage.local.set({ zenActive: on }, r)), on);
  const tab = (t) => p.evaluate(t => document.querySelector(`.nav-item[data-tab="${t}"]`).click(), t);

  // 9:15 in the morning, after a while at the computer: the reminder to rest shows under the date
  if (!only.length || only.includes('home')) {
    await zen(true);
    const at = new Date(); at.setHours(9, 15, 0, 0);
    await p.evaluate(now => chrome.storage.local.set({ activeTab: 'home', restState: { date: '', start: now - 50 * 60000, last: now - 60000, asked: 0, skips: 0, next: 'eyes' } }), at.getTime());
    const h = await ctx.newPage();
    await h.clock.setFixedTime(at);
    await h.goto(p.url()); await h.waitForTimeout(2500);
    await h.screenshot({ path: `${OUT}/home.png` }); console.log('home');
    await h.close();
  }
  await shot('dashboard', async () => { await zen(false); await p.goto(p.url()); await p.waitForTimeout(1800); });
  await shot('focus', async () => { await zen(false); await p.goto(p.url()); await p.waitForTimeout(1500); await tab('focus'); });
  // The end of a session: full bloom, ripples and pollen, caught in the act
  await shot('bloom', async () => { await zen(false); await p.goto(p.url()); await p.waitForTimeout(1500); await tab('focus'); await p.waitForTimeout(600);
    await p.evaluate('timeLeft = 2; toggleTimer()'); await p.waitForTimeout(3200); });
  await shot('journal', async () => { await zen(false); await p.goto(p.url()); await p.waitForTimeout(1500); await tab('journal'); });
  for (const act of ['lantern-big','lantern','stones','garden','breath']) await shot('relax-'+act, async () => {
    const big = act.endsWith('-big'); if (big) return scene('lantern', true); return scene(act, false);
  });
  async function scene(act, big) {
    await zen(false); await p.goto(p.url()); await p.waitForTimeout(1500); await tab('focus'); await p.waitForTimeout(500);
    await p.click('[data-mode="short"]'); await p.waitForTimeout(500);
    await p.evaluate(a => document.querySelector(`[data-relax-open="${a}"]`).click(), act); await p.waitForTimeout(1200);
    if (big) { await p.click('#relaxSizeBtn'); await p.waitForTimeout(800); }
    const box = await p.locator('.relax-pane:not([hidden]) .relax-stage').boundingBox().catch(()=>null);
    if (act === 'lantern') for (const w of (EN ? ['Deadline pressure', 'Words said in haste', 'Worry about tomorrow'] : ['Áp lực deadline', 'Một lời nói vội', 'Nỗi lo ngày mai'])) {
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
  }
  await shot('tuvi', async () => { await zen(false); await p.goto(p.url()); await p.waitForTimeout(1500); await tab('home'); await p.waitForTimeout(800); await p.evaluate(() => document.getElementById('openAstroDetailsBtn').click()); await p.waitForTimeout(1500); });
  await ctx.close();
})();
