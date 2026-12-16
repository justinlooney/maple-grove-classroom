// My year: 36 school weeks by quarter, real milestones, and badges.
import {lessonSlots, el, read, readPaper, today} from './learn-store.js';
import {currentDay, planComplete, markedKey} from './plan-data.js';
import {collection, stickers} from './rewards.js';
const $ = id => document.getElementById(id);

// Quarters follow the scope and sequence; milestones come from the curriculum.
const quarters = [
  {name: 'Quarter 1', weeks: [1, 9], focus: 'Whole numbers, place value and the four operations', milestones: [
    [1, 'Alice’s Adventures in Wonderland begins'], [2, 'Fall checkpoint: take the benchmark']]},
  {name: 'Quarter 2', weeks: [10, 18], focus: 'Fractions: compare, add, subtract and start multiplying', milestones: [
    [13, 'Poetry, drama and paired articles'], [18, 'Winter checkpoint']]},
  {name: 'Quarter 3', weeks: [19, 27], focus: 'Decimals, measurement and geometry', milestones: [
    [19, 'The Wonderful Wizard of Oz begins']]},
  {name: 'Quarter 4', weeks: [28, 36], focus: 'Volume, the coordinate plane and review', milestones: [
    [31, 'Poetry, drama and paired articles'], [34, 'Spring checkpoint and growth report'], [36, 'Fifth grade complete']]}
];
function weekState(w) {
  let done = 0, started = 0;
  for (let d = (w - 1) * 5 + 1; d <= w * 5; d++) {
    for (const p of lessonSlots) {
      const paper = readPaper(d, p.slot).paper;
      if (planComplete(paper, read(markedKey(d, p.slot), false))) done++;
      else if (paper) started++;
    }
  }
  const total = 5 * lessonSlots.length;
  return done === total ? 'done' : done || started ? 'part' : 'none';
}
function render() {
  const day = currentDay(), now = Math.ceil(day / 5);
  $('where').textContent = 'Week ' + now + ' of 36 · Day ' + day;
  const host = $('quarters'); host.replaceChildren();
  for (const q of quarters) {
    const sec = el('section', null, 'quarter'), head = el('div', null, 'quarter-head');
    const h = el('h2', q.name); h.id = 'q' + q.weeks[0];
    head.append(h, el('span', 'Weeks ' + q.weeks[0] + '–' + q.weeks[1]));
    sec.setAttribute('aria-labelledby', h.id);
    const list = el('ol', null, 'weeks'); list.setAttribute('aria-label', q.name + ' weeks');
    for (let w = q.weeks[0]; w <= q.weeks[1]; w++) {
      const state = weekState(w), a = el('a', null, 'wk ' + state + (w === now ? ' now' : ''));
      a.href = 'my-week.html?week=' + w;
      a.append(el('span', 'Week ', 'mg-sr'), String(w), el('span', (state === 'done' ? ', finished' : state === 'part' ? ', started' : '') + (w === now ? ', this week' : ''), 'mg-sr'));
      if (w === now) a.setAttribute('aria-current', 'date');
      const li = el('li'); li.append(a); list.append(li);
    }
    const ms = el('ul', null, 'milestones');
    for (const [w, text] of q.milestones) { const li = el('li'); li.append(el('span', 'Week ' + w, 'when'), el('span', text)); ms.append(li); }
    sec.append(head, el('p', q.focus, 'focus'), list, ms);
    host.append(sec);
  }
  const {stars, earned, progress, streak} = collection();
  $('stars').textContent = Object.values(earned).filter(Boolean).length + ' of ' + Object.keys(stickers).length + ' badges · ' + stars + (stars === 1 ? ' gold star' : ' gold stars') + (streak.current ? ' · 🔥 ' + streak.current + '-day streak' : '');
  const shelf = $('stickers'); shelf.replaceChildren();
  const order = Object.keys(stickers).sort((a, b) => Number(!!earned[b]) - Number(!!earned[a]));
  for (const id of order) {
    const s = stickers[id];
    const li = el('li', null, earned[id] ? 'earned' : 'locked');
    const icon = el('span', s.icon, 'icon'); icon.setAttribute('aria-hidden', 'true');
    li.append(icon, el('strong', s.name), el('small', earned[id] ? 'Earned' : s.goal));
    if (!earned[id] && progress[id]) li.append(el('small', progress[id], 'badge-progress'));
    shelf.append(li);
  }
}
render();
addEventListener('pageshow', render);

// ---- My skills ----------------------------------------------------------------
// Math and grammar have practice with review boxes (1–5); box 4 or higher means the next
// review is a week or more away, which counts as mastered. Science and history skills are
// judged from notebook pages: a skill is mastered after two clean filed pages, or when every
// page that teaches it so far is filed without a missed answer.
const states = {
  mastered: 'Mastered', due: 'Ready to review', practicing: 'Practicing', new: 'Not started', later: 'Coming later'
};
const subjectTabs = [['math', 'Math'], ['grammar', 'Grammar'], ['science', 'Science'], ['history', 'History']];
let skillSubject = 'math', index = null;
const slotOf = key => lessonSlots.find(p => p.key === key)?.slot;
function pageState(key, day) {
  const paper = readPaper(day, slotOf(key)).paper;
  if (!paper?.done) return null;
  return Object.values(paper.missed || {}).some(n => n > 0) ? 'missed' : 'clean';
}
function boxState(b) { return b.box >= 4 ? 'mastered' : b.due <= today() ? 'due' : 'practicing'; }
// Returns [state, link text, link url].
function judge(subject, skill, P, current) {
  const taught = skill.days.filter(d => d <= current);
  if (subject === 'math') {
    const d = skill.days[0], s = P.skills?.[d];
    const st = s ? boxState(s) : pageState('math', d) === 'missed' ? 'due' : pageState('math', d) ? 'practicing' : d <= current ? 'new' : 'later';
    return [st, {mastered: 'Practice again', due: 'Review now', practicing: 'Practice', new: 'Try it'}[st], 'practice.html?skill=' + d];
  }
  if (subject === 'grammar') {
    const g = P.grammar?.[skill.week], pages = skill.days.map(d => pageState('grammar', d)).filter(Boolean);
    let st = g ? boxState(g) : pages.includes('missed') ? 'due' : pages.length ? 'practicing' : taught.length ? 'new' : 'later';
    if (!g && pages.length === 5 && !pages.includes('missed')) st = 'mastered';
    return [st, {mastered: 'Practice again', due: 'Review now', practicing: 'Practice', new: 'Try it'}[st], 'practice.html?grammar=' + skill.week];
  }
  const pages = taught.map(d => [d, pageState(subject, d)]);
  const filed = pages.filter(([, p]) => p), clean = filed.filter(([, p]) => p === 'clean');
  const lastFiled = filed.at(-1);
  let st;
  if (!taught.length) st = 'later';
  else if (!filed.length) st = 'new';
  else if (lastFiled[1] === 'missed') st = 'due';
  else if (clean.length >= 2 || clean.length === taught.length) st = 'mastered';
  else st = 'practicing';
  if (st === 'later') return [st, '', ''];
  const target = st === 'due' ? lastFiled[0] : st === 'new' ? taught[0] : (pages.find(([, p]) => !p) || filed.at(-1))[0];
  const label = st === 'due' ? 'Review day ' + target : st === 'new' ? 'Start day ' + target : st === 'mastered' ? 'Look again' : 'Open day ' + target;
  return [st, label, 'index.html?lesson=' + subject + '&day=' + target];
}
function weekOf(subject, skill) {
  if (subject === 'grammar') return 'Week ' + skill.week;
  const w = [...new Set(skill.days.map(d => Math.ceil(d / 5)))];
  return (w.length > 1 ? 'Weeks ' + w.slice(0, 3).join(', ') + (w.length > 3 ? '…' : '') : 'Week ' + w[0]) + (skill.code ? ' · ' + skill.code : '');
}
function drawTabs() {
  const host = $('skillTabs'); host.replaceChildren();
  for (const [key, label] of subjectTabs) {
    const b = el('button', label, 'skill-tab'); b.type = 'button';
    b.setAttribute('aria-pressed', String(key === skillSubject));
    b.onclick = () => { skillSubject = key; drawTabs(); renderSkills(); };
    host.append(b);
  }
}
async function renderSkills() {
  const host = $('skillQuarters');
  if (!index) {
    try { ({skillIndex: index} = await import('./skill-index.js')); }
    catch { host.replaceChildren(el('p', 'Skills could not load. Check the connection and open this page again.')); return; }
  }
  const subject = skillSubject, list = index[subject], P = read('practice', {}), current = currentDay(), nowWeek = Math.ceil(current / 5);
  const total = {mastered: 0, due: 0};
  host.replaceChildren();
  for (const q of quarters) {
    const first = (q.weeks[0] - 1) * 5 + 1, last = q.weeks[1] * 5;
    const mine = list.filter(k => k.days[0] >= first && k.days[0] <= last);
    if (!mine.length) continue;
    const count = {mastered: 0, due: 0, practicing: 0};
    const ol = el('ol', null, 'skill-list');
    for (const k of mine) {
      const [st, action, url] = judge(subject, k, P, current);
      if (st in count) count[st]++;
      if (st === 'mastered' || st === 'due') total[st]++;
      const li = el('li', null, 'skill ' + st);
      const dot = el('span', null, 'skill-dot'); dot.setAttribute('aria-hidden', 'true');
      const text = el('span', null, 'skill-text');
      text.append(el('strong', k.title), el('small', weekOf(subject, k) + ' · ' + states[st]));
      li.append(dot, text);
      if (action) { const a = el('a', action, 'skill-go'); a.href = url; a.setAttribute('aria-label', action + ': ' + k.title); li.append(a); }
      ol.append(li);
    }
    const box = el('details', null, 'skill-q');
    if (nowWeek >= q.weeks[0] && nowWeek <= q.weeks[1]) box.open = true;
    const sum = el('summary'), bits = [count.mastered + ' mastered'];
    if (count.due) bits.push(count.due + ' to review');
    if (count.practicing) bits.push(count.practicing + ' practicing');
    sum.append(el('strong', q.name), el('span', bits.join(' · ') + ' · of ' + mine.length));
    box.append(sum, ol);
    host.append(box);
  }
  const name = subjectTabs.find(([k]) => k === subject)[1].toLowerCase();
  $('skillTotals').textContent = total.mastered + ' of ' + list.length + ' ' + name + ' skills mastered' + (total.due ? ' · ' + total.due + ' ready to review' : '');
  $('skillHow').textContent = subject === 'math' || subject === 'grammar'
    ? 'Mastered means Practice has spaced the next review a week or more away.'
    : 'Based on notebook pages: two pages filed with no missed answers counts as mastered.';
}
drawTabs();
renderSkills();
addEventListener('pageshow', e => { if (e.persisted) renderSkills(); });
