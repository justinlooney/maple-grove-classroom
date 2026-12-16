import {blockedHosts, explain, hosts} from './network-check.js';
import {meter} from './storage-meter.js';
import {renderPlanner} from './parent-planner.js';
import {periods, dayLabel} from './day-basics.js';
// Lesson text is large, so it loads after the page is up and before the review list needs it.
let assignment = null, schedule = null;
const loadSchedule = () => schedule ||= import('./day-schedule.js').then(m => { assignment = m.assignment; });
import {mathPlan} from './math-plan.js';
import {read, write, readPaper, lessonSlots, subjectNames, el, button, today, daysBetween} from './learn-store.js';
import * as ai from './ai-helper.js';
import {studentPanel, badge} from './students-ui.js';
import {active, students} from './profiles.js';
import {safariNotice} from './safari-keep.js';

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
      try { lesson = assignment ? assignment(day, p.slot) : null; } catch { /* lesson unavailable */ }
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
  if (assignment) { render(); return; }
  $('dash').setAttribute('aria-busy', 'true');
  loadSchedule().catch(() => {}).finally(() => { $('dash').removeAttribute('aria-busy'); render(); });
}
addEventListener('load', () => setTimeout(() => loadSchedule().catch(() => {}), 300));
function render() {
  renderPlanner();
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

  // The hub's review button
  { const hub = $('hubReview'); $('hubCount').textContent = String(queue.length);
    $('hubTitle').textContent = queue.length === 1 ? 'Paper waiting for review' : queue.length ? 'Papers waiting for review' : 'Nothing waiting for review';
    $('hubNote').textContent = queue.length ? [...new Set(queue.map(e => subjectNames[e.subject] || '').filter(Boolean))].slice(0, 3).join(', ') || 'Read and approve or ask for a redo' : 'New work appears after your student hands it in';
    hub.classList.toggle('clear', !queue.length); }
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
  if (last) { const a = el('a', 'See the report'); a.href = 'benchmark.html#report'; const g = el('a', 'Growth across the year'); g.href = 'growth.html'; bcard.append(a, document.createTextNode(' · '), g); }
  tools.append(bcard);

  renderAi();
  studentPanel($('studentsBox'), {manage: true, onChange: () => setTimeout(render)});
  meter($('storageMeter'));
  $('glance').textContent = students().length > 1 ? 'At a glance: ' + active().name : 'At a glance';
  badge();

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
  const coach = e.paper.coach?.at(-1);
  if (coach) {
    const box = el('div', null, 'card');
    box.append(el('p', 'Writing coach suggestion (from the AI helper, not a grade) · asked ' + e.paper.coach.length + (e.paper.coach.length === 1 ? ' time' : ' times'), 'muted'),
      el('p', 'What works: ' + coach.strength), el('p', 'Next step: ' + coach.next),
      el('p', 'Coach estimate: answered every part ' + coach.scores.answer + '/3 · used evidence ' + coach.scores.evidence + '/3 · complete sentences ' + coach.scores.writing + '/3.', 'muted'));
    c.append(box);
  }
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

// ---- AI helper settings and log ----------------------------------------------
function renderAi() {
  const host = $('aiBox'); host.replaceChildren();
  const st = ai.settings();
  host.append(el('p', 'An optional helper that runs a small open-source language model inside this browser. Nothing your student types leaves this computer. It is off until you turn it on, it can be wrong, and every question and reply is listed below.', 'muted'));
  const card = el('div', null, 'card');
  const toggle = (key, label, hint) => {
    const lab = el('label', null, 'choice'); const cb = el('input'); cb.type = 'checkbox'; cb.checked = st[key];
    cb.onchange = () => { ai.saveSettings({[key]: cb.checked}); renderAi(); };
    lab.append(cb, document.createTextNode(' ' + label)); card.append(lab, el('p', hint, 'muted'));
  };
  toggle('coach', 'Writing coach for composition', 'Before handing in, your student can ask for one strength and one next step, up to ' + ai.limits.coachPerPage + ' times a page. You see its suggestion beside their self-rating. It never grades or rewrites their work.');
  toggle('help', 'Help on lesson questions', 'Up to ' + ai.limits.helpPerPage + ' short questions a page about one notebook question. It is told to give hints, never answers, and a reply that names the answer key is replaced with the teacher’s hint.');
  const sel = el('select'); sel.id = 'aiModel';
  for (const m of ai.models) sel.add(new Option(m.label + ' · ' + m.size, m.id));
  sel.value = st.model; sel.onchange = () => { ai.saveSettings({model: sel.value}); renderAi(); };
  const sl = el('label', 'Model '); sl.htmlFor = 'aiModel';
  const row = el('div', null, 'row'); row.append(sl, sel); card.append(row);
  card.append(el('p', ai.models.find(m => m.id === st.model).note + ' ' + ai.credit(st.model), 'muted'));
  const status = el('p', '', 'feedback'); status.setAttribute('role', 'status');
  const meter = el('div', null, 'meter'); const bar = el('span'); bar.style.width = '0%'; meter.append(bar); meter.hidden = true;
  meter.setAttribute('role', 'progressbar'); meter.setAttribute('aria-label', 'Download progress');
  card.append(status, meter);
  if (!ai.supported()) {
    status.textContent = 'This browser cannot run the helper (it needs WebGPU). Use a recent Chrome or Edge on a computer, and prepare the helper on each computer your student uses.';
  } else {
    status.textContent = 'Checking this computer…';
    ai.isReady(st.model).then(ok => {
      status.textContent = ok ? 'Ready on this computer.' : 'Not downloaded on this computer yet. Your student will be asked to get a grown-up until you prepare it.';
      const actions = el('div', null, 'row');
      actions.append(button(ok ? 'Test the helper' : 'Prepare on this computer (' + ai.models.find(m => m.id === st.model).size + ')', async () => {
        actions.querySelectorAll('button').forEach(b => b.disabled = true); meter.hidden = false;
        try {
          const eng = await ai.start(p => { bar.style.width = Math.round((p.progress || 0) * 100) + '%'; meter.setAttribute('aria-valuenow', String(Math.round((p.progress || 0) * 100))); status.textContent = 'Downloading and starting: ' + Math.round((p.progress || 0) * 100) + '%'; });
          status.textContent = 'Running a short test…';
          const r = await eng.chat.completions.create({messages: [{role: 'user', content: 'In one short sentence, encourage a fifth grader who is learning fractions.'}], max_tokens: 40});
          status.textContent = 'Ready on this computer. Test reply: “' + (r.choices?.[0]?.message?.content || '').trim().slice(0, 160) + '”';
        } catch (e) {
          const why = String(e?.message || e || '').slice(0, 160) || 'no details';
          status.textContent = 'Could not start the helper (' + why + '). The first download needs an internet connection. If it still fails, try the Lighter model, close other tabs, or use another computer.';
          // If the download sites are blocked on this network, say so plainly.
          const blocked = ai.supported() ? await blockedHosts(hosts.ai) : [];
          const reason = explain(blocked, 'AI helper');
          if (reason) status.textContent = 'Could not download the helper. ' + reason;
        } finally { meter.hidden = true; actions.querySelectorAll('button').forEach(b => b.disabled = false); }
      }));
      if (ok) actions.append(button('Remove from this computer', async () => { await ai.remove(st.model); renderAi(); }, 'secondary'));
      card.append(actions);
    });
  }
  host.append(card);
  const logs = (read('ai', {}).log || []).slice(-40).reverse();
  const lc = el('details', null, 'card');
  lc.append(el('summary', 'What your student asked (' + (read('ai', {}).log || []).length + ')'));
  if (!logs.length) lc.append(el('p', 'Nothing yet.', 'muted'));
  for (const x of logs) {
    const d = el('div', null, 'q');
    d.append(el('p', x.date + ' · Day ' + x.day + ' ' + (subjectNames[x.subject] || x.subject) + (x.q ? ' · question ' + x.q : '') + ' · ' + (x.kind === 'coach' ? 'Writing coach' : 'Question help'), 'muted'),
      el('p', (x.kind === 'coach' ? 'Writing sent: ' : 'Student asked: ') + x.ask), el('p', 'Helper replied: ' + x.reply));
    if (x.note) d.append(el('p', 'Note: ' + x.note, 'pill warn'));
    lc.append(d);
  }
  if (logs.length) lc.append(button('Clear this list', () => { if (confirm('Clear the helper’s question log on this computer?')) { write('ai', {log: []}); renderAi(); } }, 'secondary small'));
  host.append(lc);
}

{ const main = document.querySelector('main'), tip = safariNotice(main, {grownups: true}); if (tip) main.querySelector('h1')?.after(tip); }

// Friday to Sunday, point to the weekly summary.
{ const dow = new Date().getDay(); const w = document.getElementById('hubWeek'); if (w) w.hidden = !(dow === 5 || dow === 6 || dow === 0); }
