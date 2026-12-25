// English for views — keys are the exact Vietnamese source text (see i18n.js)
ZenI18n.add({
  // ---- Pomodoro timer
  'Bắt đầu {n} phút tập trung': 'Focus for {n} minutes',
  'Tập trung': 'Focus',
  'Nghỉ ngơi': 'Break',
  'Mở màn Tập trung': 'Open Focus',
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
  'Xoá việc này': 'Delete this task',

  // ---- AI Mentor: suggested prompts
  'Dựa trên danh sách nhiệm vụ của tôi, hãy sắp xếp thứ tự ưu tiên cho hôm nay và chia thành các phiên Pomodoro {n} phút.':
    'Based on my task list, set my priorities for today and split the work into {n}-minute Pomodoro sessions.',
  'Lên kế hoạch hôm nay': 'Plan my day',
  'Việc nào trong danh sách của tôi đang lớn hoặc khó bắt đầu nhất? Hãy chia nó thành các bước nhỏ, mỗi bước làm được trong một phiên {n} phút.':
    'Which task on my list is the biggest or the hardest to start? Break it into small steps, each one doable in a single {n}-minute session.',
  'Chia nhỏ việc khó': 'Break down a hard task',
  'Nếu hôm nay tôi chỉ làm được một việc, đó nên là việc gì và vì sao?':
    'If I could do only one thing today, what should it be, and why?',
  'Chọn việc quan trọng nhất': 'Pick the one thing',
  'Theo lá số của tôi, hôm nay cát hung thế nào và giờ nào hợp để làm việc cần tập trung cao?':
    'According to my chart, how favorable is today, and which hours suit deep, focused work?',
  'Xem giờ tốt hôm nay': 'Find today’s good hours',
  'Tôi đang trì hoãn và khó tập trung. Gợi ý cho tôi một cách bắt đầu ngay trong 2 phút.':
    'I’m procrastinating and finding it hard to focus. Suggest one way to get started in the next 2 minutes.',
  'Vượt trì hoãn': 'Beat procrastination',

  // ---- AI Mentor: chat
  'Chưa có việc nào': 'No tasks yet',
  'Mình gỡ việc gì trước?': 'What shall we untangle first?',
  'Cuộc trò chuyện mới': 'New chat',
  'Đã xoá cuộc trò chuyện cũ': 'Previous chat deleted',
  'AI Mentor đọc danh sách việc của bạn để lên kế hoạch, chia nhỏ việc khó và chọn việc đáng làm nhất. Cần một Gemini API key, miễn phí, lấy trong 1 phút.':
    'AI Mentor reads your task list to plan your day, break down hard tasks and pick what matters most. It needs a Gemini API key, which is free and takes a minute to get.',
  'Thêm API key': 'Add API key',
  'Kiểm tra API key': 'Check API key',
  'Hỏi về công việc hôm nay…': 'Ask about today’s work…',
  'Gửi': 'Send',
  'Đang suy nghĩ...': 'Thinking…',
  'Câu này chưa được trả lời.': 'This one wasn’t answered.',
  'Gemini không nhận API key này.': 'Gemini didn’t accept this API key.',
  'Đã hết lượt hỏi miễn phí lúc này. Chờ một chút rồi thử lại nhé.': 'The free quota is used up for now. Wait a moment, then try again.',
  'Bạn đang ngoại tuyến.': 'You’re offline.',
  'Chưa kết nối được với Gemini.': 'Couldn’t reach Gemini.',

  // ---- Stats
  'Hôm nay {n} phiên': 'Sessions today: {n}',
  'Hôm nay chưa có phiên nào': 'No sessions yet today',
  'Xong hết rồi, tuyệt!': 'All done. Nice work!',
  'Còn {n} việc': '{n} left',
  '{n} lần nghỉ thư giãn': 'Relax breaks: {n}',
  'Đã làm được': 'Kept',
  'Chưa làm được': 'Not kept',
  '<strong>{kept}/{total}</strong> ý định đã làm được <span>({pct}%)</span>': '<strong>{kept}/{total}</strong> intentions kept <span>({pct}%)</span>',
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
