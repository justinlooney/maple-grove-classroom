import {bookNarrator} from './lesson-voice.js?v=year-1';
import {scratchpad} from './scratchpad.js';
import {dailyRubrics} from './assignment-rubrics.js';
import {rubricPanel} from './rubric-view.js';
import {linkOutcomes} from './outcome-link.js';
import {writingDemonstration,writingHelp} from './writing-demo.js';
import {grammarYear} from './grammar-year.js';
import {compositionYear} from './composition-year.js';
import {bookUrl,englishLesson,stages} from './english-course.js';

const get=id=>document.getElementById(id);
function node(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n}
function link(text,href){const a=node('a',text);a.href=href;return a}
const params=new URLSearchParams(location.search);
const requested=Number(params.get('day')||1);
const day=Number.isInteger(requested)&&requested>=1&&requested<=180?requested:1;
const subject=params.get('subject')==='composition'?'composition':'grammar',other=subject==='grammar'?'composition':'grammar';
const labels={grammar:'Grammar',composition:'Composition'};
const isGrammar=subject==='grammar',l=englishLesson(day,subject);
const week=Math.floor((day-1)/5),j=(day-1)%5;
get('week').textContent='Week '+(week+1)+' · '+['Monday','Tuesday','Wednesday','Thursday','Friday'][j]+' · '+labels[subject]+' · Page '+day;
get('title').textContent=l.title;document.title=l.title+' · '+labels[subject]+' · Maple Grove';
const openPageDirection='Open the grammar side of your handbook to page '+day+'. ';
get('intro').textContent=isGrammar && l.intro.startsWith(openPageDirection) ? l.intro.slice(openPageDirection.length) : l.intro;
get('opposite').href=bookUrl(day,other);get('opposite').textContent='Day '+day+' '+labels[other].toLowerCase();
get('prev').hidden=day===1;get('next').hidden=day===180;
if(day>1)get('prev').href=bookUrl(day-1,subject);
if(day<180)get('next').href=bookUrl(day+1,subject);
for(let d=1;d<=180;d++)get('choose').add(new Option(String(d),String(d),false,d===day));
get('choose').onchange=()=>location.assign(bookUrl(Number(get('choose').value),subject));
if(l.writingDemo){
  get('mentor-label').textContent='At the writing board';
  get('example').replaceWith(writingDemonstration(l.writingDemo));
}else{
  get('mentor-label').textContent='Sentence at the chalkboard';get('example').textContent=l.example;
}
if(isGrammar){
  const task=l.boardPractice;
  get('materials').append(node('h2','Try one at the board'),node('p',task.q));
  const result=node('p');result.setAttribute('aria-live','polite');
  for(const option of task.choices){const b=node('button',option);b.type='button';b.onclick=()=>{result.textContent=(option===task.answer?'Correct. ':'Try again. ')+task.hint};get('materials').append(b)}
  get('materials').append(result);
}else{
  get('materials').append(node('h2','On the writing desk'));
  for(const para of l.passage.split('\n\n'))get('materials').append(node('p',para));
  for(const [text,href] of l.sourceLinks){const p=node('p');p.append(link(text,href));get('materials').append(p)}
}
for(const [a,b] of l.steps){get('steps').append(node('h3',a),node('p',b))}
const notebookUrl='index.html?lesson='+subject+'&day='+day;
function notebookLink(){
  const a=link('Open my Day '+day+' '+subject+' notebook',notebookUrl);
  a.className='worklink';
  return a;
}
get('intro').after(notebookLink());
get('work').href=notebookUrl;
get('problems').after(notebookLink());
get('work').after(scratchpad(day, subject, l.items, l.together?.q));
for(const item of l.items){
  const li=node('li',item.q);
  const review=isGrammar && /^Review from page (\d+)\. /.exec(item.q);
  if(review){
    li.replaceChildren(link('Review from page '+review[1],bookUrl(Number(review[1]),subject)),
      document.createTextNode('. '+item.q.slice(review[0].length)));
  }
  if(item.choices){const choices=node('ul');for(const option of item.choices)choices.append(node('li',option));li.append(choices)}
  if(item.comparison)li.append(writingHelp(item.comparison));
  if(item.rubric)li.append(node('p','Check for: '+item.rubric));
  get('problems').append(li);get('answers').append(node('li',item.answer?item.answer+' · '+item.hint:item.model));
}
const index=get('coverage');
index.append(node('h2','Daily assignments by week'));
for(let w=0;w<36;w++){
  const section=node('details'),list=node('ul');
  section.append(node('summary','Week '+(w+1)+' · '+grammarYear[w].title+' / '+compositionYear[w].title));
  for(let i=0;i<5;i++){
    const d=5*w+i+1,li=node('li','Day '+d+' · ');
    li.append(link(grammarYear[w].days[i].title,bookUrl(d,'grammar')),document.createTextNode(' · '),link(stages[i]+' — '+compositionYear[w].title,bookUrl(d,'composition')));list.append(li);
  }
  section.append(list);index.append(section);
}
const strands=[
 ['Writing and communication','composition',[
  ['ELA.5.C.1.1','Fluent, legible cursive on paper (every Friday)',[5,30,60,90,120,150,180]],
  ['ELA.5.C.1.2','Personal and fictional narrative, scene order, dialogue and description',[1,19,49,75,115,135,179,180]],
  ['ELA.5.C.1.3','Claims, logical reasons, source evidence, elaboration and transitions',[13,30,45,60,85,120,155,175]],
  ['ELA.5.C.1.4','Organized explanatory writing using multiple sources',[10,25,55,70,90,100,110,140,150,160,170]],
  ['ELA.5.C.1.5','Plan, revise with feedback, edit and publish',[1,4,5,58,89,134,174,179]],
  ['ELA.5.C.4.1','Research a question and organize evidence from reliable sources',[21,23,25,96,100,136,140,156,160]],
  ['ELA.5.C.5.2','Plan, draft and revise in a digital notebook',[1,2,4,97,99,177,179]],
  ['ELA.5.C.5.1','Arrange text, visuals or sound to emphasize an idea',[90,120,140,155,170,175]],
  ['ELA.5.C.2.1','Present in sequence using relevant details, appropriate voice, pacing and gestures',[90,120,140,155,170,175]]
 ]],
 ['Conventions for mastery · ELA.5.C.3.1','grammar',[
  ['Modals','Ability, permission, advice, duty, possibility and conditional meaning',[46,47,48,50,51,52,53,55,89,171]],
  ['Clauses and appositives','Use main and subordinate clauses and renaming phrases',[36,38,41,45,71,74,76,79,87,177]],
  ['Shifts in tense and number','Recognize and correct inappropriate shifts',[56,60,61,62,65,66,69,70,166,170,178,179]],
  ['Conjunctions','Join words, phrases and clauses with appropriate relationships',[21,23,25,26,27,28,29,30,31,35,45]]
 ]],
 ['Conventions introduced or extended · ELA.5.C.3.1','grammar',[
  ['Verbals','Gerunds, infinitives and participial phrases',[111,114,116,119,121,125,131,132,133]],
  ['Degrees of comparison','Comparative and superlative adjectives',[101,104,106,108,110,134,174]],
  ['Pronouns','Case, person, number and clear reference',[67,81,83,90,91,95,96,99,168,179]],
  ['Sentence variety','Combine ideas and vary structure for emphasis',[31,38,45,126,127,128,129,130,173]]
 ]],
 ['Editing skills carried forward','grammar',[
  ['Mechanics','Sentence boundaries, quotation marks, apostrophes and capitalization',[5,7,10,136,140,142,145,146,150]],
  ['Word choice and spelling','Suffixes, confused words, precise modifiers and transitions',[151,152,153,154,155,156,160,161,165]]
 ]]
];
index.append(node('h2','Florida fifth-grade skills'),node('p','The links below are examples. Writing projects run from planning to publication each week. The grade-five conventions list distinguishes expected mastery from skills being practiced for later mastery.'));
for(const [title,side,rows] of strands){index.append(node('h3',title));const list=node('ul');for(const [code,text,days] of rows){const li=node('li',code+' · '+text);const bar=node('div');bar.className='topic-days';for(const d of days)bar.append(link('Day '+d,bookUrl(d,side)));li.append(bar);list.append(li)}index.append(list)}
index.append(link('Florida writing benchmarks','https://www.cpalms.org/PreviewIdea/PrintIdea/3349'),document.createTextNode(' · '),link('Florida conventions benchmark','https://www.cpalms.org/PreviewStandard/Preview/15023'));
function openIndex(){if(location.hash==='#index'){get('index').open=true;get('index').scrollIntoView()}}
addEventListener('hashchange',openIndex);openIndex();

linkOutcomes(document.querySelector('main nav') || document.querySelector('nav'),subject,day);

document.getElementById('work').before(rubricPanel(dailyRubrics(subject,day,l),'assignment-rubric'));

bookNarrator(l);
