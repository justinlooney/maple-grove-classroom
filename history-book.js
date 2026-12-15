import {bookNarrator} from './lesson-voice.js?v=year-1';
import {scratchpad} from './scratchpad.js';
import {dailyRubrics} from './assignment-rubrics.js';
import {rubricPanel} from './rubric-view.js';
import {linkOutcomes} from './outcome-link.js';
import {timelineActivity} from './timeline-activity.js';
import {sourceFigure} from './history-figure.js';
import {historyDay,historyCourse} from './history-course.js';
import {historySkills} from './history-skills.js';
import {historyUnits} from './history-units.js';

const get=id=>document.getElementById(id);
function node(tag,text){const element=document.createElement(tag);if(text!==undefined)element.textContent=text;return element}
function link(label,url){const a=node('a',label);a.href=url;return a}
const url=day=>'history-book.html?day='+day;
const requested=Number(new URLSearchParams(location.search).get('day'));
const day=Number.isInteger(requested)&&requested>=1&&requested<=180?requested:1;
const {unit}=historyDay(day),lesson=historyCourse(day);
document.title=lesson.title+' · Grade 5 History';
get('title').textContent=lesson.title;get('week').textContent='Week '+Math.ceil(day/5)+' · Page '+day+' of 180';
get('unit').append(node('strong','Week '+Math.ceil(day/5)+' theme · '+unit.unit));
for(const [i,paragraph] of lesson.passage.split('\n\n').entries()){
  get('evidence').append(node('p',paragraph));
  if(i===0&&lesson.sourcePhoto)get('evidence').append(sourceFigure(lesson.sourcePhoto));
}
get('example').textContent=lesson.example;
for(const [title,body] of lesson.steps)get('steps').append(node('h3',title),node('p',body));
const sources=[...lesson.sourceLinks];
if(lesson.reader.focusUrl)sources.unshift([lesson.reader.focus,lesson.reader.focusUrl]);
for(const [label,href] of sources){const li=node('li');li.append(link(label,href));get('sources').append(li)}
get('work').href='index.html?lesson=history&day='+day;
get('work').after(scratchpad(day, 'history', lesson.items, lesson.together?.q));
for(const item of lesson.items){
  const entry=node('li',item.q);
  if(item.choices){const ul=node('ul');for(const choice of item.choices)ul.append(node('li',choice));entry.append(ul)}
  get('problems').append(entry);get('answers').append(node('li',item.answer??item.model));
}
for(const [id,target] of [['back',day-1],['next',day+1]]){
  if(target<1||target>180)get(id).hidden=true;
  else get(id).href=url(target);
}
for(let d=1;d<=180;d++)get('choose').add(new Option(String(d),String(d),false,d===day));
get('choose').onchange=()=>location.assign(url(Number(get('choose').value)));
const index=get('coverage');
function fillIndex(){
  if(index.childElementCount)return;
  index.append(node('h2','Browse by week'));
  const pagesBySkill={};
  for(const [i,u] of historyUnits.entries()){
    const group=node('details'),list=node('ul');group.append(node('summary','Week '+(i+1)+' · '+u.unit));
    for(const [j,r] of u.days.entries()){
      const d=i*5+j+1,li=node('li');li.append(link('Day '+d+' · '+r.title,url(d)));list.append(li);
      for(const k of r.skills)(pagesBySkill[k]??=[]).push(d);
    }
    group.append(list);index.append(group);
  }
  index.append(node('h2','Florida benchmark index'),node('p','Open a day to see its reading, assignment and answer guide. The classroom setting is historical. Current civics and geography assignments use dated sources.'),
    link('Florida Department of Education · Grade 5 starts on printed page 35','https://origin.fldoe.org/file/20885/7-3.pdf#page=39'));
  for(const [strand,title] of [['A','American history'],['AA','African American history'],['CG','Civics and government'],['E','Economics'],['G','Geography'],['HE','Holocaust education']]){
    index.append(node('h3',title));const list=node('ul');
    for(const [code,skill] of Object.entries(historySkills).filter(([code])=>code.startsWith(strand+'.'))){
      const item=node('li','SS.5.'+code+' · '+skill+' '),links=node('span');links.className='topic-days';
      for(const d of pagesBySkill[code])links.append(link('Day '+d,url(d)));
      item.append(links);list.append(item);
    }
    index.append(list);
  }
}
let atlas;
function fillAtlas(){
  if(!atlas)atlas=import('./history-atlas.js').then(({mountAtlas})=>mountAtlas(get('map'),day));
}
get('atlas').addEventListener('toggle',()=>{if(get('atlas').open)fillAtlas()});
get('index').addEventListener('toggle',()=>{if(get('index').open)fillIndex()});
function showSection(){
  const id=location.hash.slice(1);
  if(id==='index'||id==='atlas'){
    get(id).open=true;if(id==='index')fillIndex();else fillAtlas();
    get(id).scrollIntoView();
  }
}
addEventListener('hashchange',showSection);showSection();

linkOutcomes(document.querySelector('main nav') || document.querySelector('nav'),'history',day);

const rubric=rubricPanel(dailyRubrics('history',day,lesson),'assignment-rubric');
if(day===3)get('problems').after(rubric);
else get('work').before(rubric);

bookNarrator(lesson, day === 3 ? 'audio/history-day-3.mp3?v=warm-1' : null);

if(day===3){
  const title=get('title'),notes=get('lesson-notes'),nav=document.querySelector('main nav');
  const extra=node('details');
  extra.append(node('summary','Reading and sources'),get('unit'),notes);
  const browse=node('details');
  browse.append(node('summary','Browse history lessons'),nav);
  get('atlas').before(extra,browse);
  const activity=timelineActivity(),start=get('work'),actions=start.parentElement;
  start.textContent='Open my notebook';
  title.after(activity);
  activity.after(actions);
  get('week').textContent='History · Day 3';
}
