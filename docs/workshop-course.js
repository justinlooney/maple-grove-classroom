import {addPractice} from './curriculum-practice.js';
import units from './studio-units.js';
import missions from './flight-missions.js';
import spanish from './spanish-lessons.js';
import seminars from './seminar-days.js';

const studio=['Art','PE','Music','Health'];
const stages=['Explore','Practice','Develop','Change one feature','Rehearse and revise','Exhibit'];
export function special(day){
 const w=Math.floor((day-1)/5),j=(day-1)%5,n=Math.floor(w/2);
 let title,lesson,task,model,focus,mission,dialog;
 if(j===4&&w%2===0){
  mission=missions[n];title='Computer lab · '+mission.title;lesson=mission.task;
  focus='Read the grid as (east, north). Each run starts at (0,0). Write one command per line.';
  task='Use the flight-code lab. Save the program you tested and describe your prediction, observed route and one correction or test.';
  model=mission.model.join('\n')+'\nThis route reaches ('+mission.target.join(',')+'). Compare the trace with your prediction and identify a specific movement.';
 }else if(j===4){
  dialog=spanish[n];title='Spanish · '+dialog.title;lesson=dialog.dialog+'\n\n'+dialog.gloss;task=dialog.task;
  focus='Listen to the Spanish first or ask someone to read it. Cover the English, respond aloud, then compare your interpretation.';
  model=dialog.model;
 }else{
  const u=units.filter(u=>u.subject===studio[j])[Math.floor(w/6)];
  title=u.title+' · '+stages[w%6];lesson=u.lesson;task=u.tasks[w%6];
  focus='Work with today’s materials. Perform or make something first, then document what another person could observe.';
  model='Describe your actual '+({Art:'artwork',Music:'performance',PE:'movement trial',Health:'scenario or demonstration'}[u.subject])+'. Identify the specific choice you made, what happened and what you would keep or revise.';
 }
 return addPractice({title,board:title,intro:focus,passage:lesson,reader:{book:'Maple Grove Studio Book',chapter:title,pages:String(day),pdf:'workshop-book.html?subject=special&day='+day,plan:'5 min demonstration · 17 min studio practice · 8 min performance and reflection'},
  activity:'At the studio table',steps:[['Today’s assignment',task],['Document your work','Record enough detail for another pupil to reproduce or interpret what you did.']],mission,dialog,
  items:[{q:task+(j<4?' Describe the work or performance and one observable detail in your notebook.':''),model,rubric:j===4&&dialog?'Communicate the intended meaning, respond to the prompt and use an expression from the lesson.':'Complete the activity and support your reflection with a specific observed result.'}]},'special',day);
}

const archive='https://www.archives.gov/';
const sources={
 'history:24':[['Wampanoag perspectives · National Museum of the American Indian','https://americanindian.si.edu/nk360/']],
 'history:30':[['Roger Williams National Memorial · People','https://www.nps.gov/rowi/learn/historyculture/people.htm']],
 'history:48':[['National Park Service · Boston Massacre and Revere’s engraving','https://www.nps.gov/articles/000/boston-massacre.htm'],['Witness testimony · classroom transcript','https://teachtnhistory.org/File/Boston_Massacre_Trial_Testimony.pdf']],
 'history:72':[['Springfield Armory · History and culture','https://www.nps.gov/spar/learn/historyculture/index.htm']],
 'history:88':[['National Archives · Rights and the debate over ratification',archive+'founding-docs/bill-of-rights/how-did-it-happen']],
 'history:119':[['National Park Service · Lowell','https://www.nps.gov/lowe/learn/historyculture/index.htm'],['Map Lowell and New Bedford','https://www.openstreetmap.org/#map=7/42.1/-71.2']],
 'history:133':[['Mashpee’s struggle for autonomy · Colonial Society of Massachusetts','https://www.colonialsociety.org/node/1407']],
 'history:149':[['Gettysburg · National Park Service','https://www.nps.gov/gett/learn/historyculture/index.htm'],['Vicksburg · National Park Service','https://www.nps.gov/vick/learn/historyculture/index.htm']],
 'history:158':[['Montgomery bus boycott · King Institute','https://kinginstitute.stanford.edu/montgomery-bus-boycott']],
 'history:160':[['National Archives · Civil Rights Act of 1964',archive+'milestone-documents/civil-rights-act'],['National Archives · Voting Rights Act of 1965',archive+'milestone-documents/voting-rights-act']],
 'science:99':[['USGS · Where is Earth’s water?','https://www.usgs.gov/water-science-school/science/where-earths-water']],
 'science:100':[['USGS · Runoff','https://www.usgs.gov/water-science-school/science/runoff-surface-and-overland-water-runoff'],['EPA · Green infrastructure','https://www.epa.gov/green-infrastructure/about-green-infrastructure']]
};
export function extendLesson(base,side,day){
 return addPractice(withSeminar(base,side,day),side,day);
}
function withSeminar(base,side,day){
 const record=seminars[side]?.[day];if(!record)return base;
 const [name,reading,q,model]=record;
 return {...base,workshopTitle:name,originalItemCount:base.items.length,
  steps:[...base.steps,[name,reading+' '+q]],
  sourceLinks:[...(base.sourceLinks||[]),...(sources[side+':'+day]||[])],
  items:[...base.items,{q:name+' · '+q,rubric:'Check accuracy, use specific evidence or a labeled model, and explain how it supports your answer.',model}]};
}
