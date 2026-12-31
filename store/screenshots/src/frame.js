// Puts the headline and backdrop around the raw shots. Usage: node frame.js ..
const { chromium } = require('playwright-core');
const fs = require('fs'), S = __dirname, R = process.argv[2];
const sets = {
  vi: [['1-bong-sen', 'bloom', 'Tập trung, và nhìn hoa nở', 'Xong một phiên, sen nở trọn. Rồi nghỉ một chút trong góc thư giãn.'],
       ['2-trang-chu', 'home-end', 'Mỗi tab mới, một khoảng lặng', 'Một ý định cho cả ngày, và lời nhắc khép ngày khi đến giờ nghỉ.'],
       ['3-nhiem-vu', 'tasks', 'Việc hôm nay, gọn một danh sách', 'Thêm, tick, kéo để xếp lại. Bấm Tập trung là bắt đầu.'],
       ['4-nhat-ky', 'journal', 'Cuốn nhật ký lật trang thật', 'Tâm trạng từng ngày, điều biết ơn, #thẻ và tìm kiếm.'],
       ['5-go-mo', 'woodfish', 'Gõ một tiếng mõ, lòng nhẹ lại', 'Hiên chùa bên hồ sen. Mỗi tiếng mõ, sen nở thêm một chút.']],
  en: [['1-lotus', 'bloom', 'Focus, and watch it bloom', 'Finish a session and the lotus opens. Then take a quiet break.'],
       ['2-home', 'home-end', 'A quiet moment in every new tab', 'One intention for the day, and a gentle nudge when it’s time to stop.'],
       ['3-tasks', 'tasks', 'Today, in one light list', 'Add, tick, drag to reorder. Press Focus to begin.'],
       ['4-journal', 'journal', 'A journal with real page turns', 'Daily moods, gratitude, #tags and search.'],
       ['5-woodfish', 'woodfish', 'One strike, and the mind settles', 'A temple veranda by a lotus pond. Each strike opens the flowers a little more.']],
};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/Library/Caches/ms-playwright/chromium-1223/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  for (const [lang, list] of Object.entries(sets)) {
    fs.mkdirSync(`${R}/${lang}`, { recursive: true });
    for (const [file, src, t, s] of list) {
      const img = n => `file://${S}/out/${lang}/${n}.png`;
      // The journal's cream paper would wash the backdrop out: it borrows the lotus pond behind it
      await p.goto(`file://${S}/frame.html?` + new URLSearchParams({ t, s, img: img(src), bg: img(src === 'journal' ? 'bloom' : src) }));
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(300);
      await p.screenshot({ path: `${R}/${lang}/${file}.png` });
      console.log(lang, file);
    }
  }
  await b.close();
})();
