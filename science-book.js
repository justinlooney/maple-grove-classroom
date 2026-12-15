import {bookNarrator} from './lesson-voice.js?v=year-1';
import {scratchpad} from './scratchpad.js';
import {dailyRubrics} from './assignment-rubrics.js';
import {rubricPanel} from './rubric-view.js';
import {linkOutcomes} from './outcome-link.js';
import {evidenceLab} from './evidence-lab.js';
import {showScienceLab} from './science-lab.js';
import {scienceCourse,scienceDay} from './science-course.js';
import {scienceUnits} from './science-units.js';
import {scienceSkills} from './science-skills.js';
import {scienceTables} from './science-tables.js';

const get=id=>document.getElementById(id);
function node(tag,text){
  const element=document.createElement(tag);
  if(text!==undefined)element.textContent=text;
  return element;
}
const url=day=>'science-book.html?day='+day;
function link(label,href){const a=node('a',label);a.href=href;return a}
const param=Number(new URLSearchParams(location.search).get('day')||1);
const day=Number.isInteger(param)&&param>=1&&param<=180?param:1;
const lesson=scienceCourse(day),{unit,record}=scienceDay(day);
document.title=lesson.title+' · Grade 5 Science';
get('title').textContent=lesson.title;
get('week').textContent='Week '+Math.ceil(day/5)+' · '+['Monday','Tuesday','Wednesday','Thursday','Friday'][(day-1)%5]+' · Page '+day;
get('unit').append(node('strong',unit.unit));
get('reading').textContent=unit.reading;
get('evidence').textContent=day===1?lesson.passage:record.evidence;
get('example').textContent=lesson.example;
if(scienceTables[day]){
  const table=node('table');
  table.append(node('caption','Classroom record'));
  const head=table.createTHead().insertRow(),body=table.createTBody();
  const [labels,...rows]=scienceTables[day];
  for(const label of labels){const th=node('th',label);th.scope='col';head.append(th)}
  for(const cells of rows){const row=body.insertRow();for(const value of cells)row.append(node('td',value))}
  get('data').append(table);
}
showScienceLab(get('lab'),day);evidenceLab(get('lab'),day);
for(const [title,body] of lesson.steps){get('steps').append(node('h3',title),node('p',body))}
for(const [label,href] of lesson.sourceLinks||[])get('extra').append(link(label,href),node('br'));
if(lesson.reader.focusUrl)get('extra').append(link(lesson.reader.focus,lesson.reader.focusUrl));
get('work').href='index.html?lesson=science&day='+day;
get('work').after(scratchpad(day, 'science', lesson.items, lesson.together?.q));
for(const item of lesson.items){
  const entry=node('li',item.q);
  if(item.choices){const list=node('ul');for(const c of item.choices)list.append(node('li',c));entry.append(list)}
  get('problems').append(entry);
  get('answers').append(node('li',item.answer??item.model));
}
for(const [id,target] of [['back',day-1],['next',day+1]]){
  if(target<1||target>180)get(id).hidden=true;
  else get(id).href=url(target);
}
for(let d=1;d<=180;d++)get('choose').add(new Option(String(d),String(d),false,d===day));
get('choose').onchange=()=>location.assign(url(Number(get('choose').value)));

const index=get('coverage');
index.append(node('h2','Browse the 36 weeks'));
for(const [i,w] of scienceUnits.entries()){
  const group=node('details'),list=node('ul');
  group.append(node('summary','Week '+(i+1)+' · '+w.unit));
  for(const [j,c] of w.cases.entries()){const d=i*5+j+1,li=node('li');li.append(link('Day '+d+' · '+c.title,url(d)));list.append(li)}
  group.append(list);index.append(group);
}
index.append(node('h2','Florida Grade 5 science skills'),node('p','Each benchmark links to lessons that teach or assess it. The course uses current science in the historical classroom setting.'));
for(const [letter,title] of [['N','Nature of science'],['P','Physical science'],['E','Earth and space science'],['L','Life science']]){
  index.append(node('h3',title));
  const list=node('ul');
  for(const skill of scienceSkills.filter(s=>s.code.startsWith('SC.5.'+letter+'.'))){
    const item=node('li',skill.code+' · '+skill.skill+' '),links=node('span');links.className='topic-days';
    for(const d of skill.days)links.append(link('Day '+d,url(d)));
    item.append(links);list.append(item);
  }
  index.append(list);
}
index.append(node('h3','Teacher references'));
for(const [label,href] of [
  ['Florida Department of Education · Grade Five science course','https://www.fldoe.org/core/fileparse.php/20017/urlt/19-21.pdf#page=45'],
  ['NASA · Planets','https://science.nasa.gov/solar-system/planets/'],
  ['USGS · The water cycle','https://www.usgs.gov/water-science-school/water-cycle'],
  ['National Weather Service · JetStream weather school','https://www.noaa.gov/jetstream'],
  ['National Weather Service · Hurricane preparedness','https://www.weather.gov/safety/hurricane-action']
]){const p=node('p');p.append(link(label,href));index.append(p)}
function openIndex(){if(location.hash==='#index'){get('index').open=true;get('index').scrollIntoView()}}
addEventListener('hashchange',openIndex);openIndex();

linkOutcomes(document.querySelector('main nav') || document.querySelector('nav'),'science',day);

document.getElementById('work').before(rubricPanel(dailyRubrics('science',day,lesson),'assignment-rubric'));

bookNarrator(lesson);
