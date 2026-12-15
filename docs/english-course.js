import {writingWorkshop,teachWriting} from './writing-workshop.js';
import {extendLesson} from './workshop-course.js';
import {grammarYear} from './grammar-year.js';
import {compositionYear} from './composition-year.js';
// Wednesday reflection on a sentence the writer added. Every version asks for the same evidence
// (a quoted sentence and its job), so the week's model answer fits each one.
const addedPrompts=[
 'Quote one sentence you added today. What does it help your reader understand?',
 'Quote a sentence you added that a reader would miss if it were gone. What would be unclear without it?',
 'Quote one new sentence and name its job: explain, show, connect or conclude. How does it do that job?',
 'Which sentence from today’s writing would you read aloud to a classmate? Quote it and explain what it adds to the piece.',
 'Quote a sentence you added with a specific detail: a name, number, sound or action. How does that detail help your reader?',
 'Quote a sentence you added that links two ideas or events. How does it help your reader follow along?'
];
const stop=s=>/[.!?…”’"]$/.test(s.trim())?s.trim():s.trim()+'.';

const sourceShelf={
  '@shuttle':['NASA · STS-26 mission record','Discovery launched on September 29, 1988. Its main payload was a tracking and data relay satellite.','https://www.nasa.gov/mission/sts-26/'],
  '@archive':['Smithsonian · STS-26 film catalog','The National Air and Space Museum catalog identifies Discovery and gives September 29 and October 3, 1988, as its launch and landing dates.','https://www.si.edu/object/archives/components/sova-nasm-2022-0002-ref9'],
  '@weather':['NOAA JetStream · Climate vs. Weather','Weather describes conditions over a short interval. Climate describes long-term patterns; climate normals typically draw on thirty years of observations.','https://www.noaa.gov/jetstream/global/climate-vs-weather'],
  '@rights':['National Archives · Bill of Rights transcript','The First Amendment includes the freedom to petition the government to seek a remedy for grievances. Inspect the wording in the first amendment.','https://www.archives.gov/founding-docs/bill-of-rights-transcript'],
  '@usgs':['USGS Water Science School · The water cycle','Water can spend time in the ocean, atmosphere, rivers or ground. It moves between these stores by processes including evaporation and infiltration.','https://www.usgs.gov/water-science-school/water-cycle'],
  '@rain':['NASA Precipitation Education · The Water Cycle','Precipitation carries water from the atmosphere to the surface. Evaporation sends water vapor into the air, and condensation can form liquid droplets.','https://gpm.nasa.gov/education/water-cycle'],
  '@planets':['NASA Science · About the Planets','Eight planets orbit the Sun. Mercury, Venus, Earth and Mars are the inner rocky planets. Jupiter and Saturn are gas giants; Uranus and Neptune are ice giants.','https://science.nasa.gov/solar-system/planets/'],
  '@spaceplace':['NASA Space Place · All About the Planets','The planet profiles describe individual worlds. Compare Earth’s rocky surface with Jupiter’s gaseous outer layers, then compare their positions in the solar system.','https://spaceplace.nasa.gov/planets/en/']
};
export function projectSources(project){
  return project.sources.map(card=>{
    if(sourceShelf[card])return sourceShelf[card];
    const [label,body]=card.split(' — ');
    return [label,body,null];
  });
}
export const stages=['Plan','Draft','Develop','Revise','Publish'];
export const bookUrl=(day,subject)=>'english-book.html?subject='+subject+'&day='+day;
function reader(day,subject,chapter){
  return {book:'The Fifth-Grade English Handbook',chapter,pages:String(day),pdf:bookUrl(day,subject),
    plan:subject==='grammar'?'5 min at the board · 6 min model · 10 min practice · 4 min edit':'5 min mini-lesson · 5 min mentor text · 20 min writing workshop · 5 min conference or check'};
}
function exampleChoice(day){
  const entry=grammarYear[Math.floor((day-1)/5)].days[(day-1)%5];
  return {q:entry.q,answer:entry.right,choices:(day+Math.floor(day/4))%2?[entry.other,entry.right]:[entry.right,entry.other],hint:entry.why};
}
function written(q,rubric,model){return {q,rubric,model}}
function grammar(day){
  const w=Math.floor((day-1)/5),j=(day-1)%5,unit=grammarYear[w],entry=unit.days[j];
  const checkpoint=day%45===0;
  const items=[exampleChoice(day)];
  if(day>1){
    const back=Math.max(1,day-(day>15?13:day>6?5:1));
    const review=exampleChoice(back);items.push({...review,q:'Review from page '+back+'. '+review.q});
  }
  const tasks=[
    written(unit.apply,'Show the requested forms in your own language. Name the grammatical choice you made.',unit.applicationModel),
    written('Explain your choice for “'+entry.title+'.” Then write a fresh example for a partner using the same rule.','Give the reason in your own words and demonstrate the rule in a different sentence.',entry.why+' Another illustration from the lesson: '+unit.applicationModel),
    written('Try this in your own draft. '+unit.apply+' Copy the sentence you most want to use.','Make the sentence fit your subject. Identify the part that illustrates today’s rule.',unit.applicationModel),
    written('Design a two-choice editing challenge about '+unit.title.toLowerCase()+'. Give the intended meaning, two choices and an explanation of your key.','Make one choice fit the stated purpose. Show exactly why the other needs a change.',entry.q+' Choices: '+entry.right+' / '+stop(entry.other)+' Key: '+stop(entry.right)+' '+entry.why),
    written(unit.apply+' Read the result aloud and explain one edit or one choice you kept.','Supply the requested example and explain its effect on the reader.',unit.applicationModel+' Today’s check illustrates the decision: '+entry.why)
  ];
  items.push(tasks[j]);
  if(checkpoint)for(const previous of [Math.floor(day/3),Math.floor(2*day/3)]){const review=exampleChoice(previous);items.push({...review,q:'Quarter review · '+review.q})}
  const boardDay=w*5+(j+2)%5+1;
  return {title:entry.title,board:unit.title,reader:reader(day,'grammar',unit.title),
    intro:'Open the grammar side of your handbook to page '+day+'. '+unit.rule,
    passage:unit.rule,example:unit.example,boardPractice:exampleChoice(boardDay),activity:'At your desk',
    steps:[['Try the daily edit',entry.q+' Read both options in your notebook before you decide.'],['Apply the rule',tasks[j].q]],items};
}
const genre={
  Narrative:{shape:'a sequence of events',parts:'an opening scene, a turning point and an ending that follows from it',moves:'Use dialogue or a precise detail to reveal a character. Use a time or place transition where the scene changes.',test:'Can a reader say what changed and point to the action or line of dialogue that shows it?',criteria:['Events follow a clear sequence and the ending follows from what happened.','Purposeful dialogue, description and transitions bring the scene to life.']},
  Argument:{shape:'a claim with reasons',parts:'a clear claim, at least two logically ordered reasons and a conclusion',moves:'Attribute relevant evidence to both records. After each detail, explain how it supports your reason. Address another reasonable view.',test:'Can a reader distinguish your reason from the evidence and explain why that evidence supports it?',criteria:['A clear claim is supported by logical reasons and a fitting conclusion.','Evidence from the sources is attributed, relevant and explained.']},
  Explanation:{shape:'an organized explanation',parts:'an introduction, grouped details and a conclusion that answers the central question',moves:'Use both sources. Paraphrase and name each one. Add an example or comparison that explains what the details mean. Vary the transitions between sections.',test:'Can a reader explain the topic from your paragraphs and tell which source supports each major detail?',criteria:['Information is grouped in a sequence, comparison or cause-and-effect structure.','Details from both sources are credited and elaborated in the writer’s own words.']}
};
genre.Research={...genre.Explanation,test:'Can the reader trace two details to their sources and see how they answer the research question?'};
function composition(day){
  const week=Math.floor((day-1)/5),j=(day-1)%5,p=compositionYear[week],g=genre[p.kind],narrative=p.kind==='Narrative';
  const sources=projectSources(p),sourceText=sources.map(([label,body])=>label+' — '+body).join('\n\n');
  const audience='Write for '+p.audience+'. ', goal=p.prompt;
  const demo=writingWorkshop(p,week+1,j,sources);
  const research=p.kind==='Research'?' State a focused question, inspect who produced each source and what it can establish, then organize paraphrased notes under a heading with source credits.':'';
  const plan=narrative?'List three events in order. Add a line a character might say and one detail a reader could see or hear.':'Organize two reasons or subtopics. Under each, name a source and jot a detail in your own words. Distinguish the source detail from your explanation.';
  const instructions=[
    'Make a plan for “'+p.title+'.” '+audience+goal+' '+plan+research,
    'Start your draft of “'+p.title+'.” Write an opening paragraph and a first body paragraph for '+p.audience+'. Use your plan for '+g.shape+'. '+(narrative?'Place the reader in the scene and show the next action.':'Name a source for a detail and explain how it supports the first reason or subtopic.'),
    'Continue “'+p.title+'.” Reopen the draft or start from your plan. Develop the middle and write an ending so the piece now has '+g.parts+'. '+p.focus,
    'Revise the whole draft of “'+p.title+'” using feedback. Ask a classmate or adult: '+g.test+' If working alone, use Mrs. Ellis’s conference question below. Paste or copy your draft, then make a change that improves meaning or organization.',
    'Publish “'+p.title+'” for '+p.audience+'. Enter the complete final piece in paragraphs. Include '+g.parts+'. '+g.moves+' Check spelling, capitalization and punctuation. Sign a letter if you chose letter form.'
  ];
  const tasks=[written(instructions[j],demo.criteria,demo.model)];
  if(j===0&&!narrative)tasks.push(teachWriting(written('Record your sources. Who made each card or reference? Which question can each answer, and what is one limit?', 'Name both sources, describe their usefulness and identify a specific limit.',demo.notes),'Writing a source note','I used two sources. They prove everything.',demo.notes,'Keep the source name next to its information. State one question it cannot answer.'));
  if(j===2){
    const model='A sentence I added: '+demo.added+'\nIts job in the paragraph: '+demo.addedJob;
    tasks.push(teachWriting(written(addedPrompts[week%addedPrompts.length], 'Quote the sentence and explain its job in this particular piece.',model),'Explaining your addition','I added a sentence because my paper was short.',model,'Point to the words and explain what the reader now sees, learns or understands.'));
  }
  if(j===3)tasks.push(teachWriting(written('Leave an editor’s note. Name the feedback, quote a before-and-after change for meaning, and identify one punctuation, spelling or grammar check.','Show one change that helped your reader and one check for conventions.',demo.editor),'Writing an editor’s note','I fixed stuff and checked everything.',demo.editor,'A partner can find the changed passage and repeat the proofreading check.'));
  if(j===4){
    const tips=['Keep the baseline steady and leave a small gap between words.','Practice a smooth exit stroke into the next lowercase letter.','Compare the heights of short letters and tall loops.','Slow down at joins between round letters so a and o remain distinct.','Keep the downstrokes parallel and let the pen move lightly.','Practice the capital that begins your heading, then connect the lowercase letters.'];
    tasks.push(written('Cursive practice on paper. Copy a short selection from your piece in print for one minute and in joined cursive for one minute. '+tips[week%tips.length]+' Record legible words in each trial. Identify a join, spacing choice or letter you will practice.', 'Compare actual writing at a comfortable pace. Ask a reader to circle a hard-to-read word. Use your own counts and keep the sheet.', 'Example log: 12 legible words in print, 10 in cursive. I could read my words, but my lowercase a sometimes resembled o. Next time I will close the oval before the exit stroke.'));
  }
  const media=[18,24,28,31,34,35].includes(week+1);
  if(media&&j===4)tasks.push(written('Create the display on paper or digitally. Place a labeled diagram, chart, picture or sound cue beside the passage it explains. Present it aloud in logical order at an understandable volume and pace. Look toward the listeners and point to a detail when you explain it. Record your caption, placement and one listener or rehearsal note.', 'Produce the display and identify what the arrangement emphasizes. Explain the connection aloud.',p.focus+' I would introduce the main point first, pause at the display and explain how its selected detail supports the passage.'));
  if(j===4){
    const handwriting=tasks[1];
    tasks[1]=teachWriting(handwriting,'Recording handwriting practice','My handwriting was good.',handwriting.model,'Time both trials separately. Enter your own legible word counts, name one join or letter and describe what you will practice.');
    if(media){
      const [weak,caption]=demo.display;
      const model=caption+' Rehearsal note (example): I paused beside the labeled detail so the listener could find it before I continued.';
      tasks[2]=teachWriting({...tasks[2],model},'Presenting your display',weak,model,'Match the label, the placement and your spoken explanation to the same passage. Record what actually happened in your rehearsal.');
    }
  }
  return {title:p.title+' · '+stages[j],board:stages[j]+' · '+p.kind,reader:reader(day,'composition',p.title),
    intro:audience+goal+' '+demo.how,passage:sourceText,example:demo.strong,writingDemo:demo,activity:'Writing workshop',sourceLinks:sources.filter(s=>s[2]).map(s=>[s[0],s[2]]),
    steps:[['Today’s writing',instructions[j]],['Mrs. Ellis’s conference question',p.focus+' '+g.test],['Before you hand it in',demo.criteria]],items:tasks};
}
export function englishLesson(day,subject){
  const lesson=extendLesson(subject==='grammar'?grammar(day):composition(day),subject,day);
  if(subject==='composition'&&lesson.writingDemo.independent){
    const [weak,strong,reason]=lesson.writingDemo.independent;
    const last=lesson.items.length-1;
    lesson.items[last]=teachWriting(lesson.items[last],'Practice on a different case',weak,strong,reason+' Apply this move to the assigned case in your own words.');
  }
  return lesson;
}
