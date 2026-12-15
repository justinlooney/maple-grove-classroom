// Lesson content for the whole year is large, so it loads after the page first draws.
// Until then activity() reports each lesson by its period name.
let assignment = null;
let loading = null;
export function lessonsReady() { return !!assignment; }
export function loadLessons() {
  loading ||= import('./day-schedule.js').then(m => { assignment = m.assignment; });
  return loading;
}
import {lessonSlots, read, readPaper, paperKey} from './learn-store.js';

export const subjects = {
  opening:['Morning meeting','#5e6b36'], math:['Math','#275875'], reading:['Reading','#844c34'],
  grammar:['Grammar','#544e80'], composition:['Writing','#90405b'], history:['History','#765823'],
  science:['Science','#376648'], special:['Specials','#754474']
};
export const markedKey = (day, slot) => 'offline:' + day + ':' + slot;
export function needsRevision(paper) {
  return paper?.conference?.status === 'Needs revision' || (paper?.home?.status === 'Redo' && !paper.resubmitted);
}
export function planComplete(paper,offline) {
  return !needsRevision(paper) && (!!paper?.done || !!offline);
}
export function activity(day, period) {
  const {paper,key} = readPaper(day,period.slot);
  const legacy = !!paper && key!==paperKey(day,period.slot);
  const lesson = assignment ? assignment(day,period.slot,legacy) : {title: period.label, loading: true};
  const offline = read(markedKey(day,period.slot),false) === true;
  const done = planComplete(paper,offline);
  const status = needsRevision(paper) ? 'Revise my work'
    : paper?.conference?.status === 'Submitted' ? 'Waiting for review'
    : (paper?.conference?.status === 'Demonstrated' || paper?.home?.status === 'Approved') ? 'Reviewed'
    : paper?.done ? 'Filed' : offline ? 'Completed offline' : paper ? 'In progress' : 'Ready to start';
  return {day,period,lesson,paper,offline,done,status,url:'index.html?lesson='+period.key+'&day='+day};
}
export function currentDay() {
  const start = Math.min(180,Math.max(1,Number(read('place',{})?.day)||1));
  for(let day=start;day<180;day++) {
    if(lessonSlots.some(p=>!planComplete(readPaper(day,p.slot).paper,read(markedKey(day,p.slot),false)))) return day;
  }
  return 180;
}
