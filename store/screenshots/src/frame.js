const { chromium } = require('playwright-core');
const fs = require('fs'), S = __dirname, R = process.argv[2];
const sets = {
 vi: [['2-trang-chu','home','Mỗi tab mới, một khoảng lặng','Một câu hỏi mỗi ngày, và lời nhắc nghỉ mắt khi bạn ngồi lâu.'],
      ['1-bong-sen','bloom','Tập trung, và nhìn hoa nở','Mỗi phiên là một bông sen mở dần. Xong phiên, hoa nở trọn.'],
      ['3-nhat-ky','journal','Cuốn nhật ký lật trang thật','Tâm trạng, điều biết ơn, việc ngày mai, #thẻ và tìm kiếm.'],
      ['4-goc-thu-gian','relax-lantern-big','Góc thư giãn trong giờ nghỉ','Thả đèn hoa đăng, xếp đá, vườn cát, hít thở.'],
      ['5-tu-vi','tuvi','Lá số Tử Vi & giờ hoàng đạo','Tính ngay trên máy, không gửi đi đâu.']],
 en: [['2-home','home','A quiet moment in every new tab','One question a day, and a nudge to rest your eyes.'],
      ['1-lotus','bloom','Focus, and watch it bloom','Each session opens a lotus, petal by petal, to full bloom.'],
      ['3-journal','journal','A journal with real page turns','Mood, gratitude, tomorrow’s plan, #tags and search.'],
      ['4-relax','relax-lantern-big','A corner to breathe on your breaks','Float lanterns, rake a sand garden, breathe slowly.'],
      ['5-tuvi','tuvi','Zi Wei astrology & lunar calendar','Your chart and auspicious hours, calculated on your device.']],
};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/Library/Caches/ms-playwright/chromium-1223/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  for (const [lang, list] of Object.entries(sets)) {
    fs.mkdirSync(`${R}/${lang}`, { recursive: true });
    for (const [file, src, t, s] of list) {
      await p.goto(`file://${S}/frame.html?` + new URLSearchParams({ t, s, img: `file://${S}/out/${lang}/${src}.png` }));
      await p.waitForTimeout(400);
      await p.screenshot({ path: `${R}/${lang}/${file}.png` }); console.log(lang, file);
    }
  }
  await b.close();
})();
