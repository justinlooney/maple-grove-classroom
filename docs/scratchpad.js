import {inkPrefix, validInk, unpackDay, packOldInk} from './ink-records.js';
import {isStale} from './student-guard.js';

// Pack handwriting from school days that are more than two days behind, when the page is idle.
function packLater() {
  const run = () => {
    if (isStale()) return;
    try {
      const place = JSON.parse(localStorage.getItem('maple-school-v1:place') || 'null');
      if (Number.isInteger(place?.day)) packOldInk(localStorage, place.day - 2);
    } catch { /* storage unavailable */ }
  };
  (globalThis.requestIdleCallback || (f => setTimeout(f, 1500)))(run);
}
packLater();

const stylesheet = document.createElement('link');
stylesheet.rel = 'stylesheet';
stylesheet.href = new URL('./scratchpad.css', import.meta.url);
document.head.append(stylesheet);
const ns = 'http://www.w3.org/2000/svg';
const pending = new Map();
function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}
function button(text, run) {
  const node = element('button', text);
  node.type = 'button';
  node.onclick = run;
  return node;
}
function persist(key, points) {
  try {
    if (points === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(points));
    pending.delete(key);
  } catch { pending.set(key, points); }
}
function stroke(points) {
  const line = document.createElementNS(ns, 'polyline');
  line.setAttribute('points', points.includes(' ') ? points : points + ' ' + points);
  return line;
}

export function scratchpad(day, subject, items = [], guided) {
  const root = element('details');
  root.className = 'ink-pad';
  root.append(element('summary', 'Handwriting scratchpad'));
  const body = element('div');
  root.append(body);
  let initialized = false;
  root.ontoggle = () => {
    if (!root.open || initialized) return;
    initialized = true;
    mount(body, day, subject, items, guided);
  };
  return root;
}
function mount(body, day, subject, items, guided) {
  const prefix = inkPrefix + day + ':' + subject + ':';
  let page = 1, active = null, undo = [], redo = [], erase = false;
  const lines = new Map();
  const pageKey = () => prefix + page + ':';
  const bar = element('div'), tools = element('div'), meta = element('div');
  bar.className = tools.className = 'ink-tools';
  meta.className = 'ink-status';
  const label = element('strong'), notice = element('span');
  notice.setAttribute('role', 'status');
  const back = button('Previous page', () => turn(-1)), next = button('Next page', () => turn(1));
  const retry = button('Retry save', () => {
    for (const [key, value] of pending) persist(key, value);
    refreshStatus();
  });
  bar.append(label, back, next);
  const pen = button('Pen', () => tool(false)), eraser = button('Eraser', () => tool(true));
  const undoButton = button('Undo', () => replay(undo, redo, true));
  const redoButton = button('Redo', () => replay(redo, undo, false));
  const finger = element('input'); finger.type = 'checkbox'; finger.checked = true;
  const fingerLabel = element('label'); fingerLabel.append(finger, ' Draw with finger');
  tools.append(pen, eraser, undoButton, redoButton, fingerLabel);
  const paper = document.createElementNS(ns, 'svg');
  paper.setAttribute('viewBox', '0 0 560 480');
  paper.classList.add('ink-paper', subject === 'math' ? 'ink-grid' : 'ink-ruled');
  paper.setAttribute('role', 'img');
  paper.setAttribute('aria-label', 'Handwriting area for day ' + day + ' ' + subject);
  meta.append(notice, retry);
  const choices = [...(guided ? [['Try one together', guided]] : []),
    ...items.map((item, index) => ['Question ' + (index + 1), item.q])];
  if (choices.length) {
    const select = element('select'), prompt = element('p');
    select.setAttribute('aria-label', 'Question to show above the paper');
    select.add(new Option('Free notes', ''));
    for (const [title, question] of choices) select.add(new Option(title, question));
    select.onchange = () => { prompt.textContent = select.value; };
    body.append(select, prompt);
  }
  body.append(bar, tools, paper, meta, element('p', 'Use this paper for your thinking. Enter your final answers in the assignment fields.'));
  function tool(value) {
    erase = value;
    pen.setAttribute('aria-pressed', String(!erase));
    eraser.setAttribute('aria-pressed', String(erase));
  }
  function display(key, points) {
    lines.get(key)?.remove();
    lines.delete(key);
    if (points === null) return;
    const line = stroke(points);
    line.dataset.key = key;
    lines.set(key, line);
    paper.append(line);
  }
  let readError = false, locked = false;
  function refreshStatus() {
    const waiting = [...pending.keys()].some(key => key.startsWith(prefix));
    retry.hidden = !waiting;
    notice.textContent = locked ? 'This browser is almost full, so this older page is read-only. Download a backup on the Saved work page.' :
      waiting ? 'Unsaved handwriting. Keep this tab open and retry.' :
      readError ? 'Saved handwriting could not be opened.' : 'Handwriting saves on this device.';
    undoButton.disabled = !undo.length;
    redoButton.disabled = !redo.length;
  }
  function load() {
    finish();
    paper.replaceChildren(); lines.clear();
    const strokes = new Map();
    readError = false;
    // A packed day opens as single strokes so it can be edited. If storage is too full to
    // unpack it, show it read-only.
    let stillPacked = {};
    try { if (!isStale()) stillPacked = unpackDay(localStorage, day); } catch { stillPacked = {}; }
    locked = Object.keys(stillPacked).length > 0;
    for (const [key, points] of Object.entries(stillPacked)) if (key.startsWith(pageKey())) strokes.set(key, points);
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(pageKey())) {
          const points = JSON.parse(localStorage.getItem(key));
          if (validInk(points)) strokes.set(key, points);
        }
      }
    } catch { readError = true; }
    for (const [key, points] of pending) if (key.startsWith(pageKey())) strokes.set(key, points);
    for (const key of [...strokes.keys()].sort()) display(key, strokes.get(key));
    label.textContent = 'Page ' + page;
    back.disabled = page === 1; next.disabled = page === 999;
    refreshStatus();
  }
  function turn(step) {
    finish();
    page += step;
    undo = []; redo = [];
    load();
  }
  function change(key, before, after) {
    persist(key, after); display(key, after);
    undo.push({key, before, after}); redo = [];
    refreshStatus();
  }
  function replay(from, to, backwards) {
    const action = from.pop();
    if (!action) return;
    const points = backwards ? action.before : action.after;
    persist(action.key, points); display(action.key, points);
    to.push(action); refreshStatus();
  }
  function sample(event) {
    const r = paper.getBoundingClientRect();
    const clamp = (position, limit) => Math.max(0, Math.min(limit, Math.round(position)));
    const x = clamp((event.clientX - r.left) * 560 / r.width, 560);
    const y = clamp((event.clientY - r.top) * 480 / r.height, 480);
    const point = x + ',' + y;
    if (active.points.at(-1) !== point) active.points.push(point);
  }
  function finish(event) {
    if (!active || (event && event.pointerId !== active.id)) return;
    const current = active;
    active = null; current.line.remove();
    change(current.key, null, current.points.join(' '));
  }
  function findStroke(event) {
    if (event.target.dataset.key) return event.target;
    // Sample around the tip so a narrow pencil line is easy to erase on a phone.
    for (const radius of [3, 7]) {
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]) {
        const hit = document.elementFromPoint(event.clientX + dx * radius, event.clientY + dy * radius);
        if (hit?.dataset.key && paper.contains(hit)) return hit;
      }
    }
    return null;
  }
  paper.onpointerdown = event => {
    if (event.button !== 0 && !(event.pointerType === 'pen' && event.button === 5)) return;
    if (event.pointerType === 'pen') {
      finger.checked = false;
      if (active?.type === 'touch') { active.line.remove(); active = null; }
    }
    if (locked || active || (event.pointerType === 'touch' && !finger.checked)) return;
    event.preventDefault();
    if (erase || event.button === 5) {
      const hit = findStroke(event);
      if (hit?.dataset.key) change(hit.dataset.key, hit.getAttribute('points'), null);
      return;
    }
    const line = stroke('0,0');
    const id = Date.now().toString(36) + '-' + crypto.getRandomValues(new Uint32Array(2)).join('');
    active = {key:pageKey()+id, id:event.pointerId, type:event.pointerType, points:[], line};
    sample(event);
    line.setAttribute('points', active.points[0] + ' ' + active.points[0]);
    paper.append(line); paper.setPointerCapture(event.pointerId);
  };
  paper.onpointermove = event => {
    if (!active || active.id !== event.pointerId) return;
    for (const point of event.getCoalescedEvents?.() || []) sample(point);
    sample(event);
    active.line.setAttribute('points', active.points.join(' '));
  };
  paper.onpointerup = event => {
    if (active?.id === event.pointerId) sample(event);
    finish(event);
  };
  paper.onpointercancel = paper.onlostpointercapture = finish;
  // Refresh when another tab edits the same lesson or restores a backup.
  const listeners = new AbortController();
  const detach = () => {
    if (body.isConnected) return;
    finish(); listeners.abort(); observer.disconnect();
  };
  const observer = new MutationObserver(detach);
  observer.observe(document.body, {childList:true, subtree:true});
  window.addEventListener('storage', event => {
    if (event.key === null || event.key.startsWith(pageKey())) {
      undo = []; redo = []; load();
    }
  }, {signal:listeners.signal});
  window.addEventListener('pagehide', () => finish(), {signal:listeners.signal});
  tool(false); load();
}
