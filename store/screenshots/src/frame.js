// Puts the headline and backdrop around the raw shots. Usage: node frame.js ..
const { chromium } = require('playwright-core');
const fs = require('fs'), S = __dirname, R = process.argv[2];
const sets = {
  vi: [['1-bong-sen', 'bloom', 'Tập trung, và nhìn hoa nở', 'Mỗi phiên, một bông sen nở dần.'],
       ['2-trang-chu', 'home', 'Mỗi tab mới, một khoảng lặng', 'Một ý định cho cả ngày.'],
       ['3-nhat-ky', 'journal', 'Cuốn nhật ký lật trang thật', 'Tâm trạng từng ngày, điều biết ơn, #thẻ và tìm kiếm.'],
       ['4-go-mo', 'woodfish', 'Gõ một tiếng mõ, lòng nhẹ lại', 'Hiên chùa bên hồ sen. Mỗi tiếng mõ, sen nở thêm một chút.'],
       ['5-lan-chuoi', 'beads', 'Lần từng hạt, thở từng hơi', 'Hiên chùa đêm trăng, với câu niệm có sẵn hoặc của riêng bạn.']],
  en: [['1-lotus', 'bloom', 'Focus, and watch it bloom', 'One session, one lotus slowly opening.'],
       ['2-home', 'home', 'A quiet moment in every new tab', 'One intention for the day.'],
       ['3-journal', 'journal', 'A journal with real page turns', 'Daily moods, gratitude, #tags and search.'],
       ['4-woodfish', 'woodfish', 'One strike, and the mind settles', 'A temple veranda by a lotus pond. Each strike opens the flowers a little more.'],
       ['5-beads', 'beads', 'Bead by bead, breath by breath', 'The veranda by moonlight, with a ready-made verse or your own.']],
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
