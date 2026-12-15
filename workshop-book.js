import {bookNarrator} from './lesson-voice.js?v=year-1';
import {scratchpad} from './scratchpad.js';
import {dailyRubrics} from './assignment-rubrics.js';
import {rubricPanel} from './rubric-view.js';
import {linkOutcomes} from './outcome-link.js';
import {readerPanels} from './reader-panels.js';
import {literature} from './literature-course.js';
import {special} from './workshop-course.js';
import {mountFlight,spanishAudio} from './flight-lab.js';
import './student-guard.js';
const get=id=>document.getElementById(id);
function el(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n}
function link(text,url){const a=el('a',text);a.href=url;return a}
const params=new URLSearchParams(location.search),d=Number(params.get('day')),day=Number.isInteger(d)&&d>=1&&d<=180?d:1;
const side=params.get('subject')==='special'?'special':'reading',reading=side==='reading';
const lesson=reading?literature(day):special(day),other=reading?'special':'reading';
const url=(subject,d)=>'workshop-book.html?subject='+subject+'&day='+d;
const work='index.html?lesson='+side+'&day='+day;
get('other').href=url(other,day);get('other').textContent=reading?'Studio book':'Literature reader';
get('week').textContent='Week '+Math.ceil(day/5)+' · Day '+day+' of 180';
document.title=lesson.title+' · Maple Grove';get('title').textContent=lesson.title;
get('intro').textContent=lesson.intro;get('caption').textContent=lesson.reader.chapter;
get('work').href=work;
get('work').parentElement.after(scratchpad(day, side, lesson.items, lesson.together?.q));
for(const paragraph of lesson.passage.split('\n\n'))get('text').append(el('p',paragraph));
if(reading){readerPanels(get('panels'),day);get('steps').append(el('h3','Read with Mrs. Ellis'),el('p',lesson.example))}
if(lesson.mission){
 const key='maple-school-v1:paper:'+day+':9:reader';
 function paper(){try{return JSON.parse(localStorage.getItem(key))||{answers:{}}}catch{return {answers:{}}}}
 const initial=paper();const notice=el('small','Code saves to your class notebook on this device.');
 mountFlight(get('lab'),lesson.mission,initial.flightCode||'',code=>{
  const current=paper();if(current.done)return;
  try{localStorage.setItem(key,JSON.stringify({...current,flightCode:code}))}catch{notice.textContent='Storage is unavailable. Copy your program before leaving.'}
 },!!initial.done);get('lab').append(notice);
}
if(lesson.dialog)spanishAudio(get('lab'),lesson.dialog);
for(const [heading,body] of lesson.steps)get('steps').append(el('h3',heading),el('p',body));
for(const item of lesson.items){get('questions').append(el('li',item.q));const m=el('li',item.model??item.answer);m.className='model';get('models').append(m)}
get('questions').after(link('Write and save my answers',work));
for(const [label,href] of lesson.sourceLinks||[])get('shelf').append(link(label,href));
for(const [id,to] of [['back',day-1],['next',day+1]]){if(to<1||to>180)get(id).hidden=true;else get(id).href=url(side,to)}
for(let n=1;n<=180;n++)get('choose').add(new Option(String(n),String(n),false,n===day));
get('choose').onchange=()=>location.assign(url(side,Number(get('choose').value)));
function shelf(){
 const root=get('contents');if(root.childElementCount)return;
 for(let w=0;w<36;w++){
  const section=el('details'),list=el('ul'),start=w*5+1;
  section.append(el('summary','Week '+(w+1)+' · '+(reading?literature(start).title.split(' · ')[0]:special(start+4).title)));
  for(let i=0;i<5;i++){const n=start+i,li=el('li');li.append(link('Day '+n+' · '+(reading?literature(n):special(n)).title,url(side,n)));list.append(li)}
  section.append(list);root.append(section);
 }
}
get('index').ontoggle=()=>{if(get('index').open)shelf()};
function fromHash(){if(location.hash==='#index'){get('index').open=true;shelf();get('index').scrollIntoView()}}
addEventListener('hashchange',fromHash);fromHash();

linkOutcomes(document.querySelector('main nav') || document.querySelector('nav'),side,day);

document.getElementById('work').before(rubricPanel(dailyRubrics(side,day,lesson),'assignment-rubric'));

bookNarrator(lesson);
