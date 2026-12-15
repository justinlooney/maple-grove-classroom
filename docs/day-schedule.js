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

import {periods} from './day-basics.js';
export {periods,clock,dayLabel,tidyMath,matches} from './day-basics.js';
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
