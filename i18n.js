// Interface language (vi / en). Runs in <head>, right after theme.js.
//
// Vietnamese is the source language: every string is written in Vietnamese in the code, and the
// English dictionaries (i18n/en-*.js) map that exact Vietnamese text to English.
//   - Static markup needs no changes: in English, a MutationObserver swaps every text node and
//     placeholder / title / aria-label / alt whose trimmed text is a dictionary key, including
//     nodes the scripts add later.
//   - Text built in JS with values inside goes through t():  t('Còn {n} phút', { n: 5 })
//     The dictionary key keeps the {placeholders}: 'Còn {n} phút': '{n} min left'.
// Vietnamese mode does nothing beyond filling the {placeholders}.
(function () {
  const STORE = 'zt-lang';         // 'vi' | 'en' | absent = auto
  const CHECKED = 'zt-lang-checked';
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const write = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };

  const detected = (navigator.languages || [navigator.language || '']).some(l => /^vi\b/i.test(l)) ? 'vi' : 'en';
  const pref = read(STORE);
  const lang = pref === 'vi' || pref === 'en' ? pref : detected;

  // Before 1.4 ZenTab was Vietnamese-only. Someone who already used it keeps Vietnamese even if
  // Chrome itself runs in English; checked once, on the first new tab after the update. This
  // read is queued before any script can write, so a fresh install still looks empty.
  if (!pref && !read(CHECKED) && window.chrome && chrome.storage && chrome.storage.local) {
    chrome.storage.sync.get(null, sync => chrome.storage.local.get(null, local => {
      write(CHECKED, '1');
      const usedBefore = Object.keys(sync || {}).length + Object.keys(local || {}).length > 0;
      if (usedBefore) {
        write(STORE, 'vi');
        if (lang !== 'vi') location.reload();
      }
    }));
  }

  const dict = {};
  const fill = (s, vars) => vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s;
  function t(vi, vars) {
    return fill(lang === 'en' && Object.prototype.hasOwnProperty.call(dict, vi) ? dict[vi] : vi, vars);
  }

  // ---- Translating the page (English only) ----
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  // Text inside these is the person's own (or code); a textarea's placeholder still translates
  const SKIP = 'script, style, textarea, [contenteditable], [contenteditable] *, [data-no-i18n], [data-no-i18n] *';
  const SKIP_ATTRS = '[contenteditable] *, [data-no-i18n], [data-no-i18n] *';
  function lookup(text) {
    if (text.length > 400) return null; // long text is the person's own, never a UI string
    const key = text.trim();
    if (!key || !Object.prototype.hasOwnProperty.call(dict, key)) return null;
    return text.replace(key, dict[key]);
  }
  // Dictionary lookup first: most nodes are whitespace or untranslated, and closest() is the
  // expensive part, so it only runs for text that would actually change
  function translateText(node) {
    const out = lookup(node.data);
    if (out === null || out === node.data) return;
    const p = node.parentElement;
    if (!p || p.closest(SKIP)) return;
    node.data = out;
  }
  function translateAttrs(el) {
    if (!el.hasAttributes()) return;
    let skip = null;
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (!v) continue;
      const out = lookup(v);
      if (out === null || out === v) continue;
      if (skip === null) skip = !!el.closest(SKIP_ATTRS);
      if (!skip) el.setAttribute(a, out);
    }
  }
  function translateTree(root) {
    if (root.nodeType === 3) return translateText(root);
    if (root.nodeType !== 1) return;
    translateAttrs(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === 3) translateText(n); else translateAttrs(n);
    }
  }

  document.documentElement.lang = lang;
  if (lang === 'en') {
    // Starts before <body> is parsed, so the markup is swapped as it arrives, before first paint
    new MutationObserver(records => {
      for (const r of records) {
        if (r.type === 'childList') r.addedNodes.forEach(translateTree);
        else if (r.type === 'characterData') translateText(r.target);
        else if (r.type === 'attributes') translateAttrs(r.target);
      }
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  window.ZenI18n = {
    lang,
    locale: lang === 'en' ? 'en-US' : 'vi-VN',
    // what Settings shows: 'auto' unless the person picked one
    getPref: () => (read(STORE) === 'vi' || read(STORE) === 'en' ? read(STORE) : 'auto'),
    setPref(p) { write(STORE, p === 'vi' || p === 'en' ? p : null); location.reload(); },
    // English dictionaries register here: ZenI18n.add({ 'Tiếng Việt': 'English', … })
    add(entries) { Object.assign(dict, entries); },
    // Appended to Gemini prompts so answers come back in the interface language
    aiLang: () => (lang === 'en' ? '\n\nIMPORTANT: Write your whole answer in English.' : ''),
    translateTree
  };
  window.t = t;
})();
