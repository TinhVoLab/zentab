// Nghỉ một phút: 20 seconds for the eyes, or a minute for neck, shoulders and wrists.
// Always in Home's menu; after a long stretch at the computer Home also offers it, in one
// line under the date. No background script and no extra permission: the stretch is estimated
// from when ZenTab's own tabs are opened and used, so it errs on the short side.
(function () {
  const nudge = document.getElementById('restNudge');
  const dialog = document.getElementById('restDialog');
  const toggle = document.getElementById('restEnabled');
  if (!nudge || !dialog) return;

  const MIN = 60000;
  const AFTER = 45 * MIN;  // offer after this long, and at most this often
  const GAP = 15 * MIN;    // no sign of life for this long counts as time away
  const MAX_SKIPS = 2;     // then quiet until tomorrow
  const $ = id => document.getElementById(id);

  // ---- How long have you been at it ----
  let state = null, enabled = true;
  const fresh = now => ({ date: getDateStr(new Date(now)), start: now, last: now, asked: 0, skips: 0, next: 'eyes' });
  // Read, change, write under one lock: several tabs are often open
  const update = change => navigator.locks.request('zentab-rest', async () => {
    const now = Date.now();
    const s = { ...fresh(now), ...(await chrome.storage.local.get('restState')).restState };
    if (s.date !== getDateStr(new Date(now))) Object.assign(s, { date: getDateStr(new Date(now)), skips: 0 });
    if (now - s.last > GAP || s.last > now) Object.assign(s, { start: now, asked: 0 });
    s.last = now;
    change?.(s, now);
    await chrome.storage.local.set({ restState: s });
    state = s;
    render();
  }).catch(e => console.warn('ZenTab: rest,', e.message));

  // Any touch of the page is a sign of life; once a minute is enough
  let seen = 0;
  const alive = () => {
    if (document.hidden || Date.now() - seen < MIN) return;
    seen = Date.now();
    // On a Pomodoro break you are already resting
    update((s, now) => { if (isTimerRunning && timerMode !== 'pomodoro') Object.assign(s, { start: now, asked: 0 }); });
  };
  ['pointermove', 'keydown', 'scroll'].forEach(type => document.addEventListener(type, alive, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', alive);

  function render() {
    const now = Date.now();
    const due = enabled && state && state.skips < MAX_SKIPS && !isTimerRunning && !dialog.open &&
      now - Math.max(state.start, state.asked) >= AFTER;
    if (due) {
      const minutes = Math.floor((now - state.start) / MIN / 5) * 5;
      const time = minutes < 60 ? t('{n} phút', { n: minutes })
        : minutes % 60 ? t('{h} giờ {m} phút', { h: Math.floor(minutes / 60), m: minutes % 60 }) : t('{h} giờ', { h: minutes / 60 });
      $('restSince').textContent = t('Bạn ở máy khoảng {time} rồi.', { time });
      $('restGo').textContent = state.next === 'eyes' ? t('Nhìn xa 20 giây') : t('Giãn người 1 phút');
    }
    nudge.hidden = !due;
  }
  $('restGo').addEventListener('click', () => open(state.next));
  $('restSkip').addEventListener('click', () => update((s, now) => { s.skips++; s.asked = now; }));
  $('restMenuBtn').addEventListener('click', () => open(state?.next || 'eyes'));

  // ---- The minute itself ----
  // Neck and shoulders share one drawing, the wrist has its own; CSS moves the parts
  // (solid shapes in one colour, so the joints never show a gap)
  const BODY = `<svg viewBox="0 0 200 170" aria-hidden="true"><g class="rest-head"><ellipse cx="100" cy="42" rx="23" ry="27"/><path d="M89 58h22v44H89z"/></g><path class="rest-shoulders" d="M88 90h24c4 9 36 9 46 22 8 11 10 30 11 50H31c1-20 3-39 11-50 10-13 42-13 46-22z"/></svg>`;
  const WRIST = `<svg viewBox="0 0 200 170" aria-hidden="true"><path d="M4 71c36 2 66 5 100 7a13 13 0 0 1 0 26c-34 2-64 5-100 7z"/><g class="rest-hand"><path d="M104 78c14-5 26-6 38-5l44 4a6 6 0 0 1 0 12 6 6 0 0 1-2 11 5.500 5.500 0 0 1-7 9c-26 3-50 2-73-5a13 13 0 0 1 0-26z"/><path d="M118 80c4-15 14-24 27-26 9-1 10 9 3 12-7 4-9 9-9 17z"/></g></svg>`;
  const KINDS = {
    eyes: [{ s: 20, title: t('Nhìn ra xa'), say: t('Chọn một điểm cách chừng 6 mét, ngoài cửa sổ càng tốt. Có chuông khi hết 20 giây.') }],
    body: [
      { s: 10, title: t('Nghiêng đầu sang trái'), say: t('Thả lỏng vai, để tai gần về phía vai.'), art: BODY, move: 'left' },
      { s: 10, title: t('Rồi sang phải'), say: t('Chậm thôi, thở đều.'), art: BODY, move: 'right' },
      { s: 20, title: t('Nhún vai lên, rồi thả'), say: t('Hít vào khi nâng, thở ra khi thả.'), art: BODY, move: 'shrug' },
      { s: 20, title: t('Gập cổ tay lên xuống'), say: t('Duỗi thẳng tay ra trước, lần lượt từng bên. Dừng nếu thấy đau.'), art: WRIST, move: 'wrist' }
    ]
  };
  let kind = 'eyes', timer = null, lotus = null, closing = null;

  function open(which) {
    window.ZenAmbient?.unlock(); // this click is what lets the bell ring later
    if (!dialog.open) dialog.showModal();
    start(which);
    render();
  }

  function start(which) {
    kind = which;
    clearInterval(timer);
    clearTimeout(closing);
    dialog.classList.remove('is-over');
    $('restClose').textContent = t('Dừng');
    $('restSwap').textContent = kind === 'eyes' ? t('Đổi sang giãn người 1 phút') : t('Đổi sang nhìn xa 20 giây');
    $('restSwap').hidden = false;
    const steps = KINDS[kind], total = steps.reduce((n, x) => n + x.s, 0);
    const began = performance.now();
    let at = -1;
    const tick = () => {
      const gone = (performance.now() - began) / 1000;
      $('restBar').style.transform = `scaleX(${Math.min(1, gone / total)})`;
      if (kind === 'eyes') lotus?.pose(Math.min(1, gone / total));
      if (gone >= total) return finish();
      let i = 0, sum = steps[0].s;
      while (gone >= sum) sum += steps[++i].s;
      if (i !== at) { at = i; show(steps[i]); }
    };
    tick();
    timer = setInterval(tick, 100);
  }

  function show({ title, say, art, move = '' }) {
    $('restTitle').textContent = title;
    $('restSay').textContent = say;
    const stage = $('restStage');
    if (art) {
      if (stage.dataset.art !== art) { stage.innerHTML = art; stage.dataset.art = art; }
    } else {
      lotus = window.ZenLotus?.grow('rest');
      stage.replaceChildren(...(lotus ? [lotus.svg] : []));
      stage.dataset.art = '';
      lotus?.pose(0);
    }
    stage.dataset.move = move;
  }

  function finish() {
    clearInterval(timer);
    try { window.ZenAmbient?.chime(); } catch (e) {}
    dialog.classList.add('is-over');
    $('restStage').dataset.move = '';
    $('restTitle').textContent = t('Xong rồi');
    $('restSay').textContent = kind === 'eyes' ? t('Chớp mắt vài cái rồi làm tiếp nhé.') : t('Người nhẹ hơn rồi, làm tiếp nhé.');
    $('restSwap').hidden = true;
    $('restClose').textContent = t('Làm tiếp');
    const done = kind;
    update((s, now) => Object.assign(s, { start: now, asked: 0, skips: 0, next: done === 'eyes' ? 'body' : 'eyes' }));
    // Counted with the other small rests in Thống kê
    chrome.storage.local.get('relaxStats').then(({ relaxStats: r }) => {
      const today = getDateStr(new Date());
      return chrome.storage.local.set({ relaxStats: { date: today, count: (r?.date === today ? r.count : 0) + 1 } });
    }).catch(() => {});
    closing = setTimeout(() => dialog.close(), 8000);
  }

  $('restSwap').addEventListener('click', () => start(kind === 'eyes' ? 'body' : 'eyes'));
  $('restClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', e => e.stopPropagation()); // Space and friends belong to the page below
  dialog.addEventListener('close', () => { clearInterval(timer); clearTimeout(closing); render(); });

  // ---- Settings, and other tabs ----
  toggle?.addEventListener('change', () => chrome.storage.sync.set({ restEnabled: toggle.checked }, flashSettingsSaved));
  const setEnabled = v => { enabled = v !== false; if (toggle) toggle.checked = enabled; render(); };
  chrome.storage.onChanged.addListener((c, area) => {
    if (area === 'local' && c.restState?.newValue) { state = c.restState.newValue; render(); }
    if (area === 'sync' && c.restEnabled) setEnabled(c.restEnabled.newValue);
  });
  chrome.storage.sync.get('restEnabled', ({ restEnabled }) => { setEnabled(restEnabled); alive(); });
})();
