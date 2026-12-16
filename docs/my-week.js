import {activity,currentDay,subjects,loadLessons} from './plan-data.js';
import {el,lessonSlots} from './learn-store.js';
import {dayLabel} from './day-basics.js';
import {studentName} from './profiles.js';
const week=document.querySelector('#week'),filter=document.querySelector('#filter');
for(let w=1;w<=36;w++)week.add(new Option('Week '+w,String(w)));
for(const p of lessonSlots)filter.add(new Option(subjects[p.key][0],p.key));
function refresh() {
  const host=document.querySelector('#days'),today=currentDay();
  const periods=lessonSlots.filter(p=>!filter.value||p.key===filter.value);
  const first=(Number(week.value)-1)*5+1;
  host.replaceChildren();
  for(let day=first;day<first+5;day++) {
    const section=el('details',null,'week-day'),summary=el('summary');
    const entries=periods.map(p=>activity(day,p));
    summary.append(el('strong',dayLabel(day).split(' · ')[0]+' · Day '+day),el('span',entries.filter(e=>e.done).length+' of '+entries.length+' complete'));
    section.open=day===(today>=first && today<first+5?today:first);
    section.append(summary);
    for(const e of entries) {
      const link=el('a',null,'week-row');link.href=e.url;
      const title=el('span');title.append(el('small',subjects[e.period.key][0]),el('strong',e.lesson.title));
      link.style.setProperty('--ink',subjects[e.period.key][1]);
      link.append(title,el('span',e.status,e.status==='Revise my work'?'revision':''));
      section.append(link);
    }
    host.append(section);
  }
}
function showCurrent() {week.value=String(Math.ceil(currentDay()/5));refresh();}
week.onchange=filter.onchange=refresh;
document.querySelector('#today').onclick=showCurrent;
document.querySelector('#name').textContent=studentName()+' · Grade five';
const asked=Number(new URLSearchParams(location.search).get('week'));
if(asked>=1&&asked<=36){week.value=String(asked);refresh();}else showCurrent();
window.addEventListener('pageshow',refresh);
loadLessons().then(refresh);
