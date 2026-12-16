// Weekly summary for grown-ups: one page to read, share, copy or save as a PDF.
// Lessons follow the school week (five teaching days). Practice, reading and labs follow the
// calendar week, Monday to Sunday, because they are logged by date.
import {read, readPaper, lessonSlots, el, today, addDays} from './learn-store.js';
import {currentDay, subjects, markedKey, planComplete, needsRevision} from './plan-data.js';
import {studentName} from './profiles.js';
import {streakInfo, collection, stickers} from './rewards.js';

const $ = id => document.getElementById(id);
const labs = [['Fraction lab', 'fractionLab'], ['Decimal lab', 'decimalLab'], ['Volume lab', 'volumeLab'],
  ['Coordinate lab', 'coordinateLab'], ['Measurement lab', 'measurementLab']];

// Monday of the calendar week containing `date` (dates are stored as YYYY-MM-DD).
function monday(date) {
  const dow = new Date(Date.parse(date)).getUTCDay();
  return addDays(date, dow === 0 ? -6 : 1 - dow);
}
const nice = date => new Date(Date.parse(date)).toLocaleDateString(undefined, {month: 'long', day: 'numeric', timeZone: 'UTC'});
const plural = (n, word, many = word + 's') => n + ' ' + (n === 1 ? word : many);

function gather(back) {
  const start = addDays(monday(today()), -7 * back), end = addDays(start, 6);
  const inWeek = d => d >= start && d <= end;
  const now = currentDay(), schoolWeek = Math.ceil(now / 5) - back;
  const first = (schoolWeek - 1) * 5 + 1;

  // Lessons in the school week, by subject.
  const bySubject = {}, revise = [];
  let done = 0, total = 0;
  for (let d = Math.max(1, first); schoolWeek >= 1 && d < first + 5 && d <= 180; d++) {
    for (const p of lessonSlots) {
      const paper = readPaper(d, p.slot).paper, ok = planComplete(paper, read(markedKey(d, p.slot), false));
      const s = bySubject[p.key] ||= {done: 0, total: 0};
      s.total++; total++;
      if (ok) { s.done++; done++; }
      if (needsRevision(paper)) revise.push((subjects[p.key]?.[0] || p.key) + ', day ' + d);
    }
  }

  const P = read('practice', {}), sets = (P.log || []).filter(r => inWeek(r.date));
  const daily = sets.filter(r => !r.skill && !r.review);
  const right = sets.reduce((a, r) => a + (r.right || 0), 0), asked = sets.reduce((a, r) => a + (r.total || 0), 0);
  const skills = Object.values(P.skills || {});
  const practice = {
    sets: sets.length, daily: daily.length, days: new Set(sets.map(r => r.date)).size, right, asked,
    mastered: skills.filter(s => s.box >= 4).length, due: skills.filter(s => s.due <= today()).length
  };

  const R = read('reading', {}), log = (R.log || []).filter(e => inWeek(e.date));
  const reading = {minutes: log.reduce((a, e) => a + (+e.minutes || 0), 0), goal: (R.goal || 20) * 7,
    titles: [...new Set(log.map(e => e.title).filter(Boolean))]};

  const lab = labs.map(([name, key]) => {
    const tries = (read(key, {attempts: []}).attempts || []).filter(a => inWeek(a.date));
    return {name, tries: tries.length, right: tries.filter(a => a.right).length};
  }).filter(l => l.tries);

  const bench = (read('benchmark', {}).attempts || []).filter(a => inWeek(a.when));
  const c = collection();
  return {start, end, schoolWeek, first, done, total, bySubject, revise, practice, reading, lab, bench, back,
    streak: streakInfo(), badges: Object.values(c.earned).filter(Boolean).length, badgeTotal: Object.keys(stickers).length};
}

function summaryText(s, name) {
  const L = [];
  L.push('Maple Grove weekly summary · ' + name);
  L.push('Week of ' + nice(s.start) + ' to ' + nice(s.end) + (s.schoolWeek >= 1 ? ' · School week ' + s.schoolWeek + ' of 36' : ''));
  L.push('');
  if (s.schoolWeek < 1) L.push('LESSONS', 'School started the next week.');
  else {
  L.push('LESSONS (school week ' + s.schoolWeek + ', days ' + s.first + '–' + Math.min(180, s.first + 4) + ')');
  L.push(s.done + ' of ' + s.total + ' lessons finished');
  for (const [key, v] of Object.entries(s.bySubject)) L.push('  ' + (subjects[key]?.[0] || key) + ': ' + v.done + ' of ' + v.total);
  if (s.revise.length) L.push('To revise: ' + s.revise.join('; '));
  }
  L.push('');
  L.push('PRACTICE');
  if (s.practice.sets) {
    L.push(plural(s.practice.sets, 'set') + ' on ' + plural(s.practice.days, 'day') + ' · ' + s.practice.right + ' of ' + s.practice.asked + ' answers right');
  } else L.push('No practice sets this week.');
  if (!s.back) L.push('Learning streak: ' + plural(s.streak.current, 'day') + ' (best ' + s.streak.best + ') · Badges: ' + s.badges + ' of ' + s.badgeTotal);
  L.push(s.practice.mastered + ' of 180 math skills mastered' + (s.practice.due ? ' · ' + s.practice.due + ' ready to review' : ''));
  L.push('');
  L.push('READING');
  L.push(s.reading.minutes + ' minutes (weekly goal ' + s.reading.goal + ')');
  if (s.reading.titles.length) L.push('Read: ' + s.reading.titles.slice(0, 6).join('; ') + (s.reading.titles.length > 6 ? '; and ' + (s.reading.titles.length - 6) + ' more' : ''));
  if (s.lab.length) {
    L.push('');
    L.push('LABS');
    for (const l of s.lab) L.push(l.name + ': ' + l.right + ' of ' + l.tries + ' right');
  }
  if (s.bench.length) {
    L.push('');
    L.push('BENCHMARK');
    for (const b of s.bench) L.push(nice(b.when) + ': ' + b.pct + '%' + (b.band ? ' (' + b.band + ')' : ''));
  }
  return L.join('\n');
}

function stat(value, label) {
  const d = el('div', null, 'ws-stat');
  d.append(el('strong', value), el('span', label));
  return d;
}

function render() {
  const back = $('week').value === 'last' ? 1 : 0;
  const s = gather(back), name = studentName(), text = summaryText(s, name);
  $('heading').textContent = name + ' · week of ' + nice(s.start);
  $('dates').textContent = nice(s.start) + ' to ' + nice(s.end) + (s.schoolWeek >= 1 ? ' · School week ' + s.schoolWeek + ' of 36' : '');

  const top = $('stats'); top.replaceChildren(
    stat(s.schoolWeek >= 1 ? s.done + ' / ' + s.total : '–', 'lessons finished'),
    stat(String(s.practice.sets), s.practice.sets === 1 ? 'practice set' : 'practice sets'),
    stat(String(s.reading.minutes), 'reading minutes'),
    stat(String(s.practice.mastered), s.practice.mastered === 1 ? 'skill mastered' : 'skills mastered'));

  const lessons = $('lessons'); lessons.replaceChildren();
  const list = el('ul', null, 'ws-subjects');
  for (const [key, v] of Object.entries(s.bySubject)) {
    const li = el('li'); li.style.setProperty('--ink', subjects[key]?.[1] || '#1f6b4a');
    const bar = el('span', null, 'ws-bar'); bar.style.setProperty('--fill', (100 * v.done / v.total) + '%'); bar.setAttribute('aria-hidden', 'true');
    li.append(el('span', subjects[key]?.[0] || key, 'ws-name'), bar, el('span', v.done + ' of ' + v.total, 'ws-count'));
    list.append(li);
  }
  if (s.schoolWeek < 1) { lessons.append(el('h2', 'Lessons'), el('p', 'School started the next week, so there are no lessons to show.')); }
  else lessons.append(el('h2', 'Lessons · school week ' + s.schoolWeek), el('p', 'Days ' + s.first + '–' + Math.min(180, s.first + 4), 'muted'), list);
  if (s.revise.length) lessons.append(el('p', 'To revise: ' + s.revise.join('; '), 'ws-note'));

  const more = $('more'); more.replaceChildren();
  const pr = el('section', null, 'card');
  pr.append(el('h2', 'Practice'), el('p', s.practice.sets
    ? plural(s.practice.sets, 'set') + ' on ' + plural(s.practice.days, 'day') + '. ' + s.practice.right + ' of ' + s.practice.asked + ' answers right.'
    : 'No practice sets this week.'),
  ...(s.back ? [] : [el('p', 'Learning streak: ' + plural(s.streak.current, 'day') + ' (best ' + s.streak.best + '). Badges: ' + s.badges + ' of ' + s.badgeTotal + '.')]),
  el('p', s.practice.mastered + ' of 180 math skills mastered' + (s.practice.due ? ', ' + s.practice.due + ' ready to review.' : '.'), 'muted'));
  const rd = el('section', null, 'card');
  rd.append(el('h2', 'Reading'), el('p', s.reading.minutes + ' minutes this week. Weekly goal: ' + s.reading.goal + '.'));
  if (s.reading.titles.length) { const ul = el('ul'); s.reading.titles.slice(0, 6).forEach(t => ul.append(el('li', t))); rd.append(ul); }
  more.append(pr, rd);
  if (s.lab.length) {
    const lb = el('section', null, 'card'); const ul = el('ul');
    s.lab.forEach(l => ul.append(el('li', l.name + ': ' + l.right + ' of ' + l.tries + ' right')));
    lb.append(el('h2', 'Labs'), ul); more.append(lb);
  }
  if (s.bench.length) {
    const b = el('section', null, 'card'); const ul = el('ul');
    s.bench.forEach(x => ul.append(el('li', nice(x.when) + ': ' + x.pct + '%' + (x.band ? ' (' + x.band + ')' : ''))));
    b.append(el('h2', 'Benchmark'), ul); more.append(b);
  }
  $('report').textContent = text;
  current = {text, title: 'Maple Grove weekly summary · ' + name};
}

let current = {text: '', title: ''};
const status = $('status');
$('share').hidden = !navigator.share;
$('share').onclick = async () => {
  try { await navigator.share({title: current.title, text: current.text}); status.textContent = ''; }
  catch (e) { if (e?.name !== 'AbortError') status.textContent = 'Sharing did not work here. Use Copy instead.'; }
};
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText(current.text); status.textContent = 'Copied. Paste it into an email or message.'; }
  catch {
    const r = document.createRange(); r.selectNodeContents($('report')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    $('plain').open = true; status.textContent = 'The text is selected. Copy it with your device’s copy command.';
  }
};
$('print').onclick = () => print();
$('week').onchange = render;
render();
addEventListener('pageshow', e => { if (e.persisted) render(); });
