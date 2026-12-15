import {chapterCount} from './rewards.js';
import quizzes from './books/quizzes.js';
import glossary from './books/glossary.js';
import {nonfiction} from './nonfiction.js';
import {read, write, el, button, today, addDays, daysBetween, shuffle, tabs} from './learn-store.js';

const $ = id => document.getElementById(id);
const schoolDay = read('place', null)?.day || 1;
const week = Math.min(36, Math.ceil(schoolDay / 5));

const shelf = [
  {id: 'pollyanna', title: 'Pollyanna', author: 'Eleanor H. Porter', year: 1913, level: 'On grade level · a good first book',
   blurb: 'An orphaned girl comes to live with her stern aunt in a Vermont town and teaches everyone she meets her “glad game.”',
   note: 'Written in 1913. Pollyanna’s father was a minister, and church life is part of the story. Late in the book Pollyanna is hurt by a car and cannot walk for a while; the ending is hopeful.'},
  {id: 'secret-garden', title: 'The Secret Garden', author: 'Frances Hodgson Burnett', year: 1911, level: 'Fifth grade and up',
   blurb: 'A lonely, spoiled girl finds a locked garden on a Yorkshire estate, and with two new friends brings it back to life.',
   note: 'Written in 1911. Characters speak about people in India with words and attitudes that are hurtful. It is worth talking about how ideas have changed. Characters also use a strong Yorkshire dialect; reading those lines aloud helps.'},
  {id: 'wind-in-the-willows', title: 'The Wind in the Willows', author: 'Kenneth Grahame', year: 1908, level: 'Stretch book · use the word helper or read with a grown-up',
   blurb: 'Mole, Rat, Badger and the boastful Toad share adventures on the river bank, in the Wild Wood and at Toad Hall.',
   note: 'Written in 1908 with rich, old-fashioned vocabulary. Chapters are long; read them in two sittings. Tap an underlined word to see what it means.'},
  {id: 'black-beauty', title: 'Black Beauty', author: 'Anna Sewell', year: 1877, level: 'Fifth grade and up',
   blurb: 'A horse tells the story of his life, from a happy meadow to a London cab stand, and of the people who treat him well or badly.',
   note: 'Written in 1877 to argue for kinder treatment of animals. It includes scenes of cruelty to horses and the deaths of a horse and a cab driver.'},
  {id: 'treasure-island', title: 'Treasure Island', author: 'Robert Louis Stevenson', year: 1883, level: 'Stretch book · use the word helper or read with a grown-up',
   blurb: 'Young Jim Hawkins finds a pirate’s map and sails for buried treasure, with the charming and dangerous Long John Silver aboard.',
   note: 'Written in 1883. Pirates fight, drink rum and die in battle; there are a few dated descriptions of people. Tap an underlined sea word or old word to see what it means.'}
];
const classBooks = [
  {title: 'Alice’s Adventures in Wonderland', author: 'Lewis Carroll', href: 'workshop-book.html?subject=reading#index'},
  {title: 'The Wonderful Wizard of Oz', author: 'L. Frank Baum', href: 'workshop-book.html?subject=reading#index'}
];
const prompts = [
  'What do you predict will happen next? Point to a clue from this chapter.',
  'Which character changed the most in this chapter? Explain with a detail.',
  'Choose a word or phrase you liked. What picture does it put in your mind?',
  'How does the setting matter in this chapter?',
  'What problem does a character face, and how do they try to solve it?'
];

function load() { const R = read('reading', {}); R.books ||= {}; R.articles ||= {}; R.log ||= []; R.goal ||= 20; return R; }
function addLog(R, entry) { R.log.push({date: today(), ...entry}); R.log = R.log.slice(-1500); }

// ---------------------------------------------------------------------------
// Bookshelf and chapter reader
// ---------------------------------------------------------------------------
const cache = {};
async function book(id) {
  if (!cache[id]) { const res = await fetch('books/' + id + '.json'); if (!res.ok) throw Error('Book unavailable'); cache[id] = await res.json(); }
  return cache[id];
}
function renderShelf() {
  const host = $('shelf'); host.replaceChildren();
  const R = load();
  const grid = el('div', null, 'cards');
  for (const b of shelf) {
    const rec = R.books[b.id] || {chapters: {}};
    const done = Object.keys(rec.chapters || {}).length, total = quizzes[b.id].length;
    const c = el('article', null, 'card');
    c.append(el('h3', b.title), el('p', b.author + ' · ' + b.year, 'muted'), el('p', b.blurb));
    const meter = el('div', null, 'meter'); const bar = el('span'); bar.style.width = (100 * done / total) + '%'; meter.append(bar);
    meter.setAttribute('role', 'img'); meter.setAttribute('aria-label', done + ' of ' + total + ' chapters finished');
    c.append(meter, el('p', done + ' of ' + total + ' chapters finished', 'muted'));
    const note = el('details'); note.append(el('summary', 'Note for parents'), el('p', b.note)); c.append(note);
    c.append(button(done ? 'Continue reading' : 'Start reading', () => openBook(b.id)));
    grid.append(c);
  }
  host.append(el('h2', 'Books to read on your own'), grid, el('h2', 'Books from Reading class'));
  const ul = el('ul');
  for (const b of classBooks) { const li = el('li'); const a = el('a', b.title); a.href = b.href; li.append(a, document.createTextNode(' · ' + b.author + '. Read these with the daily literature lessons.')); ul.append(li); }
  host.append(ul, el('p', 'All of these books were published long ago and are free for anyone to read.', 'muted'));
}
async function openBook(id, chapter) {
  const host = $('shelf'); host.replaceChildren(el('p', 'Opening the book…'));
  let b;
  try { b = await book(id); } catch { host.replaceChildren(el('p', 'This book could not be opened. Check your connection and try again.'), button('Back to the bookshelf', renderShelf)); return; }
  const R = load(); const rec = R.books[id] ||= {chapters: {}};
  const meta = shelf.find(s => s.id === id);
  if (chapter === undefined) {
    host.replaceChildren(button('← Bookshelf', renderShelf, 'secondary small'), el('h2', meta.title), el('p', meta.author + ' · ' + meta.year, 'muted'));
    const ol = el('ol');
    b.chapters.forEach((c, i) => {
      const li = el('li'); const a = el('a', c.title); a.href = '#shelf'; a.onclick = e => { e.preventDefault(); openBook(id, i); };
      li.append(a);
      const r = rec.chapters[i + 1];
      if (r) li.append(document.createTextNode(' · quiz ' + r.score + '/' + r.total));
      ol.append(li);
    });
    const next = Math.min(b.chapters.length - 1, Object.keys(rec.chapters).length ? Math.max(...Object.keys(rec.chapters).map(Number)) : 0);
    host.append(button((Object.keys(rec.chapters).length ? 'Continue with chapter ' : 'Begin chapter ') + (next + 1), () => openBook(id, next)), el('h3', 'Chapters'), ol);
    return;
  }
  const c = b.chapters[chapter];
  rec.at = chapter + 1; write('reading', R);
  const words = c.paragraphs.join(' ').split(/\s+/).length;
  host.replaceChildren(button('← Chapters', () => openBook(id), 'secondary small'));
  const h = el('h2', 'Chapter ' + (chapter + 1) + ' · ' + c.title); h.tabIndex = -1;
  host.append(h, el('p', meta.title + ' · about ' + Math.max(5, Math.round(words / 150 / 5) * 5) + ' minutes of reading', 'muted'));
  const text = el('div', null, 'passage');
  const gloss = glossary[id]?.[chapter] || [];
  if (gloss.length) {
    const box = el('details', null, 'words-to-know'), dl = el('dl');
    box.append(el('summary', 'Words to know in this chapter (' + gloss.length + ')'));
    for (const [w, d] of gloss) dl.append(el('dt', w), el('dd', d));
    box.append(dl, el('p', 'Underlined words in the chapter show their meaning when you tap them.', 'muted'));
    host.append(box);
  }
  const used = new Set();
  for (const p of c.paragraphs) text.append(glossed(p, gloss, used));
  host.append(text);
  const quizHost = el('div');
  host.append(quizHost, quizCard(id, chapter, quizHost, words));
  h.focus(); window.scrollTo(0, 0);
}
// Underline the first appearance of each word-helper word; tapping shows its meaning in place.
function glossed(paragraph, gloss, used) {
  const node = el('p');
  const waiting = gloss.filter(([w]) => !used.has(w));
  if (!waiting.length) { node.textContent = paragraph; return node; }
  const pattern = new RegExp('(?<![A-Za-z])(' + waiting.map(([w]) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-z])', 'i');
  let rest = paragraph;
  for (let m = pattern.exec(rest); m; m = pattern.exec(rest)) {
    const entry = gloss.find(([w]) => w.toLowerCase() === m[1].toLowerCase());
    if (!entry || used.has(entry[0])) { node.append(rest.slice(0, m.index + m[1].length)); rest = rest.slice(m.index + m[1].length); continue; }
    used.add(entry[0]);
    node.append(rest.slice(0, m.index));
    const b = el('button', m[1], 'gloss'); b.type = 'button'; b.setAttribute('aria-expanded', 'false');
    const def = el('span', entry[1], 'gloss-def'); def.hidden = true;
    b.onclick = () => { def.hidden = !def.hidden; b.setAttribute('aria-expanded', String(!def.hidden)); };
    node.append(b, def);
    rest = rest.slice(m.index + m[1].length);
  }
  node.append(rest);
  return node;
}
function choiceGroup(name, question, choices) {
  const fs = el('fieldset', null, 'q');
  fs.append(el('legend', question));
  choices.forEach((ch, k) => {
    const lab = el('label', null, 'choice'); const r = el('input'); r.type = 'radio'; r.name = name; r.value = ch; r.id = name + '-' + k;
    lab.htmlFor = r.id; lab.append(r, document.createTextNode(ch)); fs.append(lab);
  });
  return fs;
}
function quizCard(id, chapter, host, words) {
  const qs = quizzes[id][chapter];
  const card = el('section', null, 'card');
  card.append(el('h3', 'Chapter quiz'), el('p', 'Answer from what you read. You may look back at the chapter.'));
  const groups = qs.map((q, k) => {
    const g = choiceGroup('c' + chapter + 'q' + k, (k + 1) + '. ' + q[0], shuffle(q.slice(1, 5), ((chapter * 7 + k + 1) % 97) / 97));
    const fb = el('p', '', 'feedback'); g.append(fb); card.append(g); return {g, fb, q};
  });
  const thinkId = 'think' + chapter;
  const tl = el('label', prompts[chapter % prompts.length] + ' (optional)'); tl.htmlFor = thinkId;
  const think = el('textarea'); think.id = thinkId; think.rows = 3;
  const ml = el('label', 'Minutes you spent reading this chapter '); const mins = el('input'); mins.type = 'number'; mins.min = '0'; mins.max = '240'; mins.id = 'mins' + chapter; ml.htmlFor = mins.id;
  mins.value = String(Math.max(5, Math.round(words / 150 / 5) * 5)); mins.style.width = '6em';
  const status = el('p', '', 'feedback'); status.setAttribute('role', 'status');
  const R0 = load(); const prev = R0.books[id]?.chapters?.[chapter + 1];
  if (prev?.think) think.value = prev.think;
  card.append(tl, think, el('div', null, 'row'), status);
  card.lastChild.previousSibling.append(ml, mins);
  card.append(button('Check my answers', () => {
    let right = 0, missing = false;
    for (const {g, fb, q} of groups) {
      const pick = g.querySelector('input:checked');
      if (!pick) { missing = true; fb.className = 'feedback no'; fb.textContent = 'Choose an answer.'; continue; }
      const ok = pick.value === q[1];
      if (ok) right++;
      fb.className = 'feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = ok ? '✓ Correct.' : 'Not quite. Look back in the chapter for the words “' + q[5] + '”.';
    }
    if (missing) { status.textContent = 'Answer every question first.'; return; }
    const R = load(); const rec = R.books[id] ||= {chapters: {}};
    const first = !rec.chapters[chapter + 1];
    rec.chapters[chapter + 1] = {score: right, total: qs.length, when: today(), think: think.value.trim() || undefined};
    if (first && +mins.value > 0) addLog(R, {title: shelf.find(s => s.id === id).title + ', chapter ' + (chapter + 1), minutes: Math.min(240, +mins.value)});
    if (!write('reading', R)) { status.textContent = 'Quiz checked. Your score could not be saved.'; return; }
    status.className = 'feedback ' + (right === qs.length ? 'ok' : '');
    status.textContent = right + ' of ' + qs.length + ' correct.' + (first ? ' Added to your reading log.' : ' Your score is updated.');
    if (first && chapterCount(R.books) === 3) status.append(' 📚 You earned Chapter Explorer!');
  }));
  const b = cache[id];
  if (b && chapter + 1 < b.chapters.length) card.append(button('Next chapter →', () => openBook(id, chapter + 1), 'secondary'));
  return card;
}

// ---------------------------------------------------------------------------
// Weekly nonfiction article
// ---------------------------------------------------------------------------
function renderArticle(w = week) {
  const host = $('article'); host.replaceChildren();
  const R = load();
  const a = nonfiction[w - 1];
  const sel = el('select'); sel.id = 'articleWeek';
  nonfiction.forEach((x, i) => sel.add(new Option('Week ' + (i + 1) + ' · ' + x.title + (R.articles[i + 1]?.done ? ' ✓' : ''), String(i + 1))));
  sel.value = String(w); sel.onchange = () => renderArticle(+sel.value);
  const lab = el('label', 'Article '); lab.htmlFor = 'articleWeek';
  const row = el('div', null, 'row'); row.append(lab, sel);
  host.append(row, el('p', a.topic, 'pill'), el('h2', a.title));
  const text = el('div', null, 'passage'); a.text.forEach(p => text.append(el('p', p))); host.append(text);
  const saved = R.articles[w] || {};
  const card = el('section', null, 'card');
  card.append(el('h3', 'Questions'));
  const groups = a.mc.map((q, k) => {
    const g = choiceGroup('a' + w + 'q' + k, (k + 1) + '. ' + q[0], shuffle(q.slice(1), ((w * 5 + k + 1) % 89) / 89));
    if (saved.answers?.[k]) g.querySelector('input[value="' + CSS.escape(saved.answers[k]) + '"]')?.click();
    const fb = el('p', '', 'feedback'); g.append(fb); card.append(g); return {g, fb, q};
  });
  const wid = 'write' + w;
  const wl = el('label', '3. ' + a.write[0]); wl.htmlFor = wid;
  const ta = el('textarea'); ta.id = wid; ta.rows = 4; ta.value = saved.written || '';
  const model = el('p', '', 'muted'); model.hidden = true; model.textContent = 'A strong answer might say: ' + a.write[1];
  const status = el('p', '', 'feedback'); status.setAttribute('role', 'status');
  card.append(wl, ta, model, status, button('Check my answers', () => {
    let right = 0; const answers = {};
    for (const [k, {g, fb, q}] of groups.entries()) {
      const pick = g.querySelector('input:checked');
      if (!pick) { fb.className = 'feedback no'; fb.textContent = 'Choose an answer.'; status.textContent = 'Answer every question first.'; return; }
      answers[k] = pick.value; const ok = pick.value === q[1]; if (ok) right++;
      fb.className = 'feedback ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? '✓ Correct.' : 'Not quite. Reread the article and try again.';
    }
    if (ta.value.trim().split(/\s+/).length < 8) { status.textContent = 'Write at least one full sentence for question 3, using a detail from the article.'; ta.focus(); return; }
    model.hidden = false;
    const R2 = load(); const first = !R2.articles[w]?.done;
    R2.articles[w] = {answers, written: ta.value.trim(), score: right, total: a.mc.length, done: true, when: today()};
    if (first) addLog(R2, {title: 'Article: ' + a.title, minutes: 10});
    write('reading', R2);
    status.className = 'feedback'; status.textContent = right + ' of ' + a.mc.length + ' correct. Compare your written answer with the example above.' + (first ? ' Added to your reading log.' : '');
  }));
  host.append(card);
}

// ---------------------------------------------------------------------------
// Reading log
// ---------------------------------------------------------------------------
function renderLog() {
  const host = $('log'); host.replaceChildren();
  const R = load();
  const days = Array.from({length: 7}, (_, i) => addDays(today(), i - 6));
  const perDay = days.map(d => R.log.filter(e => e.date === d).reduce((a, e) => a + (+e.minutes || 0), 0));
  const total = perDay.reduce((a, b) => a + b, 0);
  host.append(el('h2', 'This week: ' + total + ' minutes'), el('p', 'Goal: ' + R.goal + ' minutes a day, or ' + R.goal * 7 + ' a week.', 'muted'));
  const tbl = el('table'); const hr = el('tr'); ['Day', 'Minutes', 'Toward goal'].forEach(t => { const th = el('th', t); th.scope = 'col'; hr.append(th); }); tbl.append(hr);
  days.forEach((d, i) => {
    const tr = el('tr'); const th = el('th', new Date(d + 'T12:00:00Z').toLocaleDateString(undefined, {weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC'})); th.scope = 'row';
    const m = el('div', null, 'meter'); const s = el('span'); s.style.width = Math.min(100, 100 * perDay[i] / R.goal) + '%'; m.append(s); m.setAttribute('aria-hidden', 'true');
    const td = el('td'); td.append(m);
    tr.append(th, el('td', String(perDay[i])), td); tbl.append(tr);
  });
  host.append(tbl);
  const form = el('form', null, 'card');
  form.append(el('h3', 'Add reading'));
  const field = (label, input) => { const l = el('label', label); l.htmlFor = input.id; const d = el('div', null, 'q'); d.append(l, input); return d; };
  const t = el('input'); t.id = 'logTitle'; t.required = true; t.placeholder = 'Book, magazine or article'; t.style.width = '100%';
  const m = el('input'); m.id = 'logMin'; m.type = 'number'; m.min = '1'; m.max = '240'; m.required = true; m.style.width = '6em';
  const d = el('input'); d.id = 'logDate'; d.type = 'date'; d.value = today(); d.max = today();
  const note = el('input'); note.id = 'logNote'; note.placeholder = 'Optional: one thing you noticed'; note.style.width = '100%';
  form.append(field('What did you read?', t), field('Minutes', m), field('Date', d), field('Note', note), button('Add to log', null));
  form.lastChild.type = 'submit';
  const msg = el('p', '', 'feedback'); msg.setAttribute('role', 'status'); form.append(msg);
  form.onsubmit = e => {
    e.preventDefault();
    const R2 = load(); R2.log.push({date: d.value || today(), title: t.value.trim(), minutes: Math.min(240, +m.value), note: note.value.trim() || undefined});
    write('reading', R2); renderLog(); $('log').querySelector('h2').focus?.();
  };
  host.append(form);
  const goalSel = el('select'); goalSel.id = 'goal'; [10, 15, 20, 30, 45].forEach(g => goalSel.add(new Option(g + ' minutes a day', String(g)))); goalSel.value = String(R.goal);
  goalSel.onchange = () => { const R2 = load(); R2.goal = +goalSel.value; write('reading', R2); renderLog(); };
  const gl = el('label', 'Daily goal '); gl.htmlFor = 'goal';
  const gr = el('div', null, 'row'); gr.append(gl, goalSel); host.append(gr);
  const recent = [...R.log].reverse().slice(0, 30);
  if (recent.length) {
    const ul = el('ul');
    for (const e of recent) ul.append(el('li', e.date + ' · ' + e.title + ' · ' + e.minutes + ' min' + (e.note ? ' · ' + e.note : '')));
    host.append(el('h3', 'Recent reading'), ul);
  }
}

const renderers = {shelf: renderShelf, article: () => renderArticle(), log: renderLog};
tabs(id => renderers[id]());
