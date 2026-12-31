// Góc thư giãn: short, score-free activities. The sidebar opens them any time; a break also invites to them.
// Uses timer state from script.js (timerMode, timeLeft, startFocusSession…). Exposes window.ZenRelax.
(function () {
  const modal = document.getElementById('relaxModal');
  if (!modal) return;

  const invite = document.getElementById('relaxInvite');
  const panes = {
    breath: document.getElementById('relaxBreath'),
    bubbles: document.getElementById('relaxBubbles'),
    lantern: document.getElementById('relaxLantern'),
    woodfish: document.getElementById('relaxWoodfish')
  };
  const endPanel = document.getElementById('relaxEnd');
  const breakLeft = document.getElementById('relaxBreakLeft');
  const sound = (name, ...args) => { try { window.ZenAmbient?.[name]?.(...args); } catch (e) {} };

  const isBreak = () => typeof timerMode !== 'undefined' && timerMode !== 'pomodoro';
  let inviteDismissedFor = null; // which break the user said "Bỏ qua" to
  let breakId = 0;               // bumps each time a new break starts
  let countedBreak = null;       // count one relaxation per break in stats
  let tickTimer = null;

  // One button leads back to whatever was used last; the mõ the first time
  const NAMES = { breath: 'Thở', bubbles: 'Bong bóng', lantern: 'Thả đèn', woodfish: 'Gõ mõ' };
  function lastTab() {
    let tab = null;
    try { tab = localStorage.getItem('zt-relax-last'); } catch (e) {}
    return tab in NAMES ? tab : 'woodfish';
  }

  // ---- Invite: visible on the Focus view only while on a break ----
  function syncInvite() {
    if (!invite) return;
    document.getElementById('relaxInviteGo').textContent = t(NAMES[lastTab()]);
    invite.hidden = !isBreak() || inviteDismissedFor === breakId || modal.style.display !== 'none';
  }
  let lastMode = typeof timerMode !== 'undefined' ? timerMode : 'pomodoro';
  function onModeChange() {
    if (typeof timerMode === 'undefined') return;
    if (timerMode !== lastMode && timerMode !== 'pomodoro') breakId++;
    lastMode = timerMode;
    syncInvite();
  }
  document.getElementById('relaxInviteDismiss')?.addEventListener('click', () => {
    inviteDismissedFor = breakId;
    syncInvite();
  });
  // blur: after closing, the space bar belongs to the page again, not to the button that opened this
  for (const id of ['relaxInviteGo', 'navRelax']) document.getElementById(id).addEventListener('click', e => { e.currentTarget.blur(); open(); });

  // ---- Modal ----
  function open(tab) {
    if (window.ZenAmbient) ZenAmbient.unlock();
    endPanel.hidden = true;
    document.getElementById('relaxTabs').style.visibility = '';
    modal.style.display = 'flex';
    showTab(tab || lastTab());
    recordRelax();
    updateBreakLeft();
    clearInterval(tickTimer);
    tickTimer = setInterval(updateBreakLeft, 1000);
    syncInvite();
  }

  function close() {
    stopBreath();
    lanterns.stop();
    window.ZenWoodfish?.stop();
    clearInterval(tickTimer);
    if (modal.contains(document.activeElement)) document.activeElement.blur(); // the page's keys work at once
    modal.style.display = 'none';
    syncInvite();
  }

  function showTab(tab) {
    currentTab = tab;
    try { localStorage.setItem('zt-relax-last', tab); } catch (e) {}
    Object.entries(panes).forEach(([k, el]) => { el.hidden = k !== tab; });
    document.querySelectorAll('#relaxTabs [data-relax-tab]').forEach(b => {
      const on = b.dataset.relaxTab === tab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on);
    });
    if (tab !== 'breath') stopBreath();
    if (tab === 'bubbles' && !bubbleSheet.children.length) newSheet();
    if (tab === 'lantern') lanterns.start(); else lanterns.stop();
    syncFull();
    if (tab === 'woodfish') window.ZenWoodfish?.start(); else window.ZenWoodfish?.stop();
  }
  document.querySelectorAll('#relaxTabs [data-relax-tab]').forEach(b => b.addEventListener('click', () => showTab(b.dataset.relaxTab)));
  document.getElementById('closeRelaxBtn').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  // ---- Phóng to: a bigger card; remembered for next time ----
  let currentTab = 'breath';
  const card = modal.querySelector('.relax-card');
  const sizeBtn = document.getElementById('relaxSizeBtn');
  function setLarge(on) {
    card.classList.toggle('is-large', on);
    sizeBtn.setAttribute('aria-pressed', on);
    sizeBtn.title = sizeBtn.ariaLabel = on ? t('Thu nhỏ (F)') : t('Phóng to (F)');
    try { localStorage.setItem('zt-relax-large', on ? '1' : ''); } catch (e) {}
  }
  // Gõ mõ is a place rather than a card: it fills the window unless the person made it smaller
  let full = true;
  try { full = localStorage.getItem('zt-woodfish-full') !== '0'; } catch (e) {}
  function syncFull() {
    const here = currentTab === 'woodfish', on = here && full && endPanel.hidden;
    card.classList.toggle('is-immersive', on);
    const big = here ? full : card.classList.contains('is-large');
    sizeBtn.setAttribute('aria-pressed', big);
    sizeBtn.title = sizeBtn.ariaLabel = big ? t('Thu nhỏ (F)') : t('Phóng to (F)');
  }
  function toggleSize() {
    if (currentTab !== 'woodfish') { setLarge(!card.classList.contains('is-large')); return; }
    full = !full;
    try { localStorage.setItem('zt-woodfish-full', full ? '1' : '0'); } catch (e) {}
    syncFull();
  }
  sizeBtn.addEventListener('click', toggleSize);
  try { if (localStorage.getItem('zt-relax-large')) setLarge(true); } catch (e) {}

  const TABS = ['breath', 'bubbles', 'lantern', 'woodfish'];
  document.addEventListener('keydown', e => {
    if (modal.style.display === 'none') return;
    if (e.key === 'Escape') { close(); return; }
    if (e.target.matches('input, textarea') || !endPanel.hidden) return;
    if (e.key === 'f' || e.key === 'F') { toggleSize(); return; }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const i = TABS.indexOf(currentTab) + (e.key === 'ArrowRight' ? 1 : -1);
      showTab(TABS[(i + TABS.length) % TABS.length]);
    } else if (e.key === ' ' && currentTab === 'breath' && !e.target.matches('button')) {
      e.preventDefault();
      breathTimer ? stopBreath() : startBreath();
    } else if (e.key === ' ' && currentTab === 'woodfish' && (e.target.id === 'woodfishHit' || !e.target.matches('button'))) {
      e.preventDefault();
      if (!e.repeat) window.ZenWoodfish?.strike();
    }
  });

  function updateBreakLeft() {
    if (!isBreak() || typeof timeLeft === 'undefined') {
      breakLeft.textContent = document.documentElement.classList.contains('timer-is-running') ? t('Phiên tập trung vẫn đang chạy') : '';
      return;
    }
    const s = Math.max(0, Math.round(timeLeft));
    breakLeft.textContent = t('Còn {time} giờ nghỉ', { time: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` });
  }

  function recordRelax() {
    if (countedBreak === breakId) return;
    countedBreak = breakId;
    const today = getDateStr(new Date());
    chrome.storage.local.get('relaxStats', ({ relaxStats }) => {
      const stats = relaxStats && relaxStats.date === today ? relaxStats : { date: today, count: 0 };
      stats.count += 1;
      chrome.storage.local.set({ relaxStats: stats });
    });
  }

  // ---- Breathing ----
  const PATTERNS = {
    box: [[t('Hít vào'), 4, 'in'], [t('Giữ hơi'), 4, 'hold'], [t('Thở ra'), 4, 'out'], [t('Nghỉ'), 4, 'hold']],
    '478': [[t('Hít vào'), 4, 'in'], [t('Giữ hơi'), 7, 'hold'], [t('Thở ra'), 8, 'out']],
    calm: [[t('Hít vào'), 4, 'in'], [t('Thở ra'), 6, 'out']]
  };
  let pattern = 'box';
  let breathTimer = null;
  let rounds = 0;
  const circle = document.getElementById('breathCircle');
  const phaseEl = document.getElementById('breathPhase');
  const countEl = document.getElementById('breathCount');
  const roundsEl = document.getElementById('breathRounds');
  const toggleBtn = document.getElementById('breathToggle');
  const orb = circle.parentElement;
  const ring = document.getElementById('breathRing');
  const hintEl = document.getElementById('breathHint');
  // The ring fills over each phase: reset instantly, then run for the phase's length
  function traceRing(secs) {
    ring.style.transition = 'none';
    ring.style.strokeDashoffset = '100';
    void ring.getBoundingClientRect();
    ring.style.transition = `stroke-dashoffset ${secs}s linear`;
    ring.style.strokeDashoffset = '0';
  }

  function setPattern(p) {
    pattern = p;
    document.querySelectorAll('#breathPatterns [data-pattern]').forEach(b => {
      const on = b.dataset.pattern === p;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on);
    });
    if (breathTimer) { stopBreath(); startBreath(); }
  }
  document.querySelectorAll('#breathPatterns [data-pattern]').forEach(b => b.addEventListener('click', () => setPattern(b.dataset.pattern)));

  function startBreath() {
    const steps = PATTERNS[pattern];
    let step = 0, left = steps[0][1];
    rounds = 0;
    roundsEl.textContent = '';
    hintEl.hidden = true;
    toggleBtn.textContent = t('Dừng');
    const enter = () => {
      const [label, secs, kind] = steps[step];
      left = secs;
      phaseEl.textContent = label;
      countEl.textContent = left;
      circle.style.transitionDuration = `${secs}s`;
      if (kind === 'in') circle.classList.add('expanded');
      if (kind === 'out') circle.classList.remove('expanded');
      orb.dataset.phase = kind;
      traceRing(secs);
      if (kind !== 'hold') sound('breathCue', kind === 'in');
    };
    enter();
    breathTimer = setInterval(() => {
      left -= 1;
      if (left > 0) { countEl.textContent = left; return; }
      step = (step + 1) % steps.length;
      if (step === 0) {
        rounds += 1;
        roundsEl.textContent = rounds === 1 ? t('1 nhịp thở') : t('{n} nhịp thở', { n: rounds });
      }
      enter();
    }, 1000);
  }

  function stopBreath() {
    clearInterval(breathTimer);
    breathTimer = null;
    toggleBtn.textContent = t('Bắt đầu');
    phaseEl.textContent = rounds ? t('Tốt lắm') : t('Sẵn sàng');
    countEl.textContent = '';
    circle.style.transitionDuration = '1.2s';
    circle.classList.remove('expanded');
    orb.dataset.phase = '';
    ring.style.transition = 'stroke-dashoffset 0.6s ease';
    ring.style.strokeDashoffset = '100';
    hintEl.hidden = !!rounds;
  }
  toggleBtn.addEventListener('click', () => (breathTimer ? stopBreath() : startBreath()));
  setPattern('box');

  // ---- Bubble wrap ----
  const bubbleSheet = document.getElementById('bubbleSheet');
  const bubbleMeta = document.getElementById('bubbleMeta');
  const COLS = 10, ROWS = 5;
  let popped = 0, sheets = 0, pressing = false;

  function newSheet() {
    bubbleSheet.classList.remove('sheet-out', 'sheet-in');
    bubbleSheet.innerHTML = Array.from({ length: COLS * ROWS }, (_, i) =>
      `<button type="button" class="bubble" aria-label="${t('Bong bóng {n}', { n: i + 1 })}"></button>`).join('');
    void bubbleSheet.offsetWidth;
    bubbleSheet.classList.add('sheet-in');
  }
  function swapSheet() {
    bubbleSheet.classList.add('sheet-out');
    setTimeout(newSheet, 380);
  }
  document.getElementById('bubbleNew').addEventListener('click', swapSheet);

  function popBubble(b) {
    if (!b || !b.classList.contains('bubble') || b.classList.contains('popped')) return;
    b.classList.add('popped');
    b.setAttribute('aria-label', t('Đã bóp'));
    sound('pop');
    popped += 1;
    if (!bubbleSheet.querySelector('.bubble:not(.popped)')) {
      sheets += 1;
      setTimeout(swapSheet, 250);
    }
    bubbleMeta.textContent = (popped === 1 ? t('Đã bóp 1 bong bóng') : t('Đã bóp {n} bong bóng', { n: popped })) +
      (sheets ? ' · ' + (sheets === 1 ? t('1 tấm') : t('{n} tấm', { n: sheets })) : '');
  }
  // Click/keyboard pops one; holding the pointer down and sweeping pops a row
  bubbleSheet.addEventListener('click', e => popBubble(e.target.closest('.bubble')));
  bubbleSheet.addEventListener('pointerdown', e => { pressing = true; popBubble(e.target.closest('.bubble')); });
  bubbleSheet.addEventListener('pointerover', e => { if (pressing) popBubble(e.target.closest('.bubble')); });
  window.addEventListener('pointerup', () => { pressing = false; });

  // ---- Thả đèn hoa đăng: write a worry, set it on the river, watch it drift away ----
  // The river is the Đêm trăng wallpaper (wallpapers/moon) with stars and moonlight
  // that move. A lantern waits on the water and shows what you type; released, it drifts
  // to the far shore and stays there as a small light for the rest of the break.
  // Nothing written here is stored or sent anywhere; it only exists on the canvas.
  const lanterns = (() => {
    const stage = document.getElementById('lanternStage');
    const canvas = document.getElementById('lanternCanvas');
    const ctx = canvas.getContext('2d');
    const form = document.getElementById('lanternForm');
    const input = document.getElementById('lanternText');
    const countEl = document.getElementById('lanternCount');
    const DRIFT_MS = 14000, FAR_MAX = 14, NEXT_MS = 1400, WAIT_SCALE = 1.25;
    const VB = { w: 1600, h: 1000, horizon: 660, moonX: 1220, moonY: 230 }; // moon.svg geometry
    let w = 0, h = 0, dpr = 1, raf = null, released = 0, U = 1; // U: lantern scale, grows with Phóng to
    let scene = null, map = null, waiting = null;
    const drifting = [], far = [];
    const bg = new Image();
    bg.src = 'wallpapers/moon.webp';
    bg.onload = () => { scene = null; };
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    // twinkles placed in the sky once
    const twinkles = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random() * 0.5, r: Math.random() * 0.9 + 0.5, p: Math.random() * 6 }));

    function size() {
      const cw = stage.offsetWidth, ch = stage.offsetHeight;
      if (!cw || (cw === w && ch === h)) return;
      dpr = window.devicePixelRatio || 1;
      w = cw; h = ch;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // background-size: cover, centred — the same crop the wallpaper uses
      const k = Math.max(w / VB.w, h / VB.h);
      map = { k, ox: (w - VB.w * k) / 2, oy: (h - VB.h * k) / 2 };
      map.horizon = map.oy + VB.horizon * k;
      map.moonX = map.ox + VB.moonX * k;
      map.moonY = map.oy + VB.moonY * k;
      U = Math.max(1, h / 340);
      scene = null;
      waiting = waiting || newWaiting(performance.now());
    }

    // The still scene, rendered once per size into an offscreen canvas
    function renderScene() {
      const off = document.createElement('canvas');
      off.width = canvas.width; off.height = canvas.height;
      const o = off.getContext('2d');
      o.setTransform(dpr, 0, 0, dpr, 0, 0);
      o.fillStyle = '#0b1730';
      o.fillRect(0, 0, w, h);
      if (bg.complete && bg.naturalWidth) o.drawImage(bg, map.ox, map.oy, VB.w * map.k, VB.h * map.k);
      scene = off;
    }

    function drawScene(t) {
      if (!scene) renderScene();
      ctx.drawImage(scene, 0, 0, w, h);
      if (reduceMotion.matches) return;
      // stars breathe
      twinkles.forEach(st => {
        const y = st.y * map.horizon;
        ctx.globalAlpha = Math.max(0, 0.15 + 0.55 * Math.sin(t / 1100 + st.p));
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(st.x * w, y, st.r, 0, Math.PI * 2); ctx.fill();
      });
      // moonlight glints that come and go on the water under the moon
      for (let i = 0; i < 18; i++) {
        const depth = (i + 0.5) / 18;
        const y = map.horizon + 8 + depth * (h - map.horizon - 10);
        const spread = 10 + depth * 60 * map.k * 1.6;
        const x = map.moonX + Math.sin(i * 12.9898 + Math.floor(t / 900 + i) * 3.1) * spread;
        const a = Math.max(0, Math.sin(t / 420 + i * 1.7)) * (0.55 - depth * 0.35);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#fff4d8';
        ctx.beginPath(); ctx.ellipse(x, y, 6 + depth * 10, 1 + depth * 0.8, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // One lotus lantern at (x, y), scale s, opacity a
    function lantern(x, y, s, a, flicker) {
      ctx.save();
      ctx.globalAlpha = a;
      const refl = ctx.createRadialGradient(x, y + 12 * s, 0, x, y + 12 * s, 46 * s);
      refl.addColorStop(0, `rgba(255,190,110,${0.38 * flicker})`);
      refl.addColorStop(1, 'rgba(255,190,110,0)');
      ctx.fillStyle = refl;
      ctx.save(); ctx.translate(x, y + 12 * s); ctx.scale(1, 0.32); ctx.translate(-x, -(y + 12 * s));
      ctx.beginPath(); ctx.arc(x, y + 12 * s, 46 * s, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      const glow = ctx.createRadialGradient(x, y - 6 * s, 0, x, y - 6 * s, 46 * s);
      glow.addColorStop(0, `rgba(255,214,140,${0.55 * flicker})`);
      glow.addColorStop(1, 'rgba(255,214,140,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y - 6 * s, 46 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2f6b4f';
      ctx.beginPath(); ctx.ellipse(x, y + 4 * s, 23 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
      [[8, 17, 9, '#f2a6c4'], [6, 12, 7, '#fbd3e3']].forEach(([n, len, wid, color], ring) => {
        ctx.fillStyle = color;
        for (let i = 0; i < n; i++) {
          const ang = Math.PI + (i / (n - 1)) * Math.PI;
          ctx.save();
          ctx.translate(x, y - ring * 2 * s);
          ctx.rotate(ang + Math.PI / 2);
          ctx.beginPath(); ctx.ellipse(0, -len * s * 0.55, wid * s * 0.5, len * s * 0.6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      });
      ctx.fillStyle = `rgba(255,232,160,${flicker})`;
      ctx.beginPath(); ctx.ellipse(x, y - 9 * s, 2.6 * s, 5.5 * s * flicker, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    const flick = (t, seed) => 0.82 + 0.18 * Math.sin(t / 90 + seed * 3) * Math.sin(t / 37 + seed);

    function text(str, x, y, size, alpha) {
      if (!str || alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `italic ${Math.round(size)}px "ZenTab Serif", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff2dc';
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 8;
      ctx.fillText(str, x, y);
      ctx.restore();
    }

    function newWaiting(t) { return { born: t, seed: Math.random() * 10, x: w * 0.5 }; }
    const restY = () => h * 0.86;

    function frame(t) {
      size();
      drawScene(t);
      // far shore: lights that stay, drifting slowly along the horizon
      far.forEach(l => {
        const x = l.x + Math.sin(t / 4000 + l.seed) * 14;
        lantern(x, map.horizon + 6 + l.dy, 0.2 * U, l.a, flick(t, l.seed));
      });
      // released lanterns crossing the river
      for (let i = drifting.length - 1; i >= 0; i--) {
        const l = drifting[i];
        const k = Math.min(1, (t - l.born) / DRIFT_MS);
        const e = 1 - Math.pow(1 - k, 2.2);
        const y = l.y0 + (map.horizon + 6 + l.dy - l.y0) * e;
        const s = WAIT_SCALE * U * (1 - 0.84 * e);
        const x = l.x0 + (l.x1 - l.x0) * e + Math.sin(t / 900 + l.seed) * 6 * s;
        lantern(x, y, s, 1, flick(t, l.seed));
        text(l.text, x, y - 36 * s - e * 30, 15 * Math.max(0.7, s), Math.max(0, 1 - k / 0.4));
        if (k >= 1) {
          drifting.splice(i, 1);
          far.push({ x, dy: l.dy, seed: l.seed, a: 1 });
          if (far.length > FAR_MAX) far.shift();
        }
      }
      // the waiting lantern bobs and shows what's being typed
      if (waiting) {
        const appear = Math.min(1, (t - waiting.born) / 700);
        const bob = reduceMotion.matches ? 0 : Math.sin(t / 1100 + waiting.seed) * 2.5;
        const y = restY() + bob + (1 - appear) * 12;
        lantern(waiting.x, y, WAIT_SCALE * U, appear, flick(t, waiting.seed));
        text(input.value.trim(), waiting.x, y - 48 * U, 16 * U, appear * 0.95);
      }
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (raf) return;
      raf = requestAnimationFrame(frame);
      setTimeout(() => input.focus(), 50);
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      const str = input.value.trim();
      if (!str) { input.focus(); return; }
      size();
      const now = performance.now();
      const lane = [0, -0.18, 0.18, -0.08, 0.1][released % 5];
      const x0 = waiting ? waiting.x : w * 0.5;
      drifting.push({ text: str, born: now, x0, y0: restY(), x1: map.moonX * 0.35 + w * (0.32 + lane), dy: Math.random() * 14, seed: waiting ? waiting.seed : Math.random() * 10 });
      waiting = null;
      setTimeout(() => { waiting = newWaiting(performance.now()); }, NEXT_MS);
      input.value = '';
      released += 1;
      countEl.textContent = (released === 1 ? t('Đã thả 1 đèn') : t('Đã thả {n} đèn', { n: released })) + ' · ';
      sound('lanternRelease');
    });

    return { start, stop };
  })();

  // ---- Break over ----
  document.getElementById('relaxBackToWork').addEventListener('click', () => {
    close();
    if (typeof startFocusSession === 'function') startFocusSession();
  });
  document.getElementById('relaxStay').addEventListener('click', close);

  function onBreakEnd() {
    if (modal.style.display === 'none') return;
    stopBreath();
    window.ZenWoodfish?.stop();
    clearInterval(tickTimer);
    breakLeft.textContent = t('Giờ nghỉ đã hết');
    const label = document.getElementById('focusIntentionDisplay');
    const task = label && !label.hidden && label.textContent.trim();
    document.getElementById('relaxEndSub').innerHTML = task
      ? t('Quay lại với <b></b>?') : t('Sẵn sàng cho phiên tiếp theo?');
    if (task) document.querySelector('#relaxEndSub b').textContent = task;
    Object.values(panes).forEach(el => { el.hidden = true; });
    document.getElementById('relaxTabs').style.visibility = 'hidden'; // keeps its room, so the card doesn't shrink
    endPanel.hidden = false;
    syncFull();
  }

  window.ZenRelax = { open, close, syncInvite: onModeChange, onBreakEnd };
  onModeChange();
})();
