// Bông sen: the Focus view's timer; turning it off in Settings → Tập trung brings back the ring.
// A focus session opens the flower, outer petals first; a break slowly folds it again, so the
// next session starts from a bud. Drawn from the timer state in script.js (timerMode, timeLeft,
// getModeDuration), which calls ZenLotus.render() on every tick.
(function () {
  const box = document.querySelector('.large-timer');
  const toggle = document.getElementById('focusLotus');
  if (!box) return;

  const NS = 'http://www.w3.org/2000/svg';
  const BASE = [120, 128]; // where every petal is rooted
  // [angle when open, length when open (petals leaning towards us look shorter), width, tone], back to front
  const LEN = 98;
  const PETALS = [
    [0, 1, 36, 'back'], [-22, 1, 36, 'back'], [22, 1, 36, 'back'], [-44, 1, 35, 'back'], [44, 1, 35, 'back'],
    [-66, 1, 33, 'mid'], [66, 1, 33, 'mid'], [-33, 0.84, 38, 'mid'], [33, 0.84, 38, 'mid'], [-11, 0.8, 38, 'mid'], [11, 0.8, 38, 'mid'],
    ['pod'],
    [-80, 0.9, 29, 'front'], [80, 0.9, 29, 'front'], [-55, 0.64, 38, 'front'], [55, 0.64, 38, 'front'],
    [-27, 0.47, 41, 'front'], [27, 0.47, 41, 'front'], [0, 0.41, 44, 'front'],
  ];
  const node = (name, attrs, parent) => {
    const el = document.createElementNS(NS, name);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.append(el);
    return el;
  };
  const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const mix = (a, b, q) => a + (b - a) * q;

  let flower = null, svg = null, fx = null, shown = null, glideTimer = 0;

  // Draw one flower. `uid` keeps its gradients apart from another flower's on the same page.
  function grow(uid) {
    const petals = [];
    let pod, core;
    const svg = node('svg', { class: 'lotus', viewBox: '0 0 240 156', 'aria-hidden': 'true' });
    const defs = node('defs', {}, svg);
    // root → tip
    const TONES = { back: ['#f7d3dc', '#eba3b8', '#d97a98'], mid: ['#fde8ea', '#f3b9c8', '#e38aa5'], front: ['#fff6f3', '#f9d3dc', '#ee9fb5'] };
    for (const id in TONES) {
      const g = node('linearGradient', { id: `${uid}-${id}`, x1: 0, y1: 1, x2: 0, y2: 0 }, defs);
      TONES[id].forEach((c, i) => node('stop', { offset: [0, 0.55, 1][i], 'stop-color': c }, g));
    }
    const glow = (id, stops) => {
      const g = node('radialGradient', { id }, defs);
      stops.forEach(([o, c, a]) => node('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
    };
    glow(uid + '-halo', [[0, '#ffe3c2', 0.75], [0.35, '#f7b3c4', 0.36], [1, '#f2a0b7', 0]]);
    glow(uid + '-core', [[0, '#fff0b8', 0.95], [0.4, '#ffd977', 0.4], [1, '#ffd977', 0]]);
    glow(uid + '-leaf', [[0, '#6fae8f', 1], [0.6, '#3f7a63', 1], [1, '#24513f', 1]]);
    const fade = node('linearGradient', { id: uid + '-fade', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, 0.42], [1, 0]].forEach(([o, a]) => node('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, fade));
    node('rect', { x: -10, y: 138, width: 260, height: 52, fill: `url(#${uid}-fade)` }, node('mask', { id: uid + '-mirror', maskUnits: 'userSpaceOnUse', x: -10, y: 138, width: 260, height: 52 }, defs));

    const halo = node('circle', { cx: 120, cy: 90, r: 98, fill: `url(#${uid}-halo)` }, svg);
    // the flower's own image in the water: squashed, upside down, fading out
    node('use', { href: `#${uid}-flower`, transform: 'translate(0 218) scale(1 -0.62)' }, node('g', { mask: `url(#${uid}-mirror)` }, svg));
    node('ellipse', { class: 'lotus-water', cx: 120, cy: 138, rx: 112, ry: 14 }, svg);
    node('ellipse', { class: 'lotus-water faint', cx: 120, cy: 139, rx: 136, ry: 19 }, svg);
    const fx = node('g', { class: 'lotus-fx' }, svg);
    // leaf with a notch and veins
    const leaf = node('g', { class: 'lotus-pad' }, svg);
    node('path', { d: 'M120 134L170 143.6A80 12 0 1 1 187 140.6Z', fill: `url(#${uid}-leaf)` }, leaf);
    for (let a = 20; a < 360; a += 24) {
      const t = a * Math.PI / 180;
      if (a > 20 && a < 50) continue;
      node('line', { x1: 120, y1: 134, x2: 120 + Math.cos(t) * 74, y2: 134 + Math.sin(t) * 11 }, leaf);
    }

    const flower = node('g', { id: uid + '-flower' }, svg);
    for (const [angle, openLen, w, tone] of PETALS) {
      if (angle === 'pod') {
        pod = node('g', { class: 'lotus-pod' }, flower);
        core = node('circle', { cx: 120, cy: 78, r: 44, fill: `url(#${uid}-core)` }, pod);
        for (let i = -7; i <= 7; i++) {
          const x = 120 + i * 4.3, y = 67 + Math.abs(i) * 1.5 + (i % 2 ? 3 : 0);
          node('path', { d: `M${120 + i * 1.8} 112Q${120 + i * 3.6} 92 ${x} ${y}` }, pod);
          node('circle', { class: 'lotus-anther', cx: x, cy: y, r: 1.5 }, pod);
        }
        node('path', { class: 'lotus-seed', d: 'M107 80C108 94 113 104 120 104S132 94 133 80Z' }, pod);
        node('ellipse', { class: 'lotus-seed top', cx: 120, cy: 80, rx: 13, ry: 4.6 }, pod);
        for (const [x, y] of [[113, 80], [120, 78.2], [127, 80], [117, 82], [123.5, 82]]) node('circle', { class: 'lotus-dot', cx: x, cy: y, r: 1 }, pod);
        continue;
      }
      const h = w / 2, L = LEN, el = node('g', { class: 'lotus-petal' }, flower);
      // rounded root, widest near the middle, a small pointed tip
      node('path', {
        fill: `url(#${uid}-${tone})`,
        d: `M0 0C${-h * 0.95} ${-L * 0.05} ${-h * 1.3} ${-L * 0.46} ${-h * 0.8} ${-L * 0.74}C${-h * 0.5} ${-L * 0.9} ${-h * 0.14} ${-L * 0.94} 0 ${-L}C${h * 0.14} ${-L * 0.94} ${h * 0.5} ${-L * 0.9} ${h * 0.8} ${-L * 0.74}C${h * 1.3} ${-L * 0.46} ${h * 0.95} ${-L * 0.05} 0 0Z`,
      }, el);
      const veins = [-0.62, -0.32, 0, 0.32, 0.62].map(k => `M0 ${-L * 0.06}Q${h * k * 1.5} ${-L * 0.45} ${h * k * 0.62} ${-L * (0.9 - Math.abs(k) * 0.18)}`).join('');
      node('path', { class: 'lotus-vein', d: veins }, el);
      const reach = Math.abs(angle) / 80; // 0 = heart of the flower, 1 = outermost
      petals.push({ el, angle, openLen, delay: 0.5 * (1 - reach), budLen: 0.94 - 0.2 * reach, budWidth: tone === 'front' ? 0.8 : 0.72, budAngle: angle * (tone === 'front' ? 0.23 : 0.1) });
    }
    // 0 = bud, 1 = full bloom
    const pose = p => {
      for (const { el, angle, openLen, delay, budLen, budWidth, budAngle } of petals) {
        const q = smooth((p - delay) / 0.5);
        el.style.transform = `translate(${BASE[0]}px, ${BASE[1]}px) rotate(${mix(budAngle, angle, q).toFixed(2)}deg) scale(${mix(budWidth, 1, q).toFixed(3)}, ${mix(budLen, openLen, q).toFixed(3)})`;
      }
      pod.style.opacity = smooth((p - 0.5) / 0.35).toFixed(2);
      halo.style.opacity = mix(0.22, 0.85, p).toFixed(2);
    };
    return { svg, fx, pose };
  }

  // 0 = bud, 1 = full bloom
  function bloom() {
    const left = Math.max(0, Math.min(1, timeLeft / getModeDuration(timerMode)));
    return timerMode === 'pomodoro' ? 1 - left : left;
  }

  function render() {
    if (!svg || !box.classList.contains('is-lotus')) return;
    const p = bloom();
    if (p === shown) return;
    // One second moves a petal a fraction of a degree: nothing to animate. Only jumps glide.
    if (shown !== null && Math.abs(p - shown) > 0.01) {
      svg.classList.add('is-gliding');
      clearTimeout(glideTimer);
      glideTimer = setTimeout(() => svg.classList.remove('is-gliding'), 1700);
    }
    shown = p;
    flower.pose(p);
  }

  // The last second of a session: rings run out over the water and golden pollen rises.
  // If the tab is hidden just then, it waits until you come back to it.
  let waiting = false;
  function celebrate() {
    if (!svg || !box.classList.contains('is-lotus')) return;
    if (document.hidden) { waiting = true; return; }
    waiting = false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    fx.replaceChildren();
    svg.querySelector('.lotus-pollen')?.remove();
    for (let i = 0; i < 4; i++) node('ellipse', { class: 'lotus-ripple', cx: 120, cy: 138, rx: 84, ry: 12 }, fx).style.animationDelay = `${i * 0.7}s`;
    const pollen = node('g', { class: 'lotus-pollen' }, svg);
    for (let i = 0; i < 26; i++) {
      const c = node('circle', { cx: 120 + (Math.random() - 0.5) * 50, cy: 78 + Math.random() * 12, r: 0.7 + Math.random() * 1.5 }, pollen);
      c.style.setProperty('--dx', `${((Math.random() - 0.5) * 190).toFixed(0)}px`);
      c.style.setProperty('--dy', `${(-38 - Math.random() * 46).toFixed(0)}px`);
      c.style.animationDelay = `${(Math.random() * 1.8).toFixed(2)}s`;
    }
    setTimeout(() => { fx.replaceChildren(); pollen.remove(); }, 7500);
  }
  document.addEventListener('visibilitychange', () => { if (waiting) celebrate(); });

  function apply(on) {
    if (on && !svg) {
      flower = grow('lotus');
      ({ svg, fx } = flower);
      box.prepend(svg);
    }
    box.classList.toggle('is-lotus', on);
    shown = null;
    render();
  }

  window.ZenLotus = { render, celebrate, grow };
  chrome.storage.sync.get('focusLotus', ({ focusLotus }) => {
    const on = focusLotus !== false; // the default; the ring is for those who turn it off
    if (toggle) toggle.checked = on;
    apply(on);
  });
  toggle?.addEventListener('change', () => {
    chrome.storage.sync.set({ focusLotus: toggle.checked }, flashSettingsSaved);
    apply(toggle.checked);
  });
})();
