// Nhật ký: a notebook spread — month index on the left, one page per day on the right.
// Pages live in storage.local (journal text outgrows storage.sync's limits); the morning
// intention keeps coming from the existing sync "journal" entries.
// Uses helpers from script.js (getDateStr, solarToLunar, thienCan, diaChi, canOfYear,
// getFocusHistory, saveJournalEntry, tasks). Exposes window.ZenJournal.
(function () {
  const book = document.getElementById('journalBook');
  if (!book) return;

  const $ = id => document.getElementById(id);
  // Sounds are a nicety: never let audio problems interrupt writing
  const sound = (name, ...args) => { try { window.ZenAmbient?.[name]?.(...args); } catch (e) {} };
  const fields = [...book.querySelectorAll('textarea[data-field]')];
  const WEEKDAYS = [t('Chủ Nhật'), t('Thứ Hai'), t('Thứ Ba'), t('Thứ Tư'), t('Thứ Năm'), t('Thứ Sáu'), t('Thứ Bảy')];
  // English needs month names where Vietnamese says "tháng 3"
  const monthName = m => new Date(2000, m - 1, 1).toLocaleDateString(ZenI18n.locale, { month: 'long' });
  // "Thứ Hai, 5 tháng 3, 2026" / "Monday, March 5, 2026"
  const solarDate = (date, wd) => t('{wd}, {d} tháng {m}, {y}', { wd, d: date.getDate(), m: date.getMonth() + 1, month: monthName(date.getMonth() + 1), y: date.getFullYear() });
  const MOODS = { 1: t('rất tệ'), 2: t('không ổn'), 3: t('bình thường'), 4: t('tốt'), 5: t('rất tốt') };
  const MOOD_EMOJI = { 1: '😞', 2: '😕', 3: '😐', 4: '🙂', 5: '😄' };
  const TEXT_FIELDS = ['notes', 'did', 'grateful', 'tomorrow'];
  const QUESTIONS = { did: t('Hôm nay mình làm được gì?'), grateful: t('Mình biết ơn điều gì?'), tomorrow: t('Ngày mai ưu tiên gì?') };

  let pages = {};          // { 'YYYY-MM-DD': { notes, did, grateful, tomorrow, mood, updatedAt } }
  let intentions = {};     // { 'YYYY-MM-DD': { entry, honored } } from the sync journal
  let focusByDay = {};
  let dayQuotes = {};      // { 'YYYY-MM-DD': { text, author } }: the day's dock quote (quotes.js)
  let selected = startOfDay(new Date());
  let viewMonth = new Date(selected.getFullYear(), selected.getMonth(), 1);
  let saveTimer = null;
  let saveFailed = false;
  let loaded = false;
  let today = key(new Date());  // to notice midnight passing under an open tab
  let editingIntention = false;
  const eveningFold = {};  // { date: open? } once the person folds or unfolds it themselves

  // Words typed but not yet stored, { date: { field: value } }. The page always shows
  // pages + drafts, so nothing re-rendering it (another tab, a failed save) can drop them.
  const drafts = {};

  // ---- Storage ----
  // Every open tab has its own notebook, so a save never writes this tab's copy of the whole
  // map: it takes the lock, re-reads what is stored, changes only its own fields, writes back.
  // mutate(map) returns false when there is nothing to write. Resolves to whether it is stored.
  function update(mutate) {
    return navigator.locks.request('zentab-journal', async () => {
      try {
        const map = (await chrome.storage.local.get('journalPages')).journalPages || {};
        if (mutate(map) !== false) await chrome.storage.local.set({ journalPages: map });
        pages = map;
        return true;
      } catch (e) {
        console.warn('ZenTab: journal not saved,', e.message);
        return false;
      }
    });
  }

  function mergeInto(map, k, patch) {
    const page = { ...(map[k] || {}), ...patch, updatedAt: Date.now() };
    const empty = !page.mood && !page.intention && TEXT_FIELDS.every(f => !(page[f] || '').trim());
    if (empty) delete map[k]; else map[k] = page;
  }

  const pageView = k => ({ ...(pages[k] || {}), ...(drafts[k] || {}) });

  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function key(d) { return getDateStr(d); }
  const dateOf = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const isToday = d => key(d) === key(new Date());

  // ---- Load ----
  function load(cb) {
    chrome.storage.local.get(['journalPages', 'journalPaper', 'quoteLog'], ({ journalPages, journalPaper, quoteLog }) => {
      pages = journalPages || {};
      dayQuotes = quoteLog || {};
      setPaper(journalPaper || 'cream', false);
      chrome.storage.sync.get('journal', ({ journal }) => {
        keepIntentions(journal);
        getFocusHistory(history => { focusByDay = history; loaded = true; cb && cb(); });
      });
    });
  }

  // The sync journal keeps only ~30 days: copy each intention into its page so the
  // notebook keeps it after it rotates out
  function keepIntentions(journal) {
    intentions = {};
    (journal || []).forEach(e => { intentions[e.date] = e; });
    const stale = map => Object.values(intentions).filter(e => {
      const cur = map[e.date] && map[e.date].intention;
      return e.entry && (!cur || cur.entry !== e.entry || cur.honored !== (e.honored ?? null));
    });
    if (!stale(pages).length) return;
    update(map => {
      const list = stale(map);
      list.forEach(e => { map[e.date] = { ...(map[e.date] || {}), intention: { entry: e.entry, honored: e.honored ?? null } }; });
      return list.length > 0;
    });
  }

  // ---- Paper ----
  function setPaper(paper, persist = true) {
    book.dataset.paper = paper;
    document.querySelectorAll('#jbPaper [data-paper]').forEach(b => {
      const on = b.dataset.paper === paper;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on);
      b.tabIndex = on ? 0 : -1;
    });
    if (persist) chrome.storage.local.set({ journalPaper: paper });
  }
  document.querySelectorAll('#jbPaper [data-paper]').forEach(b => b.addEventListener('click', () => setPaper(b.dataset.paper)));

  // Arrow keys move inside a radio group (and don't turn the page)
  function arrowKeys(group) {
    group.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      e.stopPropagation();
      const all = [...group.querySelectorAll('[role="radio"]')];
      const next = all[(all.indexOf(document.activeElement) + step + all.length) % all.length];
      next.focus();
      if (next.getAttribute('aria-checked') !== 'true') next.click();
    });
  }
  arrowKeys($('jbPaper'));
  arrowKeys($('jbMood'));

  // ---- Month index ----
  const intentionOf = k => intentions[k] || (pages[k] && pages[k].intention) || null;
  function pageHasContent(k) {
    const p = pageView(k);
    return !!(p && (p.mood || TEXT_FIELDS.some(f => (p[f] || '').trim()))) || !!(intentionOf(k) && intentionOf(k).entry);
  }

  function renderCalendar() {
    $('jbMonthTitle').textContent = t('Tháng {m} · {y}', { m: viewMonth.getMonth() + 1, month: monthName(viewMonth.getMonth() + 1), y: viewMonth.getFullYear() });
    const first = new Date(viewMonth);
    const offset = (first.getDay() + 6) % 7; // Monday-first
    const days = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate();
    const todayKey = key(new Date());
    const hadFocus = $('jbCalendar').contains(document.activeElement);
    let html = [t('T2'), t('T3'), t('T4'), t('T5'), t('T6'), t('T7'), t('CN')].map(d => `<span class="jb-wd" aria-hidden="true">${d}</span>`).join('');
    html += '<span class="jb-blank"></span>'.repeat(offset);
    for (let d = 1; d <= days; d++) {
      const date = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), d);
      const k = key(date);
      const { mood } = pageView(k);
      const classes = ['jb-day'];
      if (pageHasContent(k)) classes.push('has-entry');
      if (mood) classes.push(`mood-${mood}`);
      if (k === todayKey) classes.push('is-today');
      if (k === key(selected)) classes.push('is-selected');
      const future = date > startOfDay(new Date());
      const label = [
        t('{d} tháng {m}', { d, m: viewMonth.getMonth() + 1, month: monthName(viewMonth.getMonth() + 1) }),
        pageHasContent(k) && t('đã viết'),
        mood && t('tâm trạng {mood}', { mood: MOODS[mood] })
      ].filter(Boolean).join(', ');
      html += `<button type="button" class="${classes.join(' ')}" data-date="${k}" ${future ? 'disabled' : ''} aria-label="${label}" ${mood ? `title="${t('tâm trạng {mood}', { mood: MOODS[mood] })}"` : ''} aria-pressed="${k === key(selected)}"${k === todayKey ? ' aria-current="date"' : ''}>${d}</button>`;
    }
    $('jbCalendar').innerHTML = html;
    if (hadFocus) $('jbCalendar').querySelector('.is-selected')?.focus();
    renderRecap();
    $('jbNextMonth').disabled = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1) > new Date();
  }

  // Under the calendar: how the month went. No streaks: a missed day is not a failure here.
  function renderRecap() {
    const box = $('jbRecap');
    const keys = monthKeys(viewMonth.getFullYear(), viewMonth.getMonth() + 1);
    if (!keys.length) {
      const empty = document.createElement('p');
      empty.className = 'jb-hint';
      empty.textContent = t('Tháng này còn trắng. Chạm vào một ngày để viết.');
      box.replaceChildren(empty);
      return;
    }
    const line = document.createElement('p');
    line.className = 'jb-recap-line';
    line.textContent = keys.length === 1 ? t('1 ngày có ghi chép') : t('{n} ngày có ghi chép', { n: keys.length });
    const parts = [line];

    const counts = [1, 2, 3, 4, 5].map(m => ({ m, n: keys.filter(k => pageView(k).mood === m).length })).filter(c => c.n);
    if (counts.length) {
      const most = counts.reduce((a, b) => (b.n >= a.n ? b : a));
      if (counts.reduce((s, c) => s + c.n, 0) > 2) line.textContent += ' · ' + t('thường thấy {mood}', { mood: MOODS[most.m] });
      const bar = document.createElement('div');
      bar.className = 'jb-moodbar';
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', counts.map(c => `${MOODS[c.m]}: ${c.n}`).join(', '));
      counts.forEach(c => {
        const seg = document.createElement('i');
        seg.className = `mood-${c.m}`;
        seg.style.flexGrow = c.n;
        seg.title = `${MOODS[c.m]}: ${c.n}`;
        bar.append(seg);
      });
      parts.push(bar);
    }

    // One grateful line from the month: a different one each day, steady while you write
    const thanks = keys.filter(k => k !== key(selected) && (pageView(k).grateful || '').trim());
    if (thanks.length) {
      const k = thanks[new Date().getDate() % thanks.length];
      const text = pageView(k).grateful.trim().split('\n')[0];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'jb-thanks';
      const lead = document.createElement('span');
      lead.className = 'jb-thanks-lead';
      lead.textContent = t('Bạn từng biết ơn');
      const words = document.createElement('span');
      words.className = 'jb-thanks-text';
      words.dataset.noI18n = '';
      words.textContent = text.length > 90 ? text.slice(0, 88).trimEnd() + '…' : text;
      b.append(lead, words);
      b.title = t('Mở trang {date}', { date: solarDate(dateOf(k), WEEKDAYS[dateOf(k).getDay()]) });
      b.addEventListener('click', () => go(dateOf(k)));
      parts.push(b);
    }
    box.replaceChildren(...parts);
  }

  $('jbCalendar').addEventListener('click', e => {
    const b = e.target.closest('.jb-day');
    if (!b || b.disabled) return;
    const [y, m, d] = b.dataset.date.split('-').map(Number);
    go(new Date(y, m - 1, d));
  });
  $('jbPrevMonth').addEventListener('click', () => { viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1); renderCalendar(); });
  $('jbNextMonth').addEventListener('click', () => { viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1); renderCalendar(); });

  // ---- Day page ----
  function lunarLabel(d) {
    const l = solarToLunar(d.getFullYear(), d.getMonth() + 1, d.getDate());
    if (!l.year) return '';
    const day = l.day <= 10 ? t('Mùng {n}', { n: l.day }) : t('Ngày {n}', { n: l.day });
    const vars = { day, m: l.month, can: thienCan[canOfYear(l.year)], chi: diaChi[chiOfYear(l.year)] };
    return l.isLeap ? t('{day} tháng {m} nhuận năm {can} {chi}', vars) : t('{day} tháng {m} năm {can} {chi}', vars);
  }

  function renderDay() {
    const k = key(selected);
    const page = pageView(k);
    $('jbDateSolar').textContent = solarDate(selected, WEEKDAYS[selected.getDay()]);
    $('jbDateLunar').textContent = lunarLabel(selected);
    $('jbNextDay').disabled = isToday(selected);
    $('jbCornerNext').hidden = isToday(selected);
    $('jbToday').hidden = isToday(selected);

    renderEvening(k);
    renderFields(k);
    renderMood(k);
    editingIntention = false;
    renderIntention(k);
    renderDayQuote(k);
    renderEcho(k);
    renderFacts(k);
    if (saveFailed) showSaveError();
    else setStatus(page.updatedAt ? t('Sửa lần cuối {time}', { time: new Date(page.updatedAt).toLocaleTimeString(ZenI18n.locale, { hour: '2-digit', minute: '2-digit' }) }) : '');
  }

  // Leaves a field alone when it already shows the right words, so the caret stays put
  function renderFields(k) {
    const page = pageView(k);
    fields.forEach(f => {
      const v = page[f.dataset.field] || '';
      if (f.value !== v) f.value = v;
      autosize(f);
    });
  }

  function renderMood(k) {
    const { mood } = pageView(k);
    document.querySelectorAll('#jbMood [data-mood]').forEach(b => {
      const m = Number(b.dataset.mood);
      const on = m === mood;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on);
      b.tabIndex = on || (!mood && m === 1) ? 0 : -1;
    });
    $('jbMoodWord').textContent = mood ? MOODS[mood] : '';
  }

  // The three evening questions stay folded by day, so the page opens on one thing: writing
  const isEvening = () => { const h = new Date().getHours(); return h >= 18 || h < 4; };
  function renderEvening(k) {
    const page = pageView(k);
    const written = ['did', 'grateful', 'tomorrow'].some(f => (page[f] || '').trim());
    $('jbEvening').open = eveningFold[k] ?? (written || (k === key(new Date()) && isEvening()));
  }
  $('jbEvening').querySelector('summary').addEventListener('click', () => { eveningFold[key(selected)] = !$('jbEvening').open; });
  $('jbEvening').addEventListener('toggle', () => fields.forEach(autosize)); // folded text has no height to measure

  // ---- Morning intention: from the Home view; today's can be set and reworded right here ----
  function renderIntention(k) {
    const it = intentionOf(k);
    const box = $('jbIntention');
    const now = isToday(selected);
    if (now && (editingIntention || !(it && it.entry))) { renderIntentionInput(box, k, (it && it.entry) || ''); return; }
    if (!(it && it.entry)) {
      const none = document.createElement('span');
      none.className = 'jb-muted';
      none.textContent = t('Không đặt ý định');
      box.replaceChildren(none);
      return;
    }
    const text = document.createElement(now ? 'button' : 'span');
    text.className = 'jb-intention-text';
    text.dataset.noI18n = ''; // the person's own words
    text.textContent = it.entry;
    if (now) {
      text.type = 'button';
      text.title = t('Bấm để sửa');
      text.addEventListener('click', () => { editingIntention = true; renderIntention(k); });
    }
    box.replaceChildren(text);
    if (now && !isEvening() && it.honored == null) return; // too early to ask
    const ask = document.createElement('span');
    ask.className = 'jb-honored';
    ask.setAttribute('role', 'group');
    ask.setAttribute('aria-label', t('Bạn đã làm được chưa?'));
    if (it.honored == null) {
      const q = document.createElement('span');
      q.textContent = t('Bạn đã làm được chưa?');
      ask.append(q);
    }
    [[true, t('Rồi')], [false, t('Chưa')]].forEach(([v, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.setAttribute('aria-pressed', it.honored === v);
      b.addEventListener('click', () => answerIntention(k, v));
      ask.append(b);
    });
    box.append(ask);
  }

  function renderIntentionInput(box, k, current) {
    const input = document.createElement('input');
    Object.assign(input, { type: 'text', className: 'jb-intention-input', maxLength: INTENTION_MAX, value: current, autocomplete: 'off', placeholder: t('Điều gì quan trọng nhất hôm nay?') });
    input.setAttribute('aria-label', t('Ý định hôm nay'));
    let done = false;
    const save = text => {
      if (done) return;
      done = true;
      editingIntention = false;
      if (text && text !== current) {
        intentions[k] = { honored: null, ...intentions[k], date: k, entry: text };
        saveJournalEntry(text);
      }
      if (key(selected) === k) renderIntention(k);
      renderCalendar();
    };
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && input.value.trim()) { e.preventDefault(); save(input.value.trim()); }
      if (e.key === 'Escape') { e.stopPropagation(); input.value = current; save(''); }
    });
    // Clicking away keeps what was typed, like the rest of the page
    input.addEventListener('blur', () => { if (input.value.trim() || current) save(input.value.trim()); });
    box.replaceChildren(input);
    if (editingIntention) { input.focus(); return; }
    getIntentionCarry((line, when) => {
      if (!line || !input.isConnected) return;
      const carry = document.createElement('button');
      carry.type = 'button';
      carry.className = 'jb-carry';
      carry.addEventListener('pointerdown', e => e.preventDefault()); // a click here isn't "clicking away"
      fillIntentionCarry(carry, line, when, () => save(line));
      box.append(carry);
    });
  }

  async function answerIntention(k, honored) {
    const it = intentionOf(k);
    if (intentions[k]) intentions[k] = { ...intentions[k], honored };
    setIntentionHonored(k, honored);
    const ok = await update(map => { map[k] = { ...(map[k] || {}), intention: { entry: it.entry, honored } }; });
    if (!ok) setStatus(t('Chưa lưu được, bạn thử lại nhé'));
    if (key(selected) === k) renderIntention(k);
    if (typeof loadJournal === 'function') loadJournal(); // Home may be asking the same question
  }

  // The day's quote was logged in the language of that day; a built-in one shows in the current language
  const quoteOf = k => dayQuotes[k] && { text: t(dayQuotes[k].text), author: t(dayQuotes[k].author || '') };

  function renderDayQuote(k) {
    const q = quoteOf(k);
    const el = $('jbQuote');
    el.hidden = !q;
    if (!q) return;
    const by = document.createElement('span');
    by.textContent = q.author ? ` — ${q.author}` : '';
    el.replaceChildren(`“${q.text}”`, by);
  }
  // Written elsewhere while the notebook is open: another tab, Home, the mood check-in, or
  // today's quote, which is usually picked after the notebook has loaded
  chrome.storage.onChanged.addListener((changes, area) => {
    if (!loaded) return;
    const k = key(selected);
    if (area === 'local' && changes.quoteLog) {
      dayQuotes = changes.quoteLog.newValue || {};
      renderDayQuote(k);
    }
    if (area === 'local' && changes.journalPages) {
      pages = changes.journalPages.newValue || {};
      if (turning) return; // the turn renders its own day
      renderFields(k);
      renderMood(k);
      renderCalendar();
    }
    if (area === 'sync' && changes.journal) {
      keepIntentions(changes.journal.newValue);
      const typing = $('jbIntention').contains(document.activeElement);
      if (!typing && !turning) renderIntention(k);
    }
  });

  // ---- "Ngày này năm trước": a line from the same day a year (or more) ago, else a month ago ----
  const ECHO_LEADS = { grateful: t('Bạn biết ơn'), did: t('Bạn đã làm được'), notes: t('Bạn viết'), intention: t('Ý định của bạn là') };
  function echoSource(k) {
    const [y, m, d] = k.split('-').map(Number);
    const tries = [];
    for (let n = 1; n <= 5; n++) tries.push({ date: new Date(y - n, m - 1, d), when: n === 1 ? t('Một năm trước') : t('{n} năm trước', { n }) });
    tries.push({ date: new Date(y, m - 2, d), when: t('Tháng trước') });
    for (const { date, when } of tries) {
      if (date.getDate() !== d) continue; // 29/2, 31st: that day didn't exist
      const pk = key(date);
      const p = pageView(pk);
      for (const f of ['grateful', 'did', 'notes']) {
        const line = (p[f] || '').split('\n').map(s => s.trim()).find(Boolean);
        if (line) return { date, when, lead: ECHO_LEADS[f], text: line };
      }
      const it = intentionOf(pk);
      if (it && it.entry) return { date, when, lead: ECHO_LEADS.intention, text: it.entry };
      if (p.mood) return { date, when, mood: MOODS[p.mood] };
    }
    return null;
  }
  function renderEcho(k) {
    const el = $('jbEcho');
    const e = echoSource(k);
    el.hidden = !e;
    if (!e) return;
    el._date = e.date;
    const when = document.createElement('span');
    when.className = 'jb-echo-when';
    when.textContent = e.when;
    const body = document.createElement('span');
    body.className = 'jb-echo-text';
    if (e.mood) body.textContent = t('Bạn thấy {mood}.', { mood: e.mood });
    else {
      const words = document.createElement('span');
      words.dataset.noI18n = ''; // the person's own words
      words.textContent = e.text.length > 120 ? e.text.slice(0, 118).trimEnd() + '…' : e.text;
      body.append(e.lead + ' “', words, '”');
    }
    el.replaceChildren(when, body);
    el.title = t('Mở trang {date}', { date: solarDate(e.date, WEEKDAYS[e.date.getDay()]) });
  }
  $('jbEcho').addEventListener('click', e => { const d = e.currentTarget._date; if (d) go(d, -1); });

  // The day's footprint, from data ZenTab already has
  function renderFacts(k) {
    const parts = [];
    const f = focusByDay[k];
    if (f && f.minutes) parts.push(t('{n} phút tập trung', { n: f.minutes }));
    if (k === key(new Date()) && typeof tasks !== 'undefined') {
      const done = tasks.filter(t => t.done).length;
      if (done) parts.push(done === 1 ? t('1 việc đã xong') : t('{n} việc đã xong', { n: done }));
    }
    $('jbFacts').textContent = parts.join(' · ');
  }

  // ---- Turning pages: a 3D leaf hinged on the spine ----
  // Forward: the current page lifts from the right and turns over onto the left.
  // Back: the previous page comes over from the left and settles on the right.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const TURN_MS = 460;
  let turning = false;

  // A static copy of the day page (textarea values come along with cloneNode)
  function snapshot() {
    const c = $('jbDay').cloneNode(true);
    c.removeAttribute('id');
    c.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    c.classList.remove('turn-next', 'turn-prev');
    c.classList.add('jb-leaf-face');
    c.setAttribute('aria-hidden', 'true');
    c.inert = true;
    return c;
  }

  // A layer exactly over the right-hand page
  function overlay(cls, children) {
    const day = $('jbDay');
    const el = document.createElement('div');
    el.className = cls;
    Object.assign(el.style, { left: `${day.offsetLeft}px`, top: `${day.offsetTop}px`, width: `${day.offsetWidth}px`, height: `${day.offsetHeight}px` });
    children.forEach(c => el.appendChild(c));
    book.appendChild(el);
    return el;
  }

  function buildLeaf(front) {
    const back = document.createElement('div');
    back.className = 'jb-page jb-leaf-back';
    const shade = document.createElement('div');
    shade.className = 'jb-leaf-shade';
    return overlay('jb-leaf', [front, back, shade]);
  }

  // Leaf angle for progress p (0 → 1) in a direction
  const angleAt = (dir, p) => dir > 0 ? -180 * p : -180 * (1 - p);
  // The right page is wider than the left one, so the sheet narrows as it turns until it
  // lies exactly over the left page instead of overhanging the book
  function leafTransform(dir, p) {
    const a = angleAt(dir, p);
    const day = $('jbDay');
    const ratio = Math.min(1, day.offsetLeft / day.offsetWidth);
    const t = Math.abs(a) / 180;
    const k = t * t * (3 - 2 * t); // smoothstep: barely narrows early, lands at the left page's width
    return `rotateY(${a}deg) scaleX(${1 - (1 - ratio) * k})`;
  }
  function pose(t, p) {
    t.leaf.style.transform = leafTransform(t.dir, p);
    // Light falls off as the page stands up, brightest when flat
    t.leaf.lastChild.style.opacity = String(Math.sin(Math.PI * p) * 0.55);
  }

  function applyDate(date) {
    selected = startOfDay(date);
    if (selected.getMonth() !== viewMonth.getMonth() || selected.getFullYear() !== viewMonth.getFullYear()) {
      viewMonth = new Date(selected.getFullYear(), selected.getMonth(), 1);
    }
    renderCalendar();
    renderDay();
  }

  // Start a turn: the new day is rendered underneath right away
  function beginTurn(date, dir) {
    flush();
    const prevDate = selected;
    const old = snapshot();
    applyDate(date);
    const t = { dir, prevDate, under: null, leaf: null };
    if (dir > 0) {
      t.leaf = buildLeaf(old);
    } else {
      // keep showing the old page until the incoming one lands on it
      t.under = overlay('jb-under', [old]);
      t.leaf = buildLeaf(snapshot());
    }
    pose(t, 0);
    return t;
  }

  function endTurn(t, fromP, complete) {
    const toP = complete ? 1 : 0;
    const dur = TURN_MS * Math.max(0.25, Math.abs(toP - fromP));
    // Sample the path so the narrowing past 90° follows the turn smoothly
    const steps = 16;
    const frames = Array.from({ length: steps + 1 }, (_, i) => ({ transform: leafTransform(t.dir, fromP + (toP - fromP) * (i / steps)) }));
    const anim = t.leaf.animate(frames, { duration: dur, easing: 'cubic-bezier(0.4, 0.1, 0.25, 1)', fill: 'forwards' });
    t.leaf.lastChild.animate([{ opacity: 0.3 }, { opacity: 0 }], { duration: dur, fill: 'forwards' });
    anim.onfinish = () => {
      t.leaf.remove();
      if (t.under) t.under.remove();
      if (!complete) applyDate(t.prevDate); // released too early: stay on the old day
      turning = false;
    };
  }

  function go(date, dir) {
    const target = startOfDay(date);
    if (key(target) === key(selected) || turning) return;
    dir = dir || (target > selected ? 1 : -1);
    // A leaf turns to the next or previous day; a jump across the book just opens there
    const jump = Math.abs(Math.round((target - selected) / 864e5)) > 1;
    if (jump || reduceMotion.matches) {
      flush();
      applyDate(target);
      const day = $('jbDay');
      day.classList.remove('turn-next', 'turn-prev');
      void day.offsetWidth;
      day.classList.add(dir > 0 ? 'turn-next' : 'turn-prev');
      return;
    }
    turning = true;
    sound('pageTurn');
    try {
      endTurn(beginTurn(target, dir), 0, true);
    } catch (e) {
      // never leave the notebook stuck mid-turn
      turning = false;
      book.querySelectorAll('.jb-leaf, .jb-under').forEach(el => el.remove());
      applyDate(target);
      console.warn('ZenTab: page turn failed,', e.message);
    }
  }

  // Grab a dog-eared corner and drag across the page; a click turns it outright
  function cornerTurn(dir, e) {
    if (turning) return;
    const target = new Date(selected);
    target.setDate(target.getDate() + dir);
    if (target > startOfDay(new Date())) return;
    if (reduceMotion.matches) { go(target, dir); return; }
    e.preventDefault();
    turning = true;
    const startX = e.clientX;
    const width = $('jbDay').offsetWidth;
    let t = null, p = 0, moved = false;
    const onMove = ev => {
      const dx = (ev.clientX - startX) * (dir > 0 ? -1 : 1);
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) { moved = true; t = beginTurn(target, dir); sound('pageTurn'); }
      p = Math.max(0, Math.min(1, dx / (width * 0.9)));
      pose(t, p);
    };
    const onUp = ev => {
      const cancelled = ev.type === 'pointercancel'; // the system took the pointer: the page falls back
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (!moved) { turning = false; if (!cancelled) go(target, dir); return; }
      endTurn(t, p, !cancelled && p > 0.35);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }
  $('jbCornerNext').addEventListener('pointerdown', e => cornerTurn(1, e));
  $('jbCornerPrev').addEventListener('pointerdown', e => cornerTurn(-1, e));
  // keyboard users: the corners are buttons too
  $('jbCornerNext').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shift(1); } });
  $('jbCornerPrev').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shift(-1); } });

  const shift = n => {
    const d = new Date(selected);
    d.setDate(d.getDate() + n);
    if (d > startOfDay(new Date())) return;
    go(d, n);
  };
  $('jbPrevDay').addEventListener('click', () => shift(-1));
  $('jbNextDay').addEventListener('click', () => shift(1));
  $('jbToday').addEventListener('click', () => go(new Date(), 1));

  // ← → turn pages, unless the user is typing
  document.addEventListener('keydown', e => {
    if (!document.getElementById('view-journal').classList.contains('active')) return;
    if (e.target.matches('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); shift(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); shift(1); }
  });

  // ---- Writing + autosave ----
  function autosize(t) {
    if (!t.classList.contains('jb-short')) return;
    t.style.height = 'auto';
    t.style.height = `${Math.max(t.scrollHeight, 30)}px`;
  }

  function setStatus(text) {
    $('jbSaved').textContent = text;
    $('jbSaved').classList.remove('is-error');
    $('jbRetry').hidden = true;
  }
  function showSaveError() {
    $('jbSaved').textContent = t('Chưa lưu được. Chữ vẫn còn trên trang này.');
    $('jbSaved').classList.add('is-error');
    $('jbRetry').hidden = false;
  }

  // Store the drafts. Each one is let go only once it is stored, and only if it hasn't been
  // typed over meanwhile.
  async function flush() {
    clearTimeout(saveTimer);
    saveTimer = null;
    const batch = Object.entries(drafts).map(([k, patch]) => [k, { ...patch }]);
    if (!batch.length) return;
    const ok = await update(map => batch.forEach(([k, patch]) => mergeInto(map, k, patch)));
    saveFailed = !ok;
    if (!ok) { showSaveError(); return; }
    batch.forEach(([k, patch]) => {
      for (const f in patch) if (drafts[k] && drafts[k][f] === patch[f]) delete drafts[k][f];
      if (drafts[k] && !Object.keys(drafts[k]).length) delete drafts[k];
    });
    if (!saveTimer) setStatus(t('Đã lưu ✓'));
    renderCalendar();
    renderTags();
  }

  function draft(k, patch) { drafts[k] = { ...(drafts[k] || {}), ...patch }; }

  fields.forEach(f => f.addEventListener('input', () => {
    autosize(f);
    draft(key(selected), { [f.dataset.field]: f.value });
    setStatus(t('Đang lưu…'));
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 600);
  }));
  $('jbRetry').addEventListener('click', () => { setStatus(t('Đang lưu…')); flush(); });

  // Closing the tab leaves no time to re-read first: write straight away. `pages` follows
  // the other tabs through onChanged, so it is current.
  window.addEventListener('pagehide', () => {
    const left = Object.entries(drafts);
    if (!left.length) return;
    left.forEach(([k, patch]) => mergeInto(pages, k, patch));
    chrome.storage.local.set({ journalPages: pages });
  });
  window.addEventListener('beforeunload', e => { if (saveFailed && Object.keys(drafts).length) e.preventDefault(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
    else if (loaded && key(new Date()) !== today) { followToday(); renderCalendar(); renderDay(); }
  });

  // Left open past midnight, today's page moves on to the new day; an older page stays put
  function followToday() {
    const now = key(new Date());
    if (now === today) return;
    if (key(selected) === today) {
      selected = startOfDay(new Date());
      viewMonth = new Date(selected.getFullYear(), selected.getMonth(), 1);
    }
    today = now;
  }

  document.querySelectorAll('#jbMood [data-mood]').forEach(b => b.addEventListener('click', () => {
    const k = key(selected);
    const mood = Number(b.dataset.mood);
    draft(k, { mood: pageView(k).mood === mood ? null : mood });
    renderMood(k);
    renderCalendar();
    flush();
  }));

  // ---- Search (accent-insensitive: "ban" finds "bản", "đ" ~ "d") ----
  const fold = t => (t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const escapeText = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pageText = k => {
    const p = pageView(k);
    const it = intentionOf(k);
    return [it && it.entry, ...TEXT_FIELDS.map(f => p[f])].filter(Boolean).join('\n').normalize('NFC');
  };

  function allKeys() {
    return [...new Set([...Object.keys(pages), ...Object.keys(drafts), ...Object.keys(intentions)])].filter(pageHasContent).sort().reverse();
  }

  // Snippet around the first match; the folded text has the same length as the original,
  // so match offsets map straight back for highlighting
  function snippet(text, q) {
    text = text.normalize('NFC'); // keep folded offsets aligned with what we slice
    const i = fold(text).indexOf(q);
    if (i < 0) return escapeText(text.slice(0, 90));
    const start = Math.max(0, i - 40), end = Math.min(text.length, i + q.length + 50);
    return (start ? '…' : '') + escapeText(text.slice(start, i)) + '<mark>' + escapeText(text.slice(i, i + q.length)) + '</mark>' +
      escapeText(text.slice(i + q.length, end)) + (end < text.length ? '…' : '');
  }

  function runSearch() {
    const raw = $('jbSearch').value.trim();
    const q = fold(raw);
    $('jbIndex').hidden = !!q;
    $('jbResults').hidden = !q;
    if (!q) return;
    const hits = allKeys().filter(k => fold(pageText(k)).includes(q)).slice(0, 50);
    $('jbResults').innerHTML = hits.length
      ? `<p class="jb-results-count">${hits.length === 1 ? t('1 trang có “{q}”', { q: escapeText(raw) }) : t('{n} trang có “{q}”', { n: hits.length, q: escapeText(raw) })}</p>` + hits.map(k => {
          const [y, m, d] = k.split('-').map(Number);
          const date = new Date(y, m - 1, d);
          return `<button type="button" class="jb-hit" data-date="${k}"><span class="jb-hit-date">${t('{wd}, {d}/{m}/{y}', { wd: WEEKDAYS[date.getDay()], d, m, y })}</span><span class="jb-hit-text">${snippet(pageText(k).replace(/\n/g, ' · '), q)}</span></button>`;
        }).join('')
      : `<p class="jb-results-count">${t('Không tìm thấy “{q}”.', { q: escapeText(raw) })}</p>`;
  }
  $('jbSearch').addEventListener('input', runSearch);
  $('jbSearch').addEventListener('keydown', e => { if (e.key === 'Escape') { e.target.value = ''; runSearch(); } });
  $('jbResults').addEventListener('click', e => {
    const hit = e.target.closest('.jb-hit');
    if (!hit) return;
    const [y, m, d] = hit.dataset.date.split('-').map(Number);
    go(new Date(y, m - 1, d));
  });

  // ---- #tags written anywhere on a page ----
  const TAG_RE = /#[\p{L}\p{N}_-]+/gu;
  function renderTags() {
    const counts = {};
    allKeys().forEach(k => (pageText(k).match(TAG_RE) || []).forEach(t => { const n = t.toLowerCase(); counts[n] = (counts[n] || 0) + 1; }));
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
    $('jbTags').innerHTML = top.length
      ? top.map(([t, n]) => `<button type="button" class="jb-tag" data-tag="${escapeText(t)}">${escapeText(t)} <small>${n}</small></button>`).join('')
      : `<span class="jb-hint">${t('Gõ #tên-thẻ khi viết để gom các trang theo chủ đề.')}</span>`;
  }
  $('jbTags').addEventListener('click', e => {
    const tag = e.target.closest('.jb-tag');
    if (!tag) return;
    $('jbSearch').value = tag.dataset.tag;
    runSearch();
  });

  // ---- Export, print, backup ----
  function dayHeading(k) {
    const [y, m, d] = k.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return { solar: solarDate(date, WEEKDAYS[date.getDay()]), lunar: lunarLabel(date) };
  }

  function pageMarkdown(k) {
    const p = pageView(k);
    const it = intentionOf(k);
    const { solar, lunar } = dayHeading(k);
    const out = [`## ${solar}`, `*${lunar}*${p.mood ? ' · ' + t('Tâm trạng: {mood}', { mood: `${MOOD_EMOJI[p.mood]} ${MOODS[p.mood]}` }) : ''}`, ''];
    const q = quoteOf(k);
    if (q) out.push(`> “${q.text}”${q.author ? ` — ${q.author}` : ''}`, '');
    if (it && it.entry) out.push(`**${t('Ý định:')}** ${it.entry}${it.honored === true ? ' ✓' : ''}`, '');
    if ((p.notes || '').trim()) out.push(p.notes.trim(), '');
    Object.entries(QUESTIONS).forEach(([f, q]) => { if ((p[f] || '').trim()) out.push(`**${q}** ${p[f].trim()}`, ''); });
    const f = focusByDay[k];
    if (f && f.minutes) out.push(`_${t('{n} phút tập trung', { n: f.minutes })}_`, '');
    return out.join('\n');
  }

  function monthKeys(y, m) {
    const prefix = `${y}-${String(m).padStart(2, '0')}-`;
    return allKeys().filter(k => k.startsWith(prefix)).reverse(); // oldest first, like a notebook
  }

  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportMarkdown(scope) {
    const y = viewMonth.getFullYear(), m = viewMonth.getMonth() + 1;
    const keys = scope === 'month' ? monthKeys(y, m) : allKeys().reverse();
    if (!keys.length) { setStatus(t('Chưa có trang nào để xuất')); return; }
    const title = scope === 'month' ? t('# Nhật ký ZenTab · Tháng {m}/{y}', { m, y, month: monthName(m) }) : t('# Nhật ký ZenTab');
    const body = [title, '', ...keys.map(k => pageMarkdown(k) + '\n---\n')].join('\n');
    download(scope === 'month' ? t('nhat-ky-{y}-{m}.md', { y, m: String(m).padStart(2, '0') }) : t('nhat-ky-zentab.md'), body, 'text/markdown;charset=utf-8');
  }

  function backup() {
    // Includes words that failed to save: this file may be the only way to keep them
    const all = { ...pages };
    Object.entries(drafts).forEach(([k, patch]) => mergeInto(all, k, patch));
    const data = { app: 'ZenTab', type: 'journal-backup', version: 1, exportedAt: new Date().toISOString(), pages: all, paper: book.dataset.paper };
    download(t('zentab-nhat-ky-{date}.json', { date: getDateStr(new Date()) }), JSON.stringify(data, null, 2), 'application/json');
  }

  // Restore merges: for each day the more recently edited version wins
  function restore(file) {
    const reader = new FileReader();
    reader.onload = async () => {
      let data;
      try { data = JSON.parse(reader.result); } catch (e) { data = null; }
      if (!data || data.type !== 'journal-backup' || !data.pages || typeof data.pages !== 'object') {
        setStatus(t('File không phải bản sao lưu nhật ký ZenTab'));
        return;
      }
      let added = 0;
      const ok = await update(map => Object.entries(data.pages).forEach(([k, p]) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !p || typeof p !== 'object') return;
        const clean = {};
        TEXT_FIELDS.forEach(f => { if (typeof p[f] === 'string') clean[f] = p[f]; });
        if ([1, 2, 3, 4, 5].includes(p.mood)) clean.mood = p.mood;
        if (p.intention && typeof p.intention.entry === 'string') clean.intention = { entry: p.intention.entry, honored: p.intention.honored ?? null };
        clean.updatedAt = Number(p.updatedAt) || 0;
        const cur = map[k];
        if (!cur || (cur.updatedAt || 0) < clean.updatedAt) { map[k] = { ...cur, ...clean }; added++; }
      }));
      if (!ok) { setStatus(t('Chưa khôi phục được: không ghi được vào bộ nhớ trình duyệt')); return; }
      renderCalendar(); renderTags(); renderDay();
      setStatus(added ? (added === 1 ? t('Đã khôi phục 1 trang') : t('Đã khôi phục {n} trang', { n: added })) : t('Không có trang nào mới hơn bản trên máy'));
    };
    reader.readAsText(file);
  }

  // Print: render the month into a print-only container, styled as notebook pages
  function printMonth() {
    const y = viewMonth.getFullYear(), m = viewMonth.getMonth() + 1;
    const keys = monthKeys(y, m);
    const box = $('journalPrint');
    box.dataset.paper = book.dataset.paper;
    box.innerHTML = `<h1 class="jp-title">${t('Nhật ký · Tháng {m}/{y}', { m, y, month: monthName(m) })}</h1>` + (keys.length ? keys.map(k => {
      const p = pageView(k);
      const it = intentionOf(k);
      const { solar, lunar } = dayHeading(k);
      const qa = Object.entries(QUESTIONS).filter(([f]) => (p[f] || '').trim())
        .map(([f, q]) => `<p class="jp-q">${q}</p><p class="jp-a">${escapeText(p[f].trim())}</p>`).join('');
      return `<section class="jp-page">
        <h2>${solar}</h2><p class="jp-lunar">${lunar}${p.mood ? ` · ${MOOD_EMOJI[p.mood]} ${MOODS[p.mood]}` : ''}</p>
        ${quoteOf(k) ? `<p class="jp-quote">“${escapeText(quoteOf(k).text)}”${quoteOf(k).author ? ` — ${escapeText(quoteOf(k).author)}` : ''}</p>` : ''}
        ${it && it.entry ? `<p class="jp-intention">☀ ${escapeText(it.entry)}${it.honored === true ? ' ✓' : ''}</p>` : ''}
        ${(p.notes || '').trim() ? `<p class="jp-notes">${escapeText(p.notes.trim())}</p>` : ''}
        ${qa}
      </section>`;
    }).join('') : `<p>${t('Chưa có trang nào trong tháng này.')}</p>`);
    document.body.classList.add('printing-journal');
    window.print();
    document.body.classList.remove('printing-journal');
  }

  book.querySelectorAll('[data-export]').forEach(b => b.addEventListener('click', () => {
    flush();
    const kind = b.dataset.export;
    if (kind === 'md-month') exportMarkdown('month');
    if (kind === 'md-all') exportMarkdown('all');
    if (kind === 'backup') backup();
    if (kind === 'print') printMonth();
    b.closest('details').open = false;
  }));
  const menu = book.querySelector('.jb-menu');
  document.addEventListener('pointerdown', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  menu.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { e.stopPropagation(); menu.open = false; menu.querySelector('summary').focus(); } });
  $('jbImportBtn').addEventListener('click', () => $('jbImport').click());
  $('jbImport').addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    if (file) restore(file);
    e.target.value = '';
    e.target.closest('details').open = false;
  });

  window.ZenJournal = {
    open() {
      flush();
      followToday();
      load(() => { renderCalendar(); renderTags(); runSearch(); renderDay(); });
    },
    // Mood from the daily check-in (greet.js); the notebook may not have been opened yet
    setMood(k, mood) {
      draft(k, { mood });
      flush().then(() => { if (loaded && key(selected) === k) renderMood(k); });
    },
    // First line of "Ngày mai ưu tiên gì?" from Khép ngày (dayend.js); lines below it stay.
    // Resolves to whether it is stored.
    async setPlan(k, line) {
      await flush();
      const ok = await update(map => {
        const lines = (map[k]?.tomorrow || '').split('\n');
        const at = lines.findIndex(s => s.replace(/^[\s\-–•*]+/, '').trim());
        if (planOf(map[k]) === line) return false;
        if (at >= 0) lines.splice(at, 1, ...(line ? [line] : [])); else lines.splice(0, lines.length, line);
        mergeInto(map, k, { tomorrow: lines.join('\n') });
      });
      if (ok && loaded && key(selected) === k) renderDay();
      return ok;
    }
  };
})();
