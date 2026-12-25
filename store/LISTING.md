# Chrome Web Store — hồ sơ đăng ZenTab 1.6.0

Gói tải lên: chạy `./scripts/package.sh` → `dist/zentab-1.6.0.zip`.

## Thông tin cửa hàng (Store listing)

Tên và mô tả ngắn lấy từ `_locales/<lang>/messages.json` (tối đa 132 ký tự); `default_locale` là `en`, nên mọi ngôn ngữ khác ngoài tiếng Việt thấy bản tiếng Anh. Trên Dashboard, thêm hai ngôn ngữ cho listing: **Tiếng Việt** (bên dưới) và **English** (mục *English listing* ở cuối file).

**Tên (vi):** ZenTab: Tập trung tối giản

**Mô tả ngắn (vi):**
Biến tab mới thành góc tĩnh lặng: ý định mỗi ngày, Pomodoro, nhật ký, nhiệm vụ, góc thư giãn và lá số Tử Vi.

**Danh mục:** Productivity (Năng suất) · **Ngôn ngữ giao diện:** Tiếng Việt, English

**Mô tả chi tiết (vi):** — bản chữ thường để copy: `store/description-vi.txt`

```
🆕 MỚI TRONG 1.6
• Nghỉ một phút: sau khoảng 45 phút ở máy, Trang chủ nhắc bạn nhìn xa 20 giây hoặc giãn cổ, vai, cổ tay trong một phút
• Giờ tan làm: báo trước khi hết giờ, giúp bạn khép ngày và chọn việc đầu tiên cho sáng mai. Sáng hôm sau, việc đó đã đợi sẵn
• Nhiệm vụ thành một danh sách gọn: tick, sửa tại chỗ, kéo để xếp thứ tự, bấm Tập trung để bắt đầu ngay
• Trang chủ, AI Mentor và Thống kê thoáng hơn, nhường chỗ cho hình nền
• Nhật ký tự lưu chắc chắn hơn, kể cả khi mở nhiều tab
• Chín hình nền vẽ mới

ZenTab biến tab mới thành một góc tĩnh lặng giúp bạn tập trung vào điều quan trọng nhất trong ngày.

☀ Ý ĐỊNH MỖI SÁNG
Mỗi tab mới hỏi bạn một câu: "Điều gì quan trọng nhất hôm nay?" — viết một dòng (có gợi ý sẵn), rồi bắt đầu phiên tập trung. Bên dưới là một hàng lối tắt gọn gàng tới các trang bạn hay mở.

⏱ TẬP TRUNG (POMODORO)
Một bông sen nở dần theo phiên. Chọn độ dài phiên, nghỉ ngắn, nghỉ dài, toàn màn hình, phím tắt, thống kê phút tập trung 7 ngày.

📓 NHẬT KÝ
Cuốn sổ lật trang thật, hai kiểu giấy, chấm tâm trạng, câu hỏi cuối ngày, tìm kiếm, #thẻ, xuất Markdown, in theo tháng và sao lưu. Câu nói của ngày hiện ngay trong sổ.

✅ NHIỆM VỤ, GHI CHÚ, THÓI QUEN, SƠ ĐỒ Ý TƯỞNG
Danh sách việc gọn, một dòng một việc. Xoá nhầm? Bấm hoàn tác.

💬 LỜI NHẮN & LỜI HỎI THĂM
Câu nói đổi theo thời điểm trong ngày; giữ câu bạn thích, ẩn câu không hợp, tự thêm câu của riêng mình. Mỗi ngày một lời hỏi thăm nhẹ nhàng.

👀 NGHỈ MẮT & GIÃN NGƯỜI
Một lời nhắc nhỏ khi bạn đã ngồi lâu: nhìn xa 20 giây, hoặc một phút giãn cổ, vai, cổ tay. Tắt được trong Cài đặt.

🌿 GÓC THƯ GIÃN
Hít thở, bóp bóng xốp, vườn cát thiền, thả đèn hoa đăng, xếp đá cân bằng — mở rộng toàn khung khi cần. Âm thanh nền mưa, sóng, gió rừng tạo ngay trong trình duyệt, cùng một bản nhạc nền ZenTab bật trong Cài đặt.

🪷 ẢNH NỀN
Mười lăm cảnh vẽ sẵn, hoặc ảnh của riêng bạn. Chữ tự đổi độ tương phản theo ảnh.

☯ LÁ SỐ TỬ VI & GIỜ HOÀNG ĐẠO
Bát Tự, lá số Tử Vi, đại hạn, giờ hoàng đạo, âm lịch. Tính ngay trên máy.

✨ AI MENTOR (TUỲ CHỌN)
Dùng khoá Gemini API của riêng bạn để nhận lời khuyên mỗi ngày dựa trên nhiệm vụ và lá số.

🌏 NGÔN NGỮ & MÁY CŨ
Giao diện tiếng Việt và tiếng Anh. Mỗi ngày một câu tiếng Anh văn phòng có phát âm (cụm từ: XD-English). Chế độ nhẹ giúp máy cũ chạy mượt.

🔒 RIÊNG TƯ
Không máy chủ, không tài khoản, không quảng cáo, không theo dõi. Chỉ xin một quyền: storage.
```

**Ảnh chụp màn hình đã bản địa hoá** (1280×800, mỗi ngôn ngữ 5 ảnh, có chú thích):
- Tiếng Việt: `store/screenshots/vi/` — bông sen, trang chủ, nhật ký, góc thư giãn, Tử Vi
- English: `store/screenshots/en/` — lotus, home, journal, relax, Zi Wei chart (giao diện tiếng Anh)

Cách chụp lại: `store/screenshots/src/README.md`.

**Ảnh quảng cáo:** `store/promo-tile-440x280.png` (nhỏ, bắt buộc) và `store/promo-marquee-1400x560.png` (marquee, tuỳ chọn). Nguồn: `store/promo/promo.html`, xuất lại bằng `store/promo/render.js`.

## Quyền riêng tư (Privacy practices)

**Mục đích duy nhất (Single purpose):**
Thay trang tab mới bằng một không gian tập trung: ý định trong ngày, đồng hồ Pomodoro, nhiệm vụ, nhật ký và các tiện ích hỗ trợ tập trung.

**Lý do xin quyền `storage`:**
Lưu cài đặt, nhiệm vụ, nhật ký, ghi chú, thói quen và trạng thái giao diện của người dùng ngay trong Chrome (storage.sync để đồng bộ giữa các máy, storage.local cho dữ liệu lớn như nhật ký và ảnh nền).

**Host permissions:** không có.

**Mã từ xa (Remote code):** Không. Mọi JavaScript đều nằm trong gói; các yêu cầu mạng chỉ lấy dữ liệu JSON (Gemini API, Open-Meteo, ipapi.co).

**Dữ liệu được xử lý** — đánh dấu trong biểu mẫu:
- [x] Thông tin nhận dạng cá nhân — ngày giờ sinh, giới tính gửi tới Gemini API khi người dùng tự nhập khoá API.
- [x] Thông tin liên lạc cá nhân — nội dung người dùng nhập vào AI Mentor / Sơ đồ ý tưởng, gửi tới Gemini API.
- [x] Vị trí — địa chỉ IP gửi tới ipapi.co để đoán thành phố xem thời tiết; tên địa phương / toạ độ gần đúng gửi tới Open-Meteo.

Xác nhận cả ba cam kết: không bán dữ liệu cho bên thứ ba; không dùng hay chuyển dữ liệu cho mục đích không liên quan tới mục đích duy nhất; không dùng để đánh giá tín dụng hay cho vay.

**URL chính sách bảo mật:** https://tinhvolab.github.io/zentab/privacy.html (GitHub Pages, phục vụ từ thư mục `docs/` trên nhánh `main`).

## Ghi chú cho người duyệt (Test instructions)

```
Không cần tài khoản. Mở một tab mới để thấy ZenTab.
Tính năng AI là tuỳ chọn và dùng khoá Gemini API của chính người dùng (Cài đặt → AI Mentor); mọi tính năng khác hoạt động không cần khoá.
```

## English listing

**Name:** ZenTab: Minimalist Focus

**Short description:**
A calm new tab for deep focus: daily intention, Pomodoro timer, journal, tasks and a quiet corner to breathe.

**Detailed description:** — plain text to copy: `store/description-en.txt`

```
🆕 NEW IN 1.6
• Take a minute: after about 45 minutes at the computer, Home suggests looking away for 20 seconds or a one-minute stretch for neck, shoulders and wrists
• End of workday: a heads-up before you finish, then a short wrap-up where you pick the first thing for tomorrow. It’s waiting for you in the morning
• Tasks are now one light list: tick, edit in place, drag to reorder, press Focus to begin
• Home, AI Mentor and Stats are calmer and leave more room for the wallpaper
• The journal saves more reliably, even with several tabs open
• Nine newly drawn wallpapers

ZenTab turns every new tab into a quiet place to focus on what matters most today.

☀ ONE INTENTION A DAY
Each new tab asks one question: "What matters most today?" Write a single line (suggestions included), then start a focus session. A small row of shortcuts sits underneath.

⏱ FOCUS (POMODORO)
A lotus opens as you focus. Choose your session length, short and long breaks, full screen, keyboard shortcuts, and a 7-day chart of focused minutes.

📓 JOURNAL
A notebook with real page turning, two paper styles, mood dots, an evening question, search, #tags, Markdown export, monthly printing and backup.

✅ TASKS, NOTES, HABITS, MIND MAP
A light list, one line per task. Deleted something by mistake? Undo it.

💬 DAILY WORDS
A quote that follows the time of day: keep the ones you love, hide the rest, add your own. Once a day, a gentle check-in asks how you are.

👀 REST YOUR EYES & STRETCH
A small reminder when you’ve been sitting for a while: look away for 20 seconds, or stretch your neck, shoulders and wrists for a minute. You can turn it off in Settings.

🌿 A CORNER TO BREATHE
Guided breathing, a squishy stress ball, a zen sand garden, floating lanterns and stone balancing, each able to fill the screen. Rain, waves and forest wind generated in the browser, plus an optional ZenTab music track.

🪷 WALLPAPERS
Fifteen drawn scenes, or your own photo. Text adjusts its contrast to the image.

☯ ZI WEI ASTROLOGY & LUNAR CALENDAR
Zi Wei (Tử Vi) chart, Four Pillars (BaZi), auspicious hours and the lunar date, calculated on your device.

✨ AI MENTOR (OPTIONAL)
Bring your own Gemini API key for daily advice based on your tasks and chart.

🌏 LANGUAGES & OLDER COMPUTERS
English and Vietnamese interface. Daily office English with audio for Vietnamese speakers (phrases: XD-English). Lite mode keeps older computers smooth.

🔒 PRIVATE
No servers, no account, no ads, no tracking. One permission: storage.
```

**Reviewer notes (English):**

```
No account needed. Open a new tab to see ZenTab. The interface follows the browser language (English or Vietnamese) and can be switched in Settings → General.
AI features are optional and use the user's own Gemini API key (Settings → AI Mentor); everything else works without a key.
```
