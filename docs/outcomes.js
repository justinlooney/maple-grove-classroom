import {activityRubric} from './assignment-rubrics.js';
import {rubricPanel} from './rubric-view.js';
import './student-guard.js';
const el = (tag, text) => Object.assign(document.createElement(tag), {textContent:text ?? ''});
const $ = id => document.getElementById(id);
const url = new URL(location.href);
const filters = ['query','framework','subject','day'];
const cards = new Map();
const activityGoals = new Map();
let subjects, rows, visible = [], limit = 20;
const names = {'NCAS Theatre':'National Core Arts · theatre','NCAS Dance':'National Core Arts · dance','NCAS Media':'National Core Arts · media arts',FL:'Florida · CPALMS',CCSS:'Common Core',C3:'C3 social studies',NGSS:'Next Generation Science Standards',CSTA:'CSTA computer science','SHAPE PE':'SHAPE physical education','SHAPE Health':'SHAPE health education','NCAS Art':'National Core Arts · visual art','NCAS Music':'National Core Arts · general music',ACTFL:'ACTFL World-Readiness','Maple Grove':'Maple Grove · local goals'};
const source = {
 'NCAS Theatre':'https://nationalartsstandards.org/sites/default/files/2021-11/Theatre%20at%20a%20Glance.pdf','NCAS Dance':'https://www.nationalartsstandards.org/sites/default/files/2021-11/Dance%20at%20a%20Glance.pdf','NCAS Media':'https://www.nationalartsstandards.org/sites/default/files/2021-11/Media%20Arts%20at%20a%20Glance.pdf',
 FL:'https://www.cpalms.org/downloads',C3:'https://www.socialstudies.org/sites/default/files/c3/c3-framework-for-social-studies-rev0617.pdf',
 NGSS:'https://www.nextgenscience.org/sites/default/files/5%20combined%20DCI%20standardsf.pdf',CSTA:'https://csteachers.org/wp-content/uploads/2026/07/Elementary-Implementation-Guidance.pdf',
 'SHAPE PE':'https://shapeamerica.org/standards/pe/new-pe-standards/','SHAPE Health':'https://shapeamerica.org/standards/health/new-he-standards/',
 'NCAS Art':'https://www.nationalartsstandards.org/sites/default/files/2021-11/Visual%20Arts%20at%20a%20Glance%20rev.pdf','NCAS Music':'https://www.nationalartsstandards.org/sites/default/files/2021-11/Music%20at%20a%20Glance.pdf',
 ACTFL:'https://www.actfl.org/educator-resources/world-readiness-standards-for-learning-languages','Maple Grove':'lesson-book.html'};
function publisher(r){
 if(r.fr==='CCSS')return 'https://www.corestandards.org/wp-content/uploads/2023/09/'+(cards.get(r.card).subject==='math'?'Math_Standards1.pdf':'ELA_Standards1.pdf');
 return source[r.fr];
}
function band(r){
 if(r.fr==='FL')return r.code.startsWith('WL.')?'Beginning Spanish · NM':r.code.includes('.K12.')?'K–12 practice applied in grade 5':'Grade 5';
 if(r.fr==='ACTFL')return 'World-Readiness goals · beginning Spanish application';
 if(r.fr==='Maple Grove')return 'Local course goal';
 if(['C3','SHAPE PE','SHAPE Health'].includes(r.fr)||r.code.startsWith('3-5-'))return 'Grades 3–5';
 if(r.code.startsWith('MP.'))return 'K–12 mathematical practice';
 return 'Grade 5';
}
const evidence = c => c.mode==='performance'?'Keep the product or performance record. For an observed skill, record who observed it, what you did and one detail of their feedback.':'Keep the requested answer, model or work sample. Identify a detail that shows how it meets the outcome.';
function anchor(label,href){const a=el('a',label);a.href=href;return a}
function taskURL(id){const u=new URL('outcomes.html',location.href);u.searchParams.set('task',id);return u.href}
function lessonURL(c,d){return 'index.html?lesson='+c.p+'&day='+d}
function bookURL(c,d){const u=new URL(c.book,location.href);u.searchParams.set('day',d);return u.href}
function matching(){
 const q=$('query').value.trim().toLowerCase(),f=$('framework').value,s=$('subject').value,d=$('day').value;
 return rows.filter(r=>{const c=cards.get(r.card);return (!url.searchParams.has('task')||r.card===url.searchParams.get('task'))&&(!url.searchParams.has('period')||c.p===url.searchParams.get('period'))&&(!f||f===r.fr)&&(!s||c.subject===s)&&(!d||c.day===Number(d))&&(!q||[r.code,r.label,c.title,c.task,c.lesson].some(v=>v.toLowerCase().includes(q)))});
}
function activity(id,rs,expand){
 const c=cards.get(id), article=el('article'),d=el('details'),panel=el('div');panel.className='task';
 const meta=el('div','Day '+c.day+' · '+subjects[c.subject]+' · '+c.lesson);meta.className='meta';
 d.append(el('summary',c.title));article.append(meta,d);
 function open(){
  if(panel.childElementCount)return;
  const related=el('ul');related.className='codes';
  for(const r of rs){const li=el('li');li.append(anchor(r.code,publisher(r)),document.createTextNode(' · '+r.label+' ('+names[r.fr]+', '+band(r)+')'));related.append(li)}
  const urls=el('p');urls.className='links';urls.append(anchor('Open day’s lesson',bookURL(c,c.day)),anchor('Open class notebook',lessonURL(c,c.day)),anchor('Link to this activity',taskURL(id)));
  panel.append(el('h3','Your assignment'),el('p',c.task),urls,el('h3','Evidence to keep'),el('p',evidence(c)),el('h3','Mapped outcomes'),related);
  panel.insertBefore(rubricPanel([activityRubric(id,c,activityGoals.get(id))],url.searchParams.get('task')===id?'assignment-rubric':null),related.previousElementSibling);
  if(c.resources){const list=el('ul');for(const [title,href] of c.resources){const item=el('li');item.append(anchor(title,href));list.append(item)}panel.append(el('h3','Assignment sources'),list)}
  const other=(c.related||[]).filter(x=>x!==c.day);
  if(other.length){const revisit=el('details'),p=el('p');revisit.append(el('summary','Related practice days'));for(const day of other)p.append(anchor(String(day),bookURL(c,day)),document.createTextNode('  '));revisit.append(p);panel.append(revisit)}
  const label=el('label','My evidence or reviewer’s observation'),t=el('textarea'),message=el('output'),key='maple-school-v1:outcome:'+id;
  t.maxLength=30000;message.setAttribute('aria-live','polite');label.append(t);panel.append(label,message);
  const warn='This device could not save this note. Copy your work before leaving.';
  try{t.value=JSON.parse(localStorage.getItem(key)||'null')?.text||''}catch{message.textContent=warn}
  t.addEventListener('input',()=>{try{if(t.value)localStorage.setItem(key,JSON.stringify({text:t.value}));else localStorage.removeItem(key);message.textContent=t.value?'Saved on this device.':'Note cleared.'}catch{message.textContent=warn}});
  d.append(panel);
 }
 d.addEventListener('toggle',()=>{if(d.open)open()});if(expand){open();d.open=true}return article;
}
function render(){
 visible=matching();const grouped=new Map();
 for(const r of visible){if(!grouped.has(r.card))grouped.set(r.card,[]);grouped.get(r.card).push(r)}
 const sorted=[...grouped].sort(([a],[b])=>cards.get(a).day-cards.get(b).day||cards.get(a).title.localeCompare(cards.get(b).title));
 $('count').textContent=visible.length+' mapped outcomes · '+sorted.length+' assignments';
 $('results').replaceChildren(...sorted.slice(0,limit).map(([id,rs])=>activity(id,rs,sorted.length===1)));
 if(!sorted.length)$('results').append(el('p','No assignments match these filters. Clear filters to see the full map.'));
 $('csv').disabled=!visible.length;$('more').hidden=sorted.length<=limit;
}
function refresh(){limit=20;history.replaceState(null,'',url);render()}
function reset(){for(const id of filters)$(id).value='';url.search='';refresh()}
$('filters').addEventListener('submit',e=>e.preventDefault());
$('reset').addEventListener('click',reset);
for(const id of filters)$(id).addEventListener('input',()=>{
 url.searchParams.delete('task');url.searchParams.delete('period');if($(id).value)url.searchParams.set(id,$(id).value);else url.searchParams.delete(id);refresh()
});
$('more').addEventListener('click',()=>{limit+=30;render()});
$('csv').addEventListener('click',()=>{
 const table=[['Framework','Grade or band','Code','Learning outcome','Subject','Day','Daily lesson','Assignment','Student task','Expected evidence','Lesson link','Activity link','Standards source']];
 for(const r of visible){const c=cards.get(r.card);table.push([names[r.fr],band(r),r.code,r.label,subjects[c.subject],c.day,c.lesson,c.title,c.task,evidence(c),bookURL(c,c.day),taskURL(r.card),new URL(publisher(r),location.href).href])}
 const encode=x=>'"'+String(x).replaceAll('"','""')+'"';const blob=new Blob(['\ufeff',table.map(row=>row.map(encode).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const obj=URL.createObjectURL(blob),a=anchor('Download',obj);a.download='Maple-Grove-learning-outcomes.csv';a.click();setTimeout(()=>URL.revokeObjectURL(obj),2000);
});
async function read(path){const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()}
async function start(){
 const index=await read('outcomes-index.json');subjects=index.subjects;
 const packs=await Promise.all(index.files.map(read));rows=packs.flatMap(x=>x.rows);
 for(const r of rows){if(!activityGoals.has(r.card))activityGoals.set(r.card,[]);activityGoals.get(r.card).push(r.label)}
 $('rubricFile').disabled=false;
 for(const pack of packs)for(const [id,c] of Object.entries(pack.cards))cards.set(id,c);
 for(const [k,v] of Object.entries(names))$('framework').add(new Option(v,k));
 for(const [k,v] of Object.entries(subjects).sort((a,b)=>a[1].localeCompare(b[1])))$('subject').add(new Option(v,k));
 for(const id of filters)$(id).value=url.searchParams.get(id)||'';
 for(const [fr,title] of Object.entries(names)){const li=el('li');if(fr==='CCSS'){li.append(title+' · ',anchor('Mathematics',publisher(rows.find(r=>r.fr===fr&&cards.get(r.card).subject==='math'))),' · ',anchor('English',publisher(rows.find(r=>r.fr===fr&&cards.get(r.card).subject!=='math'))))}else li.append(anchor(title,source[fr]));$('sources').append(li)}
 render();
}
start().catch(()=>{$('count').textContent='The map could not load. Reload this page to try again.'});

$('rubricFile').addEventListener('click',async()=>{
 const button=$('rubricFile');button.disabled=true;button.textContent='Preparing rubrics…';
 try{const {downloadRubrics}=await import('./rubric-export.js');downloadRubrics(cards,subjects,rows)}
 catch{$('count').textContent='Rubric download could not finish. Try again.'}
 finally{button.disabled=false;button.textContent='Download all assignment rubrics'}
});
