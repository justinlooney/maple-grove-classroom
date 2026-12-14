import {assignment, periods, dayLabel} from './day-schedule.js';
import {mathPlan} from './math-plan.js';
import {read, write, readPaper, lessonSlots, subjectNames, el, button, today, daysBetween} from './learn-store.js';

const $ = id => document.getElementById(id);
const mathTitle = day => mathPlan[Math.ceil(day / 5) - 1]?.[(day - 1) % 5]?.[0] || 'Day ' + day;

// ---- PIN gate -------------------------------------------------------------
async function hash(pin) {
  const data = new TextEncoder().encode('maple-grove-home:' + pin);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function gate() {
  const home = read('home', {});
  const setting = !home.pin;
  $('gate').hidden = false; $('dash').hidden = true;
  $('gateTitle').textContent = setting ? 'Set a parent PIN' : 'Grown-ups only';
  $('gateText').textContent = setting
    ? 'Choose a 4–8 digit PIN. You will enter it to open this page and to approve work.'
    : 'Enter the parent PIN to see progress and review written work.';
  $('gateButton').textContent = setting ? 'Save PIN and continue' : 'Continue';
  $('gateForm').onsubmit = async e => {
    e.preventDefault();
    const pin = $('pin').value.trim();
    if (!/^\d{4,8}$/.test(pin)) { $('gateMsg').textContent = 'Use 4 to 8 digits.'; return; }
    const h = await hash(pin);
    if (setting) {
      if (!write('home', {...home, pin: h})) { $('gateMsg').textContent = 'This browser could not save the PIN.'; return; }
    } else if (h !== home.pin) { $('gateMsg').textContent = 'That PIN does not match.'; $('pin').select(); return; }
    sessionStorage.setItem('maple-home-open', '1');
    $('pin').value = ''; open();
  };
  $('pin').focus();
}
$('pinForm').onsubmit = async e => {
  e.preventDefault();
  const pin = $('newPin').value.trim(), home = read('home', {});
  if (pin && !/^\d{4,8}$/.test(pin)) { $('pinMsg').textContent = 'Use 4 to 8 digits, or leave it blank to remove the PIN.'; return; }
  if (pin) home.pin = await hash(pin); else delete home.pin;
  $('pinMsg').textContent = write('home', home) ? (pin ? 'PIN saved.' : 'PIN removed. Anyone using this browser can open this page.') : 'Could not save.';
  $('newPin').value = '';
};

// ---- Gather saved work ----------------------------------------------------
function gather() {
  const place = read('place', null);
  const current = place?.day || 1;
  const papers = [];
  for (let day = 1; day <= 180; day++) {
    for (const p of lessonSlots) {
      const {paper, key} = readPaper(day, p.slot);
      if (!paper) continue;
      let lesson = null;
      try { lesson = assignment(day, p.slot); } catch { /* lesson unavailable */ }
      papers.push({day, slot: p.slot, subject: p.key, paper, key, lesson});
    }
  }
  return {current, papers};
}
function stats(entry) {
  const items = entry.lesson?.items || [];
  let auto = 0, firstTry = 0, written = 0;
  items.forEach((it, i) => {
    if (it.answer !== undefined) { auto++; if (!entry.paper.missed?.[i]) firstTry++; }
    else if (String(entry.paper.answers?.[i] || '').trim()) written++;
  });
  return {auto, firstTry, written};
}
function needsReview(e) {
  const p = e.paper;
  if (!p.done || !stats(e).written) return false;
  if (p.conference) return p.conference.status === 'Submitted';
  return !p.home || (p.home.status === 'Redo' && p.resubmitted);
}
function persist(e) {
  try { localStorage.setItem('maple-school-v1:' + e.key, JSON.stringify(e.paper)); return true; } catch { return false; }
}

// ---- Render ---------------------------------------------------------------
function card(title, value, note) {
  const c = el('div', null, 'card');
  c.append(el('h3', title), el('span', value, 'stat'));
  if (note) c.append(el('p', note, 'muted'));
  return c;
}
function open() {
  $('gate').hidden = true; $('dash').hidden = false;
  render();
}
function render() {
  const {current, papers} = gather();
  const filed = papers.filter(e => e.paper.done);
  const totals = filed.reduce((t, e) => { const s = stats(e); t.auto += s.auto; t.first += s.firstTry; return t; }, {auto: 0, first: 0});
  const queue = papers.filter(needsReview);
  const due = Math.max(0, current - 1) * lessonSlots.length;

  const overview = $('overview'); overview.replaceChildren(
    card('School day', String(current), dayLabel(current)),
    card('Assignments filed', String(filed.length), due ? 'About ' + due + ' were scheduled before today.' : 'The year is just starting.'),
    card('Right on first try', totals.auto ? Math.round(100 * totals.first / totals.auto) + '%' : '—', totals.auto ? totals.first + ' of ' + totals.auto + ' checked answers' : 'No checked answers yet.'),
    card('Waiting for review', String(queue.length), queue.length ? 'See the list below.' : 'Nothing waiting.')
  );

  // Review queue
  const q = $('queue'); q.replaceChildren();
  if (!queue.length) q.append(el('p', 'No written work is waiting. New work appears here after your student hands it in.', 'muted'));
  for (const e of queue.sort((a, b) => b.day - a.day || a.slot - b.slot)) q.append(reviewCard(e));

  // Subjects
  const body = $('subjects').tBodies[0]; body.replaceChildren();
  for (const s of lessonSlots) {
    const mine = filed.filter(e => e.subject === s.key);
    const t = mine.reduce((acc, e) => { const st = stats(e); acc.a += st.auto; acc.f += st.firstTry; return acc; }, {a: 0, f: 0});
    const tr = el('tr');
    const th = el('th', subjectNames[s.key]); th.scope = 'row';
    const pct = t.a ? Math.round(100 * t.f / t.a) : null;
    const tag = pct === null ? el('span', '—') : el('span', pct + '%', 'pill' + (pct < 70 ? ' need' : pct < 85 ? ' warn' : ''));
    const td = el('td'); td.append(tag);
    tr.append(th, el('td', String(mine.length)), td, el('td', mine.length ? 'Day ' + Math.max(...mine.map(e => e.day)) : '—'));
    body.append(tr);
  }

  // Skills to practice: math lessons with the most missed answers, plus practice-room weak spots
  const skills = $('skills'); skills.replaceChildren();
  const missed = {};
  for (const e of papers.filter(e => e.subject === 'math')) {
    const n = Object.values(e.paper.missed || {}).reduce((a, b) => a + b, 0);
    if (n) missed[e.day] = (missed[e.day] || 0) + n;
  }
  const practice = read('practice', {});
  for (const [day, s] of Object.entries(practice.skills || {})) if ((s.box || 1) <= 1 && s.wrong) missed[day] = (missed[day] || 0) + s.wrong;
  const top = Object.entries(missed).sort((a, b) => b[1] - a[1]).slice(0, 8);
  if (!top.length) skills.append(el('p', 'No trouble spots yet. Missed math answers show up here.', 'muted'));
  else {
    const ul = el('ul');
    for (const [day, n] of top) { const li = el('li'); const a = el('a', mathTitle(+day)); a.href = 'math-book.html?day=' + day; li.append(a, document.createTextNode(' · ' + n + ' missed ' + (n === 1 ? 'answer' : 'answers'))); ul.append(li); }
    const go = el('a', 'Open the practice room', 'btn'); go.href = 'practice.html';
    skills.append(ul, go);
  }

  // Tools
  const tools = $('tools'); tools.replaceChildren();
  const plog = practice.log || [];
  const week = plog.filter(r => daysBetween(r.date, today()) < 7);
  const pr = week.reduce((a, r) => [a[0] + r.right, a[1] + r.total], [0, 0]);
  tools.append(card('Math practice this week', pr[1] ? pr[0] + '/' + pr[1] : '—', practice.placement?.when ? 'Placement check done ' + practice.placement.when + '.' : 'Placement check not taken yet.'));
  const facts = read('facts', {}).rounds || [];
  const lastFacts = facts.at(-1);
  tools.append(card('Math facts', lastFacts ? lastFacts.correct + ' in ' + lastFacts.secs + 's' : '—', lastFacts ? 'Best: ' + Math.max(...facts.map(r => r.correct)) + ' correct in one round.' : 'No timed rounds yet.'));
  const sp = read('spelling', {}).weeks || {};
  const spDone = Object.values(sp).filter(w => w.best === w.total).length;
  tools.append(card('Spelling', String(Object.keys(sp).length), Object.keys(sp).length ? spDone + ' weekly lists spelled perfectly.' : 'No spelling tests yet.'));
  const reading = read('reading', {});
  const mins = (reading.log || []).filter(r => daysBetween(r.date, today()) < 7).reduce((a, r) => a + (+r.minutes || 0), 0);
  tools.append(card('Reading this week', mins + ' min', (reading.goal || 20) + ' minutes a day is the goal.'));
  const bench = read('benchmark', {}).attempts || [];
  const last = bench.at(-1);
  const bcard = card('Benchmark', last ? Math.round(100 * last.total.right / last.total.total) + '%' : '—', last ? 'Taken ' + last.when + '. ' + last.band + '.' : 'Not taken yet.');
  if (last) { const a = el('a', 'See the report'); a.href = 'benchmark.html#report'; bcard.append(a); }
  tools.append(bcard);

  // Recently approved
  const ap = $('approved'); ap.replaceChildren();
  const done = papers.filter(e => e.paper.home?.status === 'Approved' || e.paper.conference?.status === 'Demonstrated').sort((a, b) => b.day - a.day).slice(0, 10);
  if (!done.length) ap.append(el('p', 'Nothing approved yet.', 'muted'));
  else { const ul = el('ul'); for (const e of done) ul.append(el('li', 'Day ' + e.day + ' · ' + subjectNames[e.subject] + ' · ' + (e.lesson?.title || ''))); ap.append(ul); }
}

function reviewCard(e) {
  const c = el('article', null, 'card');
  const items = e.lesson?.items || [];
  c.append(el('h3', 'Day ' + e.day + ' · ' + subjectNames[e.subject] + (e.lesson?.title ? ' · ' + e.lesson.title : '')));
  if (e.paper.resubmitted) c.append(el('p', 'Redone after your note: “' + e.paper.home.note + '”', 'pill warn'));
  items.forEach((it, i) => {
    if (it.answer !== undefined) return;
    const ans = String(e.paper.answers?.[i] || '').trim();
    if (!ans) return;
    const box = el('div', null, 'q');
    box.append(el('p', (i + 1) + '. ' + it.q));
    const a = el('blockquote', ans, 'passage'); box.append(a);
    if (it.model || it.rubric) box.append(el('p', 'Model answer or look-for: ' + (it.model || it.rubric), 'muted'));
    c.append(box);
  });
  const self = e.paper.self;
  if (self) c.append(el('p', 'Your student rated their writing: answered every part ' + (self.answer || '—') + '/3 · used evidence ' + (self.evidence || '—') + '/3 · complete sentences ' + (self.writing || '—') + '/3.', 'muted'));
  const id = 'note-' + e.day + '-' + e.slot;
  const lab = el('label', 'Note to your student'); lab.htmlFor = id;
  const note = el('textarea'); note.id = id; note.rows = 2; note.placeholder = 'One specific thing they did well, or one thing to fix.';
  const msg = el('p', '', 'muted'); msg.setAttribute('role', 'status');
  const decide = status => {
    const text = note.value.trim();
    if (status === 'Redo' && !text) { msg.textContent = 'Tell your student what to fix before asking for a redo.'; note.focus(); return; }
    const p = e.paper, before = JSON.stringify(p);
    if (p.conference) {
      const versions = p.conference.versions || [];
      p.conference = {...p.conference, status: status === 'Redo' ? 'Needs revision' : 'Demonstrated',
        events: [...(p.conference.events || []), {by: 'Reviewer', note: text || 'Approved.', mark: status === 'Redo' ? 'Needs revision' : 'Demonstrated', version: versions.length}]};
    } else {
      p.home = {status, note: text};
      delete p.resubmitted;
      if (status === 'Redo') { p.done = false; p.reviewReady = false; p.review = false; }
    }
    if (!persist(e)) { Object.assign(e.paper, JSON.parse(before)); msg.textContent = 'Could not save on this device.'; return; }
    render();
  };
  const row = el('div', null, 'row');
  row.append(button('Approve', () => decide('Approved')), button('Ask for a redo', () => decide('Redo'), 'secondary'));
  const open = el('a', 'Open in the classroom'); open.href = 'index.html?lesson=' + e.subject + '&day=' + e.day;
  c.append(lab, note, row, msg, open);
  return c;
}

// Ask for (or set up) the PIN once per browser session.
if (sessionStorage.getItem('maple-home-open') === '1' && read('home', {}).pin) open();
else gate();
