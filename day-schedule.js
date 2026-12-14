import {literature} from './literature-course.js';
import {special} from './workshop-course.js';
import {historyCourse} from './history-course.js';
import {englishLesson} from './english-course.js';
import {scienceCourse} from './science-course.js';
import {mathCourse} from './math-course.js';
import {arithmetic} from './day-arithmetic.js';
import {firstReaders} from './day-one-readers.js';
import {mathReading} from './math-readers.js';
import {englishReading} from './english-readers.js';
import {boardPractice} from './grammar-board.js';
import {bibleDays} from './bible-days.js';
import {firstName} from './profiles.js';
import {subjectLesson} from './day-subjects.js';

export const periods=[
 ['opening','Bible and morning meeting',15,'Morning notebook'],
 ['math','Arithmetic',50,'Arithmetic'],
 ['reading','Reading',45,'Fifth Grade Reader'],
 ['recess','Morning recess',15,''],
 ['grammar','Grammar',25,'English Grammar'],
 ['composition','Composition',35,'Composition Notebook'],
 ['history','History',40,'History & Geography'],
 ['lunch','Lunch and recess',35,''],
 ['science','Science',40,'Elementary Science'],
 ['special','Specials',30,'Activity Book'],
 ['closing','Pack up',15,'']
].map(([key,label,length,book],i,all)=>({key,label,length,book,start:495+all.slice(0,i).reduce((n,p)=>n+p[2],0)}));
export function clock(min){
 const m=Math.floor(min);return ((Math.floor(m/60)+11)%12+1)+':'+String(m%60).padStart(2,'0');
}
export function dayLabel(d){
 return ['Monday','Tuesday','Wednesday','Thursday','Friday'][(d-1)%5]+' · Week '+Math.ceil(d/5);
}
function bibleLesson(day){
 const lesson=bibleDays[day-1];
 const welcome=day===1?'Good morning, '+firstName()+'. Find your desk and set out your pencil. ':'';
 return {
  title:lesson.title,
  board:lesson.reference+' · '+lesson.title,
  intro:welcome+'Open your Bible to '+lesson.reference+'. '+lesson.discussion,
  passage:lesson.reference+' · Maple Grove student paraphrase\n\n'+lesson.studentReading,
  comparisonReading:lesson.reading,
  example:lesson.example,
  items:[{q:lesson.question,rubric:'Answer the notebook question in your own words. Use a detail from today’s reading to explain your thinking.',model:lesson.example}]
 };
}
export function assignment(day,index,legacy=false){
 const p=periods[index],week=Math.ceil(day/5),weekday=(day-1)%5;
 if(!p.book)return null;
 const firstPage={opening:1,math:8,reading:6,grammar:10,composition:3,history:4,science:12,special:1};
 if(!legacy&&['reading','special'].includes(p.key))return {...(p.key==='reading'?literature(day):special(day)),book:p.book,page:firstPage[p.key]+2*(day-1)};
 if(!legacy&&['grammar','composition'].includes(p.key))return {...englishLesson(day,p.key),book:p.book,page:firstPage[p.key]+2*(day-1)};
 if(p.key==='history'&&!legacy)return {...historyCourse(day),book:p.book,page:firstPage.history+2*(day-1)};
 if(p.key==='science'&&!legacy)return {...scienceCourse(day),book:p.book,page:firstPage.science+2*(day-1)};
 if(p.key==='math'&&!legacy){
  return {...mathCourse(day),book:p.book,page:firstPage.math+2*(day-1)};
 }
 const reader=day===1&&!legacy&&firstReaders[p.key];
 const data=p.key==='opening'&&!legacy?bibleLesson(day):reader||(p.key==='math'?arithmetic(week,weekday):subjectLesson(p.key,week,weekday));
 const source=p.key==='math'?mathReading(week,weekday,data):['grammar','composition'].includes(p.key)?englishReading(p.key,week,weekday,data):null;
 const extension=source?{reader:source,steps:source.steps,activity:source.activity}:{};
 if(p.key==='grammar')extension.boardPractice=boardPractice(data.title,week,weekday);
 return {...data,...extension,title:data.title||p.label,board:data.board||data.example,book:p.book,page:firstPage[p.key]+2*(day-1),items:source?.extraItems?.length?[...data.items,...source.extraItems]:data.items};
}
const clean=value=>String(value).trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[−–]/g,'-').replace(/(?<=\d),(?=\d{3}\b)/g,'').replace(/\s+/g,' ');
function numeric(s){
 const m=/^(-?)(?:(\d+) )?(\d+)\s*\/\s*(\d+)$/.exec(s);
 if(m&&+m[4])return (m[1]?-1:1)*(Number(m[2]||0)+Number(m[3])/Number(m[4]));
 if(/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))return Number(s);
 return NaN;
}
// Forgive how a child writes a math answer without changing its value:
// a closing period, a.m./p.m. spelled any way, or a unit after a number.
const UNIT=/\s*(?:(?:square|sq\.?|cubic|cu\.?)\s+)?(?:feet|foot|ft|inches|inch|in|yards?|yds?|miles?|mi|meters?|metres?|m|centimeters?|cm|millimeters?|mm|kilometers?|km|liters?|litres?|l|milliliters?|ml|grams?|g|kilograms?|kg|pounds?|lbs?|ounces?|oz|cups?|pints?|pts?|quarts?|qts?|gallons?|gal|minutes?|mins?|seconds?|secs?|hours?|hrs?|degrees?|dollars?|units?)\.?$/i;
export function tidyMath(s){
 let t=String(s).trim().replace(/,$/,'').trim();
 t=t.replace(/\s*([ap])\.?\s*m\.?$/i,(_,x)=>' '+x.toLowerCase()+'.m.');
 if(/[a-z]\.$/i.test(t)&&!/[ap]\.m\.$/i.test(t))t=t.slice(0,-1);
 const unitless=t.replace(UNIT,'').replace(/\s*[°%]$/,'');
 if(unitless!==t&&/\d$/.test(unitless))t=unitless;
 return t;
}
export function matches(input,expected,subject='math',form){
 if(subject==='math'){
  const raw=tidyMath(input);
  input=raw;
  expected=[].concat(expected).map(tidyMath);
  const coordinate=s=>{
   let pair=s.trim();
   if(pair.startsWith('(')&&pair.endsWith(')'))pair=pair.slice(1,-1);
   return /^\s*(\d+)\s*,\s*(\d+)\s*$/.exec(pair);
  };
  if(form==='pair'||[].concat(expected).some(a=>String(a).startsWith('(')&&coordinate(String(a)))){
   const a=coordinate(raw);
   return !!a&&[].concat(expected).some(k=>{const b=coordinate(String(k));return b&&+a[1]===+b[1]&&+a[2]===+b[2]});
  }
  if(form==='decimal'&&!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw))return false;
  if(form==='namedFraction')return raw.replace(/\s/g,'')===String(expected).replace(/\s/g,'');
  if(form==='mixed'&&!/^\d+\s+\d+\s*\/\s*[1-9]\d*$/.test(raw))return false;
  if(form==='reduced'&&!/^(?:\d+\s+)?\d+(?:\s*\/\s*[1-9]\d*)?$/.test(raw))return false;
  if(form==='fraction'&&!/^\d+\s*\/\s*[1-9]\d*$/.test(raw))return false;
  if(form==='rule'){
   const rule=s=>String(s).toLowerCase().replace(/\s/g,'').replace(/[×*·]/g,'');
   return rule(raw)===rule(expected);
  }
  if(/^\$\s*\d/.test(raw))input=raw.slice(1).trim();
  if((form==='reduced'||form==='mixed')&&raw.includes('/')){
   const f=/(\d+)\s*\/\s*(\d+)$/.exec(raw);
   if(!f||+f[2]===0||(form==='mixed'&&+f[1]>=+f[2]))return false;
   let a=+f[1],b=+f[2];while(b){[a,b]=[b,a%b]}
   if(a!==1)return false;
  }
 }
 // A final comma is incidental punctuation on a math answer.
 const v=clean(subject==='math'?String(input).trimEnd().replace(/,$/,''):input);
 if(!v)return false;
 return [].concat(expected).some(a=>{
  const k=clean(a);
  if(subject==='grammar')return String(input).trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ')===String(a).trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
  if(v===k)return true;
  if(subject!=='math')return false;
  const compact=x=>x.replace(/(?<=\d),(?=\d)/g,'').replace(/\s*([+=×÷/:;°%-])\s*/g,'$1');
  if(compact(v)===compact(k))return true;
  return Math.abs(numeric(v)-numeric(k))<1e-8;
 });
}
