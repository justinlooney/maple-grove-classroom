import {sourceFigure} from './history-figure.js';
import {dayLabel} from './day-basics.js';
import {lessonSlots, el, button, write, readPaper, read} from './learn-store.js';
import {studentName, active} from './profiles.js';
import {activity, subjects, markedKey, currentDay, planComplete, needsRevision, loadLessons} from './plan-data.js';
// The planner shows full lesson details, so it waits for the year's lessons (the parent page loads them anyway).
await loadLessons();

let selected, owner, mode='day', filter='';
const $=id=>document.getElementById(id);
function link(label,href){const a=el('a',label);a.href=href;return a}
function firstTry({lesson,paper}) {
  if(!paper?.done)return '';
  const checked=lesson.items.map((item,index)=>({item,index})).filter(({item,index})=>
    item.answer!==undefined && String(paper.answers?.[index]??'').trim());
  if(!checked.length)return '';
  const correct=checked.filter(({index})=>!paper.missed?.[index]).length;
  return correct+' of '+checked.length+' on the first try';
}
function openActivity(entry, refresh){
  const {day,period,lesson,paper}=entry, dialog=$('activityDetail');
  dialog.replaceChildren();
  const title=el('h2',lesson.title);title.id='activityHeading';
  dialog.append(el('small',subjects[period.key][0]+' · Day '+day),title,el('p',lesson.intro));
  const score=firstTry(entry) || 'No recorded score';
  dialog.append(el('p',entry.status+' · '+score,'plan-status'));
  const sheet=el('section',null,'worksheet');
  sheet.append(el('p',studentName()+' · Day '+day),el('h2',lesson.title));
  if(lesson.passage)sheet.append(el('p',lesson.passage));
  if(lesson.example)sheet.append(el('p',lesson.example));
  if(lesson.exampleFigure)sheet.append(sourceFigure(lesson.exampleFigure));
  for(const [label,instruction] of lesson.steps||[])sheet.append(el('h3',label),el('p',instruction));
  const questions=el('ol');for(const item of lesson.items||[])questions.append(el('li',item.q));
  sheet.append(questions);dialog.append(sheet);
  const actions=el('div',null,'plan-actions');
  actions.append(link('Open lesson',entry.url),button('Print worksheet',()=>window.print(),'secondary'));
  const msg=el('p');msg.setAttribute('role','status');
  if(!paper?.done && (!needsRevision(paper)||entry.offline))actions.append(button(entry.offline?'Undo offline completion':'Mark completed offline',()=>{
    if(!write(markedKey(day,period.slot),!entry.offline)){msg.textContent='Could not save this change.';return}
    dialog.close();refresh();
    document.getElementById('plan-'+day+'-'+period.key)?.focus();
    $('planMessage').textContent=entry.offline?'Offline completion removed.':'Marked completed offline.';
  },'secondary'));
  actions.append(button('Close',()=>dialog.close(),'secondary'));
  dialog.append(actions,msg);dialog.showModal();
}
export function renderPlanner(){
  if(owner!==active().id){owner=active().id;selected=currentDay();filter='';}
  const root=$('plannerContent');
  const start=selected-(selected-1)%5;
  root.replaceChildren();
  let completed=0;
  for(let d=1;d<=180;d++)for(const p of lessonSlots){
    if(planComplete(readPaper(d,p.slot).paper,read(markedKey(d,p.slot),false))) completed++;
  }
  const total=180*lessonSlots.length;
  const year=el('label',studentName()+' · '+completed+' of '+total+' lessons complete','year-total');
  const meter=el('progress');meter.max=total;meter.value=completed;year.append(meter);root.append(year);
  const bar=el('div',null,'plan-bar'), modes=el('div',null,'plan-actions');
  for(const [key,label] of [['day','Day'],['week','Week']]){
    const b=button(label,()=>{mode=key;renderPlanner();root.querySelector('[aria-pressed="true"]').focus()},'secondary');b.setAttribute('aria-pressed',String(mode===key));modes.append(b);
  }
  const choose=el('select');choose.setAttribute('aria-label','Jump to school week');
  for(let w=0;w<36;w++)choose.add(new Option('Week '+(w+1),String(w),false,w===(start-1)/5));
  choose.onchange=()=>{selected=Number(choose.value)*5+(selected-1)%5+1;renderPlanner();root.querySelector('select').focus()};
  const subj=el('select');subj.setAttribute('aria-label','Filter by subject');subj.add(new Option('All subjects',''));
  for(const p of lessonSlots)subj.add(new Option(subjects[p.key][0],p.key));subj.value=filter;
  subj.onchange=()=>{filter=subj.value;renderPlanner();root.querySelector('[aria-label="Filter by subject"]').focus()};
  bar.append(modes,choose,subj);root.append(bar);
  if(mode==='day'){
    const days=el('div',null,'plan-days');for(let d=start;d<start+5;d++){
      const b=button(dayLabel(d).split(' · ')[0].slice(0,3)+' · '+d,()=>{selected=d;renderPlanner();root.querySelector('.plan-days [aria-pressed="true"]').focus()},'secondary');
      b.setAttribute('aria-pressed',String(d===selected));days.append(b);
    }root.append(days);
  }
  const plan=el('div',null,'plan-grid '+mode);
  const periods=lessonSlots.filter(p=>!filter||filter===p.key);
  for(let d=mode==='week'?start:selected;d<=(mode==='week'?start+4:selected);d++){
    const col=el('section',null,'plan-col');col.append(el('h3',dayLabel(d).split(' · ')[0]+' · Day '+d));
    const entries=periods.map(p=>activity(d,p));
    col.append(el('p',entries.filter(e=>e.done).length+' of '+entries.length+' complete','muted'));
    for(const e of entries){
      const card=button('',()=>openActivity(e,renderPlanner),'plan-item');
      card.id='plan-'+d+'-'+e.period.key;card.style.setProperty('--ink',subjects[e.period.key][1]);card.append(el('small',subjects[e.period.key][0]),el('strong',e.lesson.title),el('span',(e.done?'✓ ':'')+e.status));
      const score=firstTry(e);if(score)card.append(el('span',score));
      col.append(card);
    }plan.append(col);
  }
  root.append(plan);
}
