// English for views — keys are the exact Vietnamese source text (see i18n.js)
ZenI18n.add({
  // ---- Pomodoro timer
  'Bắt đầu {n} phút tập trung': 'Focus for {n} minutes',
  'Tập trung': 'Focus',
  'Nghỉ ngơi': 'Break',
  'Mở màn Tập trung': 'Open Focus',
  '▶ Bắt đầu phiên': '▶ Start a session',
  'Tạm dừng': 'Pause',
  'Bắt đầu': 'Start',

  // ---- Quotes
  'Đã giữ lại · bấm để bỏ': 'Kept · click to remove',
  'Giữ lại câu này': 'Keep this quote',

  // ---- Focus view: auspicious hours
  'Giờ hoàng đạo hôm nay: {list}': 'Auspicious hours today: {list}',
  'Giờ hoàng đạo <b>{name}</b> · đến {end}': 'Auspicious hour <b>{name}</b> · until {end}',
  'Hoàng đạo tiếp theo: <b>{name}</b> {range}': 'Next auspicious hour: <b>{name}</b> {range}',

  // ---- Starter habits (shown until the user saves their own list)
  'Thiền định (10 phút)': 'Meditate (10 min)',
  'Uống đủ nước': 'Drink enough water',
  'Đọc sách (30 phút)': 'Read (30 min)',

  // ---- Quick tools
  'Ghi chú': 'Notes',
  'Ghi chú nhanh ở đây... Tự động lưu sau mỗi thay đổi.': 'Quick notes go here… Saved automatically as you type.',
  'Ý tưởng': 'Ideas',
  'Thêm ý tưởng mới...': 'Add a new idea…',
  'Chưa có ý tưởng nào.': 'No ideas yet.',
  'Mở sơ đồ ý tưởng': 'Open mind map',
  'Sơ đồ ›': 'Map ›',
  'Thói quen': 'Habits',
  'Thêm thói quen...': 'Add a habit…',

  // ---- Board
  'Tập trung vào việc này': 'Focus on this',
  'Chuyển về Đang làm': 'Move back to In progress',
  'Chuyển về Cần làm': 'Move back to To do',
  'Chuyển sang Đang làm': 'Move to In progress',
  'Chuyển sang Đã xong': 'Move to Done',
  'Xoá việc này': 'Delete this task',

  // ---- AI Mentor: context panel
  'Ngày hiện tại': 'Today',
  'Bản mệnh chiêm tinh': 'Astrology profile',
  'Cung mệnh & lá số': 'Life palace & Zi Wei chart',
  'Nhiệm vụ hôm nay': 'Today’s tasks',
  'Cần làm ({n}):': 'To do ({n}):',
  'Không có việc chưa hoàn thành.': 'Nothing left to do.',
  'Tư vấn Giờ Hoàng Đạo': 'Ask about auspicious hours',
  'Đã xong:': 'Done:',
  'Dựa trên lá số Tử Vi của tôi và ngày hôm nay, hãy tư vấn chọn Giờ Hoàng Đạo cát lành nhất để thực hiện công việc này: "{task}". Hãy chỉ ra cách làm việc hanh thông theo chiêm tinh và tránh các hạn xấu.':
    'Based on my Zi Wei chart and today’s date, which auspicious hour is best for this task: "{task}"? Show me how to approach it smoothly according to the chart, and which times to avoid.',

  // ---- AI Mentor: suggested prompts
  'Dựa trên danh sách nhiệm vụ của tôi, hãy sắp xếp thứ tự ưu tiên cho hôm nay và chia thành các phiên Pomodoro {n} phút.':
    'Based on my task list, set my priorities for today and split the work into {n}-minute Pomodoro sessions.',
  '🗂 Lên kế hoạch hôm nay': '🗂 Plan my day',
  'Việc nào trong danh sách của tôi đang lớn hoặc khó bắt đầu nhất? Hãy chia nó thành các bước nhỏ, mỗi bước làm được trong một phiên {n} phút.':
    'Which task on my list is the biggest or the hardest to start? Break it into small steps, each one doable in a single {n}-minute session.',
  '✂️ Chia nhỏ việc khó': '✂️ Break down a hard task',
  'Nếu hôm nay tôi chỉ làm được một việc, đó nên là việc gì và vì sao?':
    'If I could do only one thing today, what should it be, and why?',
  '🎯 Việc quan trọng nhất': '🎯 The one thing',
  'Theo lá số của tôi, hôm nay cát hung thế nào và giờ nào hợp để làm việc cần tập trung cao?':
    'According to my chart, how favorable is today, and which hours suit deep, focused work?',
  '🔮 Cát hung hôm nay': '🔮 Today’s outlook',
  'Tôi đang trì hoãn và khó tập trung. Gợi ý cho tôi một cách bắt đầu ngay trong 2 phút.':
    'I’m procrastinating and finding it hard to focus. Suggest one way to get started in the next 2 minutes.',
  '🌱 Vượt trì hoãn': '🌱 Beat procrastination',

  // ---- AI Mentor: chat
  'Sẵn sàng': 'Ready',
  'Chưa kết nối': 'Not connected',
  'Hỏi AI Mentor về công việc hôm nay...': 'Ask AI Mentor about today’s work…',
  'Thêm API key để bắt đầu trò chuyện…': 'Add an API key to start chatting…',
  'Xin chào! Để trò chuyện, AI Mentor cần một **Gemini API key** (miễn phí, lấy trong 1 phút).':
    'Hi! To chat, AI Mentor needs a **Gemini API key** (it’s free and takes a minute to get).',
  'Thêm API key': 'Add API key',
  'danh sách nhiệm vụ hôm nay và lá số Tử Vi của bạn': 'your tasks for today and your Zi Wei chart',
  'danh sách nhiệm vụ hôm nay của bạn': 'your tasks for today',
  'Xin chào! Tôi là **AI Mentor**. Tôi có thể xem {sources} để giúp bạn lên kế hoạch và giữ tập trung. Bạn cần gì nào?':
    'Hi! I’m **AI Mentor**. I can see {sources}, so I can help you plan and stay focused. What do you need?',
  'Đang suy nghĩ...': 'Thinking…',
  'Cần **Gemini API key** để trả lời. Thêm key trong Cài đặt rồi gửi lại câu hỏi nhé.':
    'A **Gemini API key** is needed to answer. Add one in Settings, then send your question again.',
  'Tôi chưa hội tụ đủ tinh tú để trả lời lúc này, bạn vui lòng hỏi lại nhé.':
    'I don’t have an answer just now. Please ask again.',
  'Gặp lỗi trong quá trình kết nối với máy chủ chiêm tinh. Vui lòng kiểm tra lại **API Key** hoặc mạng internet của bạn.':
    'Couldn’t reach Gemini. Check your **API key** or your internet connection.',

  // ---- Stats
  'Chưa có nhiệm vụ': 'No tasks yet',
  'Xong hết rồi, tuyệt!': 'All done. Nice work!',
  'Còn {n} việc': '{n} left',
  '{n} phiên Pomodoro': 'Pomodoro sessions: {n}',
  'Chưa có phiên nào': 'No sessions yet',
  '{n} lần nghỉ thư giãn': 'Relax breaks: {n}',
  'Hoàn thành 1 phiên để bắt đầu chuỗi': 'Finish a session to start a streak',
  'Giữ vững nhé!': 'Keep it going!',
  'Tập trung hôm nay để giữ chuỗi': 'Focus today to keep your streak',
  'Tổng {n} phút': '{n} min total',
  'Đặt ý định ở Trang chủ mỗi sáng. Hôm sau ZenTab sẽ hỏi bạn đã làm được chưa.':
    'Set an intention on Home each morning. The next day, ZenTab will ask whether you kept it.',
  'Đã làm được': 'Kept',
  'Chưa làm được': 'Not kept',
  '<strong>{kept}/{total}</strong> ý định đã làm được <span>({pct}%)</span>': '<strong>{kept}/{total}</strong> intentions kept <span>({pct}%)</span>',
  'Chưa có thói quen. Thêm trong Tập trung &amp; Tiện ích → Thói quen.': 'No habits yet. Add some in Focus &amp; Tools → Habits.',
  '<strong>{done}/{total}</strong> thói quen hôm nay': '<strong>{done}/{total}</strong> habits today',
  'Đã làm': 'Done',
  'Chưa làm': 'Not done',
  'Phút tập trung 7 ngày qua: {list}': 'Focus minutes, last 7 days: {list}',
  '{day} {n} phút': '{day} {n} min',
  '{label}: {n} phút': '{label}: {n} min',
  'Hôm nay': 'Today',

  // ---- Sound
  'Chưa có link nhạc cá nhân': 'No custom audio link yet',
  'Mở Cài đặt': 'Open Settings',

  // ---- Your photo (wallpaper)
  'Đang xử lý ảnh…': 'Processing photo…',
  'Không dùng được ảnh này, hãy thử ảnh khác.': 'This photo can’t be used. Try another one.',
  'Không đọc được ảnh này, hãy thử ảnh khác.': 'Couldn’t read this photo. Try another one.',
  'Không đọc được tệp, hãy thử lại.': 'Couldn’t read the file. Try again.',

  // ---- Weather
  'Trời quang mây tạnh': 'Clear skies',
  'Hôm nay trời nắng ấm, hãy dành vài phút tản bộ hít thở khí trời.': 'Warm and sunny today. Take a few minutes to walk and breathe the fresh air.',
  'Mây rải rác': 'Partly cloudy',
  'Mây nhẹ che bóng mát, giữ cho tâm trí thư thái nhẹ nhàng.': 'Light clouds and soft shade. Let your mind stay easy.',
  'Sương mù': 'Fog',
  'Sương phủ che lối, hãy tập trung vào từng bước đi hiện tại.': 'Fog hides the road ahead. Focus on the step you’re taking now.',
  'Mưa phùn': 'Drizzle',
  'Trời đổ mưa phùn se lạnh, thích hợp để đọc sách và tĩnh tâm.': 'A cool drizzle, good weather for reading and quiet.',
  'Mưa lớn': 'Heavy rain',
  'Mưa rơi mát mẻ, hãy lắng nghe tiếng nước rơi và xoa dịu tâm hồn.': 'Cool rain is falling. Listen to it and let it settle you.',
  'Tuyết rơi': 'Snow',
  'Tuyết trắng rơi lạnh, hãy giữ ấm cơ thể và tìm sự bình yên bên trong.': 'Cold white snow. Keep warm and find the calm within.',
  'Mưa rào': 'Showers',
  'Cơn mưa rào bất chợt đến rồi đi, như mọi giông bão trong lòng.': 'A sudden shower comes and goes, like every storm inside us.',
  'Giông bão': 'Thunderstorms',
  'Giông sét ngoài kia, hãy giữ sự bình yên kiên định bên trong.': 'Thunder outside. Hold on to the steady calm within.',
  'Thời tiết ổn định': 'Settled weather',
  'Mỗi ngày đều là một ngày đẹp trời để sống trọn vẹn.': 'Every day is a fine day to live fully.',
  'Không tìm thấy "{city}"': 'Couldn’t find "{city}"',
  'Lỗi kết nối định vị': 'Couldn’t look up the location',
  'Vị trí của bạn': 'Your location',
  'Hà Nội': 'Hanoi',
  'Dữ liệu thời tiết lỗi': 'Weather data unavailable',
  'Lỗi kết nối máy chủ thời tiết': 'Couldn’t reach the weather service',
  'Xem chi tiết thời tiết': 'Weather details',
  '{msg}. Kiểm tra mạng hoặc "Địa phương" trong Cài đặt.': '{msg}. Check your connection or Location in Settings.',
  'Thu gọn': 'Show less',
  'Xem đầy đủ': 'Show more',

  // ---- Focus view
  'Kết thúc lúc {time}': 'Ends at {time}',
  'Đã tạm dừng': 'Paused',
  '{n} phút': '{n} min',
  'Chưa có phiên nào hôm nay': 'No sessions yet today',
  'Hôm nay: {sessions} phiên · {minutes} phút tập trung': 'Sessions today: {sessions} · {minutes} min focused',
  'Ý định sáng nay': 'This morning’s intention',
  'Việc chưa xong': 'Open task'
});
