import {lessonVoice} from './lesson-voice.js?v=year-1';
import {stickers} from './rewards.js';
import {today} from './learn-store.js';
import {scratchpad} from './scratchpad.js';
import {dailyRubrics} from './assignment-rubrics.js';
import {rubricPanel} from './rubric-view.js';
import {linkOutcomes} from './outcome-link.js';
import {mathCourse} from './math-course.js';
import {reviewPanel,reviewStatus} from './notebook-review.js';
import {writingDemonstration,writingHelp} from './writing-demo.js';
import {timelineActivity} from './timeline-activity.js';
import {sourceFigure} from './history-figure.js';
import {evidenceLab} from './evidence-lab.js';
import {readerPanels} from './reader-panels.js';
import {mountFlight,spanishAudio} from './flight-lab.js';
import {periods,clock,dayLabel,assignment,matches} from './day-schedule.js';
import * as ai from './ai-helper.js';
import {studentName,firstName} from './profiles.js';
import {teachButton, teach, lessons as picLessons} from './teach.js?v=year-1';
import {lessonForSubject} from './teach-lessons.js';
import {lessonSteps} from './lesson-steps.js';
import './student-guard.js';
const selfCriteria=[['answer','I answered every part of the question.'],['evidence','I used a detail, example or number from the lesson.'],['writing','My sentences are complete, with capitals and end marks.']];

const $=id=>document.getElementById(id);
const namespace='maple-school-v1:';
function read(key,fallback){try{return JSON.parse(localStorage.getItem(namespace+key))??fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem(namespace+key,JSON.stringify(value));return true}catch{return false}}
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function action(label,fn,plain=false){const b=el('button',label,plain?'plain':'');b.type='button';b.onclick=fn;return b}
// Optional AI helper panel: a writing coach for composition and short hints on one question.
function aiPanel({l,p,day,slot,start,end,save,coachOn,helpOn}){
 const box=el('details',undefined,'ai-panel'),subject=periods[slot].key;
 box.append(el('summary',coachOn&&helpOn?'Writing coach and question help':coachOn?'Writing coach':'Ask about a question'));
 box.append(el('p','This helper runs on this computer. It can be wrong, so check what it says against the lesson. A grown-up can read everything you ask it. '+ai.credit(),'ai-note'));
 const out=el('div',undefined,'ai-out');out.setAttribute('aria-live','polite');
 const busy=on=>box.querySelectorAll('button').forEach(b=>b.disabled=on);
 const progress=e=>{out.textContent='Getting the helper ready… '+Math.round((e.progress||0)*100)+'%'};
 async function ready(){
  if(await ai.isReady())return true;
  out.textContent=ai.supported()?'The helper is not set up on this computer yet. Ask a grown-up to open Grown-ups and prepare it.':'This browser cannot run the helper. A grown-up can try Chrome or Edge on a computer.';
  return false;
 }
 if(coachOn){
  const used=(p.coach||[]).length,left=ai.limits.coachPerPage-used;
  const idx=l.items.findIndex(it=>it.answer===undefined);
  box.append(el('h4','Writing coach'),el('p',left>0?'The coach reads your writing and suggests one strength and one next step. You can ask '+left+' more '+(left===1?'time':'times')+' on this page, so revise between asks.':'You have used all the coach’s visits for this page.','ai-note'));
  const last=(p.coach||[]).at(-1);
  if(last)box.append(coachView(last));
  if(left>0&&idx>=0)box.append(action('Ask the writing coach',async()=>{
   if(!(await ready()))return;
   busy(true);out.textContent='The coach is reading your writing…';
   try{
    const r=await ai.coach({day,subject,item:l.items[idx],answer:p.answers[idx]||''},progress);
    if(r.error){out.textContent=r.error;return}
    p.coach=[...(p.coach||[]),{at:new Date().toISOString().slice(0,10),strength:r.strength,next:r.next,scores:r.scores}].slice(-ai.limits.coachPerPage);save();
    out.replaceChildren(coachView(p.coach.at(-1)));
   }catch(e){out.textContent='The helper had a problem. Try again later, or raise your hand for Mrs. Ellis’s hint.'}
   finally{busy(false)}
  },true));
 }
 if(helpOn){
  const asked=p.helpAsks||0,left=ai.limits.helpPerPage-asked;
  box.append(el('h4','Ask about a question'));
  if(left<=0)box.append(el('p','You have used all your questions for this page. Raise your hand for Mrs. Ellis’s hint.','ai-note'));
  else{
   const pick=el('select'),ask=el('textarea'),lab1=el('label','Question '),lab2=el('label','What are you stuck on?');
   for(let i=start;i<end;i++)pick.add(new Option(String(i+1),String(i)));
   ask.maxLength=ai.limits.askLength;ask.rows=2;ask.placeholder='For example: I don’t know where to start.';
   lab1.append(pick);lab2.append(ask);
   box.append(lab1,lab2,el('p',left+' '+(left===1?'question':'questions')+' left on this page. The helper gives hints, not answers.','ai-note'),action('Ask the helper',async()=>{
    if(!ask.value.trim()){out.textContent='Type your question first.';return}
    if(!(await ready()))return;
    busy(true);out.textContent='Thinking…';
    try{
     const r=await ai.help({day,subject,lesson:l,index:+pick.value,ask:ask.value},progress);
     if(r.error){out.textContent=r.error;return}
     p.helpAsks=(p.helpAsks||0)+1;save();
     out.replaceChildren(el('p','Helper: '+r.reply,'ai-reply'));ask.value='';
    }catch(e){out.textContent='The helper had a problem. Try again later, or raise your hand for Mrs. Ellis’s hint.'}
    finally{busy(false)}
   },true));
  }
 }
 box.append(out);
 return box;
}
function coachView(c){
 const d=el('div',undefined,'ai-reply');
 d.append(el('p','What works: '+c.strength),el('p','Next step: '+c.next));
 return d;
}
const subjectInk={opening:'#5e6b36',math:'#275875',reading:'#a8401b',grammar:'#544e80',composition:'#90405b',history:'#16676a',science:'#376648',special:'#754474'};
function dialogTop(dialog,kicker,title,close,key){
 const top=el('div',undefined,'book-top'),titles=el('div');if(subjectInk[key])top.style.setProperty('--ink',subjectInk[key]);titles.append(el('small',kicker),el('h2',title));
 const deskLink=el('a','Today');deskLink.href='desk.html';
 top.append(titles,deskLink,action('Close',close));dialog.append(top);
}
const breaks={
 recess:'Put your pencil in the groove and close your book. Stretch your legs. When the bell rings, come back ready for grammar.',
 lunch:'Close your history book and tuck your paper into your desk. It’s time for lunch and recess. We’ll meet back here for science.',
 closing:'Check that your assignments are in your folder. Put your books away and straighten your desk. You may look through today’s work before dismissal.'
};
export function schoolDay({teacher,ui,button,bell,sound,stand,faceFront,refreshEntry=()=>{}}){
 const state=read('place',{day:1,slot:0,seconds:0,pace:1,ended:false});
 if(!Number.isInteger(state.day)||state.day<1||state.day>180||!periods[state.slot])Object.assign(state,{day:1,slot:0,seconds:0,ended:false});
 if(![1,6].includes(state.pace))state.pace=1;
 let oldFiledPeriod=false,active=false,current=null,lesson=null,paper=null,shown=null,lastTime=null,lastStore=0,lastLabel='',storageWarn=false,teachingUntil=0;
 const book=$('classBook'),register=$('classSchedule'),clockLabel=$('periodClock');
 const pageSize=5;
 const revisedDayOne=(day,slot)=>day===1&&['history','science'].includes(periods[slot].key);
 const revisedNotebook=(day,slot)=>revisedDayOne(day,slot)||['math','reading','grammar','composition','history','science','special'].includes(periods[slot].key)||(day>2&&periods[slot].key==='opening');
 const readerSlot=(day,slot)=>revisedDayOne(day,slot)||['opening','math','reading','grammar','composition','history','science','special'].includes(periods[slot].key);
 const fileKey=(day,slot,legacy=false)=>'paper:'+day+':'+slot+(revisedNotebook(day,slot)&&!legacy?':reader':'');
 const freshPaper=()=>({courseEdition:2,answers:{},guided:'',guidedOK:false,done:false,review:false});
 function savePlace(){const ok=write('place',state);if(!ok)storageWarn=true;return ok}
 function keepsEarlierDraft(day,slot){return ['math','reading','grammar','composition','special'].includes(periods[slot].key)||(['history','science'].includes(periods[slot].key)&&day>1)}
 function useEarlierDraft(day,slot){
  if(!keepsEarlierDraft(day,slot)||read(fileKey(day,slot),null))return false;
  const prior=read(fileKey(day,slot,true),null);
  return !!(prior&&!prior.done&&(prior.guided||prior.guidedOK||prior.boardChoice||Object.keys(prior.answers||{}).length));
 }
 function pendingBook(){
  const bookmark=read('bookmark',null);
  if(bookmark&&Number.isInteger(bookmark.day)&&bookmark.day>=1&&bookmark.day<=180&&periods[bookmark.slot]?.book){
   const legacy=bookmark.legacy===true||useEarlierDraft(bookmark.day,bookmark.slot);
   if(!read(fileKey(bookmark.day,bookmark.slot,legacy),{})?.done)return {...bookmark,legacy};
  }
  // Older versions saved the notebook but did not record which book was open.
  const legacy=useEarlierDraft(state.day,state.slot);
  const currentPaper=read(fileKey(state.day,state.slot,legacy),null);
  if(!state.ended&&currentPaper&&!currentPaper.done&&(currentPaper.guided||currentPaper.guidedOK||currentPaper.flightCode||Object.keys(currentPaper.answers||{}).length)){
   return {day:state.day,slot:state.slot,practice:false,legacy};
  }
  return null;
 }
 function resumeBook(){
  const target=pendingBook();
  if(target?.practice)openBook(target.day,target.slot,false,true,target.legacy);
 }
 function refreshWhenOutside(){if(!active)refreshEntry()}

 function savePaper(){if(!write(fileKey(state.day,state.slot,oldFiledPeriod),paper))storageWarn=true}
 function duration(){return current.length*60}
 function filedLesson(l,p){
  if(l?.reader?.book==='Maple Grove Fifth-Grade Arithmetic'&&l.reader.pages==='2'&&p&&p.courseEdition!==2)l={...l,...mathCourse(2,true)};
  if(l?.supplementalCount&&p?.done&&!p.supplementEdition)l={...l,items:l.items.slice(0,-l.supplementalCount)};
  if(l?.originalItemCount&&p?.done&&!p.workshopEdition)l={...l,items:l.items.slice(0,l.originalItemCount)};
  if(l?.reader?.extraItems?.length&&p?.done&&!p.bookEdition){
   return {...l,items:l.items.slice(0,-l.reader.extraItems.length)}
  }
  return l;
 }
 function loadPeriod(){
  current=periods[state.slot];
  const saved=read(fileKey(state.day,state.slot),null);
  const earlier=revisedNotebook(state.day,state.slot)?read(fileKey(state.day,state.slot,true),null):null;
  oldFiledPeriod=keepsEarlierDraft(state.day,state.slot)?!!(!saved&&(earlier?.done||useEarlierDraft(state.day,state.slot))):!!(earlier?.done&&!saved?.done);
  paper=oldFiledPeriod?earlier:saved??freshPaper();
  if(current.key==='opening'&&earlier?.present)paper.present=true;
  lesson=filedLesson(assignment(state.day,state.slot,oldFiledPeriod),paper);
  state.seconds=Math.max(0,Math.min(Number(state.seconds)||0,duration()));lastTime=null;lastLabel='';
 }
 function directions(){
  if(!lesson)return breaks[current.key];
  if(current.key==='opening'&&!oldFiledPeriod)return 'Open your morning notebook to page '+lesson.page+'. Our Bible lesson today is “'+lesson.title+'.”';
  if(current.key==='opening')return 'Good morning, class. Find your seat and put a pencil on your desk. Open your morning notebook to page '+lesson.page+' and we’ll begin.';
  if(lesson.workshopTitle)return 'Open your '+lesson.reader.book+' to page '+lesson.reader.pages+'. Today our workshop is '+lesson.workshopTitle+'. Read the case, work through the example and record your evidence.';
  if(lesson.reader&&['math','grammar','composition'].includes(current.key)){
   const r=lesson.reader, task={math:'Work the example with me, then do problems 1 through '+lesson.items.length+' in your arithmetic notebook.',grammar:'Try the sentence at the board, then open your grammar notebook.',composition:'Read the model with me, then start today’s writing in your composition notebook.'}[current.key];
   return 'Open '+r.book+' to '+(String(r.pages).includes('–')?'pages ':'page ')+r.pages+'. '+task;
  }
  if(lesson.reader)return 'Take out '+lesson.reader.book+' and open to page '+lesson.reader.pages.split('–')[0]+'. Read “'+lesson.reader.chapter+'” with me. Then open your notebook for today’s activity.';
  const n=lesson.items.length;
  const material=({math:'arithmetic book',reading:'reader',grammar:'grammar book',composition:'composition notebook',science:'science book',history:'history book',special:'activity book'})[current.key]||lesson.book;
  return 'Take out your '+material+' and turn to page '+lesson.page+'. '+(current.key==='math'?'We’ll work one together. Then do problems 1 through '+n+' in your notebook.':n>1?'Read with me, then complete questions 1 through '+n+'.':'Read with me, then complete the assignment in your notebook.');
 }
 function instruction(){return [directions(),lesson?.intro,lesson?.example].filter(Boolean).join(' ')}
 function announce(){teachingUntil=performance.now()+14000;teacher.speak(instruction(),sound())}
 function board(){
  const sample=current.key==='math'?(state.day===1?'3,472 = 3,000 + 400 + 70 + 2':lesson.together.q):lesson?.board;
  let lines=[current.key==='closing'?'Put your work in your folder.':'Books away until the bell.'];
  if(lesson){
   const heading=lesson.reader?'Book p. '+lesson.reader.pages+'   ·   Notebook p. '+lesson.page:lesson.book+'   ·   page '+lesson.page;
   lines=[heading+(current.key==='math'?' · 1–'+lesson.items.length:''),sample||lesson.title];
  }
  teacher.setBoard(current.label,lines.map(s=>String(s).split('\n')[0]),dayLabel(state.day),lesson?.page);
 }
 function updateClock(){
  const minutes=current.start+state.seconds/60,label=clock(minutes)+' '+(minutes>=720?'PM':'AM')+'  ·  '+current.label+' until '+clock(current.start+current.length);
  teacher.setTime(minutes);
  if(label!==lastLabel){clockLabel.textContent=label;lastLabel=label}
 }
 function deskTools(){
  const lessons=periods.map((period,slot)=>({period,slot})).filter(({period})=>period.book);
  const filed=lessons.filter(({slot})=>read(fileKey(state.day,slot),{})?.done||read(fileKey(state.day,slot,true),{})?.done).length;
  const pin=read('rewards',{}).pin, sticker=Object.hasOwn(stickers,pin)?stickers[pin]:null;
  const nextPeriod=periods[state.slot+1];
  $('place').textContent='Today’s mission · Day '+state.day+' · '+filed+' of '+lessons.length+' lessons filed';
  if(nextPeriod&&!state.ended)$('message').append(' Next up: '+nextPeriod.label+'.');
  if(sticker)$('place').append(' · '+sticker.icon+' '+sticker.name);
  button('My achievement book',()=>location.assign('achievements.html'));
 }
 function front(){
  if(!active)return;
  document.body.classList.add('in-class');
  if(state.ended){
   ui('Maple Grove · '+dayLabel(state.day),state.day===180?'Fifth grade complete':'School’s out',state.day===180?'Your year’s work is in your class folder.':'Your work is filed. Your next school day starts with morning meeting.');
   if(state.day<180)button('Start the next day',()=>{state.day++;state.slot=0;state.seconds=0;state.ended=false;savePlace();enterPeriod()});
   button('Class folder',schedule);deskTools();button('Leave your desk',stand);return;
  }
  if(current.key==='opening'&&!paper.present){
   ui('Morning roll · '+dayLabel(state.day),'“'+studentName()+'?”','Mrs. Ellis looks up from her attendance book and waits for your answer.');
   button('Here, Mrs. Ellis',()=>{paper.present=true;savePaper();board();front();announce()});
   button('Day schedule',schedule);deskTools();button('Leave your desk',stand);return;
  }
  const expired=state.seconds>=duration(),note=lesson?(paper.done?'Your work is in your folder. You may review it before the bell.':(expired?'Time to finish up. Your answers are saved. Check your work and hand it in.':directions())):breaks[current.key];
  ui('Mrs. Ellis · '+dayLabel(state.day),current.label,note);
  if(lesson&&!paper.done)button((paper.guidedOK||Object.keys(paper.answers||{}).length?'Continue ':'Start ')+current.label,()=>openBook());
  if(paper.done||!lesson)button(current.key==='closing'?'Dismiss class':lesson?'Move to '+periods[state.slot+1].label:'End break',next);
  if(lesson&&paper.done)button('Read returned work',()=>openBook());
  if(lesson&&!paper.done)button('Watch the board',miniLesson);
  button('Day schedule',schedule);deskTools();button('Leave your desk',stand);
 }
 function miniLesson(){
  faceFront();teachingUntil=performance.now()+18000;
  const cues=[...(lesson.reader?[directions()]:[]),lesson.intro,lesson.example].filter(Boolean);
  function show(i){
   teacher.speak(cues[i],sound());ui('At the chalkboard · '+current.label,'Mrs. Ellis',cues[i]);
   if(i+1<cues.length)button(i+2===cues.length?'Show me the example':'Continue lesson',()=>show(i+1));
   button('Open '+lesson.book+' · p. '+lesson.page,()=>openBook());button('Back to class',front);
  }
  show(0);
 }
 function enterPeriod(){
  loadPeriod();faceFront();board();updateClock();front();if(!state.ended){bell();if(current.key==='opening'&&!paper.present)teacher.speak('Good morning, class. Let me take attendance. '+studentName()+'?',sound());else announce()}
 }
 function start(){
  const target=pendingBook();
  active=true;savePlace();document.body.classList.add('in-class');clockLabel.hidden=false;enterPeriod();
  if(!state.ended&&target&&!target.practice&&target.day===state.day&&target.slot===state.slot&&!paper.done)openBook();
 }
 function leave(){
  active=false;lastTime=null;savePlace();teacher.clear();book.close();register.close();shown=null;
  document.body.classList.remove('in-class');clockLabel.hidden=true;$('mainTitle').textContent='Before the bell';
 }
 function next(){
  if(state.ended||(lesson&&!paper.done))return;
  book.close();register.close();shown=null;
  if(state.slot===periods.length-1){state.ended=true;state.seconds=duration();savePlace();updateClock();teacher.setBoard('Dismissal',['Work filed. Have a good afternoon.'],dayLabel(state.day));teacher.speak('You are dismissed. Have a good afternoon, class.',sound());bell();front();return}
  state.slot++;state.seconds=0;savePlace();enterPeriod();
 }
 function tick(now){
  if(!active||state.ended||document.hidden||register.open||(book.open&&(shown?.practice||shown?.archived))){lastTime=null;return}
  if(lastTime!==null&&state.seconds<duration())state.seconds=Math.min(duration(),state.seconds+Math.min(1,(now-lastTime)/1000)*state.pace);
  lastTime=now;updateClock();
  if(state.seconds>=duration()&&!paper.bellRang){
   paper.bellRang=true;savePaper();savePlace();
   if(!lesson||paper.done){next();return}
   bell();teacher.speak('Pencils down for a moment. Finish the question you’re on, then check the rest of your page.',sound());front();
   if(book.open&&shown&&!shown.archived){$('bookNotice').textContent='The bell rang. Finish your page at your own pace.'}
  }
  if(now-lastStore>5000){savePlace();lastStore=now}
 }
 document.addEventListener('visibilitychange',()=>{lastTime=null;if(active)savePlace()});window.addEventListener('pagehide',()=>{if(active)savePlace()});
 let stopLessonVoice;
 book.addEventListener('close',()=>{if(!book.open)stopLessonVoice?.()});
 window.addEventListener('pagehide',()=>stopLessonVoice?.());
 function closeBook(){book.close();shown=null;front();refreshWhenOutside()}
 function openBook(day=state.day,slot=state.slot,archived=false,practice=false,legacy=false){
  register.close();
  if(oldFiledPeriod&&active&&!practice&&!archived&&day===state.day&&slot===state.slot){archived=!!paper.done;legacy=true}
  const same=active&&day===state.day&&slot===state.slot&&legacy===oldFiledPeriod;
  const p=same?paper:read(fileKey(day,slot,legacy),archived?null:freshPaper());
  const l=filedLesson(assignment(day,slot,legacy),p);if(!l||!p)return;
  if(!archived&&!p.done&&!write('bookmark',{day,slot,practice,legacy}))storageWarn=true;
  shown={day,slot,l,p,archived,practice,legacy,spread:archived?0:Math.min(Math.floor((l.items.length-1)/pageSize),Number(p.lastSpread)||0),checked:!!p.reviewReady};
  bookView();if(!book.open)book.showModal();book.scrollTop=0;
 }
 book.addEventListener('cancel',()=>{shown=null;front();refreshWhenOutside()});
 // Draw the notebook, then show it one step at a time (lesson-steps.js).
 function bookView(focusWork=false){
  bookPage(focusWork);
  if(!shown)return;
  lessonSteps(book,{shown,matches,subject:periods[shown.slot].key,closeBook,rerender:()=>bookView(true),
   showMe:showMeFor(periods[shown.slot].key,shown.day)});
 }
 // Show me for the See it step: a narrated lesson where one fits, plus picture pages in science and history.
 function showMeFor(key,day){
  if(key==='math')return teachButton(day,'plain');
  const box=el('p',undefined,'step-pictures'),id=lessonForSubject(key,day);
  if(id){const b=el('button','Show me: '+picLessons[id].title,'plain');b.type='button';b.onclick=()=>teach(id);box.append(b);}
  const page={science:['science-visual.html','Science pictures'],history:['history-visual.html','History pictures']}[key];
  if(page){if(id)box.append(document.createTextNode(' '));const a=el('a',(id?'':'Show me: ')+page[1]);a.href=page[0];box.append(a);}
  if(!box.childNodes.length)return null;
  const all=el('a','All picture lessons');all.href='teach-me.html';box.append(document.createTextNode(' · '),all);return box;
 }
 function bookPage(focusWork=false){
  const {l,p,archived,spread,day,slot,practice,legacy}=shown,locked=p.done||archived;
  const saveLabel=el('small',undefined,'save-state');
  const stored=!!read(fileKey(day,slot,legacy),null);
  saveLabel.textContent=storageWarn?'Saving unavailable on this device':stored?'Saved on this device':'Answers save on this device';
  const save=()=>{
   const ok=write(fileKey(day,slot,legacy),p);
   storageWarn=!ok;
   saveLabel.textContent=ok?'Saved on this device':'Could not save. Keep this page open and try again.';
   return ok;
  };
  stopLessonVoice?.();
  book.replaceChildren();dialogTop(book,dayLabel(day)+' · '+l.book+' · Page '+l.page,l.title,closeBook,periods[slot].key);
  const saveBar=el('div',undefined,'save-bar');saveBar.append(saveLabel);
  if(!locked)saveBar.append(action('Save & close',()=>{
   if(!save())return;
   if(active&&!savePlace())return;
   closeBook()
  },true));
  book.append(saveBar);
  const wrap=el('div',undefined,'book-spread'),source=el('section',undefined,'book-source'),work=el('section',undefined,'book-work');
  const jump=action('My notebook',()=>{work.tabIndex=-1;work.focus();work.scrollIntoView({block:'start'})},true);const shortcuts=el('nav',undefined,'lesson-shortcuts');
  shortcuts.setAttribute('aria-label','Lesson sections');
  function jumpTo(target){target.tabIndex=-1;target.focus();target.scrollIntoView({block:'start'})}
  const narrator=el('section');narrator.setAttribute('aria-label','Lesson narrator');
  shortcuts.append(action('Listen',()=>jumpTo(narrator),true));
  const timeline=day===3 && periods[slot].key==='history';
  const exampleSpot=timeline?timelineActivity():el('div');exampleSpot.dataset.step='see';
  const see=(...nodes)=>{for(const n of nodes)n.dataset.step='see';return nodes};
  if(l.example||l.writingDemo)shortcuts.append(action('See example',()=>jumpTo(exampleSpot),true));
  shortcuts.append(jump);book.append(shortcuts);
  const reading=timeline?el('details'):source;
  if(timeline){
   reading.append(el('summary','Reading and sources'));
   source.append(exampleSpot,reading);
  }
  reading.append(el('small','At the chalkboard'),el('h3','Mrs. Ellis'),el('p',l.intro));
  if(l.reader){
   const r=l.reader, pageLabel=(String(r.pages).includes('–')?'pp. ':'p. ')+r.pages;
   reading.append(el('h4',r.book),el('p',(revisedDayOne(day,slot)&&periods[slot].key==='history'?'Chapter 1 · ':'')+r.chapter+' · '+pageLabel));
   for(const [label,url] of [['Open student book · '+pageLabel,r.pdf],[r.focus,r.focusUrl]]){
    if(!url||!label)continue;
    const link=el('a',label);link.href=url;link.target='_blank';link.rel='noopener';reading.append(link)
   }
   reading.append(el('p',r.plan,'reader-plan'));
  }
  if(l.passage){
   for(const [i,paragraph] of l.passage.split('\n\n').entries()){
    if(l.comparisonReading&&i>0){
     for(const verse of paragraph.split('\n'))source.append(el('p',verse,'bible-verse'));
    }else{
     const block=el('p',paragraph,'example');
     if(periods[slot].key==='reading')block.style.whiteSpace='pre-wrap';
     reading.append(block);
    }
    if(i===0&&l.sourcePhoto)source.append(sourceFigure(l.sourcePhoto));
   }
  }
  if(l.comparisonReading){
   const comparison=el('details');
   comparison.append(el('summary','Compare with the King James Version'),el('p',l.comparisonReading));
   source.append(comparison);
  }
  for(const [label,url] of l.sourceLinks||[]){const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener';reading.append(a)}
  if(!legacy&&periods[slot].key==='science')evidenceLab(source,day);
  if(!legacy&&periods[slot].key==='reading')readerPanels(source,day);
  if(l.mission)mountFlight(source,l.mission,p.flightCode||'',code=>{p.flightCode=code;save()},locked);
  if(l.dialog)spanishAudio(source,l.dialog);
  if(!timeline&&(l.example||l.writingDemo))source.append(exampleSpot);
  if(l.writingDemo)source.append(...see(el('h4','At the writing board'),writingDemonstration(l.writingDemo)));
  else if(l.example&&!timeline){
   const example=el('p',l.example);example.style.whiteSpace='pre-line';
   source.append(...see(el('h4','Watch this example'),example));
   if(l.exampleFigure)source.append(...see(sourceFigure(l.exampleFigure)));
  }
  if(l.steps&&!timeline){
   source.append(...see(el('h4',l.activity)));
   for(const [title,record] of l.steps){
    const step=el('details'),summary=el('summary',title);
    step.open=!!p.steps?.[title];
    step.append(summary,el('p',record));
    step.ontoggle=()=>{if(!locked&&step.isConnected&&!!p.steps?.[title]!==step.open){p.steps={...p.steps,[title]:step.open};save()}};
    source.append(...see(step))
   }
  }
  if(l.boardPractice){
   const g=l.boardPractice,box=el('fieldset',undefined,'board-practice'),result=el('p','','feedback');
   box.append(el('legend','Try it at the board'),el('p',g.q));
   result.setAttribute('aria-live','polite');
   const mark=()=>{result.textContent=p.boardChoice?(p.boardChoice===g.answer?'Correct. ':'Try again. ')+g.hint:''};
   for(const choice of g.choices){
    const option=action(choice,()=>{p.boardChoice=choice;save();mark()},true);
    option.disabled=locked;box.append(option)
   }
   mark();box.append(result);source.append(...see(box))
  }
  if(periods[slot].key==='composition'&&(day-1)%5){
   const drafts=el('details');drafts.append(el('summary','My earlier writing this week'));
   let count=0;
   for(let prev=day-(day-1)%5;prev<day;prev++){
    const entry=read(fileKey(prev,slot,legacy),null)?.answers?.[0];
    if(entry?.trim()){drafts.append(el('h4',dayLabel(prev)),el('p',entry));count++}
   }
   if(!count)drafts.append(el('p','Your earlier drafts appear here once you write in this week’s composition notebook.'));
   source.append(drafts)
  }
  const recording = !legacy && periods[slot].key === 'history' && day === 3 ? 'audio/history-day-3.mp3?v=warm-1' : null;
  // The narrator sits first, so Play is the first thing on the Listen step.
  source.prepend(narrator);narrator.classList.add('narrator-top');
  stopLessonVoice = lessonVoice(narrator, l, recording, 'h3');
  const notice=el('p',storageWarn?'This browser could not save your work. Keep this tab open.':'','day-status');notice.id='bookNotice';notice.setAttribute('role','status');source.append(notice);
  linkOutcomes(source,periods[slot].key,day);
  wrap.append(source,work);book.append(wrap);
  work.append(scratchpad(day, periods[slot].key, l.items, l.together?.q));
  work.append(rubricPanel(dailyRubrics(periods[slot].key,day,l)));
  if(l.together&&!p.guidedOK&&!locked){
   work.append(el('small','Guided practice'),el('h3','Try one with me'),el('p',l.together.q));
   const id='guidedAnswer',label=el('label','Your answer','qfield'),input=el('input');input.id=id;input.value=p.guided||'';label.append(input);
   input.oninput=()=>{p.guided=input.value;save()};
   const feedback=el('p','','feedback');feedback.setAttribute('role','status');
   const check=()=>{if(matches(input.value,l.together.answer,periods[slot].key,l.together.form)){p.guidedOK=true;save();bookView(true)}else{feedback.textContent=l.together.hint||'Check the example on the opposite page.';input.focus()}};
   const guidedCheck=action('Check with Mrs. Ellis',check);guidedCheck.dataset.role='check';
   work.append(label,guidedCheck,feedback);
   if(periods[slot].key==='math'){const t=teachButton(day,'plain');if(t)work.append(t)}
   if(l.together.solution){
    const details=el('details'),solution=el('p',l.together.solution);
    solution.style.whiteSpace='pre-line';
    details.append(el('summary','Show how to regroup each column'),solution);work.append(details);
   }
   if(practice)work.append(action('Back to class books',()=>{closeBook();schedule(day)},true));input.onkeydown=e=>{if(e.key==='Enter')check()};return;
  }
  const n=l.items.length,start=spread*pageSize,end=Math.min(n,start+pageSize);
  work.append(el('small',(locked?'Filed work':firstName()+'’s notebook')+' · '+(start+1)+'–'+end+' of '+n),el('h3',locked?'Returned assignment':'Your assignment'));
  if(p.home){const note=el('p',(p.home.status==='Redo'?'Please redo · ':'Approved · ')+'Note from home: '+(p.home.note||'Nice work.'),'home-note');note.setAttribute('role','status');work.append(note)}
  if(!locked&&!legacy&&periods[slot].key==='composition'&&(day-1)%5>=2&&!p.answers[0]?.trim()){
   const monday=day-(day-1)%5;
   for(let prev=day-1;prev>monday;prev--){
    const draft=read(fileKey(prev,slot),null)?.answers?.[0];
    if(!draft?.trim())continue;
    const reuse=action('Start with my Day '+prev+' draft',()=>{
     if(p.answers[0]?.trim())return;
     p.answers[0]=draft;p.review=false;p.reviewReady=false;save();bookView(true)
    },true);
    work.append(reuse);break
   }
  }
  for(let i=start;i<end;i++){
   const item=l.items[i],group=el('div',undefined,'qfield'),label=el('label',(i+1)+'. '+item.q);
   const input=el(item.choices?'select':item.answer===undefined?'textarea':'input');
   if(item.choices){input.append(new Option('Choose an answer',''));for(const value of item.choices)input.append(new Option(value,value))}
   input.value=p.answers[i]||'';input.disabled=locked;input.onfocus=()=>{shown.lastQuestion=i};
   label.append(input);group.append(label);work.append(group);
   input.oninput=()=>{p.answers[i]=input.value;p.review=false;save();const cb=$('reviewTick');if(cb)cb.checked=false};
   if(item.comparison)group.append(writingHelp(item.comparison));
   if(item.rubric)group.append(el('span','Look for: '+item.rubric,'rubric'));
   if(locked||shown.checked){
    let msg='';
    if(!input.value.trim())msg='Write your answer here.';
    else if(item.answer!==undefined)msg=matches(input.value,item.answer,periods[slot].key,item.form)?'✓ Checked':'Try again. '+(item.hint||'Read the question and compare your answer with the example.');
    else if(p.reviewReady||locked)msg='Compare with this example: '+(item.model||item.rubric);
    if(msg)group.append(el('span',msg,'feedback'))
   }
  }
  const nav=el('div',undefined,'book-nav');
  function spreadTo(page){shown.spread=page;if(!locked){p.lastSpread=page;save()}bookView(true)}
  if(start)nav.append(action('Previous problems',()=>spreadTo(spread-1),true));
  if(end<n)nav.append(action('Next problems',()=>spreadTo(spread+1)));
  work.append(nav);
  const status=el('p','','day-status');status.setAttribute('role','status');work.append(status);
  if(!legacy&&day%45===0&&['reading','math','composition','history','science'].includes(periods[slot].key)){
   const marks=el('details'),heading=el('summary','Quarter portfolio review');marks.append(heading,el('p','Use this three-mark reflection for the quarter portfolio. Use the assignment rubric above to review today’s work. Marks save on this device.'));
   const portfolioCriteria={
    Accuracy:'2 · The answers or facts checked agree with the work. 1 · Some are correct, with a specific error remaining. 0 · The central answer or fact needs correction.',
    Evidence:'2 · A relevant detail, calculation or example supports the answer. 1 · Evidence is present but incomplete or loosely connected. 0 · The answer has no supporting evidence.',
    Explanation:'2 · The steps or reasons clearly connect the evidence to the conclusion. 1 · Part of the reasoning can be followed, with a gap. 0 · The reader cannot yet follow how the conclusion was reached.'
   };
   for(const key of ['Accuracy','Evidence','Explanation']){
    const label=el('label',key+' '),select=el('select');
    for(const option of ['Unscored','0 · Still developing','1 · Partial','2 · Demonstrated'])select.add(new Option(option,option));
    select.value=p.portfolio?.[key]||'Unscored';select.onchange=()=>{p.portfolio={...p.portfolio,[key]:select.value};save()};label.append(select);marks.append(label,el('p',portfolioCriteria[key]));
   }
   work.append(marks);
  }
  const conference=!legacy&&['reading','composition'].includes(periods[slot].key);
  if(locked&&conference&&p.done)reviewPanel(work,p,l.items[0],periods[slot].key,day,save,()=>bookView(true));
  if(!locked){
   const evaluated=l.items.some(it=>it.answer===undefined);
   work.append(action('Raise my hand',()=>{
    const i=shown.lastQuestion>=start&&shown.lastQuestion<end?shown.lastQuestion:start;
    const it=l.items[i],help='For question '+(i+1)+', '+(it.hint||it.rubric||'read the example again and try its first step.').replace(/^./,c=>c.toLowerCase());
    status.textContent='Mrs. Ellis: '+help;teacher.speak(help,sound());
   },true));
   if(periods[slot].key==='math'){const t=teachButton(day,'plain');if(t)work.append(t)}
   const aiOn=ai.settings(),coachOn=aiOn.coach&&periods[slot].key==='composition';
   if(aiOn.help||coachOn)work.append(aiPanel({l,p,day,slot,start,end,save,coachOn,helpOn:aiOn.help}));
   if(p.reviewReady&&evaluated){
    const self=el('fieldset',undefined,'self-check');self.append(el('legend','Rate your own writing before you hand it in'));
    for(const [key,text] of selfCriteria){
     const lab=el('label',text+' '),sel=el('select');
     for(const [v,t] of [['','Choose'],['3','3 · Yes, clearly'],['2','2 · Partly'],['1','1 · Not yet']])sel.add(new Option(t,v));
     sel.value=p.self?.[key]||'';sel.onchange=()=>{p.self={...p.self,[key]:sel.value};if(!sel.value)delete p.self[key];save()};lab.append(sel);self.append(lab);
    }
    work.append(self);
    const lab=el('label',undefined,'day-check'),cb=el('input');cb.type='checkbox';cb.id='reviewTick';cb.checked=p.review;
    cb.onchange=()=>{p.review=cb.checked;save()};lab.append(cb,document.createTextNode('I reread my written answers and checked them against Mrs. Ellis’s examples.'));work.append(lab)
   }
   const checkButton=action(p.reviewReady?'Hand in assignment':'Check my work',()=>{
    const wrong=l.items.findIndex((it,i)=>!String(p.answers[i]||'').trim()||(it.answer!==undefined&&!matches(p.answers[i],it.answer,periods[slot].key,it.form)));
    // Keep a record of answers that were wrong when checked, for the parent dashboard and practice room.
    l.items.forEach((it,i)=>{if(it.answer!==undefined&&String(p.answers[i]||'').trim()&&!matches(p.answers[i],it.answer,periods[slot].key,it.form))p.missed={...p.missed,[i]:(p.missed?.[i]||0)+1}});
    p.checks=(p.checks||0)+1;
    shown.checked=true;
    if(wrong!==-1){shown.spread=Math.floor(wrong/pageSize);p.lastSpread=shown.spread;p.reviewReady=false;p.review=false;save();bookView(true);$('bookNotice').textContent='Check question '+(wrong+1)+' before handing this in.';return}
    if(evaluated&&(!p.reviewReady||!p.review)){p.reviewReady=true;save();bookView(true);$('bookNotice').textContent='Read the examples, revise if you like, then tick the review box.';return}
    if(evaluated&&selfCriteria.some(([key])=>!p.self?.[key])){save();$('bookNotice').textContent='Rate your own writing on all three checks before handing it in.';return}
    if(p.home?.status==='Redo')p.resubmitted=true;
    if(l.reader?.extraItems?.length)p.bookEdition=1;
    if(l.originalItemCount)p.workshopEdition=1;
    if(l.supplementalCount)p.supplementEdition=1;
    if(conference)p.conference={status:'Submitted',versions:[{text:p.answers[0]}],events:[]};
    p.done=true;p.filedOn=today();if(!save()){p.done=false;delete p.filedOn;status.textContent='Your work could not be filed. Keep the page open and try again.';return}
    const last=read('bookmark',null);
    if(last?.day===day&&last.slot===slot)write('bookmark',null);
    if(conference){
     teacher.speak('Your work is submitted. Open your notebook conference to see feedback or revise it.',sound());
     bookView(true);return;
    }
    teacher.speak(evaluated?'Thank you, '+firstName()+'. Put your writing in your folder.':'That checks out, '+firstName()+'. File your page.',sound());closeBook();if(!practice&&active&&state.seconds>=duration())next();
   });
   checkButton.dataset.role='check';work.append(checkButton);
  }else{
   status.textContent=conference?'You can return to this conference from the day’s schedule.':'Filed in your class folder.';work.append(action('Close book',closeBook,true));
  }
  if(practice||archived)work.append(action('Back to class books',()=>{closeBook();schedule(day)},true));
  if(focusWork){work.tabIndex=-1;work.focus({preventScroll:true});if(matchMedia('(max-width:650px)').matches)work.scrollIntoView({block:'start'})}
 }
 function schedule(day=state.day){
  if(typeof day!=='number')day=state.day;
  if(book.open)book.close();register.replaceChildren();
  dialogTop(register,'Maple Grove School',dayLabel(day),()=>register.close());
  const roll=el('div',undefined,'roll'),opts=el('div',undefined,'day-options');
  const recent=pendingBook();
  if(recent)roll.append(action('Resume '+periods[recent.slot].label+' · Day '+recent.day,()=>openBook(recent.day,recent.slot,false,!active||recent.practice||state.day!==recent.day||state.slot!==recent.slot,recent.legacy)));
  const week=el('select'),weekday=el('select');
  week.setAttribute('aria-label','School week');weekday.setAttribute('aria-label','School day');
  const chosenWeek=Math.ceil(day/5),chosenWeekday=(day-1)%5;
  for(let i=1;i<=36;i++)week.append(new Option('Week '+i,i));
  for(const [i,name] of ['Monday','Tuesday','Wednesday','Thursday','Friday'].entries())weekday.append(new Option(name,i));
  week.value=String(chosenWeek);weekday.value=String(chosenWeekday);
  week.onchange=weekday.onchange=()=>schedule((Number(week.value)-1)*5+Number(weekday.value)+1);
  opts.append(week,weekday);
  const pace=el('select');pace.setAttribute('aria-label','School clock speed');pace.append(new Option('Real-time periods','1'),new Option('6× school clock','6'));pace.value=state.pace;pace.onchange=()=>{state.pace=Number(pace.value);savePlace()};opts.append(pace);roll.append(opts);
  const list=el('ol');periods.forEach((p,i)=>{
   const li=el('li'),isCurrent=day===state.day&&i===state.slot&&!state.ended;
   if(isCurrent)li.className='current';
   li.append(el('time',clock(p.start)+'–'+clock(p.start+p.length)),el('span',p.label));
   const saved=read(fileKey(day,i),null),links=el('div',undefined,'period-links');
   if(p.book&&saved?.done){
    links.append(action(['reading','composition'].includes(p.key)?reviewStatus(saved)+' · Review work':'Filed work',()=>openBook(day,i,true),true));
   }else if(readerSlot(day,i)){
    links.append(action('Open '+p.label.toLowerCase()+' lesson',()=>openBook(day,i,false,true),true));
   }else{
    links.append(el('span',isCurrent?'In class':p.length+' min','saved-label'));
   }
   if(revisedNotebook(day,i)){
    const prior=read(fileKey(day,i,true),null);
    if(prior){
     const resume=keepsEarlierDraft(day,i)&&!prior.done;
     links.append(action(resume?'Continue earlier '+p.label.toLowerCase()+' work':'Earlier notebook',()=>openBook(day,i,!resume,resume,true),true));
    }
   }
   li.append(links);
   list.append(li)
  });
  const backups=el('a','Back up or restore progress');backups.href='progress.html';
  const outcomes=el('a','Browse grade-five learning outcomes');outcomes.href='outcomes.html';
  roll.append(list,outcomes,el('br'),backups,el('p','The daily assignments and Mrs. Ellis’s dialogue were written for this classroom. Linked student books are modern resources.','rubric'));register.append(roll);if(!register.open)register.showModal();
 }
 function openReader(key,day=1){
  if(!Number.isInteger(day)||day<1||day>180)return;
  const slot=periods.findIndex(p=>p.key===key);
  if(slot>=0&&readerSlot(day,slot)){
   const old=fileKey(day,slot,true),current=fileKey(day,slot);
   const legacy=current!==old && !read(current,null) && !!read(old,null);
   openBook(day,slot,false,true,legacy)
  }
 }
 return {start,leave,tick,schedule,front,openReader,resumeBook,
  get resumeTarget(){return pendingBook()},
  get placeLabel(){return 'Day '+state.day+' · '+(state.ended?'Dismissal':periods[state.slot].label)},
  get active(){return active},get started(){return !!read('place',null)||!!read(fileKey(1,0),null)},get listening(){return active&&(!lesson||performance.now()<teachingUntil&&!book.open)},soundChanged(){if(active){if(sound())announce();else teacher.speak('',false)}},openDesk(){if(active&&!state.ended&&lesson&&(current.key!=='opening'||paper.present)&&!book.open){openBook();return true}return false}};
}
