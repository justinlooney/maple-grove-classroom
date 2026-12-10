import {weeklyExamples} from './writing-examples.js';

const questions={
  5:'When did Discovery fly on STS-26, and what did it carry?',
  8:'What can one afternoon’s rain gauge tell us about weather and climate?',
  16:'What does a petition record, and what evidence would show its result?',
  20:'Where can water from one rainstorm go?',
  28:'What do the eight planets share, and how do Earth and Jupiter differ?',
  32:'Where does a shrinking puddle’s water go, and how can it become visible again?'
};
const limits={
  2:'The route log records two visitors. Their pause identifies a possible confusing turn; it cannot tell how every visitor will travel.',
  3:'The germination log measures early shoots. It does not measure how easily someone could sketch the parts of a seed.',
  5:'The film catalog checks dates. The mission record supplies the payload detail.',
  6:'The tally counts questions from these twenty visitors. It cannot tell whether a new sign will work until the class tests one.',
  8:'The station card covers one afternoon. Use the reference to explain what a climate record would require.',
  9:'Three flights per design give evidence about this trial. They cannot guarantee where the next flight will land.',
  11:'Only these three materials were tested. The procedure would need another test for a different mixture.',
  12:'This audit describes two sheets from one practice round. It cannot prove every future solo sheet will have two errors.',
  14:'The messenger cannot see the repair from the line. The gatekeeper cannot see the whole line from the booth.',
  16:'The signed sheet records a request. A dated school reply would be needed to report a decision.',
  17:'Nine loans count borrowing on one visit. The count alone cannot measure a wing’s interest in reading.',
  18:'The circle around Friday is visible. It does not identify the reader or prove that anyone attended.',
  20:'The two references describe possible pathways. Neither measures how much of this particular shower went underground.',
  21:'One diary entry describes one delay. The route sheet gives distances but omits conditions on most days.',
  22:'A deeper groove and a new pile show where grains moved. The log gives no exact mass of sand.',
  24:'The storm photo shows one afternoon. A monthly average cannot tell exactly what happened that particular afternoon either.',
  25:'One equal-water trial compares these panels. It leaves other amounts, angles and storms untested.',
  26:'The log measures height. There are no harvest weights on either card.',
  28:'A planet profile describes a world. A diagram with evenly spaced labels cannot be used to measure distances.',
  30:'The switch trials explain these two results. They do not explain every lamp that fails.',
  31:'The tally is from one noisy room. It cannot predict how many people will hear the clip in a quiet room.',
  32:'The references explain processes. They do not measure how much water actually left this puddle.',
  34:'The two logs can be paired by time. Neither gives the aircraft’s direction of approach.',
  35:'Both teams measured sideways misses. Neither measured forward distance.'
};

const displayModels={
  18:['Picture of something old.','Beside paragraph 1: label inked letters, paper and press plate. Caption: “The plate pushes paper against the inked letters.” Point to each part as you explain how a copy is made.'],
  24:['Rain picture.','Beside the claim: give the large graph a horizontal month axis and a vertical rainfall axis. Caption: “Monthly averages over thirty years.” Put the dated storm photo beside it. Point out which display can answer a question about a usual month.'],
  28:['Planets are cool.','Beside the comparison: label Earth “inner, rocky” and Jupiter “outer, gas giant.” Caption: “Grouped by position and properties; spacing is not to scale.” Point to the labels as you explain one difference.'],
  31:['Two sounds.','Play the strong pluck beside a sketch labeled “wider vibration,” then the gentle one beside “smaller vibration.” Caption: “Same band and box, different plucks.” Pause after each clip so listeners can match it to its sketch.'],
  34:['Planes and weather.','Beside paragraph 2, make two rows under Time / Flight / Wind: 10:00 / A / east; 10:15 / B / calm. Caption: “Wind at the recorded landing times.” Point to one row and explain why it gives no approach direction.'],
  35:['Best plane!','Beside the claim, label the chart “Sideways error in centimeters.” Show flat and folded results for each team. Point to Team 2’s folded range of 4–6 cm and explain what a smaller miss means.']
};

const independent={
  45:['I went there. It was fun.','The last bus was already rumbling when I spotted a mitten on the steps. A red thread hung from its thumb. I waved it at the window. The driver opened the door, and a little boy held up its matching pair.','The red thread gives the narrator something to notice. Waving changes what happens next. Use the clue in your own case to motivate a different decision.'],
  90:['The second line moved faster, so the new sign definitely worked.','At one lunch, 14 of 18 children picked up a tray in the signed line and 10 of 18 did in the other. I would test the sign again: one line might have had a faster server. Switch the sign to the other line and count again.','Report both groups. Recommend a next step and name another possible cause.'],
  135:['One date must be wrong.','The printer’s slip dates the school play programs to May 3. It tells us when copies were ready.\n\nThe stage manager’s diary places the first performance on May 8. Programs can be printed before a play opens. A dated ticket could help check the performance date.','Give each source its own job. Different dates can describe different events.'],
  180:['The new paper must make every plane fly farther.','Four card planes traveled 6–8 tiles, while four thin-paper planes traveled 3–5. Only the card team recorded its throwing height. For a fair follow-up, fold the same design, launch from one height and repeat each test.','Name the observed pattern, the missing condition and the controls for a fairer test.']
};

function draftText(project,week){
  const paragraphs=[...project.paragraphs];
  if(week===3)paragraphs[1]=paragraphs[1].replace('The sketch team','According to the sketch notes, the team');
  if(week===8)paragraphs[0]=paragraphs[0].replace('At noon it read','On the station card, at noon it read');
  if(week===16)paragraphs[0]+=' I checked the wording in the National Archives transcript.';
  if(week===21)paragraphs[1]=paragraphs[1].replace('The diary gives','The day-three diary entry gives');
  if(week===26)paragraphs[1]='The practice tray card shows that light and soil stayed the same. The growth log gives the less crowded tray an average height of 16 centimeters and the crowded tray 11. That five-centimeter difference matters if we want taller plants to observe.';
  if(week===36){
    paragraphs[0]=paragraphs[0].replace('Dear next fifth grader, on','Dear next fifth grader,\n\nOn');
    paragraphs[2]+='\n\nYour friend,\nAlex';
  }
  return paragraphs;
}

export function writingWorkshop(project,week,stage,sources){
  const e=weeklyExamples[week-1], narrative=project.kind==='Narrative',argument=project.kind==='Argument';
  const paragraphs=draftText(project,week),full=paragraphs.join('\n\n');
  const [before,after]=project.edit.split(' → ');
  const notes=narrative?[e.noteA,e.noteB]:[sources[0][0]+': '+e.noteA,sources[1][0]+': '+e.noteB];
  const plan=[...(questions[week]?['My research question: '+questions[week]]:[]),project.outline,...notes].join('\n');
  const planLesson=narrative?'Pick one moment. Make three short notes: what starts it, what choice someone faces, and what changes. Add words someone might say and a detail you could see or hear.':
    argument?'Name your decision and the reason it matters to your audience. Put a useful fact from each card beside a reason. Make room for a reader who might choose differently.':
    questions[week]?'Write a question small enough for the two records to answer. Give each part of your question a heading. Put a fact under each heading in your own words and name the source beside it.':
    'Ask what your reader should understand by the end. Put the steps or ideas in a useful order. Under each one, write a detail in your own words and the card it came from.';
  const draftLesson=narrative?'Start where something happens. Give the reader a place and a character doing something. Start a new paragraph when the action shifts or someone responds.':
    argument?'Give your audience a decision in the opening paragraph. In the next, introduce a reason, name evidence from a card and finish the thought: how does that evidence support your decision?':
    'Use the first paragraph to introduce the question or task. Start a new paragraph for the next idea. Name the source for one detail, then explain what that detail helps the reader understand.';
  const developLesson=narrative?'Read the middle slowly. Stop where a reader might ask “What did the character actually do?” Add an action or line of dialogue there. End by showing something that changed because of the choice.':
    argument?'Underline a reason. Beside it, add evidence with its source and a sentence explaining why it matters. Give another reasonable view a fair hearing. End with the decision the evidence supports.':
    'Find a jump between ideas in your draft. Add a detail from the second source, name it, and explain its connection. Finish by answering the question you opened with.';
  const models=[plan,paragraphs.slice(0,2).join('\n\n'),full,full,full];
  const lessons=[
    [planLesson,e.thinPlan,plan,narrative?'The broad plan leaves out the choice that will hold the scene together. The stronger plan gives you an action, a decision and details you can turn into sentences.':'The first plan leaves the reader’s question unanswered. The stronger plan orders the ideas and gives each source a job.'],
    [draftLesson,e.weakOpening,paragraphs[0],e.openingFix],
    [developLesson,e.weakMiddle,paragraphs[1],e.middleFix],
    ['Read one line aloud and ask where a reader might need proof or a clearer picture. Underline the vague or unsupported words. Replace them with a detail; read both versions aloud to hear the difference.',before,after,e.revisionTip],
    ['Read the whole piece once for meaning. Check a second time for capitals, agreement, spelling and end marks. Read the edited sentence in its paragraph and make sure your ending still fits the opening.',e.typo,e.corrected,e.proofRule]
  ];
  const [how,weak,strong,reason]=lessons[stage];
  const criteria=[
    narrative?'Three ordered events, one possible line of speech and one visible or audible detail.':'Two ordered reasons or subtopics, a detail credited to each source'+(questions[week]?' and a focused research question.':'.'),
    'Two paragraphs: an opening for your audience and a first body paragraph that develops one idea.',
    'A complete draft with a developed middle and a fitting ending. Identify one sentence you added and what it does.',
    'A revised draft and an editor’s note showing one change in meaning and one specific proofreading check.',
    'Your complete edited piece, divided into paragraphs for your audience. Check the extra notebook tasks below.'
  ];
  return {how,weak,strong,reason,criteria:criteria[stage],model:models[stage],notes:notes.join('\n')+(narrative?'':'\nLimit: '+limits[week]),proof:e.proofRule,
    editor:'Feedback: '+e.middleFix+'\nEarlier draft: '+e.weakMiddle+'\nRevised passage: '+paragraphs[1]+'\nProofreading example: “'+e.typo+'” becomes “'+e.corrected+'” '+e.proofRule,
    added:paragraphs[1].match(/^.*?[.!?](?:[”’]|$|\s)/)?.[0].trim()||paragraphs[1],addedJob:e.addedJob,
    display:displayModels[week],independent:stage===4?independent[week*5]:undefined};
}

export function teachWriting(item,heading,weak,strong,reason){
  return {...item,comparison:{heading,weak,strong,reason}};
}
