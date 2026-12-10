import {learningCheck} from './learning-checks.js';
import {readingModel} from './reading-demonstrations.js';
import {wordStudy} from './word-study.js';
import conferences from './reader-conferences.js';
import alice from './alice-chapters.js';
import oz from './oz-chapters.js';
import guides from './reader-guides.js';
import anthology from './reader-anthology.js';
const labels=['First reading','Read closely','Trace a change','Compare evidence','Reading conference'];
const moves=[
 ['Read independently','Mark one detail that establishes a problem or question. Write the paragraph’s opening words so you can find it again.'],
 ['Read a passage aloud','Choose a paragraph with a change in tone. Read it twice, marking one pause and one word to stress. Explain how your reading conveys the meaning.'],
 ['Follow the structure','Compare the opening of today’s selection with its ending. Explain how a detail near the beginning prepares you for something later.'],
 ['Consider perspective','Choose one moment. Retell it briefly from another participant’s view, then identify a detail the original narrator includes or withholds.'],
 ['Defend an interpretation','Use two pieces of evidence from different parts of the reading. Invite another interpretation, respond to its evidence and revise one sentence.']
];
const book=(d)=>'workshop-book.html?subject=reading&day='+d;
function chunk(chapter,count,part){
 const paras=chapter.paragraphs,words=paras.map(p=>p.split(/\s+/).length);
 const total=words.reduce((a,b)=>a+b,0),cuts=[0];let sum=0,index=0;
 for(let split=1;split<count;split++){
  while(index<paras.length-(count-split)&&(sum<total*split/count||index<=cuts[split-1]))sum+=words[index++];
  cuts.push(index);
 }
 cuts.push(paras.length);
 return paras.slice(cuts[part],cuts[part+1]).join('\n\n');
}
export function literature(day){
 const w=Math.floor((day-1)/5),j=(day-1)%5;
 const novel=w<12||(w>=18&&w<30);let page,title,text,model,focus,weekly,sourceLinks=[];
 if(novel){
  const first=w<12,wi=first?w:w-18,unit=guides[first?wi:12+wi];
  const ch=first?alice[wi]:oz[wi*2+(j>=2?1:0)];
  const origin=first?'Alice’s Adventures in Wonderland · Lewis Carroll':'The Wonderful Wizard of Oz · L. Frank Baum';
  page=origin+' · '+(first?'Chapter '+(wi+1):'Chapters '+(2*wi+1)+'–'+(2*wi+2));
  title=unit.title+' · '+labels[j];model=unit.model;focus=unit.notice;weekly=unit.question;
  if(j===4){
   const selected=first?[alice[wi]]:[oz[2*wi],oz[2*wi+1]];
   text=selected.map(c=>c.title+'\n\n'+c.paragraphs.join('\n\n')).join('\n\n');
  }else{text=ch.title+' · Reading '+(first?j+1:j%2+1)+' of '+(first?4:2)+'\n\n'+chunk(ch,first?4:2,first?j:j%2)}
  sourceLinks=[[first?'Lewis Carroll · full source edition':'L. Frank Baum · full source edition',first?'https://www.gutenberg.org/ebooks/11':'https://www.gutenberg.org/ebooks/55']];
 }else{
  const unit=anthology[w<18?w-12:w-30+6];
  title=unit.title+' · '+labels[j];page=unit.genre+' · '+unit.title;model=unit.model;weekly=unit.question;
  const a=unit.a+'\n'+unit.textA,b=unit.b+'\n'+unit.textB;text=j===0?a:j===1?b:a+'\n\n'+b;
  focus=j===0?'Who is speaking or writing, for whom, and what does the opening reveal?':j===1?'What can the second text show that the first leaves uncertain?':weekly;
 }
 const conference=j===4?'Read a short selection to a listener or record two readings for yourself. Note accuracy, meaningful pauses and a self-correction. Summarize a partner’s interpretation before defending your own. Working alone, give one plausible competing interpretation.':moves[j][1];
 const q=j===4?weekly:j===0?'What first question does this passage raise? Cite a detail, then explain your inference.':j===1?'Choose a line worth rereading. What does its wording, rhythm or structure help you understand?':j===2?'How does the later detail change or build on the earlier one? Locate both in the text.':novel?'How could another character understand the same moment differently? Give two details.':weekly;
 const result={title,board:focus,intro:'Open your reader to page '+day+'. '+(j===4?'Return to this week’s selections and prepare your evidence.':moves[j][1]),reader:{book:'Maple Grove Literature Reader',chapter:page,pages:String(day),pdf:book(day),plan:'5 min teacher model · 20 min independent reading · 12 min notebook · 8 min conference'},passage:text,example:readingModel(w,j,text,model),activity:'At the reading table',steps:[['This week’s question',focus],moves[j],['Discuss or reread',conference]],sourceLinks,items:[
 {q,rubric:'Locate a specific line or event, make a claim, and explain the connection.',model:j===4?model:'A complete response identifies the passage by its opening words, gives an accurate quotation or paraphrase, and explains the inference it supports.'},
 {q:j===4?'Record your oral reading and discussion notes. Which interpretation or performance choice did you revise, and what prompted the revision?':'Write a question about today’s selection. Answer with evidence or name the additional evidence you need.',rubric:'Record your own observation and a specific detail from the text or conference.',model:j===4?'Record the words that caused a pause, a phrasing choice and a reason for keeping or revising an interpretation.':'Quote a short phrase or point to a specific action. Explain why it answers the question or leaves room for another interpretation.'}]};
 if(conferences[day]){
  const [heading,a,b,prompt,model]=conferences[day];
  result.steps.push([heading+' · Independent source conference','Two original classroom records. Record A: '+a+' Record B: '+b]);
  result.items.push({q:prompt,rubric:'Use a detail from each record. Compare the sources’ purposes or limits and defend your conclusion.',model});
 }
 const word=wordStudy(w,j);
 result.steps.unshift(word.step);
 result.intro+=' After the teacher example, choose a different line or detail for your own response.';
 if(j===2||j===4){result.items.push(word.item);result.supplementalCount=1}
 const check=learningCheck(day,'reading');
 if(check){
  result.steps.push([check.title,check.record+' Work independently before looking at the model.']);
  result.items.push({q:check.title+' · '+check.record+' '+check.task,rubric:'Use evidence from the new passage. If you read aloud, record one hesitation or correction and a goal.',model:check.model});
  result.supplementalCount=(result.supplementalCount||0)+1;
 }
 return result;
}
