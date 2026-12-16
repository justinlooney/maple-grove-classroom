import {read, write, readPaper, lessonSlots, today, addDays} from './learn-store.js';

export const stickers = {
  editor: {name: 'Sharp Editor', icon: '✏️', goal: 'Revise a composition after feedback and have your revision approved.'},
  chapter: {name: 'Chapter Explorer', icon: '📚', goal: 'Finish three different chapter quizzes.'},
  flight: {name: 'Flight Crew', icon: '🛩️', goal: 'Launch your first glider in the science lab or pilot a flight program to its destination.'},
  streak3: {name: 'Three in a Row', icon: '🔥', goal: 'Learn three days in a row.', go: ['Practice today', 'practice.html']},
  streak7: {name: 'Week-Long Streak', icon: '🌟', goal: 'Learn seven days in a row.', go: ['Practice today', 'practice.html']},
  streak21: {name: 'Steady Learner', icon: '🏔️', goal: 'Learn 21 days in a row.', go: ['Practice today', 'practice.html']},
  firstWeek: {name: 'First Week Done', icon: '🗓️', goal: 'Hand in every lesson of week 1.', go: ['Open Today', 'desk.html']},
  quarter: {name: 'Quarter One', icon: '🍂', goal: 'Finish 45 school days.', go: ['Open Today', 'desk.html']},
  halfway: {name: 'Halfway There', icon: '⛰️', goal: 'Finish 90 school days.', go: ['Open Today', 'desk.html']},
  graduate: {name: 'Fifth-Grade Graduate', icon: '🎓', goal: 'Finish all 180 school days.', go: ['Open Today', 'desk.html']},
  skills10: {name: 'Skill Builder', icon: '🧱', goal: 'Master 10 math skills.', go: ['See my skills', 'year.html#skills']},
  skills50: {name: 'Math Mountaineer', icon: '🧗', goal: 'Master 50 math skills.', go: ['See my skills', 'year.html#skills']},
  grammar5: {name: 'Grammar Guard', icon: '🛡️', goal: 'Master 5 grammar topics.', go: ['See my skills', 'year.html#skills']},
  pages: {name: 'Page Turner', icon: '📖', goal: 'Finish 10 chapter quizzes.', go: ['Open my bookshelf', 'reading.html']},
  bookworm: {name: 'Bookworm', icon: '🐛', goal: 'Log 600 minutes of reading.', go: ['Open my bookshelf', 'reading.html']},
  checkpoint: {name: 'Checkpoint', icon: '📍', goal: 'Take a benchmark check.', go: ['Open the benchmark', 'benchmark.html']},
  goal: {name: 'Goal Getter', icon: '🎯', goal: 'Reach a weekly goal you set for yourself.', go: ['Set a goal', 'desk.html#goal']}
};
const earnedOrder = Object.keys(stickers);
export {earnedOrder};

// A gold star for each day with a daily practice set. One-skill and grammar sets don't count.
export function starDates(practice) {
  return new Set([...(practice.starDays || []), ...(practice.log || []).filter(set => !set.skill && !set.grammar).map(set => set.date)]);
}

// Days with any learning: practice, reading, labs, a benchmark or a handed-in lesson.
export function activityDays() {
  const days = new Set();
  for (const r of read('practice', {}).log || []) days.add(r.date);
  for (const r of read('reading', {}).log || []) days.add(r.date);
  for (const k of ['fractionLab', 'decimalLab', 'volumeLab', 'coordinateLab', 'measurementLab']) for (const a of read(k, {}).attempts || []) days.add(a.date);
  for (const b of read('benchmark', {}).attempts || []) days.add(b.when);
  for (let d = 1; d <= 180; d++) for (const p of lessonSlots) { const f = readPaper(d, p.slot).paper?.filedOn; if (f) days.add(f); }
  days.delete(undefined);
  return days;
}
// Days in a row, counting back from today. A streak stays alive until a whole day is missed.
export function streakInfo(days = activityDays()) {
  const t = today(), start = days.has(t) ? t : addDays(t, -1);
  let n = 0;
  for (let d = start; days.has(d); d = addDays(d, -1)) n++;
  let best = 0, run = 0, prev = null;
  for (const d of [...days].sort()) { run = prev && addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return {current: n, today: days.has(t), best};
}

// Weekly goals the student chooses. Kept by the Monday of the week.
export const goalKinds = {
  practice: {label: 'practice sets', choices: [3, 5, 7]},
  reading: {label: 'reading minutes', choices: [60, 100, 150]},
  lessons: {label: 'lessons handed in', choices: [10, 20, 40]}
};
export function weekStart(date = today()) { const dow = new Date(Date.parse(date)).getUTCDay(); return addDays(date, dow === 0 ? -6 : 1 - dow); }
export function goalProgress(kind, start = weekStart()) {
  const end = addDays(start, 6), inWeek = d => d >= start && d <= end;
  if (kind === 'practice') return (read('practice', {}).log || []).filter(r => inWeek(r.date)).length;
  if (kind === 'reading') return (read('reading', {}).log || []).filter(r => inWeek(r.date)).reduce((a, r) => a + (+r.minutes || 0), 0);
  let n = 0; for (let d = 1; d <= 180; d++) for (const p of lessonSlots) if (inWeek(readPaper(d, p.slot).paper?.filedOn)) n++;
  return n;
}
export function readGoal() { return read('goals', {})[weekStart()] || null; }
export function setGoal(kind, target) {
  const all = read('goals', {}); all[weekStart()] = {kind, target}; return write('goals', all);
}
// Marks this week's goal as met when it is, so the badge stays earned.
export function checkGoal() {
  const all = read('goals', {}), g = all[weekStart()];
  if (!g) return null;
  const now = goalProgress(g.kind);
  if (now >= g.target && !g.met) { g.met = today(); write('goals', all); }
  return {...g, now};
}

export function chapterCount(books) {
  return Object.values(books).reduce((total, book) => total + Object.keys(book?.chapters || {}).length, 0);
}

export function approvedRevision(conference) {
  const feedback = new Set();
  for (const event of conference?.events || []) {
    if (event.by !== 'Reviewer') continue;
    if (event.mark === 'Needs revision') feedback.add(event.version);
    if (event.mark === 'Demonstrated' && [...feedback].some(version => version < event.version)) return true;
  }
  return false;
}

export function collection() {
  const R = read('reading', {}), chapters = chapterCount(R.books || {});
  let editor = false;
  for (let day = 1; day <= 180 && !editor; day++) {
    for (const suffix of [':reader', '']) {
      if (approvedRevision(read('paper:' + day + ':5' + suffix, {})?.conference)) { editor = true; break; }
    }
  }
  const rewards = read('rewards', {});
  let gliderFlown = false;
  try { gliderFlown = Number(localStorage.getItem('maple-3d-progress')) >= 2; } catch { /* Storage is unavailable. */ }
  const P = read('practice', {}), streak = streakInfo(), best = streak.best;
  const mathMastered = Object.values(P.skills || {}).filter(s => s.box >= 4).length;
  const grammarMastered = Object.values(P.grammar || {}).filter(s => s.box >= 4).length;
  let daysDone = 0;
  for (let d = 1; d <= 180; d++) { if (lessonSlots.every(p => readPaper(d, p.slot).paper?.done || read('offline:' + d + ':' + p.slot, false) === true)) daysDone = d; else break; }
  const minutes = (R.log || []).reduce((a, r) => a + (+r.minutes || 0), 0);
  const goalsMet = Object.values(read('goals', {})).filter(g => g.met).length;
  const benchmarks = (read('benchmark', {}).attempts || []).length;
  const earned = {editor, chapter: chapters >= 3, flight: !!rewards.flight || gliderFlown,
    streak3: best >= 3, streak7: best >= 7, streak21: best >= 21, firstWeek: daysDone >= 5, quarter: daysDone >= 45, halfway: daysDone >= 90, graduate: daysDone >= 180,
    skills10: mathMastered >= 10, skills50: mathMastered >= 50, grammar5: grammarMastered >= 5, pages: chapters >= 10, bookworm: minutes >= 600,
    checkpoint: benchmarks > 0, goal: goalsMet > 0};
  const progress = {chapter: chapters + ' of 3 chapters', streak3: best + ' of 3 days', streak7: best + ' of 7 days', streak21: best + ' of 21 days',
    firstWeek: Math.min(daysDone, 5) + ' of 5 days', quarter: daysDone + ' of 45 days', halfway: daysDone + ' of 90 days', graduate: daysDone + ' of 180 days',
    skills10: mathMastered + ' of 10 skills', skills50: mathMastered + ' of 50 skills', grammar5: grammarMastered + ' of 5 topics', pages: chapters + ' of 10 chapters',
    bookworm: minutes + ' of 600 minutes'};
  return {stars: starDates(P).size, chapters, earned, progress, streak, pinned: rewards.pin};
}

export function awardFlight() {
  const record = read('rewards', {});
  return !record.flight && write('rewards', {...record, flight: true});
}

export function pinSticker(id) {
  return write('rewards', {...read('rewards', {}), pin: id});
}
