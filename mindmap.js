// Ideas → mind map canvas (Labs). Loaded on demand by loadMindmap() in script.js the first
// time an idea is opened, so the new tab doesn't parse it when the feature is off.
// Runs as a classic script: shares script.js's globals (getIdeasWith, callGemini, escapeHtml…).

let activeIdeaIndex = null;
let mindmapNodesList = [];
let draggingNodeId = null;
let draggingShift = false;
let isPanning = false;
let panX = 0;
let panY = 0;
let mindmapSelectedId = null;
let mmScale = 1;
let mouseStartX = 0;
let mouseStartY = 0;
let originalPanX = 0;
let originalPanY = 0;
let originalNodeX = 0;
let originalNodeY = 0;

const mindmapModal = document.getElementById('mindmapModal');
const closeMindmapBtn = document.getElementById('closeMindmapBtn');
const mindmapViewport = document.getElementById('mindmapViewport');
const mindmapSvg = document.getElementById('mindmapSvg');
const mindmapNodesContainer = document.getElementById('mindmapNodes');

if (closeMindmapBtn && mindmapModal) {
  closeMindmapBtn.addEventListener('click', () => {
    mindmapModal.style.display = 'none';
    activeIdeaIndex = null;
  });
}

function openMindmapCanvas(idx) {
  activeIdeaIndex = idx;
  if (!mindmapModal || !mindmapViewport) return;
  
  getIdeasWith([], (data) => {
    const ideas = data.quickIdeas || [];
    const currentIdea = ideas[activeIdeaIndex];
    if (!currentIdea) return;
    
    mindmapNodesList = currentIdea.nodes || [
      { id: 'root', text: currentIdea.text, x: 450, y: 220, parentId: null }
    ];

    mindmapUndoStack = [];
    const uBtn = document.getElementById('mindmapUndoBtn');
    if (uBtn) uBtn.disabled = true;
    mindmapSelectedId = null;
    const inspector = document.getElementById('mindmapInspector');
    if (inspector) { inspector.classList.remove('active'); inspector.classList.add('empty'); }
    const fi = document.getElementById('mindmapFastInput');
    if (fi) fi.style.display = 'none';
    mindmapAiStatus('');
    
    // Show Modal
    mindmapModal.style.display = 'flex';
    
    // Auto center viewport around root node on open
    const vw = mindmapViewport.clientWidth;
    const vh = mindmapViewport.clientHeight;
    
    mmScale = 1;
    panX = Math.round(vw / 2 - 450);
    panY = Math.round(vh / 2 - 220);
    mmApplyZoom();
    
    renderMindmap();
  });
}

// Fresh id generator
function mindmapNewId(prefix) {
  return (prefix || 'node') + '-' + Date.now() + '-' + Math.floor(Math.random() * 100000);
}

// Snapshot undo stack (global is fine for single-user local use)
let mindmapUndoStack = [];
function pushUndo() {
  mindmapUndoStack.push(JSON.parse(JSON.stringify(mindmapNodesList)));
  if (mindmapUndoStack.length > 50) mindmapUndoStack.shift();
  const uBtn = document.getElementById('mindmapUndoBtn');
  if (uBtn) uBtn.disabled = false;
}
function undoMindmap() {
  if (mindmapUndoStack.length === 0) return;
  mindmapNodesList = mindmapUndoStack.pop();
  const uBtn = document.getElementById('mindmapUndoBtn');
  if (uBtn && mindmapUndoStack.length === 0) uBtn.disabled = true;
  saveMindmapState();
  renderMindmap();
}

// Viability meta for nodes
const MM_LABEL_META = {
  viable: { cls: 'viable', txt: t('Khả thi') },
  verify: { cls: 'verify', txt: t('Cần kiểm chứng') },
  kill:   { cls: 'kill',   txt: t('Loại bỏ') }
};
const MM_TAG_META = {
  problem: { cls: 'tag-problem', txt: t('Vấn đề') },
  solution:{ cls: 'tag-solution',txt: t('Giải pháp') },
  risk:    { cls: 'tag-risk',   txt: t('Rủi ro') },
  resource:{ cls: 'tag-resource',txt: t('Tài nguyên') },
  insight: { cls: 'tag-insight',txt: t('Góc nhìn') }
};

function isNodeHidden(nodeId) {
  const node = mindmapNodesList.find(n => n.id === nodeId);
  if (!node) return false;
  if (node.id === 'root') return false;
  if (node.parentId === null) return false;
  const parent = mindmapNodesList.find(n => n.id === node.parentId);
  // hide if directly under a collapsed parent
  const ancestor = mindmapNodesList.find(n => n.id === node.parentId);
  if (ancestor && ancestor.collapsed) return true;
  // recurse: hide if any ancestor in the chain is collapsed
  let p = parent;
  while (p && p.id !== 'root') {
    if (p.collapsed) return true;
    p = mindmapNodesList.find(n => n.id === p.parentId);
  }
  return false;
}

function renderMindmap() {
  if (!mindmapSvg || !mindmapNodesContainer) return;
  
  // Apply canvas transform (pan + zoom); render in world coordinates
  const canvas = document.getElementById('mindmapCanvas');
  if (canvas) {
    canvas.style.transform = `translate(${panX}px, ${panY}px) scale(${mmScale})`;
  }
  
  const defs = mindmapSvg.querySelector('defs');
  mindmapSvg.innerHTML = '';
  if (defs) mindmapSvg.appendChild(defs);
  mindmapNodesContainer.innerHTML = '';
  
  // Draw connection lines only for visible (non-hidden) nodes
  mindmapNodesList.forEach(node => {
    if (node.parentId && !isNodeHidden(node.id)) {
      const parent = mindmapNodesList.find(n => n.id === node.parentId);
      if (parent && !isNodeHidden(parent.id)) {
        const px = parent.x;
        const py = parent.y;
        const cx = node.x;
        const cy = node.y;
        
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('class', 'mindmap-connection');
        
        const dx = cx - px;
        const dy = cy - py;
        const cp1x = px + dx / 2;
        const cp1y = py;
        const cp2x = px + dx / 2;
        const cp2y = cy;
        
        path.setAttribute('d', `M ${px} ${py} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${cx} ${cy}`);
        mindmapSvg.appendChild(path);
      }
    }
  });
  
  const hasChildren = (id) => mindmapNodesList.some(n => n.parentId === id);
  
  // Draw HTML nodes in world coordinates
  mindmapNodesList.forEach(node => {
    if (isNodeHidden(node.id)) return;
    const isRoot = node.id === 'root';
    const isSel = mindmapSelectedId === node.id;
    const el = document.createElement('div');
    el.className = `mindmap-node ${isRoot ? 'root' : ''}${isSel ? ' selected' : ''}`;
    
    const labelMeta = node.label ? MM_LABEL_META[node.label] : null;
    const tagMeta = node.tag ? MM_TAG_META[node.tag] : null;
    if (labelMeta) el.classList.add('lab-' + labelMeta.cls);
    if (tagMeta) el.classList.add(tagMeta.cls);
    
    el.style.left = `${node.x}px`;
    el.style.top = `${node.y}px`;
    el.dataset.id = node.id;
    
    const dot = (labelMeta ? `<i class="mm-dot lab-${labelMeta.cls}" title="${labelMeta.txt}"></i>` : '') +
      (tagMeta ? `<i class="mm-dot ${tagMeta.cls}" title="${tagMeta.txt}"></i>` : '');
    
    // Node columns: only on selection to reduce clutter
    let actions = '';
    if (isSel && !isRoot) {
      actions = `<div class="node-quick">
        <button class="nq-btn" data-act="add" title="${t('Thêm nhánh con')}">＋</button>
        <button class="nq-btn" data-act="scamper" title="${t('Mở rộng SCAMPER')}">✦</button>
        <button class="nq-btn" data-act="hats" title="${t('Đánh giá 6 mũ')}">🕮</button>
        <button class="nq-btn" data-act="collapse" title="${t('Thu gọn/mở rộng')}">${node.collapsed ? '▶' : '▼'}</button>
        <button class="nq-btn danger" data-act="del" title="${t('Xóa nhánh')}">✕</button>
      </div>`;
    }
    
    el.innerHTML = `${dot}<span class="node-text">${escapeHtml(node.text)}</span>${actions}`;
    
    if (isSel) {
      el.addEventListener('click', (e) => {
        if (e.target.closest('.nq-btn') || e.target.classList.contains('node-input')) return;
        selectMindmapNode(node.id);
      });
      el.querySelectorAll('.nq-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const act = btn.dataset.act;
          if (act === 'add') addChildNode(node.id);
          else if (act === 'scamper') expandNodeScamper(node.id);
          else if (act === 'hats') assessNodeHats(node.id);
          else if (act === 'collapse') { node.collapsed = !node.collapsed; pushUndo(); saveMindmapState(); renderMindmap(); }
          else if (act === 'del') deleteNodeBranch(node.id);
        });
      });
    }
    
    // Node Drag event: mousedown
    el.addEventListener('mousedown', (e) => {
      if (e.target.closest('.nq-btn') || e.target.classList.contains('node-input')) return;
      e.stopPropagation();
      draggingNodeId = node.id;
      draggingShift = e.shiftKey;
      mouseStartX = e.clientX;
      mouseStartY = e.clientY;
      originalNodeX = node.x;
      originalNodeY = node.y;
      // select on drag start
      if (mindmapSelectedId !== node.id) selectMindmapNode(node.id);
    });
    
    // Double click to edit node text
    const textEl = el.querySelector('.node-text');
    textEl.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      const currentText = node.text;
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'node-input';
      input.value = currentText;
      el.replaceChild(input, textEl);
      input.focus();
      input.select();
      const saveText = () => {
        const val = input.value.trim() || currentText;
        node.text = val;
        if (isRoot) updateIdeaMainText(val);
        pushUndo();
        saveMindmapState();
        renderMindmap();
      };
      input.addEventListener('keydown', (evt) => {
        if (evt.key === 'Enter') saveText();
        if (evt.key === 'Escape') { input.value = currentText; saveText(); }
      });
      input.addEventListener('blur', saveText);
    });
    
    mindmapNodesContainer.appendChild(el);
  });
  
  // Empty state hint
  const emptyHint = document.getElementById('mindmapEmptyHint');
  if (emptyHint) {
    const visible = mindmapNodesList.filter(n => !isNodeHidden(n.id)).length <= 1;
    emptyHint.style.display = visible ? 'flex' : 'none';
  }
}

function addChildNode(parentId, text, meta) {
  const parent = mindmapNodesList.find(n => n.id === parentId);
  if (!parent) return null;
  const childX = parent.x + 160;
  const childY = parent.y + (Math.random() * 120 - 60);
  const id = mindmapNewId('node');
  const child = {
    id: id,
    text: text || t('Ý tưởng con'),
    x: Math.round(childX),
    y: Math.round(childY),
    parentId: parentId
  };
  if (meta) Object.assign(child, meta);
  mindmapNodesList.push(child);
  pushUndo();
  saveMindmapState();
  renderMindmap();
  return child;
}

function deleteNodeBranch(nodeId) {
  const toDelete = new Set();
  function collectChildren(id) {
    toDelete.add(id);
    mindmapNodesList.forEach(n => { if (n.parentId === id) collectChildren(n.id); });
  }
  collectChildren(nodeId);
  mindmapNodesList = mindmapNodesList.filter(n => !toDelete.has(n.id));
  if (mindmapSelectedId === nodeId) closeMindmapPanel();
  pushUndo();
  saveMindmapState();
  renderMindmap();
}

// ---------------- Auto-layout: tidy tree ----------------
function autoLayoutMindmap() {
  if (mindmapNodesList.length === 0) return;
  const root = mindmapNodesList.find(n => n.id === 'root') || mindmapNodesList[0];
  const nodeW = 190, hGap = 90, vGap = 34;
  const subtreeWidth = (id) => {
    const kids = mindmapNodesList.filter(n => n.parentId === id);
    if (kids.length === 0) return nodeW;
    return Math.max(nodeW, kids.reduce((s, k) => s + subtreeWidth(k.id), 0) + (kids.length - 1) * hGap);
  };
  let nextY = 0;
  function place(id, x, top) {
    const node = mindmapNodesList.find(n => n.id === id);
    const kids = mindmapNodesList.filter(n => n.parentId === id);
    // detect cycles defensively
    if ((x > 20000) || kids.some(k => k.id === id)) { return; }
    if (kids.length === 0) {
      node.y = top;
      node.x = x;
    } else {
      const totalW = kids.reduce((s, k) => s + subtreeWidth(k.id), 0) + (kids.length - 1) * hGap;
      let cx = x - totalW / 2 + subtreeWidth(kids[0].id) / 2;
      kids.forEach(k => {
        place(k.id, cx, top + hGap);
        cx += subtreeWidth(k.id) + hGap;
      });
      node.x = x;
      node.y = (top + (top + hGap)) / 2;
    }
  }
  // Two-pass: compute subtree mid position for root centering
  const firstY = (() => { let y = 0; return y; })();
  nextY = 0;
  // root at x=0
  place(root.id, 0, 0);
  // recenter: shift so all coords >= 0 and add padding
  const xs = mindmapNodesList.map(n => n.x);
  const ys = mindmapNodesList.map(n => n.y);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const pad = 60;
  mindmapNodesList.forEach(n => { n.x = Math.round(n.x - minX + pad); n.y = Math.round(n.y - minY + pad); });
  saveMindmapState();
  renderMindmap();
}

function updateIdeaMainText(newText) {
  getIdeasWith([], (data) => {
    const ideas = data.quickIdeas || [];
    if (ideas[activeIdeaIndex]) {
      ideas[activeIdeaIndex].text = newText;
      chrome.storage.local.set({ quickIdeas: ideas });
      
      const listEl = document.getElementById('ideaList');
      if (listEl) {
        const itemTextEl = listEl.querySelector(`.tool-item[data-idx="${activeIdeaIndex}"] .tool-item-text`);
        if (itemTextEl) {
          itemTextEl.innerHTML = `💡 ${escapeHtml(newText)}`;
        }
      }
    }
  });
}

function saveMindmapState() {
  getIdeasWith([], (data) => {
    const ideas = data.quickIdeas || [];
    if (ideas[activeIdeaIndex]) {
      ideas[activeIdeaIndex].nodes = mindmapNodesList;
      chrome.storage.local.set({ quickIdeas: ideas });
    }
  });
}

// ---------------- Focus panel: scores, tag, label, evidence ----------------
const mmPanelEls = {};
function cacheMmPanelEls() {
  ['mmLabelSel','mmTagSel','mmReach','mmImpact','mmConfidence','mmEffort','mmEvidence','mmRice','mmIce','mindmapInspector','mindmapPanelTitle'].forEach(id => {
    mmPanelEls[id] = document.getElementById(id);
  });
}
cacheMmPanelEls();

function computeRice(node) {
  const reach = parseFloat(node.scores?.reach) || 0;
  const impact = parseFloat(node.scores?.impact) || 1;
  const conf = parseFloat(node.scores?.confidence) || 50;
  const effort = parseFloat(node.scores?.effort) || 1;
  if (effort <= 0 || conf <= 0) return 0;
  return Math.round(((reach * impact * (conf / 100)) / effort) * 10) / 10;
}
function computeIce(node) {
  const impact = parseFloat(node.scores?.impact) || 1;
  const conf = parseFloat(node.scores?.confidence) || 50;
  const effort = parseFloat(node.scores?.effort) || 1;
  if (effort <= 0) return 0;
  return Math.round((impact * (conf / 100) / effort) * 10) / 10;
}

function selectMindmapNode(id) {
  mindmapSelectedId = id;
  const node = mindmapNodesList.find(n => n.id === id);
  if (!node) { closeMindmapPanel(); return; }
  const panel = mmPanelEls['mindmapInspector'];
  if (!panel) return;
  panel.classList.add('active');
  panel.classList.remove('empty');
  mmPanelEls['mindmapPanelTitle'].textContent = node.text;
  mmPanelEls['mindmapPanelTitle'].title = node.text;
  mmPanelEls['mmLabelSel'].value = node.label || '';
  mmPanelEls['mmTagSel'].value = node.tag || '';
  mmPanelEls['mmReach'].value = node.scores?.reach ?? '';
  mmPanelEls['mmImpact'].value = node.scores?.impact ?? 1;
  mmPanelEls['mmConfidence'].value = node.scores?.confidence ?? 50;
  mmPanelEls['mmEffort'].value = node.scores?.effort ?? 1;
  mmPanelEls['mmEvidence'].value = node.evidence || '';
  const rice = computeRice({ scores: node.scores });
  const ice = computeIce({ scores: node.scores });
  mmPanelEls['mmRice'].textContent = String(rice);
  mmPanelEls['mmIce'].textContent = String(ice);
  renderMindmapHats(node);
  renderMindmap();
}

function renderMindmapHats(node) {
  const section = document.getElementById('mmHatsSection');
  const body = document.getElementById('mmHatsBody');
  if (!section || !body) return;
  const a = node && node.assess;
  if (!a || (!a.risk && !a.benefit && !a.action && !a.check && !a.creative && !a.feel)) {
    section.style.display = 'none';
    return;
  }
  const colors = { check: '#94a3b8', feel: '#f87171', risk: '#fb7185', benefit: '#fbbf24', creative: '#34d399', action: '#38bdf8' };
  section.style.display = 'block';
  const items = [
    ['check', t('TRẮNG · Dữ kiện cần kiểm chứng')],
    ['feel', t('ĐỎ · Cảm xúc & trực giác')],
    ['risk', t('ĐEN · Rủi ro, điểm yếu')],
    ['benefit', t('VÀNG · Lợi ích, cơ hội')],
    ['creative', t('XANH LÁ · Hướng sáng tạo')],
    ['action', t('XANH DƯƠNG · Hành động tiếp theo')]
  ];
  body.innerHTML = items.filter(i => a[i[0]]).map(i => {
    const c = colors[i[0]];
    return `<div class="mm-hat-item mm-hat-${i[0]}">
      <div class="mm-hat-name">${i[1]}</div>
      <div class="mm-hat-text">${escapeHtml(a[i[0]])}</div>
    </div>`;
  }).join('');
}

function closeMindmapPanel() {
  mindmapSelectedId = null;
  const panel = mmPanelEls['mindmapInspector'];
  if (panel) { panel.classList.remove('active'); panel.classList.add('empty'); }
  renderMindmap();
}

function updateSelectedNodeMeta(patch, opts) {
  if (!mindmapSelectedId) return;
  const node = mindmapNodesList.find(n => n.id === mindmapSelectedId);
  if (!node) return;
  const skipUndo = opts && opts.skipUndo;
  const noRender = opts && opts.noRender;
  if (patch.label !== undefined) { node.label = patch.label; mmPanelEls['mmLabelSel'].value = patch.label; }
  if (patch.tag !== undefined) { node.tag = patch.tag; mmPanelEls['mmTagSel'].value = patch.tag; }
  if (patch.evidence !== undefined) node.evidence = patch.evidence;
  if (patch.scores) {
    if (!node.scores) node.scores = {};
    Object.keys(patch.scores).forEach(k => { node.scores[k] = patch.scores[k]; });
    if (!noRender) {
      mmPanelEls['mmRice'].textContent = String(computeRice({ scores: node.scores }));
      mmPanelEls['mmIce'].textContent = String(computeIce({ scores: node.scores }));
    }
  }
  if (!skipUndo) pushUndo();
  saveMindmapState();
  if (!noRender) renderMindmap();
}

function bindMindmapPanel() {
  if (!mmPanelEls['mmLabelSel']) return;
  mmPanelEls['mmLabelSel'].addEventListener('change', () => updateSelectedNodeMeta({ label: mmPanelEls['mmLabelSel'].value }));
  mmPanelEls['mmTagSel'].addEventListener('change', () => updateSelectedNodeMeta({ tag: mmPanelEls['mmTagSel'].value }));
  mmPanelEls['mmEvidence'].addEventListener('change', () => updateSelectedNodeMeta({ evidence: mmPanelEls['mmEvidence'].value }, { skipUndo: true, noRender: true }));
  ['mmReach','mmImpact','mmConfidence','mmEffort'].forEach(id => {
    mmPanelEls[id].addEventListener('input', () => {
      const isNum = id === 'mmReach';
      let val = mmPanelEls[id].value.trim();
      if (isNum && val === '') { val = 0; }
      updateSelectedNodeMeta({ scores: { [id.replace('mm','').toLowerCase()]: isNum ? parseFloat(val) : (parseFloat(val) || 1) } });
    });
  });
  const closeBtn = document.getElementById('mmClosePanel');
  if (closeBtn) closeBtn.addEventListener('click', () => closeMindmapPanel());
  const iscSilk = document.getElementById('mmInspectorScamperBtn');
  if (iscSilk) iscSilk.addEventListener('click', () => { if (mindmapSelectedId) expandNodeScamper(mindmapSelectedId); });
  const isHats = document.getElementById('mmInspectorSixHatsBtn');
  if (isHats) isHats.addEventListener('click', () => { if (mindmapSelectedId) assessNodeHats(mindmapSelectedId); });
  const isDel = document.getElementById('mmInspectorDeleteBtn');
  if (isDel) isDel.addEventListener('click', () => { if (mindmapSelectedId) deleteNodeBranch(mindmapSelectedId); });
}
bindMindmapPanel();

// ---------------- Fast input with hierarchy syntax ----------------
function openFastInput() {
  const fi = document.getElementById('mindmapFastInput');
  if (fi) fi.style.display = 'flex';
}
function closeFastInput() {
  const fi = document.getElementById('mindmapFastInput');
  if (fi) fi.style.display = 'none';
}
function parseFastInput(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const root = mindmapNodesList.find(n => n.id === 'root');
  const parentKey = root ? root.id : null;
  let lastBranchId = parentKey;
  let created = 0;
  pushUndo();
  lines.forEach(rawLine => {
    const level = rawLine.startsWith('>') ? 1 : 0;
    const line = rawLine.replace(/^>+\s*/, '').replace(/^[+\-*]\s*/, '');
    if (!line.trim()) return;
    if (level === 1) {
      const child = addChildNodeLight(lastBranchId, line.trim(), {});
      if (child) { lastBranchId = child.id; created++; }
    } else {
      const isNote = rawLine.startsWith('-');
      const isRisk = rawLine.startsWith('!');
      const meta = {};
      if (isNote) { meta.evidence = line.trim(); meta.tag = 'resource'; }
      else if (isRisk) { meta.tag = 'risk'; }
      const child = addChildNodeLight(parentKey, line.trim(), meta);
      if (child) { lastBranchId = child.id; created++; }
    }
  });
  if (created > 0) {
    saveMindmapState();
    if (created > 1) autoLayoutMindmap();
    else renderMindmap();
  }
}

// ---------------- Gemini agents: SCAMPER expand & Six hats assess ----------------
function mindmapAiStatus(msg, isErr) {
  const el = document.getElementById('mindmapAiStatus');
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('err', !!isErr);
}
function setMindmapBusy(on) {
  [['mindmapScamperBtn'],['mindmapSixHatsBtn']].forEach(([id]) => {
    const b = document.getElementById(id);
    if (b) { b.disabled = on; }
  });
}

// The prompts stay in Vietnamese; only the language asked for in the answer changes
const mmAnswerLang = () => (ZenI18n.lang === 'en' ? 'tiếng Anh' : 'tiếng Việt');
// English answers drift more from the line format: drop bullets and bold before parsing.
// Vietnamese mode reads the lines exactly as before.
const mmCleanAiLine = line => (ZenI18n.lang === 'en' ? line.replace(/\*\*/g, '').replace(/^[-*•\s]+/, '').trim() : line);

async function expandNodeScamper(nodeId) {
  const node = mindmapNodesList.find(n => n.id === nodeId);
  if (!node) return;
  const prompt = `Bạn là chuyên gia sáng tạo ý tưởng. Dùng phương pháp SCAMPER để mở rộng ý tưởng sau:
"${node.text}"

SCAMPER = Substitute, Combine, Adapt, Modify, Put to other use, Eliminate, Reverse.

Trả về đúng 7 dòng, mỗi dòng bắt đầu bằng tên chữ cái viết hoa (S, C, A, M, P, E, R), dấu hai chấm, rồi MỘT ý tưởng con cụ thể bằng ${mmAnswerLang()}, ngắn gọn dưới 15 từ. Không giải thích, không đề mục khác.` +
    // English: the line letters (S:, C:, …) are what the parser reads, so they must stay as is
    (ZenI18n.lang === 'en' ? '\n\nKeep the line format exactly: start each line with the bare letter and a colon, e.g. "S: …". Do not add the SCAMPER word, numbering, bold or bullets before the letter.' : '') +
    ZenI18n.aiLang();
  const res = await callGemini(prompt, 0.8);
  if (res.error) { mindmapAiStatus(res.error === 'no-key' ? t('⚠ Chưa có Gemini Key (Cài đặt)') : t('⚠ Lỗi: {error}', { error: res.error }), true); return; }
  const lines = res.text.split('\n').map(l => l.trim()).filter(Boolean);
  pushUndo();
  lines.forEach(raw => {
    const line = mmCleanAiLine(raw);
    const m = line.match(/^[SCAMPRE]\s*:\s*(.+)$/);
    if (m && m[1]) {
      addChildNodeLight(nodeId, m[1].trim(), { tag: 'insight', scamper: line[0] });
    }
  });
  saveMindmapState();
  autoLayoutMindmap();
  mindmapAiStatus(t('✓ Đã mở rộng {n} nhánh SCAMPER', { n: lines.length }));
  setTimeout(() => mindmapAiStatus(''), 4000);
}

// variant that does not auto-pushUndo + render per node (used by SCAMPER bulk)
function addChildNodeLight(parentId, text, meta) {
  const parent = mindmapNodesList.find(n => n.id === parentId);
  if (!parent) return null;
  const id = mindmapNewId('node');
  const child = { id, text, x: parent.x + 160, y: parent.y + (Math.random() * 120 - 60), parentId };
  if (meta) Object.assign(child, meta);
  mindmapNodesList.push(child);
  return child;
}

async function assessNodeHats(nodeId) {
  const node = mindmapNodesList.find(n => n.id === nodeId);
  if (!node) return;
  const prompt = `Bạn là cố vấn đánh giá ý tưởng theo "Six Thinking Hats". Đánh giá ý tưởng:
"${node.text}"

Trả về đúng 6 dòng, mỗi dòng bắt đầu bằng một trong: TRẮNG:, ĐỎ:, ĐEN:, VÀNG:, XANH LÁ:, XANH DƯƠNG:  và nội dung phù hợp mũ đó, ngắn gọn ≤100 từ ${mmAnswerLang()}:
- TRẮNG: dữ kiện/giả định cần kiểm chứng (KHÔNG bịa con số; chỉ nêu câu hỏi về số liệu thật cần thu thập)
- ĐỎ: cảm xúc/trực giác
- ĐEN: rủi ro, điểm yếu
- VÀNG: lợi ích, cơ hội
- XANH LÁ: hướng sáng tạo, cải tiến
- XANH DƯƠNG: kết luận và bước hành động tiếp theo
Không thêm dòng khác.` +
    // English: the hat names at the start of each line are what the parser reads; keep them in Vietnamese
    (ZenI18n.lang === 'en' ? '\n\nKeep the six line prefixes exactly as written above, in Vietnamese and in capitals (TRẮNG:, ĐỎ:, ĐEN:, VÀNG:, XANH LÁ:, XANH DƯƠNG:). Write only the text after each colon in English.' : '') +
    ZenI18n.aiLang();
  const res = await callGemini(prompt, 0.6);
  if (res.error) { mindmapAiStatus(res.error === 'no-key' ? t('⚠ Chưa có Gemini Key (Cài đặt)') : t('⚠ Lỗi: {error}', { error: res.error }), true); return; }
  const lines = res.text.split('\n').map(l => l.trim()).filter(Boolean);
  pushUndo();
  let assess = {};
  // If the model translates the prefixes anyway, the English hat names map back to the same keys
  const EN_HATS = { WHITE: 'TRẮNG', RED: 'ĐỎ', BLACK: 'ĐEN', YELLOW: 'VÀNG', GREEN: 'XANH LÁ', BLUE: 'XANH DƯƠNG' };
  lines.forEach(raw => {
    const line = mmCleanAiLine(raw);
    const m = line.match(/^(TRẮNG|ĐỎ|ĐEN|VÀNG|XANH LÁ|XANH DƯƠNG)\s*:\s*(.+)$/) ||
      (ZenI18n.lang === 'en' && line.match(/^(WHITE|RED|BLACK|YELLOW|GREEN|BLUE)(?:\s+HAT)?\s*:\s*(.+)$/i));
    if (m) {
      const key = EN_HATS[m[1].toUpperCase()] || m[1];
      const val = m[2].trim();
      if (key === 'ĐEN') assess.risk = (assess.risk || '') + (assess.risk ? ' ' : '') + val;
      else if (key === 'VÀNG') assess.benefit = (assess.benefit || '') + (assess.benefit ? ' ' : '') + val;
      else if (key === 'XANH DƯƠNG') assess.action = val;
      else if (key === 'TRẮNG') assess.check = (assess.check || '') + (assess.check ? ' ' : '') + val;
      else if (key === 'XANH LÁ') assess.creative = (assess.creative || '') + (assess.creative ? ' ' : '') + val;
      else assess.feel = val;
    }
  });
  if (!node.assess) node.assess = {};
  Object.assign(node.assess, assess);
  saveMindmapState();
  renderMindmap();
  selectMindmapNode(nodeId);
  mindmapAiStatus(t('✓ Đã đánh giá 6 mũ cho node'));
  setTimeout(() => mindmapAiStatus(''), 4000);
}

// ---------------- Toolbar bindings ----------------
function bindMindmapToolbar() {
  const scamperBtn = document.getElementById('mindmapScamperBtn');
  const hatsBtn = document.getElementById('mindmapSixHatsBtn');
  const autoBtn = document.getElementById('mindmapAutoLayoutBtn');
  const collapseBtn = document.getElementById('mindmapCollapseBtn');
  const undoBtn = document.getElementById('mindmapUndoBtn');
  const synHint = document.getElementById('mindmapSyntaxHint');
  const fastOpenBtn = document.getElementById('mindmapFastOpenBtn');
  const fastClose = document.getElementById('mmFastClose');
  const fastCancel = document.getElementById('mmFastCancel');
  const fastOk = document.getElementById('mmFastOk');
  const fastText = document.getElementById('mmFastText');

  if (scamperBtn) scamperBtn.addEventListener('click', () => {
    const id = mindmapSelectedId || (mindmapNodesList.find(n => n.id !== 'root' && !isNodeHidden(n.id))?.id) || 'root';
    expandNodeScamper(id);
  });
  if (hatsBtn) hatsBtn.addEventListener('click', () => {
    const id = mindmapSelectedId || (mindmapNodesList.find(n => n.id !== 'root' && !isNodeHidden(n.id))?.id) || 'root';
    assessNodeHats(id);
  });
  if (autoBtn) autoBtn.addEventListener('click', () => { pushUndo(); autoLayoutMindmap(); });
  if (collapseBtn) collapseBtn.addEventListener('click', () => {
    const id = mindmapSelectedId && mindmapSelectedId !== 'root' ? mindmapSelectedId : null;
    if (!id) { mindmapAiStatus(t('Chọn 1 node (không phải gốc) rồi bấm Thu gọn'), true); setTimeout(()=>mindmapAiStatus(''), 3000); return; }
    const n = mindmapNodesList.find(x => x.id === id);
    if (n && mindmapNodesList.some(x => x.parentId === id)) {
      n.collapsed = !n.collapsed;
      pushUndo(); saveMindmapState(); renderMindmap();
    }
  });
  if (undoBtn) undoBtn.addEventListener('click', () => undoMindmap());
  if (fastOk) fastOk.addEventListener('click', () => {
    parseFastInput(fastText.value);
    fastText.value = '';
    closeFastInput();
  });
  if (fastOpenBtn) fastOpenBtn.addEventListener('click', () => openFastInput());
  if (fastCancel) fastCancel.addEventListener('click', closeFastInput);
  if (fastClose) fastClose.addEventListener('click', closeFastInput);
  if (synHint) synHint.addEventListener('click', (e) => { e.preventDefault(); openFastInput(); });

  // Zoom controls
  const zoomIn = document.getElementById('mmZoomIn');
  const zoomOut = document.getElementById('mmZoomOut');
  const zoomFit = document.getElementById('mmZoomFit');
  if (zoomIn) zoomIn.addEventListener('click', () => mmSetZoom(mmScale * 1.2));
  if (zoomOut) zoomOut.addEventListener('click', () => mmSetZoom(mmScale * (1 / 1.2)));
  if (zoomFit) zoomFit.addEventListener('click', () => mmFitToView());

  // Inspector empty-state selectors are handled in bindMindmapPanel
}
bindMindmapToolbar();

// ---- Zoom & fit ----
function mmSetZoom(scale) {
  mmScale = Math.min(2.2, Math.max(0.2, scale));
  renderMindmap();
  mmUpdateZoomLabel();
}
function mmApplyZoom() {
  const label = document.getElementById('mmZoomLabel');
  if (label) label.textContent = Math.round(mmScale * 100) + '%';
}
function mmUpdateZoomLabel() {
  const label = document.getElementById('mmZoomLabel');
  if (label) label.textContent = Math.round(mmScale * 100) + '%';
}
function mmFitToView() {
  if (mindmapNodesList.length === 0) return;
  const xs = mindmapNodesList.map(n => n.x), ys = mindmapNodesList.map(n => n.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const vw = mindmapViewport.clientWidth, vh = mindmapViewport.clientHeight;
  const pad = 100;
  const scale = Math.min((vw - pad * 2) / Math.max(1, maxX - minX), (vh - pad * 2) / Math.max(1, maxY - minY));
  mmScale = Math.min(1.8, Math.max(0.15, scale));
  panX = Math.round(vw / 2 - ((minX + maxX) / 2) * mmScale);
  panY = Math.round(vh / 2 - ((minY + maxY) / 2) * mmScale);
  renderMindmap();
  mmUpdateZoomLabel();
}

// (mmClosePanel bound inside bindMindmapPanel)


// Bind Global Drag/Pan Events
if (mindmapViewport) {
  mindmapViewport.addEventListener('mousedown', (e) => {
    if (e.target.closest('.mindmap-node')) return;
    closeMindmapPanel();
    isPanning = true;
    mouseStartX = e.clientX;
    mouseStartY = e.clientY;
    originalPanX = panX;
    originalPanY = panY;
  });
}

window.addEventListener('mousemove', (e) => {
  if (draggingNodeId) {
    const dx = (e.clientX - mouseStartX) / mmScale;
    const dy = (e.clientY - mouseStartY) / mmScale;
    
    const node = mindmapNodesList.find(n => n.id === draggingNodeId);
    if (node) {
      const incX = Math.round((originalNodeX + dx) - node.x);
      const incY = Math.round((originalNodeY + dy) - node.y);
      node.x = Math.round(originalNodeX + dx);
      node.y = Math.round(originalNodeY + dy);
      if (draggingShift && (incX !== 0 || incY !== 0)) {
        mindmapNodesList.forEach(n => {
          if (n.id !== node.id && isDescendantOf(n.id, node.id)) {
            n.x += incX; n.y += incY;
          }
        });
      }
      renderMindmap();
    }
  } else if (isPanning) {
    const dx = e.clientX - mouseStartX;
    const dy = e.clientY - mouseStartY;
    
    panX = Math.round(originalPanX + dx);
    panY = Math.round(originalPanY + dy);
    renderMindmap();
  }
});

function isDescendantOf(id, ancestorId) {
  let n = mindmapNodesList.find(x => x.id === id);
  let guard = 0;
  while (n && n.parentId && guard++ < 1000) {
    if (n.parentId === ancestorId) return true;
    n = mindmapNodesList.find(x => x.id === n.parentId);
  }
  return false;
}

window.addEventListener('mouseup', () => {
  if (draggingNodeId) {
    saveMindmapState();
    draggingNodeId = null;
  }
  isPanning = false;
});

// Wheel zoom (Ctrl/Cmd + scroll) + plain scroll conducts panning fallback
if (mindmapViewport) {
  mindmapViewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      mmSetZoom(mmScale * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
    } else {
      panX = Math.round(panX - e.deltaX);
      panY = Math.round(panY - e.deltaY);
      renderMindmap();
    }
  }, { passive: false });
}

// Keyboard shortcuts for mindmap editing
window.addEventListener('keydown', (e) => {
  const mmOpen = document.getElementById('mindmapModal') && document.getElementById('mindmapModal').style.display === 'flex';
  if (!mmOpen) return;
  const t = e.target;
  const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
  if (typing) {
    // Esc closes fast input while typing
    if (e.key === 'Escape') {
      const fi = document.getElementById('mindmapFastInput');
      if (fi && fi.style.display === 'flex') { closeFastInput(); e.stopPropagation(); }
    }
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undoMindmap(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key === '+') { e.preventDefault(); mmSetZoom(mmScale * 1.2); return; }
  if ((e.metaKey || e.ctrlKey) && e.key === '-') { e.preventDefault(); mmSetZoom(mmScale / 1.2); return; }
  if (e.key === 'Escape') { closeMindmapPanel(); return; }
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (mindmapSelectedId && mindmapSelectedId !== 'root') { e.preventDefault(); deleteNodeBranch(mindmapSelectedId); return; }
  }
  if (e.key === 'Tab') {
    if (mindmapSelectedId) { e.preventDefault(); addChildNode(mindmapSelectedId); return; }
  }
  if (e.key === 'c' || e.key === 'C') {
    const n = mindmapNodesList.find(x => x.id === mindmapSelectedId);
    if (n && mindmapNodesList.some(x => x.parentId === n.id)) { n.collapsed = !n.collapsed; pushUndo(); saveMindmapState(); renderMindmap(); }
    return;
  }
  if (e.key === 'f' || e.key === 'F') { mmFitToView(); return; }
  if (e.key === 'Enter') {
    // edit selected node text
    if (mindmapSelectedId) {
      const n = mindmapNodesList.find(x => x.id === mindmapSelectedId);
      const el = mindmapNodesContainer.querySelector(`[data-id="${mindmapSelectedId}"] .node-text`);
      if (n && el && !e.shiftKey) {
        e.preventDefault();
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'node-input';
        input.value = n.text;
        el.parentNode.replaceChild(input, el);
        input.focus(); input.select();
        const saveText = () => {
          const val = input.value.trim() || n.text;
          n.text = val;
          if (n.id === 'root') updateIdeaMainText(val);
          pushUndo(); saveMindmapState(); renderMindmap();
        };
        input.addEventListener('keydown', (evt) => { if (evt.key === 'Enter') saveText(); if (evt.key === 'Escape') { input.value = n.text; saveText(); } });
        input.addEventListener('blur', saveText);
      }
    }
  }
});
