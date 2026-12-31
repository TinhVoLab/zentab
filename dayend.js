// Giờ tan làm: a line on Home as the workday runs out, and "Khép ngày": what today came to,
// and the first thing for the next morning. That line is kept in tonight's notebook page
// ("Ngày mai ưu tiên gì?"), which Home already offers back in the morning.
// Uses script.js (tasks, getFocusHistory, readPlan, startFocusSession) and ZenJournal.
(function () {
  const nudge = document.getElementById('endNudge');
  const dialog = document.getElementById('endDialog');
  if (!nudge || !dialog) return;

  const $ = id => document.getElementById(id);
  const MIN = 60000;
  const BEFORE = 60;      // minutes of notice
  const AFTER = 4 * 60;   // how long after the hour it still says so
  const DAYS = { week: [1, 2, 3, 4, 5], sat: [1, 2, 3, 4, 5, 6], all: [0, 1, 2, 3, 4, 5, 6] };
  const timeSelect = $('workEnd'), daysSelect = $('workDays');

  let work = {};   // { time: '17:30', days: 'week' }; no time = no reminder
  let state = {};  // { date, closed, before, after }: closed today, or either line waved away
  const today = () => getDateStr(new Date());
  const save = patch => {
    state = { ...(state.date === today() ? state : {}), date: today(), ...patch };
    render();
    chrome.storage.local.set({ dayEnd: state }).catch(e => console.warn('ZenTab: day end,', e.message));
  };

  // ---- The line on Home ----
  function phase(now = new Date()) {
    if (!work.time || !DAYS[work.days || 'week'].includes(now.getDay())) return null;
    const [h, m] = work.time.split(':').map(Number);
    const left = Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m) - now) / MIN);
    if (left > 0 && left <= BEFORE) return { name: 'before', left };
    if (left <= 0 && left > -AFTER) return { name: 'after' };
    return null;
  }
  function render() {
    const mine = state.date === today() ? state : {};
    document.documentElement.toggleAttribute('data-day-closed', !!mine.closed);
    const p = phase();
    const show = p && !mine.closed && !mine[p.name] && !isTimerRunning && !dialog.open;
    if (show) {
      nudge.dataset.phase = p.name;
      const session = p.name === 'before' && p.left >= timerDurations.pomodoro;
      $('endSays').textContent = p.name === 'after' ? t('Đến giờ nghỉ rồi.') : t('Còn {n} phút là tan làm.', { n: p.left });
      $('endGo').textContent = session ? t('Làm thêm một phiên') : t('Khép ngày');
      $('endGo').onclick = session ? startFocusSession : open;
    }
    nudge.hidden = !show;
  }
  $('endSkip').addEventListener('click', () => save({ [nudge.dataset.phase]: true }));
  setInterval(() => { if (!document.hidden) render(); }, 20000);
  document.addEventListener('visibilitychange', render);

  // ---- Khép ngày ----
  let lotus = null, fold = 0;
  $('endMenuBtn').addEventListener('click', open);

  async function open() {
    const [plan, history] = await Promise.all([readPlan(today()), new Promise(getFocusHistory)]);
    const minutes = history[today()]?.minutes || 0;
    const done = tasks.filter(x => x.done && x.doneAt && getDateStr(new Date(x.doneAt)) === today()).length;
    const parts = [minutes && t('{n} phút tập trung', { n: minutes }), done && t('{n} việc xong', { n: done })].filter(Boolean);
    $('endSum').textContent = parts.length ? t('Hôm nay: {list}', { list: parts.join(', ') }) : t('Hôm nay thế là đủ rồi.');
    const next = (new Date().getDay() + 1) % 7;
    $('endAsk').textContent = !work.time || DAYS[work.days || 'week'].includes(next) ? t('Việc đầu tiên sáng mai?') : t('Việc đầu tiên khi quay lại?');
    const input = $('endInput');
    input.value = plan;
    $('endError').hidden = true;
    // What's under way first: that is usually what tomorrow starts with
    const open = tasks.filter(x => !x.done).sort((a, b) => (b.status === 'progress') - (a.status === 'progress')).slice(0, 4);
    $('endIdeas').replaceChildren(...open.map(({ text }) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.noI18n = '';
      b.textContent = b.title = text;
      b.onclick = () => { input.value = text; input.focus(); };
      return b;
    }));
    $('endSet').hidden = !!work.time;
    dialog.classList.remove('is-over');
    if (!dialog.open) dialog.showModal();
    input.focus();
    render();
  }

  $('endForm').addEventListener('submit', async e => {
    e.preventDefault();
    const plan = $('endInput').value.trim();
    if (!(await window.ZenJournal.setPlan(today(), plan))) { $('endError').hidden = false; return; }
    save({ closed: true });
    $('endBye').textContent = plan ? t('Việc này sẽ đợi bạn ở Trang chủ. Giờ thì nghỉ thôi.') : t('Giờ thì nghỉ thôi.');
    dialog.classList.add('is-over');
    $('endClose').focus();
    // The flower folds for the night
    lotus ||= window.ZenLotus?.grow('night');
    if (!lotus) return;
    $('endStage').replaceChildren(lotus.svg);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const began = performance.now();
    cancelAnimationFrame(fold);
    (function frame() {
      const q = still ? 1 : Math.min(1, (performance.now() - began) / 4000);
      lotus.pose(1 - q);
      if (q < 1 && dialog.open) fold = requestAnimationFrame(frame);
    })();
  });
  $('endLater').addEventListener('click', () => dialog.close());
  $('endClose').addEventListener('click', () => dialog.close());
  $('endSet').addEventListener('click', () => { dialog.close(); openSettingsAt('workEnd'); });
  dialog.addEventListener('keydown', e => e.stopPropagation());
  dialog.addEventListener('close', render);

  // ---- Settings, and other tabs ----
  for (let m = 15 * 60; m <= 22 * 60; m += 30) {
    const v = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
    timeSelect.add(new Option(v, v));
  }
  const setWork = v => {
    work = v || {};
    timeSelect.value = work.time || '';
    daysSelect.value = work.days || 'week';
    daysSelect.disabled = !work.time;
    render();
  };
  [timeSelect, daysSelect].forEach(el => el.addEventListener('change', () => {
    const v = { time: timeSelect.value, days: daysSelect.value };
    setWork(v);
    chrome.storage.sync.set({ workEnd: v }, flashSettingsSaved);
  }));
  chrome.storage.onChanged.addListener((c, area) => {
    if (area === 'sync' && c.workEnd) setWork(c.workEnd.newValue);
    if (area === 'local' && c.dayEnd) { state = c.dayEnd.newValue || {}; render(); }
  });
  Promise.all([chrome.storage.sync.get('workEnd'), chrome.storage.local.get('dayEnd')]).then(([{ workEnd }, { dayEnd }]) => {
    state = dayEnd || {};
    setWork(workEnd);
  });
})();
