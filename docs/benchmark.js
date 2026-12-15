import {mathPractice, mathSkillTitle} from './math-course.js';
import {englishLesson} from './english-course.js';
import {matches} from './day-schedule.js';
import {mathStrands, grammarDays, passages, science} from './benchmark-items.js';
import {read, write, el, button, today, shuffle} from './learn-store.js';

const $ = id => document.getElementById(id);
const sections = [
  {key: 'math', title: 'Math', note: '24 problems. Use scratch paper. Type each answer; fractions like 3/4 or 1 1/2 are fine.', minutes: 45},
  {key: 'reading', title: 'Reading', note: 'Two passages with five questions each. Read each passage before answering.', minutes: 30},
  {key: 'language', title: 'Language', note: '10 questions about grammar and sentence editing.', minutes: 10},
  {key: 'science', title: 'Science', note: '12 questions about matter, energy, Earth, space and living things.', minutes: 15}
];
const band = pct => pct >= 80 ? 'On grade level' : pct >= 60 ? 'Approaching grade level' : 'Needs support';
const bandClass = pct => pct >= 80 ? 'pill' : pct >= 60 ? 'pill warn' : 'pill need';

// Keep the current attempt usable in this tab if a storage write fails.
let unsaved = null;
function load() {
  const B = unsaved || read('benchmark', {});
  B.attempts ||= [];
  return B;
}
function saveBenchmark(B) {
  unsaved = write('benchmark', B) ? null : B;
}
function newForm() {
  const seed = Math.random();
  const math = [];
  mathStrands.forEach((s, si) => s.days.forEach((day, k) => {
    let p = null;
    for (let t = 0; t < 30 && !p; t++) p = mathPractice(day, Math.floor(Math.random() * 240));
    math.push({day, strand: si, q: p.q, answer: p.answer, form: p.form});
  }));
  const grammar = grammarDays.map(d => { const b = englishLesson(d, 'grammar').boardPractice; return {day: d, q: b.q, choices: b.choices, answer: b.answer}; });
  return {started: today(), seed, math, grammar, answers: {math: {}, reading: {}, language: {}, science: {}}, done: {}};
}
function choiceItem(name, label, choices, value, onChange) {
  const fs = el('fieldset', null, 'q'); fs.append(el('legend', label));
  choices.forEach((c, k) => {
    const lab = el('label', null, 'choice'); const r = el('input'); r.type = 'radio'; r.name = name; r.value = c; r.id = name + '-' + k; r.checked = value === c;
    r.onchange = () => onChange(c); lab.htmlFor = r.id; lab.append(r, document.createTextNode(c)); fs.append(lab);
  });
  return fs;
}

function home() {
  const B = load(), app = $('app'); app.replaceChildren();
  if (B.current) {
    const done = sections.filter(s => B.current.done[s.key]).length;
    const c = el('div', null, 'card');
    c.append(el('h2', 'Benchmark in progress'), el('p', 'Started ' + B.current.started + '. ' + done + ' of 4 sections finished. ' + (unsaved ? 'Keep this tab open to resume.' : 'Your answers are saved as you go.')));
    const next = sections.find(s => !B.current.done[s.key]);
    c.append(button('Continue with ' + next.title, () => section(next.key)), document.createTextNode(' '), button('Start over', () => { const B2 = load(); delete B2.current; saveBenchmark(B2); home(); }, 'secondary'));
    app.append(c);
  } else {
    const c = el('div', null, 'card');
    c.append(el('h2', 'Before you begin'));
    const ul = el('ul');
    for (const s of sections) ul.append(el('li', s.title + ' · about ' + s.minutes + ' minutes. ' + s.note));
    c.append(ul, el('p', 'You can pause after any section. To resume after closing this tab, allow this browser to save your work. There is no timer. Work on your own, without help, so the results show what you can do.'),
      el('p', 'Math uses new numbers each time you take the benchmark. The reading, language and science questions stay the same, so a retake will show some familiar questions.', 'muted'),
      button('Start the benchmark', () => { const B2 = load(); B2.current = newForm(); saveBenchmark(B2); section('math'); }));
    app.append(c);
  }
  if (B.attempts.length) app.append(report(B.attempts.at(-1), B));
}

function section(key) {
  const B = load(), F = B.current, app = $('app'); app.replaceChildren();
  const meta = sections.find(s => s.key === key);
  const h = el('h2', meta.title + ' · section ' + (sections.indexOf(meta) + 1) + ' of 4'); h.tabIndex = -1;
  app.append(h, el('p', meta.note));
  const save = (k, v) => { const B2 = load(); B2.current.answers[key][k] = v; saveBenchmark(B2); };
  const A = F.answers[key];
  let count = 0;
  if (key === 'math') {
    F.math.forEach((p, i) => {
      const box = el('div', null, 'q card'); const id = 'm' + i;
      const lab = el('label', (i + 1) + '. ' + p.q); lab.htmlFor = id;
      const inp = el('input'); inp.id = id; inp.autocomplete = 'off'; inp.value = A[i] || ''; inp.style.width = '100%';
      inp.oninput = () => save(i, inp.value);
      box.append(lab, inp); app.append(box); count++;
    });
  } else if (key === 'reading') {
    passages.forEach((ps, pi) => {
      app.append(el('h3', 'Passage ' + (pi + 1) + ' · ' + ps.title), el('p', ps.kind, 'pill'));
      const t = el('div', null, 'passage'); ps.text.forEach((para, n) => { const p = el('p', para); p.dataset.n = n + 1; t.append(p); }); app.append(t);
      ps.questions.forEach((q, qi) => {
        const k = pi + '_' + qi;
        app.append(choiceItem('r' + k, (count + 1) + '. ' + q[0], shuffle(q.slice(1), (F.seed + pi * 0.17 + qi * 0.031) % 1), A[k], v => save(k, v)));
        count++;
      });
    });
  } else if (key === 'language') {
    F.grammar.forEach((g, i) => { app.append(choiceItem('g' + i, (i + 1) + '. ' + g.q, shuffle(g.choices, (F.seed + i * 0.13) % 1), A[i], v => save(i, v))); count++; });
  } else {
    science.forEach((q, i) => { app.append(choiceItem('s' + i, (i + 1) + '. ' + q[0], shuffle(q.slice(1), (F.seed + i * 0.071) % 1), A[i], v => save(i, v))); count++; });
  }
  const msg = el('p', '', 'feedback'); msg.setAttribute('role', 'status');
  let warned = false;
  const finish = button('Finish this section', () => {
    const B2 = load(); const answered = Object.values(B2.current.answers[key]).filter(v => String(v).trim()).length;
    if (answered < count && !warned) { warned = true; msg.textContent = (count - answered) + ' questions are blank. Blank answers count as wrong. Press Finish again to continue anyway.'; return; }
    B2.current.done[key] = true; saveBenchmark(B2);
    const next = sections.find(s => !B2.current.done[s.key]);
    if (next) section(next.key); else score();
  });
  app.append(msg, finish, document.createTextNode(' '), button('Pause this benchmark', home, 'secondary'));
  h.focus(); window.scrollTo(0, 0);
}

function score() {
  const B = load(), F = B.current;
  const strands = mathStrands.map(s => ({name: s.name, right: 0, total: 0}));
  const missed = [];
  F.math.forEach((p, i) => {
    const ok = matches(F.answers.math[i] || '', p.answer, 'math', p.form);
    strands[p.strand].total++; if (ok) strands[p.strand].right++; else missed.push(p.day);
  });
  const sum = list => list.reduce((a, s) => ({right: a.right + s.right, total: a.total + s.total}), {right: 0, total: 0});
  const reading = passages.map((ps, pi) => ({name: ps.kind, right: ps.questions.filter((q, qi) => F.answers.reading[pi + '_' + qi] === q[1]).length, total: ps.questions.length}));
  const language = {right: F.grammar.filter((g, i) => F.answers.language[i] === g.answer).length, total: F.grammar.length};
  const sci = {right: science.filter((q, i) => F.answers.science[i] === q[1]).length, total: science.length};
  const parts = {math: {...sum(strands), strands}, reading: {...sum(reading), strands: reading}, language, science: sci};
  const total = sum(Object.values(parts));
  const pct = Math.round(100 * total.right / total.total);
  B.attempts.push({when: today(), started: F.started, total, pct, band: band(pct), parts, missed});
  delete B.current;
  saveBenchmark(B);
  location.hash = 'report';
  home();
  $('report')?.scrollIntoView();
}

function report(at, B) {
  const r = el('section', null, 'card'); r.id = 'report';
  r.append(el('h2', 'Benchmark report'));
  const nameId = 'studentName';
  const nl = el('label', 'Student '); nl.htmlFor = nameId;
  const name = el('input'); name.id = nameId; name.value = B.name || ''; name.placeholder = 'Name for the printed report';
  name.oninput = () => { const B2 = load(); B2.name = name.value; saveBenchmark(B2); };
  const row = el('div', null, 'row'); row.append(nl, name); r.append(row);
  r.append(el('p', 'Taken ' + at.when + '. Overall: ' + at.total.right + ' of ' + at.total.total + ' (' + at.pct + '%).'));
  const overall = el('p'); overall.append(el('span', at.band, bandClass(at.pct))); r.append(overall);
  const tbl = el('table'); const hr = el('tr'); ['Area', 'Score', 'Result'].forEach(t => { const th = el('th', t); th.scope = 'col'; hr.append(th); }); tbl.append(hr);
  const line = (label, s, indent) => {
    const p = Math.round(100 * s.right / s.total); const tr = el('tr'); const th = el('th', label); th.scope = 'row'; if (indent) th.style.paddingLeft = '1.6em'; else th.style.fontWeight = '700';
    const td = el('td'); td.append(el('span', p >= 80 ? 'On level' : p >= 60 ? 'Approaching' : 'Needs support', bandClass(p)));
    tr.append(th, el('td', s.right + '/' + s.total + ' (' + p + '%)'), td); tbl.append(tr);
  };
  line('Math', at.parts.math); at.parts.math.strands.forEach(s => line(s.name, s, true));
  line('Reading', at.parts.reading); at.parts.reading.strands.forEach(s => line(s.name, s, true));
  line('Language', at.parts.language); line('Science', at.parts.science);
  const wrap = el('div', null, 'table-wrap'); wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', 'Results table'); wrap.append(tbl); r.append(wrap);
  if (at.missed.length) {
    r.append(el('h3', 'Math skills to review'));
    const ul = el('ul');
    for (const d of [...new Set(at.missed)]) { const li = el('li'); const a = el('a', mathSkillTitle(d)); a.href = 'math-book.html?day=' + d; li.append(a, document.createTextNode(' · lesson ' + d)); ul.append(li); }
    r.append(ul);
  }
  r.append(el('p', 'Bands: 80% or more, on grade level; 60–79%, approaching; below 60%, needs support. This is a practice benchmark modeled on end-of-year state tests. It is not an official or normed assessment, but it can show families and portfolio reviewers what a student can do.', 'muted'));
  const actions = el('div', null, 'row no-print');
  actions.append(button('Print or save as PDF', () => print()));
  if (!unsaved && at.missed.length) { const a = el('a', 'Practice the missed skills', 'btn secondary'); a.href = 'practice.html'; actions.append(a); }
  { const g = el('a', B.attempts.length > 1 ? 'See growth across the year' : 'Start a growth report', 'btn secondary'); g.href = 'growth.html'; actions.append(g); }
  r.append(actions);
  // The practice room picks up missed benchmark skills as due reviews.
  if (B.attempts.length > 1) {
    r.append(el('h3', 'All attempts'));
    const ul = el('ul'); for (const x of [...B.attempts].reverse()) ul.append(el('li', x.when + ' · ' + x.pct + '% · ' + x.band)); r.append(ul);
  }
  return r;
}

home();
