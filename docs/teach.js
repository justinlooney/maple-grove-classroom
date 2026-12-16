import {warmSpeech} from './warm-narrator.js';
// "Show me": a narrated, step-by-step lesson with a picture that changes at each step.
// Each step is spoken aloud (when the browser can) and always shown as a caption.
import {lessons, lessonForDay} from './teach-lessons.js';
import {videos} from './videos.js';
import {voices, voiceFor} from './teach-voices.js';

// Load the player's styles once, on whichever page uses it.
if (typeof document !== 'undefined' && !document.querySelector('link[href$="teach.css"]')) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./teach.css', import.meta.url).href; document.head.append(l);
}
const NS = 'http://www.w3.org/2000/svg';
const W = 560, H = 260;
const C = {ink: '#24372d', soft: '#5b6d60', line: '#9aa89c', fill: '#7fa98b', fill2: '#d9a441', hi: '#c0582b', paper: '#fffdf7', grid: '#d8ddd2'};

function s(tag, attrs = {}, text) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
}
const txt = (x, y, t, o = {}) => {
  const n = s('text', {x, y, 'text-anchor': o.anchor || 'middle', 'font-size': o.size || 20, 'font-family': o.font || 'system-ui, sans-serif', fill: o.fill || C.ink, 'font-weight': o.weight || 400}, t);
  n.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
  return n;
};

// ---- Pictures ---------------------------------------------------------------
const draw = {
  eq(g, v) {
    const lines = v.lines || [], n = lines.length, size = v.size || (n > 4 ? 22 : 28);
    const top = H / 2 - (n - 1) * size * 0.8;
    // Column arithmetic is right-aligned in a monospaced font so places line up.
    const longest = Math.max(...lines.map(l => l.length)), right = W / 2 + longest * size * 0.31;
    lines.forEach((l, i) => g.append(txt(v.mono ? right : W / 2, top + i * size * 1.6, l, {anchor: v.mono ? 'end' : 'middle', size, font: v.mono ? 'ui-monospace, Menlo, Consolas, monospace' : 'Georgia, serif', fill: v.hi === i || (v.hi === 'last' && i === n - 1) ? C.hi : C.ink, weight: v.hi === i || (v.hi === 'last' && i === n - 1) ? 700 : 400})));
  },
  pv(g, v) {
    const n = v.heads.length, cw = Math.min(120, (W - 40) / n), x0 = (W - cw * n) / 2;
    v.heads.forEach((h, i) => {
      const on = (v.hi || []).includes(i);
      g.append(s('rect', {x: x0 + i * cw, y: 40, width: cw - 6, height: 150, rx: 8, fill: on ? '#f6e2c8' : C.paper, stroke: on ? C.hi : C.line, 'stroke-width': on ? 3 : 1.5}));
      g.append(txt(x0 + i * cw + cw / 2 - 3, 66, h, {size: 14, fill: C.soft}));
      if (v.digits?.[i] !== undefined && v.digits[i] !== '') g.append(txt(x0 + i * cw + cw / 2 - 3, 145, String(v.digits[i]), {size: 56, font: 'Georgia, serif', fill: on ? C.hi : C.ink}));
      if (v.point === i) g.append(s('circle', {cx: x0 + i * cw + cw - 6, cy: 160, r: 6, fill: C.ink}));
    });
    if (v.note) g.append(txt(W / 2, 228, v.note, {size: 20, font: 'Georgia, serif'}));
  },
  bars(g, v) {
    const n = v.bars.length, bh = Math.min(44, 190 / n - 12), bw = v.width || 380, x0 = 60;
    v.bars.forEach((b, j) => {
      const y = 30 + j * (bh + 14), pw = (b.scale || 1) * bw / b.parts;
      for (let i = 0; i < b.parts; i++) g.append(s('rect', {x: x0 + i * pw, y, width: pw, height: bh, fill: i < b.shaded ? (b.color === 2 ? C.fill2 : C.fill) : C.paper, stroke: C.ink, 'stroke-width': 1.5}));
      if (b.label) g.append(txt(x0 + b.parts * pw + 14, y + bh / 2 + 7, b.label, {anchor: 'start', size: 20, font: 'Georgia, serif', fill: b.hi ? C.hi : C.ink, weight: b.hi ? 700 : 400}));
    });
  },
  line(g, v) {
    const x0 = 50, x1 = W - 50, y = 140, sx = x => x0 + (x - v.min) / (v.max - v.min) * (x1 - x0);
    g.append(s('line', {x1: x0 - 10, y1: y, x2: x1 + 10, y2: y, stroke: C.ink, 'stroke-width': 2}));
    const ticks = v.ticks || 10;
    for (let i = 0; i <= ticks; i++) { const x = x0 + i * (x1 - x0) / ticks; g.append(s('line', {x1: x, y1: y - 8, x2: x, y2: y + 8, stroke: C.ink, 'stroke-width': 1.5})); }
    for (const [val, label] of v.labels || []) g.append(txt(sx(val), y + 34, label, {size: 16}));
    for (const [from, to, label] of v.jumps || []) {
      const a = sx(from), b = sx(to), mid = (a + b) / 2;
      g.append(s('path', {d: `M${a},${y - 10} Q${mid},${y - 70} ${b},${y - 10}`, fill: 'none', stroke: C.hi, 'stroke-width': 2.5}));
      g.append(txt(mid, y - 52, label, {size: 15, fill: C.hi, weight: 600}));
    }
    for (const [val, label] of v.points || []) {
      g.append(s('circle', {cx: sx(val), cy: y, r: 8, fill: C.hi}));
      if (label) g.append(txt(sx(val), y + 58, label, {size: 17, fill: C.hi, weight: 700}));
    }
  },
  array(g, v) {
    const r = v.rows, c = v.cols, gap = Math.min(30, 420 / c, 190 / r), x0 = (W - gap * c) / 2, y0 = (H - gap * r) / 2 - 10;
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) g.append(s('circle', {cx: x0 + j * gap + gap / 2, cy: y0 + i * gap + gap / 2, r: gap * 0.32, fill: v.split && j >= v.split ? C.fill2 : C.fill}));
    if (v.split) g.append(s('line', {x1: x0 + v.split * gap, y1: y0 - 6, x2: x0 + v.split * gap, y2: y0 + r * gap + 6, stroke: C.hi, 'stroke-width': 3, 'stroke-dasharray': '6 4'}));
    if (v.groups) for (let i = 1; i < v.groups; i++) g.append(s('line', {x1: x0 - 6, y1: y0 + i * r / v.groups * gap, x2: x0 + c * gap + 6, y2: y0 + i * r / v.groups * gap, stroke: C.hi, 'stroke-width': 3, 'stroke-dasharray': '6 4'}));
    (v.labels || []).forEach((l, i) => g.append(txt(i === 0 ? x0 + (v.split || c) * gap / 2 : x0 + (v.split + (c - v.split) / 2) * gap, y0 + r * gap + 30, l, {size: 18, fill: C.hi, weight: 600})));
  },
  area(g, v) {
    // Small parts get at least a quarter of the space so their labels stay readable.
    const even = list => { const t = list.reduce((a, b) => a + b); return list.map(x => Math.max(x / t, 0.25)); };
    const fw = even(v.w), fh = even(v.h), sw = 380 / fw.reduce((a, b) => a + b), sh = 170 / fh.reduce((a, b) => a + b);
    const x0 = (W - 380) / 2 + 20, y0 = 40;
    let y = y0;
    v.h.forEach((hh, i) => {
      let x = x0; const ph = fh[i] * sh;
      v.w.forEach((ww, j) => {
        const lab = v.cells?.[i]?.[j], pw = fw[j] * sw;
        g.append(s('rect', {x, y, width: pw, height: ph, fill: lab ? (v.hi?.[0] === i && v.hi?.[1] === j ? '#f6e2c8' : '#e4efe3') : C.paper, stroke: C.ink, 'stroke-width': 1.5}));
        if (lab) g.append(txt(x + pw / 2, y + ph / 2 + 8, lab, {size: 22, font: 'Georgia, serif'}));
        if (i === 0) g.append(txt(x + pw / 2, y0 - 10, String(ww), {size: 17, fill: C.soft}));
        x += pw;
      });
      g.append(txt(x0 - 16, y + ph / 2 + 6, String(hh), {size: 17, fill: C.soft, anchor: 'end'}));
      y += ph;
    });
  },
  grid(g, v) {
    const sz = Math.min(30, 420 / v.w, 190 / v.h), x0 = (W - sz * v.w) / 2, y0 = 30;
    for (let i = 0; i < v.h; i++) for (let j = 0; j < v.w; j++) g.append(s('rect', {x: x0 + j * sz, y: y0 + i * sz, width: sz, height: sz, fill: v.shade ? '#e4efe3' : C.paper, stroke: C.grid}));
    g.append(s('rect', {x: x0, y: y0, width: v.w * sz, height: v.h * sz, fill: 'none', stroke: v.outline ? C.hi : C.ink, 'stroke-width': v.outline ? 4 : 2}));
    g.append(txt(x0 + v.w * sz / 2, y0 + v.h * sz + 26, v.w + ' units', {size: 16, fill: C.soft}));
    g.append(txt(x0 - 12, y0 + v.h * sz / 2 + 5, v.h + ' units', {size: 16, fill: C.soft, anchor: 'end'}));
  },
  fgrid(g, v) {
    const sz = Math.min(200 / v.rows, 200 / v.cols), x0 = (W - sz * v.cols) / 2, y0 = 25;
    for (let i = 0; i < v.rows; i++) for (let j = 0; j < v.cols; j++) {
      const a = j < v.a, b = i < (v.b || 0);
      g.append(s('rect', {x: x0 + j * sz, y: y0 + i * sz, width: sz, height: sz, fill: a && b ? C.hi : a ? '#bcd6c2' : b ? '#efd9a8' : C.paper, stroke: C.line}));
    }
    if (v.label) g.append(txt(W / 2, y0 + v.rows * sz + 28, v.label, {size: 18, font: 'Georgia, serif'}));
  },
  decgrid(g, v) { draw.fgrid(g, {rows: 10, cols: 10, a: 0, label: v.label}); const sz = 20, x0 = (W - 200) / 2; for (let k = 0; k < v.shaded; k++) g.append(s('rect', {x: x0 + Math.floor(k / 10) * sz, y: 25 + (k % 10) * sz, width: sz, height: sz, fill: C.fill, stroke: C.line})); },
  coord(g, v) {
    const n = v.size || 10, sz = 20, x0 = 150, y0 = 230;
    for (let i = 0; i <= n; i++) {
      g.append(s('line', {x1: x0 + i * sz, y1: y0, x2: x0 + i * sz, y2: y0 - n * sz, stroke: C.grid}));
      g.append(s('line', {x1: x0, y1: y0 - i * sz, x2: x0 + n * sz, y2: y0 - i * sz, stroke: C.grid}));
      if (i % 2 === 0) { g.append(txt(x0 + i * sz, y0 + 18, String(+(i * (v.xUnit || 1)).toFixed(2)), {size: 12, fill: C.soft})); if (i) g.append(txt(x0 - 10, y0 - i * sz + 4, String(+(i * (v.yUnit || 1)).toFixed(2)), {size: 12, fill: C.soft, anchor: 'end'})); }
    }
    g.append(s('line', {x1: x0, y1: y0, x2: x0 + n * sz, y2: y0, stroke: C.ink, 'stroke-width': 2}));
    g.append(s('line', {x1: x0, y1: y0, x2: x0, y2: y0 - n * sz, stroke: C.ink, 'stroke-width': 2}));
    if (v.xTitle) g.append(txt(x0 + n * sz + 12, y0 + 5, v.xTitle, {size: 14, fill: C.soft, anchor: 'start'}));
    if (v.yTitle) g.append(txt(x0 - 12, y0 - n * sz - 14, v.yTitle, {size: 14, fill: C.soft, anchor: 'end'}));
    if (v.path) g.append(s('polyline', {points: v.path.map(([x, y]) => (x0 + x * sz) + ',' + (y0 - y * sz)).join(' '), fill: 'none', stroke: C.hi, 'stroke-width': 3, 'stroke-dasharray': '7 5'}));
    for (const [x, y, label, where] of v.points || []) { g.append(s('circle', {cx: x0 + x * sz, cy: y0 - y * sz, r: 6, fill: C.hi})); g.append(txt(x0 + x * sz + 10, y0 - y * sz + (where === 'below' ? 22 : -10), label, {size: 15, anchor: 'start', fill: C.hi, weight: 700})); }
  },
  angle(g, v) {
    const cx = 200, cy = 200, r = 150, a = v.deg * Math.PI / 180;
    g.append(s('line', {x1: cx, y1: cy, x2: cx + r, y2: cy, stroke: C.ink, 'stroke-width': 3}));
    if (v.straight) g.append(s('line', {x1: cx, y1: cy, x2: cx - r, y2: cy, stroke: C.ink, 'stroke-width': 3}));
    g.append(s('line', {x1: cx, y1: cy, x2: cx + r * Math.cos(a), y2: cy - r * Math.sin(a), stroke: C.ink, 'stroke-width': 3}));
    if (v.deg === 90) g.append(s('path', {d: `M${cx + 28},${cy} L${cx + 28},${cy - 28} L${cx},${cy - 28}`, fill: 'none', stroke: C.hi, 'stroke-width': 2.5}));
    else g.append(s('path', {d: `M${cx + 40},${cy} A40,40 0 0 0 ${cx + 40 * Math.cos(a)},${cy - 40 * Math.sin(a)}`, fill: 'none', stroke: C.hi, 'stroke-width': 2.5}));
    g.append(txt(cx + 70 * Math.cos(a / 2), cy - 70 * Math.sin(a / 2) + 6, v.deg + '°', {size: 20, fill: C.hi, weight: 700}));
    if (v.straight) g.append(txt(cx - 60 * Math.cos((Math.PI - a) / 2), cy - 60 * Math.sin((Math.PI - a) / 2) - 10, (180 - v.deg) + '°', {size: 20, fill: C.fill, weight: 700}));
    if (v.label) g.append(txt(430, 120, v.label, {size: 26, font: 'Georgia, serif', fill: C.ink}));
  },
  table(g, v) {
    // Columns are 110 wide unless their text needs more; wide tables shrink the type to fit.
    const rh = 32, need = v.head.map((h, j) => Math.max(110, ...[h, ...v.rows.map(r => r[j])].map(t => String(t ?? '').length * 8.6 + 22)));
    const fit = Math.min(1, (W - 20) / need.reduce((a, b) => a + b, 0)), widths = need.map(c => c * fit), font = fit < 1 ? Math.max(12, 17 * fit) : 17;
    const xs = widths.reduce((a, c, j) => [...a, a[j] + c], [(W - widths.reduce((a, b) => a + b, 0)) / 2]), y0 = 30;
    v.head.forEach((h, j) => { const x = xs[j], cw = widths[j]; g.append(s('rect', {x, y: y0, width: cw, height: rh, fill: '#e4efe3', stroke: C.ink})); g.append(txt(x + cw / 2, y0 + 22, h, {size: Math.min(16, font), weight: 700})); });
    v.rows.forEach((row, i) => row.forEach((c, j) => {
      const on = v.hi === i, x = xs[j], cw = widths[j];
      g.append(s('rect', {x, y: y0 + (i + 1) * rh, width: cw, height: rh, fill: on ? '#f6e2c8' : C.paper, stroke: C.line}));
      g.append(txt(x + cw / 2, y0 + (i + 1) * rh + 22, String(c), {size: font, fill: on ? C.hi : C.ink}));
    }));
    if (v.note) g.append(txt(W / 2, y0 + (v.rows.length + 1) * rh + 30, v.note, {size: 17, fill: C.hi, weight: 600}));
  },
  prism(g, v) {
    const sz = 30, dx = 14, dy = 10, x0 = (W - v.l * sz - v.w * dx) / 2, y0 = 210;
    for (let z = 0; z < v.h; z++) for (let d = v.w - 1; d >= 0; d--) for (let x = 0; x < v.l; x++) {
      const bx = x0 + x * sz + d * dx, by = y0 - z * sz - d * dy, top = z === (v.hiLayer ?? -1);
      const f = top ? '#f6e2c8' : '#e4efe3';
      g.append(s('polygon', {points: `${bx},${by} ${bx + sz},${by} ${bx + sz},${by - sz} ${bx},${by - sz}`, fill: f, stroke: C.ink, 'stroke-width': 1}));
      g.append(s('polygon', {points: `${bx},${by - sz} ${bx + dx},${by - sz - dy} ${bx + sz + dx},${by - sz - dy} ${bx + sz},${by - sz}`, fill: '#cfe2d1', stroke: C.ink, 'stroke-width': 1}));
      g.append(s('polygon', {points: `${bx + sz},${by} ${bx + sz + dx},${by - dy} ${bx + sz + dx},${by - sz - dy} ${bx + sz},${by - sz}`, fill: '#b5cdb9', stroke: C.ink, 'stroke-width': 1}));
    }
    if (v.label) g.append(txt(W - 70, 60, v.label, {size: 18, font: 'Georgia, serif'}));
  },
  // A sentence as word chips, for grammar. v.rows = [{parts: [{t, tag, k}], mark: '✓'|'✗'}] or v.parts for one row.
  // k: 'hi' (look here), 'add' (inserted), 'cut' (removed), 'bad' (the problem). tag labels the chip from below.
  sent(g, v) {
    const rows = v.rows || [{parts: v.parts, mark: v.mark}], tagged = rows.some(r => r.parts.some(p => p.tag));
    const rh = tagged ? 78 : 56, top = Math.max(16, (H - (v.note ? 40 : 0) - rows.length * rh) / 2);
    const tint = {subject: ['#e1edf6', '#2f6f9f'], predicate: ['#e3f0e5', '#3d6b3f'], verb: ['#e3f0e5', '#3d6b3f'], noun: ['#e1edf6', '#2f6f9f'],
      pronoun: ['#ece6f6', '#5a4a8a'], 'main clause': ['#e1edf6', '#2f6f9f'], 'subordinate clause': ['#f3efe2', '#6b5d34'], conjunction: ['#f6e2c8', C.hi], clause: ['#e1edf6', '#2f6f9f'], phrase: ['#f3efe2', '#6b5d34']};
    rows.forEach((row, r) => {
      let size = 19;
      const width = p => p.t.length * size * 0.52 + 18;
      let total = row.parts.reduce((a, p) => a + width(p) + 6, 0) + (row.mark ? 34 : 0);
      if (total > W - 30) { size = Math.max(13, size * (W - 30) / total); total = row.parts.reduce((a, p) => a + width(p) + 6, 0) + (row.mark ? 34 : 0); }
      let x = (W - total) / 2; const y = top + r * rh;
      if (row.mark) { g.append(txt(x + 12, y + 26, row.mark, {size: 24, weight: 700, fill: row.mark === '✓' ? '#3d6b3f' : '#a3402a'})); x += 34; }
      for (const p of row.parts) {
        const w = width(p), [bg, fg] = tint[p.tag] || [C.paper, C.ink];
        const col = p.k === 'bad' ? '#a3402a' : p.k === 'add' || p.k === 'hi' ? C.hi : p.tag ? fg : C.line;
        const fill = p.k === 'bad' ? '#fbeae5' : p.k === 'add' ? '#fff1de' : p.k === 'cut' ? '#f1f1ee' : p.tag ? bg : '#fff';
        g.append(s('rect', {x, y, width: w, height: 38, rx: 8, fill, stroke: col, 'stroke-width': p.k ? 2.5 : 1.5, 'stroke-dasharray': p.k === 'add' ? '5 3' : 'none'}));
        g.append(txt(x + w / 2, y + 25, p.t, {size, font: 'Georgia, serif', fill: p.k === 'cut' ? '#8a8f88' : C.ink}));
        if (p.k === 'cut') g.append(s('line', {x1: x + 6, y1: y + 19, x2: x + w - 6, y2: y + 19, stroke: '#a3402a', 'stroke-width': 2.5}));
        if (p.tag) g.append(txt(x + w / 2, y + 56, p.tag, {size: 13, fill: fg, weight: 700}));
        x += w + 6;
      }
    });
    if (v.note) g.append(txt(W / 2, H - 22, v.note, {size: 18, font: 'Georgia, serif', fill: C.hi}));
  },
  // Boxes joined by arrows: a process or a cycle. v.steps, v.hi (index or list), v.cycle, v.note.
  flow(g, v) {
    const n = v.steps.length, gap = 26, bw = Math.min(140, (W - 30 - gap * (n - 1)) / n), bh = 74;
    const x0 = (W - (bw * n + gap * (n - 1))) / 2, y = v.cycle ? 50 : 80, his = [].concat(v.hi ?? []);
    const wrap = t => { const words = t.split(' '), lines = ['']; for (const w of words) { const l = lines.at(-1); if ((l + ' ' + w).trim().length * 8.6 > bw - 12 && l) lines.push(w); else lines[lines.length - 1] = (l + ' ' + w).trim(); } return lines; };
    v.steps.forEach((t, i) => {
      const x = x0 + i * (bw + gap), on = his.includes(i);
      g.append(s('rect', {x, y, width: bw, height: bh, rx: 12, fill: on ? '#f6e2c8' : '#e4efe3', stroke: on ? C.hi : C.ink, 'stroke-width': on ? 3 : 1.5}));
      const lines = wrap(t);
      lines.forEach((l, k) => g.append(txt(x + bw / 2, y + bh / 2 + 6 + (k - (lines.length - 1) / 2) * 19, l, {size: bw < 100 ? 14 : 16, weight: on ? 700 : 600, fill: on ? C.hi : C.ink})));
      if (i < n - 1) {
        const ax = x + bw + 3, ay = y + bh / 2;
        g.append(s('line', {x1: ax, y1: ay, x2: ax + gap - 8, y2: ay, stroke: C.soft, 'stroke-width': 2.5}));
        g.append(s('polygon', {points: `${ax + gap - 6},${ay} ${ax + gap - 14},${ay - 5} ${ax + gap - 14},${ay + 5}`, fill: C.soft}));
      }
    });
    if (v.cycle) {
      const xl = x0 + bw / 2, xr = x0 + (n - 1) * (bw + gap) + bw / 2, yb = y + bh + 30;
      g.append(s('path', {d: `M${xr},${y + bh + 2} V${yb} H${xl} V${y + bh + 10}`, fill: 'none', stroke: C.soft, 'stroke-width': 2.5}));
      g.append(s('polygon', {points: `${xl},${y + bh + 3} ${xl - 5},${y + bh + 12} ${xl + 5},${y + bh + 12}`, fill: C.soft}));
      if (v.back) g.append(txt((xl + xr) / 2, yb - 6, v.back, {size: 14, fill: C.soft}));
    }
    if (v.note) g.append(txt(W / 2, H - 24, v.note, {size: 18, font: 'Georgia, serif', fill: C.hi}));
  },
  // A short checklist. v.title, v.items, v.hi (indexes), v.done (indexes ticked).
  list(g, v) {
    const items = v.items, rh = Math.min(38, 190 / items.length), y0 = v.title ? 62 : 40, his = [].concat(v.hi ?? []), done = [].concat(v.done ?? []);
    if (v.title) g.append(txt(W / 2, 38, v.title, {size: 22, font: 'Georgia, serif', weight: 700}));
    items.forEach((t, i) => {
      const y = y0 + i * rh, on = his.includes(i), ok = done.includes(i);
      g.append(s('rect', {x: 60, y: y + 4, width: 20, height: 20, rx: 4, fill: ok ? '#3d6b3f' : '#fff', stroke: on ? C.hi : C.ink, 'stroke-width': 2}));
      if (ok) g.append(txt(70, y + 20, '✓', {size: 16, fill: '#fff', weight: 700}));
      g.append(txt(94, y + 20, t, {anchor: 'start', size: 18, fill: on ? C.hi : C.ink, weight: on ? 700 : 400}));
    });
    if (v.note) g.append(txt(W / 2, H - 18, v.note, {size: 17, font: 'Georgia, serif', fill: C.hi}));
  },
  shapes(g, v) {
    const poly = {
      square: [[0, 0], [70, 0], [70, 70], [0, 70]], rectangle: [[0, 15], [100, 15], [100, 70], [0, 70]],
      rhombus: [[35, 0], [75, 35], [35, 70], [-5, 35]], parallelogram: [[25, 15], [105, 15], [80, 70], [0, 70]],
      trapezoid: [[25, 15], [75, 15], [100, 70], [0, 70]], triangle: [[50, 0], [100, 70], [0, 70]]
    };
    const n = v.names.length, step = (W - 40) / n;
    v.names.forEach((name, i) => {
      const x = 20 + i * step + step / 2 - 50, y = 60, on = (v.hi || []).includes(i);
      g.append(s('polygon', {points: poly[name].map(([a, b]) => (x + a) + ',' + (y + b)).join(' '), fill: on ? '#f6e2c8' : '#e4efe3', stroke: on ? C.hi : C.ink, 'stroke-width': on ? 3 : 2}));
      g.append(txt(x + 50, 175, name, {size: 15, fill: on ? C.hi : C.ink, weight: on ? 700 : 400}));
    });
    if (v.note) g.append(txt(W / 2, 225, v.note, {size: 18, font: 'Georgia, serif'}));
  }
};
export function picture(v) {
  const svg = s('svg', {viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-hidden': 'true', class: 'teach-svg'});
  svg.append(s('rect', {x: 0, y: 0, width: W, height: H, fill: C.paper, rx: 10}));
  const g = s('g'); svg.append(g);
  if (v && draw[v.type]) draw[v.type](g, v);
  return svg;
}

// ---- Player -----------------------------------------------------------------
let dialog = null;
function speakStep(text, rate, onend) {
  try {
    if (!('speechSynthesis' in window)) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' minus ').replace(/°/g, ' degrees').replace(/□/g, 'the box').replace(/✓/g, ''));
    u.rate = rate; u.onend = onend; speechSynthesis.speak(u); return true;
  } catch { return false; }
}
export function teach(id) {
  const lesson = lessons[id];
  if (!lesson) return;
  if (dialog?.open) dialog.close();
  dialog = document.createElement('dialog'); dialog.className = 'teach'; dialog.setAttribute('aria-label', 'Show me: ' + lesson.title);
  const head = document.createElement('div'); head.className = 'teach-head';
  const h = document.createElement('h2'); h.textContent = 'Show me · ' + lesson.title;
  const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Close'; close.className = 'teach-close';
  head.append(h, close);
  const stage = document.createElement('div'); stage.className = 'teach-stage';
  const cap = document.createElement('p'); cap.className = 'teach-caption'; cap.setAttribute('aria-live', 'polite');
  const count = document.createElement('p'); count.className = 'teach-count';
  const bar = document.createElement('div'); bar.className = 'teach-controls';
  // Arrows are decorative; screen readers hear the word.
  const label = (b, text, before, after) => { b.replaceChildren(); if (before) { const i = document.createElement('span'); i.setAttribute('aria-hidden', 'true'); i.textContent = before + ' '; b.append(i); } b.append(text); if (after) { const i = document.createElement('span'); i.setAttribute('aria-hidden', 'true'); i.textContent = ' ' + after; b.append(i); } };
  const mk = (cls) => { const b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; return b; };
  const back = mk('teach-sec'), play = mk(), next = mk('teach-sec'), slow = mk('teach-sec');
  label(back, 'Back', '◀'); label(next, 'Next', '', '▶'); label(play, 'Play', '▶'); slow.textContent = 'Slower';
  bar.append(back, play, next, slow);
  dialog.append(head, stage, cap, count, bar);
  const vid = videos[id];
  if (vid) {
    const v = document.createElement('details'); v.className = 'teach-video';
    const sm = document.createElement('summary'); sm.textContent = 'Watch the video for this lesson';
    v.append(sm);
    v.ontoggle = () => {
      if (!v.open || v.querySelector('iframe,video')) return;
      if (vid.youtube) { const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vid.youtube) + '?rel=0'; f.title = lesson.title + ' video'; f.allow = 'encrypted-media; picture-in-picture'; f.allowFullscreen = true; v.append(f); }
      else if (vid.src) { const m = document.createElement('video'); m.src = vid.src; m.controls = true; m.preload = 'metadata'; if (vid.captions) { const t = document.createElement('track'); t.kind = 'captions'; t.src = vid.captions; t.srclang = 'en'; t.label = 'English'; t.default = true; m.append(t); } v.append(m); }
    };
    dialog.append(v);
  }
  document.body.append(dialog);
  let i = 0, playing = false, rate = 0.98;
  let reader;
  const progress = document.createElement('p');
  progress.setAttribute('role', 'status');
  progress.textContent = voices[id] ? 'Narrated by your teacher.' : 'First play downloads the lesson voice (about 92 MB) plus the player.';
  let recording = null;
  bar.after(progress);
  function finished() {
    if (!playing) return;
    if (i < lesson.steps.length - 1) { i++; show(); }
    else { stop(); progress.textContent = 'Finished reading.'; }
  }
  function show() {
    const st = lesson.steps[i];
    stage.replaceChildren(picture(st.show));
    cap.textContent = st.say;
    count.textContent = 'Step ' + (i + 1) + ' of ' + lesson.steps.length;
    back.disabled = i === 0; next.disabled = i === lesson.steps.length - 1;
    if (playing) {
      reader?.stop();
      // A recorded step plays the teacher's own voice; other steps use the narrator.
      const own = voiceFor(id, i + 1);
      if (own) {
        recording?.pause();
        recording = new Audio(own); recording.playbackRate = rate < 0.8 ? 0.85 : 1;
        let fell = false;
        const fallback = () => { if (fell || !playing) return; fell = true; recording = null; narrate(st); };
        recording.onended = finished;
        recording.onerror = fallback;
        reader = {stop() { recording?.pause(); }};
        progress.textContent = 'Narrated by your teacher · step ' + (i + 1);
        recording.play().catch(fallback);
        return;
      }
      narrate(st);
    }
  }
  function narrate(st) {
    {
      reader?.stop();
      reader = warmSpeech(st.say, {
        speed: rate, status: msg => { progress.textContent = msg; }, end: finished,
        interrupted: stop,
        failed() {
          progress.textContent = 'Trying your device’s reading voice.';
          if (!speakStep(st.say, rate, finished)) { stop(); progress.textContent = 'Read the step below the picture, then tap Next.'; }
        }
      });
    }
  }
  function stop() { playing = false; reader?.stop(); reader = null; label(play, 'Play', '▶'); progress.textContent = ''; try { speechSynthesis.cancel(); } catch { /* none */ } }
  play.onclick = () => { if (playing) { stop(); return; } playing = true; label(play, 'Pause', '❚❚'); show(); };
  back.onclick = () => { if (i > 0) { i--; show(); } };
  next.onclick = () => { if (i < lesson.steps.length - 1) { i++; show(); } };
  slow.onclick = () => { rate = rate > 0.8 ? 0.75 : 0.98; slow.textContent = rate < 0.8 ? 'Normal speed' : 'Slower'; slow.setAttribute('aria-pressed', String(rate < 0.8)); if (playing) show(); };
  slow.setAttribute('aria-pressed', 'false');
  close.onclick = () => dialog.close();
  const current = dialog;
  current.addEventListener('close', () => { stop(); current.remove(); if (dialog === current) dialog = null; });
  window.addEventListener('pagehide', stop, {once: true});
  current.addEventListener('close', () => window.removeEventListener('pagehide', stop), {once: true});
  dialog.onkeydown = e => { if (e.key === 'ArrowRight') next.click(); if (e.key === 'ArrowLeft') back.click(); };
  show();
  dialog.showModal();
  play.focus();
}
// A "Show me" button for a fifth-grade arithmetic lesson day.
export function teachButton(day, cls) {
  const id = lessonForDay(day);
  if (!id) return null;
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Show me: ' + lessons[id].title;
  if (cls) b.className = cls;
  b.onclick = () => teach(id);
  return b;
}
export {lessons, lessonForDay};
