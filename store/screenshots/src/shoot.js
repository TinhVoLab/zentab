// Raw shots of the extension with sample data, into out/<lang>/. See README.md.
const { chromium } = require('playwright-core');
const fs = require('fs');
const S = __dirname, EN = process.env.LANG_UI === 'en', LANG = EN ? 'en' : 'vi', OUT = `${S}/out/${LANG}`;
const only = process.argv.slice(2);
const L = (vi, en) => EN ? en : vi;
const day = off => { const t = new Date(); t.setDate(t.getDate() + off); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
const at = (h, m) => { const t = new Date(); t.setHours(h, m, 0, 0); return t; };

const task = (text, status, i) => ({ id: 't' + i, text, status, done: status === 'completed', createdAt: at(8, 0).getTime() + i, ...(status === 'completed' && { doneAt: at(11, i).getTime() }) });
const sync = {
  userName: L('Minh', 'Alex'),
  birth: { year: 1995, month: 8, day: 21, hour: 9, gender: 'male' },
  workEnd: { time: '17:30', days: 'all' },
  tasks: [
    [L('Hoàn thiện slide trình bày quý', 'Finish the quarterly slides'), 'progress'],
    [L('Chốt lịch ra mắt với nhóm thiết kế', 'Agree the launch date with design'), 'todo'],
    [L('Viết lời mở đầu cho bản tin tháng 1', 'Write the intro for the January newsletter'), 'todo'],
    [L('Đọc 30 trang "Đắc nhân tâm"', 'Read 30 pages of "Deep Work"'), 'todo'],
    [L('Trả lời email khách hàng', 'Reply to client emails'), 'completed'],
    [L('Đi bộ 20 phút sau bữa trưa', 'Walk for 20 minutes after lunch'), 'completed'],
  ].map(([t, s], i) => task(t, s, i)),
  journal: [
    [-6, L('Lên khung bài trình bày', 'Outline the presentation'), true], [-5, L('Gọi điện cho mẹ', 'Call Mom'), true],
    [-4, L('Gửi báo giá cho khách', 'Send the client quote'), true], [-3, L('Dọn lại hộp thư', 'Clear the inbox'), false],
    [-2, L('Đọc xong chương 3', 'Finish chapter 3'), true], [-1, L('Hoàn thành bản nháp báo cáo', 'Finish the report draft'), true],
    [0, L('Hoàn thiện slide trình bày quý', 'Finish the quarterly slides'), undefined],
  ].map(([o, entry, honored]) => ({ date: day(o), entry, honored, createdAt: Date.now() })),
};
const history = {};
[50, 75, 25, 100, 75, 125, 50, 100, 75, 125, 50, 150, 100, 125].forEach((m, i) => { history[day(i - 13)] = { sessions: m / 25, minutes: m }; });
const local = {
  zenHintSeen: true, zenActive: false, greetState: { date: day(0), milestones: [] },
  focusHistory: history, focusStats: { date: day(0), sessions: 5, minutes: 125 },
  journalPages: {
    [day(0)]: { mood: 4, notes: L('Buổi sáng tập trung được ba phiên liền, slide gần xong.', 'Three sessions in a row this morning. The slides are nearly there.'), did: L('Hoàn thành bản nháp báo cáo quý và gửi cho nhóm góp ý.', 'Finished the quarterly report draft and sent it to the team.'), grateful: L('Ly cà phê ấm và cuộc gọi dài với mẹ. #biết_ơn', 'A warm coffee and a long call with Mom. #gratitude'), updatedAt: Date.now() },
    [day(-1)]: { mood: 5, did: L('Đọc xong chương 3.', 'Finished chapter 3.'), grateful: L('Trời mát.', 'Cool weather.') },
    ...Object.fromEntries([[-2, 3], [-3, 4], [-4, 4], [-6, 5], [-7, 3], [-8, 4], [-10, 5], [-11, 4], [-13, 2], [-15, 4], [-17, 5], [-20, 4]].map(([o, mood]) => [day(o), { mood, notes: L('Tập yoga.', 'Yoga.') }])),
  },
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const profile = `${S}/profile-${LANG}`;
  fs.rmSync(profile, { recursive: true, force: true });
  const ctx = await chromium.launchPersistentContext(profile, {
    executablePath: process.env.HOME + '/Library/Caches/ms-playwright/chromium-1223/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
    headless: false, /* --headless=new below: extensions load, no window */
    // Smaller than a laptop screen, at double density: text stays readable in the Store's small previews
    viewport: { width: 1120, height: 700 }, deviceScaleFactor: 2, locale: EN ? 'en-US' : 'vi-VN',
    args: [`--disable-extensions-except=${S}/ext`, `--load-extension=${S}/ext`, '--headless=new', '--use-angle=metal', EN ? '--lang=en-US' : '--lang=vi'],
  });
  const first = await ctx.newPage();
  await first.goto('chrome://newtab').catch(() => {});
  await first.waitForTimeout(1500);
  const url = first.url();

  // Each shot: fresh data, its own time of day, wallpaper and view
  async function shot(name, { time, tab = 'home', wallpaper = 'senngoc', more = {}, moreSync = {} }, act) {
    if (only.length && !only.includes(name)) return;
    await first.evaluate(async ({ sync, local, LANG, wallpaper }) => {
      localStorage.setItem('zt-lang', LANG); localStorage.setItem('zt-lang-checked', '1'); localStorage.setItem('zt-wallpaper', wallpaper);
      await chrome.storage.sync.clear(); await chrome.storage.local.clear();
      await chrome.storage.sync.set(sync); await chrome.storage.local.set(local);
    }, { sync: { ...sync, ...moreSync }, local: { ...local, activeTab: tab, ...more }, LANG, wallpaper });
    const p = await ctx.newPage();
    p.on('pageerror', e => console.log(name, 'page error:', e.message));
    await p.clock.install({ time: at(...time) });
    await p.goto(url); await p.waitForTimeout(2500);
    if (act) await act(p);
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${OUT}/${name}.png` });
    console.log(LANG, name);
    await p.close();
  }

  // The last minute of a session, full screen: the lotus almost open. The bars the app dims while
  // the timer runs, the intention and the day's count are hidden for the picture
  await shot('bloom', { time: [9, 40], tab: 'focus' }, async p => {
    await p.evaluate('timeLeft = 60; toggleTimer()');
    await p.evaluate(() => document.documentElement.requestFullscreen()).catch(e => console.log('full screen:', e.message));
    await p.addStyleTag({ content: '#view-focus :is(.focus-topbar, .focus-footer, .focus-sessions, .focus-intention-display, .focus-intention-input) { visibility: hidden !important; }' });
    await p.mouse.move(560, 690); await p.waitForTimeout(4000);
  });
  // Minimal mode with the mouse at rest: the clock, the day's intention and the lake
  await shot('home', { time: [17, 5], wallpaper: 'senchieu', more: { zenActive: true }, moreSync: { dailyEnglish: false, workEnd: { time: '', days: 'all' } } }, async p => {
    await p.mouse.move(560, 400); await p.waitForTimeout(6000);
    console.log('idle:', await p.evaluate(() => document.querySelector('.app-layout').className));
  });
  await shot('home-end', { time: [17, 32], wallpaper: 'senchieu' });
  await shot('wrap-up', { time: [17, 32], wallpaper: 'senchieu' }, async p => {
    await p.evaluate(() => document.getElementById('endMenuBtn').click());
    await p.fill('#endInput', L('Chốt lịch ra mắt với nhóm thiết kế', 'Agree the launch date with design'));
  });
  await shot('tasks', { time: [14, 5], tab: 'tasks', wallpaper: 'bamboo' }, p => p.evaluate(() => { const b = document.getElementById('tkDoneBox'); if ('open' in b) b.open = true; }));
  // Its pages stay blank until Chrome hands the data over: wait for the calendar, or fail loudly
  await shot('journal', { time: [21, 10], tab: 'journal' }, p => p.waitForFunction(() => /20\d\d/.test(document.getElementById('view-journal').innerText), null, { timeout: 15000 }));
  await shot('stats', { time: [17, 5], tab: 'stats', wallpaper: 'aurora' });
  // The veranda with most of its lotuses open, just after a strike
  await shot('woodfish', { time: [6, 5], wallpaper: 'temple' }, async p => {
    await p.evaluate(() => localStorage.setItem('zt-woodfish', JSON.stringify({ day: new Date().toDateString(), n: 82, beads: 0 })));
    await p.reload(); await p.waitForTimeout(1500);
    await p.click('#navRelax'); await p.waitForTimeout(3500);
    await p.keyboard.press('Space'); await p.waitForTimeout(900); await p.keyboard.press('Space');
  });
  // The same veranda by moonlight, a string of beads in the hand
  await shot('beads', { time: [21, 40], wallpaper: 'temple' }, async p => {
    await p.evaluate(() => { localStorage.setItem('zt-woodfish', JSON.stringify({ day: new Date().toDateString(), n: 0, beads: 58 })); localStorage.setItem('zt-woodfish-prefs', JSON.stringify({ beads: true })); });
    await p.reload(); await p.waitForTimeout(1500);
    await p.click('#navRelax'); await p.waitForTimeout(1500);
    if (await p.getAttribute('#woodfishNight', 'aria-pressed') !== 'true') await p.click('#woodfishNight');
    await p.waitForTimeout(3000); await p.keyboard.press('Space'); await p.waitForTimeout(1300); await p.keyboard.press('Space');
  });
  await ctx.close();
})();
