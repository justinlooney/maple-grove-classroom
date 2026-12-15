import {read, write} from './learn-store.js';

export const stickers = {
  editor: {name: 'Sharp Editor', icon: '✏️', goal: 'Revise a composition after feedback and have your revision approved.'},
  chapter: {name: 'Chapter Explorer', icon: '📚', goal: 'Finish three different chapter quizzes.'},
  flight: {name: 'Flight Crew', icon: '🛩️', goal: 'Launch your first glider in the science lab or pilot a flight program to its destination.'}
};

export function starDates(practice) {
  return new Set([...(practice.starDays || []), ...(practice.log || []).map(set => set.date)]);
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
  const chapters = chapterCount(read('reading', {}).books || {});
  let editor = false;
  for (let day = 1; day <= 180 && !editor; day++) {
    for (const suffix of [':reader', '']) {
      if (approvedRevision(read('paper:' + day + ':5' + suffix, {})?.conference)) { editor = true; break; }
    }
  }
  const rewards = read('rewards', {});
  let gliderFlown = false;
  try { gliderFlown = Number(localStorage.getItem('maple-3d-progress')) >= 2; } catch { /* Storage is unavailable. */ }
  return {stars: starDates(read('practice', {})).size, chapters, earned: {editor, chapter: chapters >= 3, flight: !!rewards.flight || gliderFlown}, pinned: rewards.pin};
}

export function awardFlight() {
  const record = read('rewards', {});
  return !record.flight && write('rewards', {...record, flight: true});
}

export function pinSticker(id) {
  return write('rewards', {...read('rewards', {}), pin: id});
}
