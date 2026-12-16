// Today: the week strip, the next lesson and the day's path.
import {firstName} from './profiles.js';
import {safariNotice} from './safari-keep.js';
import {streakInfo, goalKinds, readGoal, setGoal, checkGoal} from './rewards.js';
import {lessonSlots, el, read, readPaper} from './learn-store.js';
import {dayLabel, periods, clock} from './day-basics.js';
import {activity, currentDay, subjects, loadLessons, planComplete, markedKey} from './plan-data.js';
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
let shown = null;   // the day shown in the path; null = the current school day

const dayDone = day => lessonSlots.every(p => planComplete(readPaper(day, p.slot).paper, read(markedKey(day, p.slot), false)));
const statusWord = (e, isNext) => e.status === 'Revise my work' ? 'Revise' : e.done ? (e.status === 'Reviewed' ? 'Reviewed' : 'Done') : isNext ? 'Now' : e.paper ? 'Started' : '';

function week(current, selected) {
  const first = Math.floor((current - 1) / 5) * 5 + 1, host = $('week'), buttons = [];
  for (let d = first; d < first + 5 && d <= 180; d++) {
    const b = el('button'); b.type = 'button';
    b.setAttribute('aria-pressed', String(d === selected));
    const name = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][(d - 1) % 5], done = dayDone(d);
    b.append(el('span', name), el('b', String(d)), el('span', ', day ' + d + (done ? ', finished' : '') + (d === current ? ', today' : ''), 'mg-sr'));
    if (done) { const dot = el('span', null, 'dot'); dot.setAttribute('aria-hidden', 'true'); b.append(dot); }
    b.onclick = () => { shown = d === current ? null : d; render(); };
    buttons.push(b);
  }
  host.replaceChildren(...buttons);
}

function render() {
  const current = currentDay(), day = shown || Number(params.get('day')) || current;
  const entries = lessonSlots.map(p => activity(day, p));
  const today = day === current ? entries : lessonSlots.map(p => activity(current, p));
  const mark = read('bookmark', {});
  const next = today.find(e => e.status === 'Revise my work') || today.find(e => !e.done && mark?.day === current && mark.slot === e.period.slot) || today.find(e => !e.done);

  $('greeting').textContent = (new Date().getHours() < 12 ? 'Good morning, ' : 'Hello, ') + firstName() + '.';
  $('day').textContent = dayLabel(day) + ' · Day ' + day + (day !== current ? ' · not today' : '');
  const sk = streakInfo();
  $('streak').textContent = sk.current ? '🔥 ' + sk.current + '-day learning streak' + (sk.today ? '' : ' · learn today to keep it going') : '';
  week(current, day);

  const card = $('next'), go = $('launch');
  go.hidden = false;
  if (next) {
    const [label, color] = subjects[next.period.key];
    card.classList.remove('done'); card.style.setProperty('--ink', color);
    $('nextWhen').textContent = (next.status === 'Revise my work' ? 'Revise · ' : 'Up next · ') + label + ' · ' + clock(next.period.start);
    $('nextTitle').textContent = next.lesson.title;
    $('nextMeta').textContent = 'About ' + next.period.length + ' minutes' + (next.paper && !next.done ? ' · you already started' : '');
    go.textContent = next.status === 'Revise my work' ? 'Revise my work' : next.paper ? 'Keep going' : 'Start lesson';
    go.href = next.url;
  } else {
    card.classList.add('done'); card.style.removeProperty('--ink');
    $('nextWhen').textContent = 'All done';
    $('nextTitle').textContent = 'Today’s lessons are finished';
    $('nextMeta').textContent = 'Your work is in your class folder.';
    go.textContent = 'See my week'; go.href = 'my-week.html';
  }

  // The day's path, including breaks.
  const items = [];
  let n = 0;
  periods.forEach((p, i) => {
    if (p.key === 'closing') return;
    if (!p.book) {
      const li = el('li', null, 'break');
      li.append(el('span', clock(p.start) + ' · ' + p.label));
      items.push(li); return;
    }
    n++;
    const e = entries.find(x => x.period.slot === i), [label, color] = subjects[p.key];
    const isNext = day === current && next && e.period.slot === next.period.slot;
    const a = el('a', null, (e.done ? 'done' : '') + (isNext ? ' now' : '') + (e.status === 'Revise my work' ? ' revise' : ''));
    a.href = e.url; a.style.setProperty('--ink', color);
    const num = el('span', e.done ? '✓' : String(n), 'num'); num.setAttribute('aria-hidden', 'true');
    const text = el('span', null, 'text');
    text.append(el('small', clock(p.start) + ' · ' + label), el('strong', e.lesson.title));
    const word = statusWord(e, isNext);
    a.append(num, text);
    if (word) a.append(el('em', word));
    const li = el('li'); li.append(a); items.push(li);
  });
  $('courses').replaceChildren(...items);
  $('count').textContent = entries.filter(e => e.done).length + ' of ' + entries.length + ' done';
}

// Read the next lesson aloud with the device's voice.
const listen = $('listen');
if (!('speechSynthesis' in window)) listen.hidden = true;
listen.onclick = () => {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance($('nextWhen').textContent.replace(/·/g, ',') + '. ' + $('nextTitle').textContent + '. ' + $('nextMeta').textContent);
  u.rate = 0.95; speechSynthesis.speak(u);
};
window.addEventListener('pageshow', render);
render();
{ const tip = safariNotice($('main')); if (tip) document.querySelector('.hello')?.after(tip); }
loadLessons().then(render);

// ---- Streak and weekly goal ---------------------------------------------------------
function drawGoal(changing = false) {
  const body = $('goalBody'); body.replaceChildren();
  const g = checkGoal();
  if (!g || changing) {
    body.append(el('p', 'Pick one goal. You can change it any time this week.', 'goal-hint'));
    const form = el('div', null, 'goal-pick');
    for (const [kind, k] of Object.entries(goalKinds)) {
      const group = el('div', null, 'goal-kind'), label = el('span', k.label[0].toUpperCase() + k.label.slice(1));
      label.id = 'gk-' + kind; group.setAttribute('role', 'group'); group.setAttribute('aria-labelledby', label.id);
      group.append(label);
      for (const n of k.choices) {
        const b = el('button', String(n), 'goal-choice'); b.type = 'button';
        b.setAttribute('aria-label', n + ' ' + k.label);
        if (g && g.kind === kind && g.target === n) b.setAttribute('aria-pressed', 'true');
        b.onclick = () => { if (setGoal(kind, n)) { drawGoal(); $('goalStatus').textContent = 'Goal set: ' + n + ' ' + k.label + ' this week.'; } else $('goalStatus').textContent = 'The goal could not be saved on this device.'; };
        group.append(b);
      }
      form.append(group);
    }
    body.append(form);
    if (g) { const cancel = el('button', 'Keep my goal', 'goal-link'); cancel.type = 'button'; cancel.onclick = () => drawGoal(); body.append(cancel); }
    return;
  }
  const k = goalKinds[g.kind], pct = Math.min(100, Math.round(100 * g.now / g.target)), met = g.now >= g.target;
  const line = el('p', null, 'goal-line');
  line.append(el('strong', Math.min(g.now, g.target) + ' of ' + g.target), document.createTextNode(' ' + k.label));
  const bar = el('div', null, 'goal-bar'); bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', 'Goal progress');
  bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', String(g.target)); bar.setAttribute('aria-valuenow', String(Math.min(g.now, g.target)));
  const fill = el('span'); fill.style.width = pct + '%'; bar.append(fill);
  body.append(line, bar);
  if (met) body.append(el('p', '🎯 Goal reached! The Goal Getter badge is yours.', 'goal-met'));
  const change = el('button', 'Change goal', 'goal-link'); change.type = 'button'; change.onclick = () => drawGoal(true);
  body.append(change);
}
drawGoal();
window.addEventListener('pageshow', () => drawGoal());
