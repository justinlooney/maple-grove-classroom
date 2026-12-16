import {lessonVoice} from './lesson-voice.js?v=year-1';
import {starDates} from './rewards.js';
import {mathPractice, mathSkillTitle} from './math-course.js';
import {matches} from './day-basics.js';
import {spellingLists} from './spelling-lists.js';
import {read, write, readPaper, el, button, today, addDays, shuffle, speak, tabs} from './learn-store.js';
import {units, unitsFor} from './review4.js';
import {teach, lessonForDay, lessons} from './teach.js?v=year-1';

const $ = id => document.getElementById(id);
const place = read('place', null);
const schoolDay = place?.day || 1;
const intervals = [0, 1, 3, 7, 14, 30]; // days until review, by box 1–5
const rand = n => Math.floor(Math.random() * n);

// ---------------------------------------------------------------------------
// Spaced math review
// ---------------------------------------------------------------------------
function loadPractice() {
  const P = read('practice', {});
  P.skills ||= {}; P.log ||= []; P.seeded ||= {};
  // Bring in filed notebook pages: a missed answer makes the skill due now;
  // a clean page schedules a first review in three days.
  for (let day = 1; day <= 180; day++) {
    const {paper} = readPaper(day, 1);
    if (!paper?.done) continue;
    const missed = Object.values(paper.missed || {}).reduce((a, b) => a + b, 0);
    const mark = missed ? 'm' + missed : 'ok';
    if (P.seeded[day] === mark) continue;
    const s = P.skills[day];
    if (!s) P.skills[day] = {box: missed ? 1 : 2, due: missed ? today() : addDays(today(), 3), right: 0, wrong: 0};
    else if (missed && P.seeded[day] !== mark) { s.box = 1; s.due = today(); }
    P.seeded[day] = mark;
  }
  // Math skills missed on the latest benchmark become due reviews, once per attempt.
  const bench = read('benchmark', {}).attempts?.at(-1);
  if (bench && P.benchSeen !== bench.when + ':' + bench.pct) {
    for (const day of new Set(bench.missed || [])) P.skills[day] = {...(P.skills[day] || {right: 0, wrong: 0}), box: 1, due: today()};
    P.benchSeen = bench.when + ':' + bench.pct;
  }
  write('practice', P);
  return P;
}
function problemFor(day, avoid) {
  for (let tries = 0; tries < 40; tries++) {
    const p = mathPractice(+day, rand(240));
    if (p && p.q !== avoid) return {...p, day: +day};
  }
  return null;
}
function buildSet(P) {
  const due = Object.entries(P.skills).filter(([, s]) => s.due <= today())
    .sort((a, b) => a[1].box - b[1].box || a[1].due.localeCompare(b[1].due)).map(([d]) => +d);
  const chosen = due.slice(0, 8);
  const taught = Object.keys(P.skills).map(Number).filter(d => !chosen.includes(d));
  const recent = Array.from({length: Math.max(5, schoolDay)}, (_, i) => i + 1).filter(d => d <= 180 && !chosen.includes(d));
  for (const pool of [shuffle(taught), shuffle(recent)]) for (const d of pool) if (chosen.length < 10 && !chosen.includes(d)) chosen.push(d);
  return chosen.map(d => problemFor(d)).filter(Boolean);
}
function grade(P, day, ok) {
  const s = P.skills[day] ||= {box: 1, due: today(), right: 0, wrong: 0};
  if (ok) { s.right++; s.box = Math.min(5, s.box + 1); } else { s.wrong++; s.box = 1; }
  s.due = addDays(today(), intervals[s.box]);
  s.last = today();
}

// One-question-at-a-time runner shared by daily practice and the placement check.
function runner(host, problems, {title, feedback, onAnswer, onDone}) {
  let i = 0, right = 0;
  const results = [];
  function show() {
    host.replaceChildren();
    if (i >= problems.length) { onDone(results, right); return; }
    const p = problems[i];
    const meter = el('div', null, 'meter'); const bar = el('span'); bar.style.width = (100 * i / problems.length) + '%'; meter.append(bar);
    meter.setAttribute('role', 'progressbar'); meter.setAttribute('aria-label', 'Progress through this set'); meter.setAttribute('aria-valuemin', '0'); meter.setAttribute('aria-valuemax', String(problems.length)); meter.setAttribute('aria-valuenow', String(i));
    const card = el('div', null, 'card');
    const qid = 'q' + i;
    const label = el('label', p.q); label.htmlFor = qid;
    const input = el('input'); input.id = qid; input.autocomplete = 'off'; input.style.width = '100%';
    const msg = el('p', '', 'feedback'); msg.setAttribute('role', 'status');
    const row = el('div', null, 'row');
    let answered = false;
    const check = () => {
      if (answered) { i++; show(); return; }
      if (!input.value.trim()) { msg.textContent = 'Type an answer first.'; input.focus(); return; }
      answered = true;
      const ok = matches(input.value, p.answer, 'math', p.form);
      if (ok) right++;
      results.push({day: p.day, ok, q: p.q});
      onAnswer?.(p, ok);
      input.readOnly = true;
      if (feedback) {
        msg.className = 'feedback ' + (ok ? 'ok' : 'no');
        msg.textContent = ok ? '✓ Correct.' : 'Not quite. The answer is ' + [].concat(p.answer)[0] + '. ' + (p.hint || '');
        const lid = p.lesson || lessonForDay(p.day);
        if (!ok && lid) row.append(button('Show me: ' + lessons[lid].title, () => teach(lid), 'secondary'));
      } else msg.textContent = 'Saved.';
      go.textContent = i + 1 < problems.length ? 'Next problem' : 'See results';
      go.focus();
    };
    const go = button('Check', check);
    input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); check(); } };
    row.append(go);
    card.append(el('p', title + ' · ' + (i + 1) + ' of ' + problems.length, 'muted'), el('p', p.label || mathSkillTitle(p.day), 'pill'), label, input, row, msg);
    host.append(meter, card);
    input.focus();
  }
  show();
}

function renderDaily() {
  const host = $('daily'); host.replaceChildren();
  const P = loadPractice();
  const dueCount = Object.values(P.skills).filter(s => s.due <= today()).length;
  const doneToday = P.log.filter(r => r.date === today());
  const streak = (() => { let n = 0; for (let d = today(); P.log.some(r => r.date === d); d = addDays(d, -1)) n++; return n; })();
  const intro = el('div', null, 'cards');
  const c1 = el('div', null, 'card'); c1.append(el('h3', 'Due today'), el('span', String(dueCount), 'stat'), el('p', 'skills ready for review', 'muted'));
  const c2 = el('div', null, 'card'); c2.append(el('h3', 'Practice streak'), el('span', streak + (streak === 1 ? ' day' : ' days'), 'stat'), el('p', doneToday.length ? 'Done today: ' + doneToday.map(r => r.right + '/' + r.total).join(', ') : 'Not done yet today.', 'muted'));
  const c3 = el('div', null, 'card'); c3.append(el('h3', 'Skills tracked'), el('span', String(Object.keys(P.skills).length), 'stat'), el('p', 'from your notebook, placement check and practice', 'muted'));
  intro.append(c1, c2, c3);
  const start = button(doneToday.length ? 'Practice another set' : 'Start today’s practice', () => {
    const set = buildSet(loadPractice());
    if (!set.length) { host.append(el('p', 'No practice problems are available yet.')); return; }
    let reviewsSaved = true;
    runner(host, set, {
      title: 'Today’s practice', feedback: true,
      onAnswer: (p, ok) => {
        const Q = loadPractice();
        grade(Q, p.day, ok);
        if (!write('practice', Q)) reviewsSaved = false;
      },
      onDone: (results, right) => {
        const Q = loadPractice(), day = today(), stars = starDates(Q);
        const newStar = !stars.has(day);
        stars.add(day);
        Q.starDays = [...stars];
        Q.log.push({date: day, right, total: results.length});
        Q.log = Q.log.slice(-400);
        const saved = write('practice', Q);
        host.replaceChildren(el('h2', right + ' of ' + results.length + ' correct'));
        if (saved) {
          const reward = el('a', newStar ? '⭐ You earned today’s star! Open my achievement book' : '⭐ Today’s star is in my achievement book');
          reward.href = 'achievements.html'; host.append(reward);
        }
        if (reviewsSaved) {
          const ul = el('ul');
          for (const r of results) ul.append(el('li', (r.ok ? '✓ ' : '✗ ') + mathSkillTitle(r.day) + (r.ok ? ' · comes back later' : ' · comes back tomorrow')));
          host.append(ul);
        }
        host.append(button('Back to practice', renderDaily));
        host.querySelector('h2').tabIndex = -1; host.querySelector('h2').focus();
      }
    });
  });
  // The action comes first; the numbers are for looking back.
  host.append(el('h2', 'Today’s practice'), el('p', 'Each set mixes skills that are due for review with lessons you have studied. Wrong answers show the right answer and a hint.'), start);
  if (!P.placement) {
    const tip = el('p', 'New here? Take the ');
    const a = el('a', 'placement check'); a.href = '#placement'; a.onclick = e => { e.preventDefault(); showTab('placement'); };
    tip.append(a, document.createTextNode(' first so practice starts with the skills that need it.'));
    host.append(tip);
  }
  const grammarDue = Object.entries(P.grammar || {}).filter(([, g]) => g.due <= today()).map(([w]) => +w).sort((x, y) => x - y);
  if (grammarDue.length) {
    const tip = el('p', 'Grammar ready to review: ', 'grammar-due');
    const links = grammarDue.slice(0, 4).map((w, k) => { const a = el('a', 'Week ' + w + ' topic'); a.href = 'practice.html?grammar=' + w; tip.append(k ? ' · ' : '', a); return [w, a]; });
    import('./skill-index.js').then(({skillIndex}) => { for (const [w, a] of links) a.textContent = skillIndex.grammar[w - 1].title; }).catch(() => {});
    host.append(tip);
  }
  host.append(intro);
}

// ---------------------------------------------------------------------------
// Placement check: 24 skills sampled across the year
// ---------------------------------------------------------------------------
const placementDays = Array.from({length: 24}, (_, i) => 1 + Math.round(i * 178 / 23));
function renderPlacement() {
  const host = $('placement'); host.replaceChildren();
  const P = loadPractice();
  host.append(el('h2', 'Placement check'),
    el('p', '24 problems, one from each part of the fifth-grade year. There is no feedback until the end. Skip nothing: if you have not learned a skill yet, write your best guess. It takes about 20 minutes.'));
  if (P.placement) host.append(placementReport(P.placement));
  host.append(button(P.placement ? 'Take it again' : 'Start the placement check', () => {
    const set = placementDays.map(d => problemFor(d)).filter(Boolean);
    runner(host, set, {
      title: 'Placement check', feedback: false,
      onDone: results => {
        const Q = loadPractice();
        const res = {};
        for (const r of results) {
          res[r.day] = r.ok ? 1 : 0;
          const s = Q.skills[r.day];
          if (!r.ok) Q.skills[r.day] = {...(s || {right: 0, wrong: 0}), box: 1, due: today()};
          else if (!s) Q.skills[r.day] = {box: 3, due: addDays(today(), 7), right: 0, wrong: 0};
        }
        Q.placement = {when: today(), results: res};
        write('practice', Q);
        renderPlacement();
        host.querySelector('h2')?.focus();
      }
    });
  }, P.placement ? 'secondary' : ''));
}
function placementReport(pl) {
  const wrap = el('div', null, 'card');
  const days = Object.keys(pl.results).map(Number).sort((a, b) => a - b);
  const right = days.filter(d => pl.results[d]).length;
  wrap.append(el('h3', 'Last result · ' + pl.when), el('p', right + ' of ' + days.length + ' correct.'));
  const quarters = [[1, 45], [46, 90], [91, 135], [136, 180]];
  const tbl = el('table'); const head = el('tr'); ['Part of the year', 'Correct', 'Suggestion'].forEach(h => { const th = el('th', h); th.scope = 'col'; head.append(th); });
  tbl.append(head);
  quarters.forEach(([a, b], qi) => {
    const ds = days.filter(d => d >= a && d <= b), r = ds.filter(d => pl.results[d]).length;
    const tr = el('tr');
    const th = el('th', 'Quarter ' + (qi + 1) + ' (days ' + a + '–' + b + ')'); th.scope = 'row';
    tr.append(th, el('td', r + ' of ' + ds.length), el('td', r === ds.length ? 'Ready: review only' : r >= ds.length / 2 ? 'Mostly ready: practice the misses' : 'Teach these lessons in order'));
    tbl.append(tr);
  });
  const missed = days.filter(d => !pl.results[d]);
  wrap.append(tbl);
  if (missed.length) {
    const ul = el('ul');
    for (const d of missed) { const li = el('li'); const a = el('a', mathSkillTitle(d)); a.href = 'math-book.html?day=' + d; li.append(a, document.createTextNode(' · lesson ' + d)); ul.append(li); }
    wrap.append(el('h3', 'Skills added to practice'), ul);
  }
  const suggest = units.filter(u => missed.some(d => u.before.includes(d)));
  if (suggest.length) {
    const ul2 = el('ul');
    for (const u of suggest) { const li = el('li'); const a2 = el('a', u.title); a2.href = '#review'; a2.onclick = e => { e.preventDefault(); showTab('review'); openUnit(u.id); }; li.append(a2); ul2.append(li); }
    wrap.append(el('h3', 'Fourth-grade skills to review first'), el('p', 'These earlier skills support the ones that were missed. They are also marked in the Earlier skills tab.', 'muted'), ul2);
  }
  return wrap;
}

// ---------------------------------------------------------------------------
// Math facts: one-minute rounds that favor slow or missed facts
// ---------------------------------------------------------------------------
function factPool(mode) {
  const pool = [];
  for (let a = 0; a <= 12; a++) for (let b = 0; b <= 12; b++) {
    if (mode !== 'div') pool.push({k: a + '×' + b, q: a + ' × ' + b, ans: a * b});
    if (mode !== 'mul' && b > 0) pool.push({k: a * b + '÷' + b, q: a * b + ' ÷ ' + b, ans: a});
  }
  return pool;
}
function pickFact(pool, stats, last) {
  const weight = f => { const s = stats[f.k]; if (!s) return 3; return 1 + s.w * 3 + (s.ms > 3000 ? 2 : 0) + (s.r < 3 ? 1 : 0); };
  const total = pool.reduce((a, f) => a + (f.k === last ? 0 : weight(f)), 0);
  let r = Math.random() * total;
  for (const f of pool) { if (f.k === last) continue; r -= weight(f); if (r <= 0) return f; }
  return pool[0];
}
function renderFacts() {
  const host = $('facts'); host.replaceChildren();
  const F = read('facts', {});
  F.stats ||= {}; F.rounds ||= [];
  host.append(el('h2', 'Math facts'), el('p', 'Answer as many as you can in one minute. Facts you miss or answer slowly come up more often.'));
  const row = el('div', null, 'row');
  const modeLab = el('label', 'Facts '); const mode = el('select'); mode.id = 'factMode';
  [['mul', 'Multiplication'], ['div', 'Division'], ['mix', 'Both']].forEach(([v, t]) => mode.add(new Option(t, v)));
  mode.value = F.mode || 'mul'; modeLab.htmlFor = 'factMode';
  const timedLab = el('label'); const timed = el('input'); timed.type = 'checkbox'; timed.checked = F.untimed !== true; timedLab.append(timed, document.createTextNode(' One-minute timer'));
  row.append(modeLab, mode, timedLab);
  const best = F.rounds.length ? Math.max(...F.rounds.map(r => r.correct)) : 0;
  host.append(row, el('p', F.rounds.length ? 'Best round: ' + best + ' correct. Rounds played: ' + F.rounds.length + '.' : 'No rounds yet.', 'muted'));
  const weak = Object.entries(F.stats).filter(([, s]) => s.w || s.ms > 3000).sort((a, b) => (b[1].w - a[1].w) || (b[1].ms - a[1].ms)).slice(0, 8);
  if (weak.length) host.append(el('p', 'Facts to work on: ' + weak.map(([k]) => k.replace('×', ' × ').replace('÷', ' ÷ ')).join(', ')));
  host.append(button('Start a round', () => {
    F.mode = mode.value; F.untimed = !timed.checked; write('facts', F);
    playFacts(host, F);
  }));
}
function playFacts(host, F) {
  const pool = factPool(F.mode), limit = F.untimed ? 0 : 60, startAt = performance.now();
  let correct = 0, total = 0, last = null, fact, shownAt, timer;
  host.replaceChildren();
  const clock = el('p', limit ? '60 seconds' : 'Untimed · answer 20 facts', 'muted'); clock.setAttribute('aria-live', 'off');
  const q = el('p', '', 'big-q'); q.id = 'factQ';
  const input = el('input', null, 'answer-box'); input.inputMode = 'numeric'; input.autocomplete = 'off'; input.setAttribute('aria-labelledby', 'factQ');
  const msg = el('p', '', 'feedback'); msg.setAttribute('role', 'status');
  const score = el('p', 'Correct: 0');
  const row = el('div', null, 'row'); row.style.justifyContent = 'center'; row.append(input, button('Enter', submit));
  host.append(clock, q, row, msg, score, button('Stop', finish, 'secondary'));
  function next() { fact = pickFact(pool, F.stats, last); last = fact.k; q.textContent = fact.q + ' ='; input.value = ''; shownAt = performance.now(); input.focus(); }
  function submit() {
    if (!input.value.trim()) return;
    const ok = Number(input.value) === fact.ans, ms = performance.now() - shownAt;
    const s = F.stats[fact.k] ||= {r: 0, w: 0, ms: 0};
    if (ok) { s.r++; correct++; s.ms = s.ms ? Math.round(s.ms * .6 + ms * .4) : Math.round(ms); msg.className = 'feedback ok'; msg.textContent = '✓'; }
    else { s.w++; msg.className = 'feedback no'; msg.textContent = fact.q + ' = ' + fact.ans; }
    if (ok && s.w && s.r % 3 === 0) s.w--; // missed facts fade back once answered right three times
    total++; score.textContent = 'Correct: ' + correct + ' of ' + total;
    if (!limit && total >= 20) { finish(); return; }
    next();
  }
  input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } };
  function finish() {
    clearInterval(timer);
    const secs = Math.round((performance.now() - startAt) / 1000);
    if (total) { F.rounds.push({date: today(), correct, total, secs, mode: F.mode}); F.rounds = F.rounds.slice(-200); }
    write('facts', F);
    host.replaceChildren(el('h2', correct + ' correct out of ' + total), el('p', 'Time: ' + secs + ' seconds.'), button('Play again', () => playFacts(host, F)), button('Back', renderFacts, 'secondary'));
    host.querySelector('h2').tabIndex = -1; host.querySelector('h2').focus();
  }
  if (limit) timer = setInterval(() => { const left = limit - Math.floor((performance.now() - startAt) / 1000); clock.textContent = Math.max(0, left) + ' seconds'; if (left <= 0) finish(); }, 250);
  next();
}

// ---------------------------------------------------------------------------
// Spelling: study, then a self-checking test each week
// ---------------------------------------------------------------------------
function renderSpelling(week) {
  const host = $('spelling'); host.replaceChildren();
  const S = read('spelling', {}); S.weeks ||= {};
  const current = Math.min(36, Math.ceil(schoolDay / 5));
  week ||= current;
  const list = spellingLists[week - 1];
  const sel = el('select'); sel.id = 'spellWeek';
  spellingLists.forEach((l, i) => sel.add(new Option('Week ' + (i + 1) + ' · ' + l.pattern + (S.weeks[i + 1] ? ' · best ' + S.weeks[i + 1].best + '/10' : ''), String(i + 1))));
  sel.value = String(week); sel.onchange = () => renderSpelling(+sel.value);
  const lab = el('label', 'Week '); lab.htmlFor = 'spellWeek';
  host.append(el('h2', 'Spelling'), el('div', null, 'row'));
  host.lastChild.append(lab, sel);
  host.append(el('h3', list.pattern), el('p', list.tip));
  const voice = 'speechSynthesis' in window;
  const ul = el('ul');
  for (const w of list.words) { const li = el('li', w + ' '); if (voice) li.append(button('Hear it', () => speak(w), 'small secondary')); ul.append(li); }
  const study = el('details', null, 'card'); study.append(el('summary', 'Study the list'), el('p', 'Look at each word, say it, cover it, write it, then check.'), ul);
  host.append(study);
  const rec = S.weeks[week];
  if (rec) host.append(el('p', 'Best score: ' + rec.best + ' of 10 after ' + rec.tries + (rec.tries === 1 ? ' try' : ' tries') + '.' + (rec.missed?.length ? ' Last time you missed: ' + rec.missed.join(', ') + '.' : ''), 'muted'));
  host.append(el('p', voice ? 'In the test, listen to each word and type it. Press “Hear it again” as often as you like.' : 'This browser cannot read words aloud, so each word appears for three seconds. Then type it from memory.'));
  host.append(button('Start the test', () => spellTest(host, week, voice)));
}
function spellTest(host, week, voice) {
  const words = shuffle(spellingLists[week - 1].words);
  const answers = [];
  let i = 0;
  function show() {
    host.replaceChildren();
    if (i >= words.length) return done();
    const w = words[i];
    const card = el('div', null, 'card');
    const id = 'sp' + i;
    const label = el('label', 'Word ' + (i + 1) + ' of 10'); label.htmlFor = id;
    const input = el('input'); input.id = id; input.autocomplete = 'off'; input.setAttribute('autocapitalize', 'off'); input.spellcheck = false;
    const flash = el('p', '', 'big-q');
    const row = el('div', null, 'row');
    const go = button(i + 1 < words.length ? 'Next word' : 'Finish', () => { answers.push(input.value.trim()); i++; show(); });
    input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go.click(); } };
    if (voice) row.append(button('Hear it again', () => speak(w), 'secondary'));
    row.append(go);
    card.append(label, flash, input, row);
    host.append(card);
    if (voice) { speak(w); input.focus(); }
    else { flash.textContent = w; input.disabled = true; setTimeout(() => { flash.textContent = '· · ·'; input.disabled = false; input.focus(); }, 3000); }
  }
  function done() {
    const S = read('spelling', {}); S.weeks ||= {};
    const missed = words.filter((w, k) => answers[k].toLowerCase() !== w.toLowerCase());
    const score = 10 - missed.length;
    const r = S.weeks[week] || {best: 0, tries: 0, total: 10};
    S.weeks[week] = {best: Math.max(r.best, score), tries: r.tries + 1, total: 10, missed, last: today()};
    write('spelling', S);
    host.replaceChildren(el('h2', score + ' of 10 spelled correctly'));
    const tbl = el('table'); const head = el('tr'); ['Word', 'You wrote', ''].forEach(t => { const th = el('th', t); th.scope = 'col'; head.append(th); }); tbl.append(head);
    words.forEach((w, k) => { const ok = answers[k].toLowerCase() === w.toLowerCase(); const tr = el('tr'); tr.append(el('td', w), el('td', answers[k] || '(blank)'), el('td', ok ? '✓' : '✗', ok ? 'ok' : 'no')); tbl.append(tr); });
    host.append(tbl, el('p', missed.length ? 'Write each missed word three times, then try the test again.' : 'Perfect! Try next week’s list or a review week.'), button('Back to spelling', () => renderSpelling(week)));
    host.querySelector('h2').tabIndex = -1; host.querySelector('h2').focus();
  }
  show();
}

// ---------------------------------------------------------------------------
// Earlier skills: fourth-grade review units
// ---------------------------------------------------------------------------
function recommended(P) {
  const missed = new Set([
    ...Object.entries(P.placement?.results || {}).filter(([, v]) => !v).map(([d]) => +d),
    ...Object.entries(P.skills).filter(([, s]) => s.box <= 1 && s.wrong >= 2).map(([d]) => +d)
  ]);
  return new Set(units.filter(u => u.before.some(d => missed.has(d))).map(u => u.id));
}
let stopReview;
window.addEventListener('pagehide', () => stopReview?.());
function renderReview() {
  stopReview?.();
  const host = $('review'); host.replaceChildren();
  const P = loadPractice(), R = P.review4 || {}, rec = recommended(P);
  host.append(el('h2', 'Earlier skills'), el('p', 'Fifth grade builds on these fourth-grade skills. If a fifth-grade lesson feels hard, review the skill underneath it first. A unit is mastered at 7 of 8 correct.'));
  const grid = el('div', null, 'cards');
  for (const u of units) {
    const c = el('article', null, 'card'), r = R[u.id];
    const h = el('h3', u.title);
    c.append(h, el('p', 'Standard ' + u.std, 'muted'));
    const tags = el('p');
    if (r?.best >= 7) tags.append(el('span', 'Mastered', 'pill'));
    else if (rec.has(u.id)) tags.append(el('span', 'Suggested for you', 'pill warn'));
    if (r) tags.append(document.createTextNode(' Best: ' + r.best + '/8'));
    if (tags.childNodes.length) c.append(tags);
    c.append(button('Open', () => openUnit(u.id), 'small'));
    grid.append(c);
  }
  host.append(grid);
}
function openUnit(id) {
  stopReview?.();
  const host = $('review'), u = units.find(x => x.id === id);
  host.replaceChildren(button('← All earlier skills', renderReview, 'secondary small'));
  const h = el('h2', u.title); h.tabIndex = -1;
  host.append(h, el('p', 'Fourth-grade standard ' + u.std, 'muted'), el('p', u.explain));
  const ex = el('div', null, 'card'); ex.append(el('h3', 'Worked example'));
  const ol = el('ol'); u.example.forEach(t => ol.append(el('li', t))); ex.append(ol);
  host.append(ex);
  stopReview = lessonVoice(host, {title: u.title, intro: u.explain, example: u.example.join(' ')});
  const row = el('div', null, 'row');
  row.append(button('Show me: ' + lessons[u.lesson].title, () => teach(u.lesson), 'secondary'),
    button('Practice 8 problems', () => {
      stopReview?.();
      const seed = Math.floor(Math.random() * 100000);
      const set = Array.from({length: 8}, (_, k) => ({...u.gen(seed + k * 7), label: u.title, lesson: u.lesson}));
      runner(host, set, {title: u.title, feedback: true, onDone: (results, right) => {
        const P = loadPractice(); P.review4 ||= {};
        const old = P.review4[u.id] || {best: 0, tries: 0};
        P.review4[u.id] = {best: Math.max(old.best, right), tries: old.tries + 1, last: today()};
        P.log.push({date: today(), right, total: results.length, review: u.id}); P.log = P.log.slice(-400);
        write('practice', P);
        host.replaceChildren(el('h2', right + ' of 8 correct'), el('p', right >= 7 ? 'Mastered! You are ready for the fifth-grade lessons that use this skill.' : 'Keep going. Watch “Show me,” then try another set.'),
          button('Try another set', () => openUnit(u.id)), button('All earlier skills', renderReview, 'secondary'));
        host.querySelector('h2').tabIndex = -1; host.querySelector('h2').focus();
      }});
    }));
  host.append(row);
  const days = u.before.slice(0, 6);
  if (days.length) { const p = el('p', 'Fifth-grade lessons that build on this: ', 'muted'); days.forEach((d, k) => { const a = el('a', mathSkillTitle(d)); a.href = 'math-book.html?day=' + d; p.append(a, document.createTextNode(k < days.length - 1 ? ' · ' : '')); }); host.append(p); }
  h.focus();
}


// One skill at a time, opened from My year (practice.html?skill=DAY).
const skillSet = 5;
function renderSkill(day) {
  const host = $('daily');
  const title = mathSkillTitle(day);
  const set = [];
  for (let k = 0; k < skillSet; k++) { const p = problemFor(day, set.at(-1)?.q); if (p) set.push(p); }
  const back = el('a', 'Back to My year'); back.href = 'year.html#skills';
  if (!set.length) {
    host.replaceChildren(el('h2', title), el('p', 'This lesson is a mixed check, so it has no practice problems of its own. Today’s practice covers its skills.'), back);
    return;
  }
  runner(host, set, {
    title: 'Skill practice', feedback: true,
    onAnswer: (p, ok) => { const Q = loadPractice(); grade(Q, p.day, ok); write('practice', Q); },
    onDone: (results, right) => {
      const Q = loadPractice(), box = Q.skills[day]?.box || 1;
      Q.log.push({date: today(), right, total: results.length, skill: day}); Q.log = Q.log.slice(-400);
      write('practice', Q);
      const word = box >= 4 ? 'Mastered. It comes back in a while to stay fresh.' : right === results.length ? 'All right! One or two more good days and this skill is mastered.' : 'This skill comes back tomorrow. Watch Show me if you want a picture first.';
      host.replaceChildren(el('h2', right + ' of ' + results.length + ' correct'), el('p', title), el('p', word));
      const row = el('div', null, 'row');
      row.append(button('Practice this skill again', () => renderSkill(day)), back);
      host.append(row);
      host.querySelector('h2').tabIndex = -1; host.querySelector('h2').focus();
    }
  });
}


// Grammar review for one weekly topic (practice.html?grammar=WEEK): pick the sentence that follows the rule.
// Uses the same review boxes as math, kept under P.grammar.
async function renderGrammar(week) {
  const host = $('daily');
  host.replaceChildren(el('p', 'Loading grammar…'));
  const {grammarYear} = await import('./grammar-year.js');
  const topic = grammarYear[week - 1], back = el('a', 'Back to My year'); back.href = 'year.html#skills';
  const items = shuffle(topic.days.filter(d => d.right && d.other)).slice(0, 5);
  let i = 0, right = 0;
  function finish() {
    const Q = loadPractice(), g = (Q.grammar ||= {})[week] ||= {box: 1, due: today(), right: 0, wrong: 0};
    const ok = right >= items.length - 1;
    if (ok) { g.right++; g.box = Math.min(5, g.box + 1); } else { g.wrong++; g.box = 1; }
    g.due = addDays(today(), intervals[g.box]); g.last = today();
    Q.log.push({date: today(), right, total: items.length, grammar: week}); Q.log = Q.log.slice(-400);
    write('practice', Q);
    const word = g.box >= 4 ? 'Mastered. It comes back in a while to stay fresh.' : ok ? 'Nice work. A few more good days and this topic is mastered.' : 'This topic comes back tomorrow. Read the rule again first.';
    host.replaceChildren(el('h2', right + ' of ' + items.length + ' correct'), el('p', topic.title), el('p', word));
    const row = el('div', null, 'row'); row.append(button('Practice this topic again', () => renderGrammar(week)), back); host.append(row);
    host.querySelector('h2').tabIndex = -1; host.querySelector('h2').focus();
  }
  function show() {
    if (i >= items.length) { finish(); return; }
    const it = items[i], card = el('div', null, 'card');
    const meter = el('div', null, 'meter'); const bar = el('span'); bar.style.width = (100 * i / items.length) + '%'; meter.append(bar);
    meter.setAttribute('role', 'progressbar'); meter.setAttribute('aria-label', 'Progress through this set'); meter.setAttribute('aria-valuemin', '0'); meter.setAttribute('aria-valuemax', String(items.length)); meter.setAttribute('aria-valuenow', String(i));
    const msg = el('p', '', 'feedback'); msg.setAttribute('role', 'status');
    const choices = el('div', null, 'choices'), next = button(i + 1 < items.length ? 'Next' : 'See results', () => { i++; show(); });
    next.hidden = true;
    for (const text of shuffle([it.right, it.other])) {
      const b = button(text, () => {
        const ok = text === it.right; if (ok) right++;
        for (const c of choices.children) { c.disabled = true; if (c.textContent === it.right) c.classList.add('right'); }
        if (!ok) b.classList.add('wrong');
        msg.className = 'feedback ' + (ok ? 'ok' : 'no');
        msg.textContent = (ok ? '✓ Correct. ' : 'Not quite. ') + (it.why || '');
        next.hidden = false; next.focus();
      }, 'choice');
      choices.append(b);
    }
    card.append(el('p', 'Grammar review · ' + (i + 1) + ' of ' + items.length, 'muted'), el('p', topic.title, 'pill'),
      el('p', it.q, 'choice-q'), choices, msg, next);
    host.replaceChildren(meter, card);
    choices.firstChild.focus();
  }
  if (!items.length) { host.replaceChildren(el('h2', topic.title), el('p', 'This topic has no review questions yet.'), back); return; }
  host.replaceChildren(el('h2', 'Grammar: ' + topic.title), el('p', topic.rule), button('Start 5 questions', show));
  host.querySelector('h2').tabIndex = -1;
}

const renderers = {daily: renderDaily, placement: renderPlacement, review: renderReview, facts: renderFacts, spelling: () => renderSpelling()};
const showTab = tabs(id => { stopReview?.(); renderers[id](); });
{
  const skill = Number(new URLSearchParams(location.search).get('skill'));
  if (Number.isInteger(skill) && skill >= 1 && skill <= 180) { if ($('daily').hidden) showTab('daily'); renderSkill(skill); }
  const topic = Number(new URLSearchParams(location.search).get('grammar'));
  if (Number.isInteger(topic) && topic >= 1 && topic <= 36) { if ($('daily').hidden) showTab('daily'); renderGrammar(topic); }
}
