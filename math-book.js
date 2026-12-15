import {bookNarrator} from './lesson-voice.js?v=year-1';
import {scratchpad} from './scratchpad.js';
import {dailyRubrics} from './assignment-rubrics.js';
import {rubricPanel} from './rubric-view.js';
import {linkOutcomes} from './outcome-link.js';
import {mathCourse} from './math-course.js';
import {mathPlan} from './math-plan.js';
import {drawModel} from './math-models.js';
import {teachButton} from './teach.js?v=year-1';

const byId=id=>document.getElementById(id);
const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node};
const url=day=>'math-book.html?day='+day;
function link(label,href){const a=el('a',label);a.href=href;return a}
const value=Number(new URLSearchParams(location.search).get('day')||1);
const day=Number.isInteger(value)&&value>=1&&value<=180?value:1;
const lesson=mathCourse(day,new URLSearchParams(location.search).get('edition')==='original');
const getAnswer=item=>item.answer===undefined?item.model:[].concat(item.answer)[0];
byId('title').textContent=lesson.title;
document.title=lesson.title+' · Grade 5 Arithmetic';
byId('week').textContent='Week '+Math.ceil(day/5)+' · '+['Monday','Tuesday','Wednesday','Thursday','Friday'][(day-1)%5]+' · Page '+day;

// Visual-first teaching: put the Teach Me button at the top
const visualBox = document.createElement('div');
visualBox.style.cssText = 'background:#e8f5ee;border:2px solid #1f6b4a;border-radius:14px;padding:1.2rem 1.4rem;margin:1.2rem 0;text-align:center';
const visualTitle = document.createElement('h2');
visualTitle.textContent = 'See it first';
visualTitle.style.margin = '0 0 0.4rem';
visualTitle.style.color = '#1a4d38';
const visualNote = document.createElement('p');
visualNote.textContent = 'Watch the short visual lesson with pictures and voice. Then come back and try the problems.';
visualNote.style.margin = '0 0 0.8rem';
visualNote.style.fontSize = '1.05em';
visualBox.append(visualTitle, visualNote);
const t = teachButton(day, 'teach-btn');
if (t) {
  t.style.fontSize = '1.15rem';
  t.style.padding = '14px 28px';
  t.style.minHeight = '52px';
  visualBox.append(t);
} else {
  const fallback = document.createElement('a');
  fallback.href = 'teach-me.html';
  fallback.className = 'btn';
  fallback.textContent = 'Open visual lessons';
  fallback.style.display = 'inline-block';
  visualBox.append(fallback);
}
byId('method').before(visualBox);

byId('method').textContent=lesson.intro.replace(/^Open your arithmetic book to page \d+\. /,'');
byId('example').textContent=lesson.example;
byId('example').style.whiteSpace='pre-line';

// Labs appear on the exact days the skill is taught (from math-plan.js)
const labMap = [
  { days: Array.from({length:30}, (_,i)=>46+i), href: 'fraction-lab.html', label: 'Practice in Fraction lab' },
  { days: Array.from({length:25}, (_,i)=>76+i), href: 'decimal-lab.html', label: 'Practice in Decimal lab' },
  { days: Array.from({length:10}, (_,i)=>101+i), href: 'measurement-lab.html', label: 'Practice in Measurement lab' },
  { days: [131,132,133,134,135], href: 'volume-lab.html', label: 'Practice in Volume lab' },
  { days: [136,137,138,139,140], href: 'coordinate-lab.html', label: 'Practice in Coordinate lab' }
];
const lab = labMap.find(l => l.days.includes(day));
if (lab) {
  const labLink = document.createElement('p');
  labLink.style.margin = '1rem 0';
  labLink.style.padding = '0.8rem 1rem';
  labLink.style.background = '#f4f7f6';
  labLink.style.borderRadius = '6px';
  labLink.style.borderLeft = '4px solid #1d6b3a';
  const a = document.createElement('a');
  a.href = lab.href;
  a.className = 'worklink';
  a.style.fontWeight = '600';
  a.textContent = lab.label + ' →';
  labLink.append(document.createTextNode('Then practice it hands-on: '), a);
  visualBox.after(labLink);
}

byId('guided').textContent=lesson.together.q;
byId('solution').style.whiteSpace='pre-line';
byId('solution').textContent=lesson.together.solution||lesson.together.hint+' Answer: '+getAnswer(lesson.together)+'.';
byId('activity').textContent=lesson.steps[0][1];
byId('work').href='index.html?lesson=math&day='+day;
byId('work').after(scratchpad(day, 'math', lesson.items, lesson.together?.q));
drawModel(byId('visual'),lesson.skill);
for(const [heading,body] of lesson.steps.slice(2).reverse())byId('activity').after(el('h3',heading),el('p',body));
if(lesson.reader.focusUrl)byId('extra').append(link(lesson.reader.focus,lesson.reader.focusUrl));
for(const p of lesson.items){
  byId('problems').append(el('li',p.q));
  byId('answers').append(el('li',p.answer===undefined?'Example response: '+p.model:getAnswer(p)+' · '+p.hint));
}
for(const [id,target] of [['back',day-1],['next',day+1]]){
  const a=byId(id);if(target<1||target>180)a.hidden=true;else a.href=url(target);
}
const picker=byId('choose');
for(let n=1;n<=180;n++){
  const option=new Option(String(n),String(n));option.selected=n===day;picker.add(option);
}
picker.onchange=()=>location.assign(url(Number(picker.value)));

const strands=[
 ['Number sense and operations',[
  ['NSO.1.1','Place-value changes and powers of ten',[10,88,95,100]],
  ['NSO.1.2','Read, write and expand decimals',[77,176]],
  ['NSO.1.3','Compose and regroup decimals through thousandths',[78,176]],
  ['NSO.1.4','Order and plot decimals',[79,176]],
  ['NSO.1.5','Round decimals to different places',[80,176]],
  ['NSO.2.1','Multiply multi-digit whole numbers',[19,24,25,42]],
  ['NSO.2.2','Long division, two-digit divisors and remainders as fractions',[27,28,30,43]],
  ['NSO.2.3','Add and subtract decimals through thousandths',[83,84,178]],
  ['NSO.2.4','Estimate and calculate decimal products and quotients',[93,94,97,98]],
  ['NSO.2.5','Multiply and divide by one tenth or one hundredth',[95,100]]
 ]],
 ['Fractions',[
  ['FR.1.1','Interpret fractions as division',[30,48,87]],
  ['FR.2.1','Add and subtract unlike fractions and mixed numbers',[62,63,66,67]],
  ['FR.2.2','Multiply fractions and mixed numbers',[73,75,159]],
  ['FR.2.3','Predict and explain the effect of scaling',[74,168]],
  ['FR.2.4','Model both unit-fraction division situations',[156,157,158,160]]
 ]],
 ['Algebraic reasoning',[
  ['AR.1.1','Multistep whole-number problems and interpreting remainders',[15,29,44,169]],
  ['AR.1.2','Solve fraction and mixed-number stories',[60,68,70,159]],
  ['AR.1.3','Solve real-life unit-fraction division problems',[156,157,160]],
  ['AR.2.1','Translate from words to expressions and back',[35,162]],
  ['AR.2.2','Evaluate expressions with grouping and operation order',[163,170]],
  ['AR.2.3','Decide and explain whether an equation is true',[164]],
  ['AR.2.4','Write and solve equations with an unknown',[165,140]],
  ['AR.3.1','Identify and write a numerical pattern rule',[148,149]],
  ['AR.3.2','Build a table from a rule and compare patterns',[147,149]]
 ]],
 ['Measurement',[
  ['M.1.1','Multistep conversions within metric and customary systems',[105,110,115,133]],
  ['M.2.1','Multistep money problems and comparing prices',[85,89,178]]
 ]],
 ['Geometric reasoning',[
  ['GR.1.1','Classify triangles and quadrilaterals by shared properties',[117,119,122,123]],
  ['GR.1.2','Classify right prisms, pyramids, cylinders, cones and spheres',[124,125]],
  ['GR.2.1','Fractional and decimal rectangular area and perimeter',[128,129,134]],
  ['GR.3.1','Pack a rectangular prism with unit cubes',[136,138]],
  ['GR.3.2','Relate layers, base area and the volume formula',[136,137,140]],
  ['GR.3.3','Composite volume and solving for an unknown edge',[139,140,179]],
  ['GR.4.1','Plot ordered pairs and connect coordinate axes to a table',[141,142,143]],
  ['GR.4.2','Interpret coordinates in a real situation',[143,144,145]]
 ]],
 ['Data analysis',[
  ['DP.1.1','Collect and display data in tables, line graphs and line plots',[38,151,154,155]],
  ['DP.1.2','Interpret mean, median, mode and range',[40,152,153,172]]
 ]]
];
const index=byId('coverage');
index.append(el('p','The course uses Florida’s current fifth-grade benchmarks as a coverage guide for this 1988–89 classroom. Days below are examples of where to find each skill. Percent and chance also appear as enrichment.'));
index.append(link('Florida Grade 5 mathematics standards','https://www.fldoe.org/core/fileparse.php/7576/urlt/Grade-5.pdf'));
for(const [area,skills] of strands){
  const section=document.createElement('details');section.append(el('summary',area));index.append(section);
  for(const [code,label,days] of skills){
    const p=el('p',label+' · MA.5.'+code+' ');section.append(p);
    const nav=el('span','');nav.className='topic-days';p.append(nav);
    for(const d of days)nav.append(link('Day '+d,url(d)));
  }
}
index.append(el('h2','All 180 lessons'));
mathPlan.forEach((week,w)=>{
  const section=document.createElement('details');section.append(el('summary','Week '+(w+1)));index.append(section);
  for(const [i,[title]] of week.entries()){
    const d=w*5+i+1,p=el('p','');p.append(link('Day '+d+' · '+title,url(d)));section.append(p);
  }
});
function openIndex(){if(location.hash==='#index'){byId('index').open=true;byId('index').scrollIntoView()}}
window.addEventListener('hashchange',openIndex);openIndex();

linkOutcomes(document.querySelector('main nav') || document.querySelector('nav'),'math',day);

document.getElementById('work').before(rubricPanel(dailyRubrics('math',day,lesson),'assignment-rubric'));

bookNarrator(lesson);
