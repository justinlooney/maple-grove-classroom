// My year: 36 school weeks by quarter, real milestones, and badges.
import {lessonSlots, el, read, readPaper} from './learn-store.js';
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
  const {stars, chapters, earned} = collection();
  $('stars').textContent = stars + (stars === 1 ? ' gold star' : ' gold stars') + ' · earn one each day you finish a practice set';
  const shelf = $('stickers'); shelf.replaceChildren();
  for (const [id, s] of Object.entries(stickers)) {
    const li = el('li', null, earned[id] ? 'earned' : 'locked');
    const icon = el('span', s.icon, 'icon'); icon.setAttribute('aria-hidden', 'true');
    li.append(icon, el('strong', s.name), el('small', earned[id] ? 'Earned' : id === 'chapter' ? chapters + ' of 3 chapters' : s.goal));
    shelf.append(li);
  }
}
render();
addEventListener('pageshow', render);
