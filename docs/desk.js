import {firstName, studentName} from './profiles.js';
import {lessonSlots, el, read} from './learn-store.js';
import {dayLabel} from './day-basics.js';
import {activity,currentDay,subjects,loadLessons} from './plan-data.js';
const $ = id => document.getElementById(id);

function streak() {
  const keys = ['fractionLab', 'decimalLab', 'volumeLab', 'coordinateLab', 'practice'];
  const days = new Set();
  for (const k of keys) {
    const data = read(k, {});
    const attempts = data.attempts || data.log || [];
    for (const a of attempts) if (a.date) days.add(a.date);
  }
  const sorted = [...days].sort().reverse();
  let count = 0;
  const today = new Date().toISOString().slice(0, 10);
  let d = today;
  for (const day of sorted) {
    if (day === d) { count++; const prev = new Date(d); prev.setDate(prev.getDate() - 1); d = prev.toISOString().slice(0, 10); }
    else break;
  }
  return count;
}

function render() {
  const day = currentDay(), entries = lessonSlots.map(p=>activity(day,p));
  const mark = read('bookmark', {});
  const next = entries.find(e=>e.status==='Revise my work') || entries.find(e=>!e.done && mark?.day===day && mark.slot===e.period.slot) || entries.find(e=>!e.done);
  $('greeting').textContent = 'Welcome, '+firstName()+'.';
  $('who').textContent = studentName()+' ▾';
  $('day').textContent = dayLabel(day)+' · Day '+day;
  $('nextTitle').textContent = next?.lesson.title || 'Your lessons are complete';
  $('nextSubject').textContent = next ? 'Up next in '+subjects[next.period.key][0] : 'Your work is in your class folder.';
  const go=$('launch'); go.hidden=false;go.textContent = next ? (next.status==='Revise my work'?'Revise my work':next.paper?'Continue lesson':'Start lesson')+' →' : 'Open my achievement book';go.href=next?.url || 'achievements.html';
  $('count').textContent = entries.filter(e=>e.done).length+' of '+entries.length+' complete';
  const s = streak();
  const streakEl = document.getElementById('streak');
  if (streakEl) streakEl.textContent = s ? s + ' day practice streak' : 'Start a practice streak today';
  const cards=entries.map(e=>{
    const [label,color]=subjects[e.period.key],card=el('a',null,'course');
    card.href=e.url;card.style.setProperty('--ink',color);
    card.append(el('small',label),el('strong',e.lesson.title),el('em',(e.done?'✓ ':'')+e.status));return card;
  });
  $('courses').replaceChildren(...cards);
}
window.addEventListener('pageshow',render);
render();
loadLessons().then(render);
