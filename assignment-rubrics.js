import {criteria} from './rubric-criteria.js';

const local = ['4 · Excellent','3 · Satisfactory','2 · Developing','1 · Needs improvement'];
const state = ['4 · Above grade level','3 · Within grade-level range','2 · Approaching grade level','1 · Below grade level'];
const noEvidence = 'No work yet or no opportunity to observe? Leave the criterion unscored.';
const expression = 'https://www.fldoe.org/file/20102/4-6BESTWritingExpositoryRubric.pdf';
const argument = 'https://www.fldoe.org/core/fileparse.php/20102/urlt/4-6BESTWritingArgumentationRubric.pdf';
const rubric = (title, target, dimensions, options={}) => ({
 title, target, dimensions, levels:local, scale:'Maple Grove classroom rubric', ...options
});
const dimension = key => ({name:criteria[key][0], levels:criteria[key].slice(1)});
const profiles = (keys) => [...new Set(keys)].map(dimension);

function essayRubric(item, mode){
 const arg=mode==='Argument';
 const focus=arg?'claim':'central idea';
 return rubric('Finished '+(arg?'argument':'explanation'),item.q,[
  {name:'Purpose/Structure',levels:[
   'The '+focus+' guides the entire piece. The opening, order of paragraphs, transitions and ending strengthen the reader’s understanding.',
   'Establish a clear '+focus+', organize related ideas in paragraphs, link them and give the reader a fitting ending.',
   'The '+focus+' comes and goes. Some paragraphs connect, but repetition or abrupt transitions interrupt the progression.',
   'The reader cannot identify a consistent '+focus+' or follow a sequence of ideas.']},
  {name:'Development',levels:[
   'Well-chosen evidence from the sources is woven into the writing, credited and interpreted. The explanation makes clear why the evidence strengthens the '+focus+'.',
   'Use relevant evidence from the assigned sources, identify where it came from, and explain it in your own words to develop the '+focus+'.',
   'Some evidence fits, but its source or relevance is unclear, or substantial parts are repeated without explanation.',
   'The response offers little relevant source evidence or explanation of the '+focus+'.']},
  {name:'Language',levels:[
   'Precise words, purposeful sentence variety and a consistent voice strengthen the message. Conventions are well controlled.',
   'Use clear wording, appropriate tone, sentence variety and grade-level writing conventions. The reader can follow your meaning.',
   'Repeated wording, awkward sentences or errors sometimes interrupt meaning.',
   'Vague wording, incomplete sentences or frequent convention errors make meaning difficult to recover.']}
 ],{levels:state,scale:'Florida B.E.S.T. Writing · Grades 4–6 · '+(arg?'Argumentation':'Expository'),url:arg?argument:expression,
 note:'Student-friendly descriptions of the Florida domains. A reviewer judges each domain separately, up to 12 points for the essay. Score other notebook tasks separately.'});
}

function specialSubject(day){
 return day%10===0?'spanish':['cs','art','pe','music','health'][day%5];
}
function skillKeys(subject,task){
 const t=task.toLowerCase();
 if(['math','science','history','cs'].includes(subject)){
  if(/(?:line plot|median|mean and|histogram|line graph|paired masses|plot the data|collect.*measurements)/.test(t))return ['data'];
  if(/(?:design criteria|candidate designs|design brief|criteria and constraints)/.test(t))return ['design'];
 }
 if(subject==='math'){
  if(/fraction|denominator|mixed number|equivalent shares/.test(t)&&!/long division|remainder as a fraction/.test(t))return ['fractions'];
  if(/perimeter|volume|area of|cubic units|unit conversion|centimeters|square units/.test(t))return ['measurement'];
  if(/pattern rule|generate the next|corresponding entr|order of operations|tables from zero/.test(t))return ['pattern'];
 }
 if(subject==='history'){
  if(/timeline|chronolog|equal intervals/.test(t))return ['time'];
  if(/draw a .*map|draw a north|plot both ports|map scale|grid coordinates/.test(t))return ['map'];
  if(/possible effect|how.+could affect|cause and effect|causes and effects/.test(t))return ['cause'];
 }
 if(subject==='grammar'&&/spelling pattern|spell the|correctly spelled/.test(t))return ['spelling'];
 if((subject==='art'||subject==='reading')&&/visible detail|what you see in the image/.test(t))return ['photo'];
 switch(subject){
 case 'math':return [/long division/.test(t)&&/remainder/.test(t)&&/multiplication/.test(t)?'division':/value of the 4 in each number/.test(t)?'place':'math'];
 case 'history':return [/opening-day photo|looking at the photograph and one you can answer/.test(t)&&/neither/.test(t)?'bridge':/timeline|draw a map|map key|coordinates/.test(t)?'model':/both sources|two sources|primary and secondary|creator, date/.test(t)?'source':'history'];
 case 'science':return [/sketch one print/.test(t)?'observation':/carry out|repeat trials|conduct|test one variable|record.*trials/.test(t)?'experiment':/diagram|make a model|draw a model|graph |graph the/.test(t)?'model':'science'];
 case 'grammar':return ['grammar'];
 case 'reading':return [/read aloud|oral reading|discuss with|listener|listening/.test(t)?'speaking':'reading'];
 case 'opening':return [/samaritan/.test(t)&&/desk partner/.test(t)?'help':'opening'];
 case 'cs':return [/program|algorithm|debug|block editor|flight-code|pseudocode/.test(t)&&!/professions|career|responsib.*software/.test(t)?'code':/diagram|chart|spreadsheet/.test(t)?'model':'response'];
 case 'pe':case 'dance':return [/\b(perform|hold|demonstrate|kick|jump|dance to|move through|throw|practice|teach a|play a|swim|dribble|rehearse)\b/.test(t)&&!/^(describe|explain|identify|read|compare|list|investigate|analyze|analyse)\b/.test(t)?'movement':/compare/.test(t)?'comparison':'response'];
 case 'art':return [/curat|exhibit|display/.test(t)?'project':'art'];
 case 'theatre':case 'media':return [/compare|critique|evaluate/.test(t)&&!/perform|produce|create/.test(t)?'comparison':'project'];
 case 'music':return ['music'];
 case 'spanish':return [/in spanish|spanish-language|conversation|spoken|speak|en español|spanish words|target language|translate|greet|in the language|spanish to|spanish speaker/.test(t)?'spanish':/compar/.test(t)?'comparison':'response'];
 case 'health':return ['health'];
 default:return ['response'];
 }
}
function openKey(item,subject,day,lesson,i){
 const q=item.q.toLowerCase();
 if(/hold two comfortable shapes/.test(q))return 'balance';
 if(/outer contour without shading/.test(q))return 'contour';
 if(/greet a classmate, ask how they are/.test(q))return 'greeting';
 if(/save the program you tested and describe your prediction/.test(q))return 'labcode';
 if(/plan with a changed condition, a measurement and one control/.test(q))return 'planningTest';
 
 if(subject==='composition'){
  if(/cursive practice/.test(q))return 'hand';
  if(/^record your sources/.test(q))return 'source';
  if(/^create the display/.test(q))return 'project';
  if(/^leave an editor/.test(q))return 'revise';
  if(/^quote one sentence/.test(q))return 'reflection';
  if(i===0&&lesson.writingDemo){
   return ['plan','draft','develop','revise',lesson.board.endsWith('Narrative')?'narrative':'response'][(day-1)%5];
  }
 }
 if(/^(reflect|record your own|describe one change you made)\b/.test(q))return 'reflection';
 return skillKeys(subject==='special'?specialSubject(day):subject,item.q)[0];
}
function keyedRubric(entries){
 const n=entries.length, indexes=entries.map(entry=>entry.i+1);
 const target='Check '+(n===1?'question ':'questions ')+indexes.join(', ')+'. Match the requested answer, including any required units, notation or form.';
 if(n<4)return rubric('Answer checks',target,[{name:'Each fixed-answer question',levels:[
  'The answer is accurate and uses the form requested.','The response contains an error or uses a different form. Check the worked example and retry.']}],
  {scale:'Maple Grove answer key',levels:['Correct','Revisit'],note:'Check each answer separately. Apply the four-level rubric to the written or practical work.'});
 const high=Math.ceil(n*.9),meet=Math.ceil(n*.75),partial=Math.ceil(n*.5);
 const range=(a,b)=>a===b?String(a):a+'–'+b;
 return rubric('Accuracy across '+n+' answer-key questions',target,[{name:'Correct answers',levels:[
  range(high,n)+' of '+n+' correct.',range(meet,high-1)+' of '+n+' correct.',range(partial,meet-1)+' of '+n+' correct.',range(0,partial-1)+' of '+n+' correct.']}],
 {note:'Use this accuracy band for an attempted set. The notebook lets you correct every answer before handing it in.'});
}
export function dailyRubrics(subject,day,lesson){
 const all=lesson.items.map((item,i)=>({item,i})), fixed=all.filter(({item})=>item.answer!==undefined);
 const result=fixed.length?[keyedRubric(fixed)]:[];
 for(const {item,i} of all){
  if(item.answer!==undefined)continue;
  const mode=(lesson.board||'').split(' · ')[1];
  if(subject==='composition'&&i===0&&lesson.writingDemo&&lesson.board.startsWith('Publish · ')&&['Argument','Explanation','Research'].includes(mode)){
   result.push({...essayRubric(item,mode),title:'Question 1 · '+(mode==='Argument'?'Finished argument':'Finished explanation')});continue;
  }
  const key=openKey(item,subject,day,lesson,i),label='Question '+(i+1)+' · '+criteria[key][0];
  const dims=profiles([key]);
  if(item.rubric)dims[0].levels[1]=item.rubric+' '+dims[0].levels[1];
  result.push(rubric(label,item.q,dims));
 }
 return result;
}
const outcomeCriteria={
 'FL~MA.5.NSO.1.2':['digitForms'],
 'FL~ELA.5.C.1.1':['legible'],
 'FL~SC.5.L.14.1':['bodychart'],
 'FL~PE.5.M.1.6':['aquatic'],
 'FL~MA.5.NSO.2.2':['division'],
 'FL~SS.5.A.1.1':['bridge'],
 'Maple Grove~Opening-002':['help']
};
export function activityRubric(id,c,targets=[]){
 const keys=outcomeCriteria[id]||skillKeys(c.subject,c.task);
 if(!outcomeCriteria[id]){
  if(/^FL~WL\.K12\.NM\.[1-5]\./.test(id))keys[0]='spanish';
  if(c.subject==='cs'&&/instructions|flight route|route into|commands?|route without|edit, run/i.test(c.task))keys[0]='code';
  if(c.subject==='pe'&&/strike|skip|forehand|two targets|balancing|two feet|roll a|catch a|partner game/i.test(c.task))keys[0]='movement';
 }
 const dims=profiles(keys);
 if(c.subject==='composition'&&!outcomeCriteria[id]){
  const text=c.task.toLowerCase();
  const key=/cursive|handwrit/.test(text)?'hand':/draft.*revis|revise|before.and.after/.test(text)?'revise':/listener|orally|presentation/.test(text)?'speaking':/sources?|attribut/.test(text)?'source':/narrative|story/.test(text)?'narrative':/plan or outline/.test(text)?'plan':'response';
  dims.splice(0,dims.length,dimension(key));
 }
 // Several activities share subject-level skills; the requested product and component targets remain specific to this activity.
 if(/with a partner integrate|divide rehearsal responsibilities|negotiate a responsibility|record who contributed/.test(c.task.toLowerCase()) && !keys.includes('collaboration'))dims.push(dimension('collaboration'));
 const goals=[...new Set(targets)];
 return rubric(c.title,c.task,dims,{expect:goals.join(' • ')});

}
export {noEvidence};
