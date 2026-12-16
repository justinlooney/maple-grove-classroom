// Compares benchmark attempts across the year: fall, winter and spring checkpoints.
import {read, el, today, daysBetween} from './learn-store.js';
import {studentName} from './profiles.js';

const app = document.getElementById('app');
const pct = s => s && s.total ? Math.round(100 * s.right / s.total) : null;
const band = p => p >= 80 ? 'On level' : p >= 60 ? 'Approaching' : 'Needs support';
const bandClass = p => p >= 80 ? 'pill' : p >= 60 ? 'pill warn' : 'pill need';
// School-year seasons by month: August–November fall, December–February winter, March–July spring.
export function season(date) {
  const m = Number(String(date).slice(5, 7));
  return m >= 8 && m <= 11 ? 'Fall' : (m === 12 || m <= 2) ? 'Winter' : 'Spring';
}
// One row per area, with each attempt's percentage.
export function rows(attempts) {
  const first = attempts[0];
  const list = [['Overall', a => a.total, 0]];
  list.push(['Math', a => a.parts.math, 0]);
  first.parts.math.strands.forEach((s, i) => list.push([s.name, a => a.parts.math.strands[i], 1]));
  list.push(['Reading', a => a.parts.reading, 0]);
  first.parts.reading.strands.forEach((s, i) => list.push([s.name, a => a.parts.reading.strands[i], 1]));
  list.push(['Language', a => a.parts.language, 0], ['Science', a => a.parts.science, 0]);
  return list.map(([name, get, indent]) => ({name, indent, values: attempts.map(a => pct(get(a)))}));
}
// Keep the first attempt, the latest, and the best middle checkpoint so the table stays readable.
function chosen(all) {
  if (all.length <= 4) return all;
  const mid = all.slice(1, -1), pick = mid[Math.floor(mid.length / 2)];
  return [all[0], pick, all.at(-1)];
}
const short = when => season(when) + ' ’' + when.slice(2, 4);
function chart(attempts) {
  const areas = [['Math', a => a.parts.math, '#275875'], ['Reading', a => a.parts.reading, '#a8401b'], ['Language', a => a.parts.language, '#544e80'], ['Science', a => a.parts.science, '#376648']];
  const W = 420, H = 230, left = 46, right = 18, top = 14, bottom = 42;
  const x = i => attempts.length === 1 ? left + (W - left - right) / 2 : left + i * (W - left - right) / (attempts.length - 1);
  const y = v => top + (100 - v) * (H - top - bottom) / 100;
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('aria-hidden', 'true'); svg.classList.add('growth-chart');
  const add = (tag, attrs, text) => { const n = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text) n.textContent = text; svg.append(n); return n; };
  for (const v of [0, 60, 80, 100]) {
    add('line', {x1: left, x2: W - right, y1: y(v), y2: y(v), stroke: v === 80 || v === 60 ? '#c9bfa6' : '#e6dfcd', 'stroke-dasharray': v === 80 || v === 60 ? '4 4' : ''});
    add('text', {x: left - 8, y: y(v) + 4, 'text-anchor': 'end', 'font-size': 15, fill: '#5b6b62'}, v + '%');
  }
  attempts.forEach((a, i) => add('text', {x: x(i), y: H - 14, 'text-anchor': i === 0 && attempts.length > 1 ? 'start' : i === attempts.length - 1 && attempts.length > 1 ? 'end' : 'middle', 'font-size': 15, fill: '#5b6b62'}, short(a.when)));
  for (const [name, get, color] of areas) {
    const pts = attempts.map((a, i) => [x(i), y(pct(get(a)))]);
    if (pts.length > 1) add('polyline', {points: pts.map(p => p.join(',')).join(' '), fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linejoin': 'round'});
    pts.forEach(p => add('circle', {cx: p[0], cy: p[1], r: 4.5, fill: color}));
  }
  const key = el('p', null, 'chart-key');
  for (const [name, , color] of areas) { const s = el('span', name); s.style.setProperty('--c', color); key.append(s); }
  const fig = el('figure', null, 'growth-figure'); fig.append(svg, key);
  return fig;
}
function render() {
  const B = read('benchmark', {}), all = B.attempts || [];
  app.replaceChildren();
  if (!all.length) {
    const c = el('section', null, 'card');
    c.append(el('h2', 'No benchmark yet'), el('p', 'Take the benchmark once near the start of the year. That first result is the starting point the growth report compares against.'));
    const a = el('a', 'Go to the benchmark', 'btn'); a.href = 'benchmark.html'; c.append(a);
    app.append(c); return;
  }
  const shown = chosen(all), table = rows(shown);
  const card = el('section', null, 'card growth-card');
  card.append(el('h2', (B.name || studentName()) + ' · ' + all.length + (all.length === 1 ? ' benchmark attempt' : ' benchmark attempts')));
  const overall = table[0].values, gain = overall.at(-1) - overall[0];
  card.append(el('p', all.length === 1
    ? 'Starting point: ' + overall[0] + '% overall (' + band(overall[0]) + '). Take the benchmark again in a few months to see growth.'
    : 'Overall: ' + overall[0] + '% in ' + season(shown[0].when).toLowerCase() + ' → ' + overall.at(-1) + '% in ' + season(shown.at(-1).when).toLowerCase() + ' (' + (gain >= 0 ? '+' : '') + gain + ' points).'));
  if (shown.length > 1) card.append(chart(shown));
  const tbl = el('table', null, 'growth-table'), head = el('tr');
  const cols = ['Area', ...shown.map(a => [short(a.when), a.when]), ...(shown.length > 1 ? ['Gain'] : [])];
  cols.forEach(t => {
    const th = el('th', Array.isArray(t) ? t[0] : t); th.scope = 'col';
    if (Array.isArray(t)) th.append(el('small', t[1]));
    head.append(th);
  });
  tbl.append(head);
  for (const r of table) {
    const tr = el('tr'), th = el('th', r.name); th.scope = 'row';
    if (r.indent) th.style.paddingLeft = '1.6em'; else th.style.fontWeight = '700';
    tr.append(th);
    for (const v of r.values) { const td = el('td'); td.append(el('span', v + '%', bandClass(v))); tr.append(td); }
    if (shown.length > 1) {
      const d = r.values.at(-1) - r.values[0];
      tr.append(el('td', (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d), d > 0 ? 'up' : d < 0 ? 'down' : ''));
    }
    tbl.append(tr);
  }
  const wrap = el('div', null, 'table-wrap'); wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', 'Results table'); wrap.append(tbl); card.append(wrap);
  card.append(el('p', (shown.length > 1 ? 'Gain is the change in percentage points from the first attempt to the latest. ' : '') + (shown.length < all.length ? 'Showing the first, middle and latest of ' + all.length + ' attempts.' : ''), 'muted'));
  // Highlights in plain words.
  const notes = el('ul'), parts = table.filter(r => r.indent || ['Math', 'Reading', 'Language', 'Science'].includes(r.name));
  if (shown.length > 1) {
    const ups = parts.map(r => [r.name, r.values.at(-1) - r.values[0]]).filter(([, d]) => d >= 10).sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (ups.length) notes.append(el('li', 'Biggest gains: ' + ups.map(([n, d]) => n + ' (+' + d + ')').join(', ') + '.'));
    const downs = parts.map(r => [r.name, r.values.at(-1) - r.values[0]]).filter(([, d]) => d <= -10);
    if (downs.length) notes.append(el('li', 'Went down: ' + downs.map(([n, d]) => n + ' (' + d + ')').join(', ') + '. Worth a look together.'));
  }
  const low = parts.filter(r => r.values.at(-1) < 60).map(r => r.name);
  if (low.length) notes.append(el('li', 'Still below 60% on the latest attempt: ' + low.join(', ') + '. The practice room schedules missed math skills automatically.'));
  const days = Math.max(0, daysBetween(all.at(-1).when, today()));
  notes.append(el('li', days >= 70 ? 'It has been ' + Math.round(days / 7) + ' weeks since the last benchmark. Time for the next checkpoint.' : 'Next checkpoint: in about ' + Math.max(1, Math.round((70 - days) / 7)) + ' weeks, or at the next season.'));
  card.append(el('h3', 'What stands out'), notes);
  card.append(el('p', 'Each attempt uses new math problems. The reading, language and science questions repeat, so later scores in those areas may partly reflect familiarity. This is a practice benchmark, not an official or normed test.', 'muted'));
  const actions = el('div', null, 'row no-print');
  const pr = el('button', 'Print or save as PDF'); pr.type = 'button'; pr.onclick = () => print();
  const back = el('a', 'Back to the benchmark', 'btn secondary'); back.href = 'benchmark.html';
  actions.append(pr, back); card.append(actions);
  app.append(card);
}
render();
