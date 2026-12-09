import {extendLesson} from './workshop-course.js';
import {firstReaders} from './day-one-readers.js';
import {historyUnits} from './history-units.js';
import {historySources} from './history-sources.js';

export function historyDay(day){
  const unit=historyUnits[Math.floor((day-1)/5)];
  return {unit,record:unit.days[(day-1)%5]};
}

function check(record,day,prefix=''){
  const choices=record.options.slice();
  if((day+Math.floor(day/3))%2)choices.reverse();
  return {q:prefix+record.question,choices,answer:record.options[0],hint:record.reading};
}

function review(day){
  const {unit,record}=historyDay(day);
  return check(record,day,'Review from page '+day+' · '+unit.unit+'. ');
}

function sources(day,unit){
  const keys=[unit.source];
  if(day>=31&&day<=35)keys.push('colonialmap');
  if(day>=91&&day<=95)keys.push('house','state','constitution');
  if((day>=96&&day<=100)||(day>=151&&day<=155))keys.push('amend');
  if(day>=171&&day<=175)keys.push('prewar');
  if(day>=176)keys.push('declaration','purchase','amend');
  return [...new Set(keys)].map(k=>historySources[k]);
}

function baseLesson(day){
  const {unit,record}=historyDay(day);
  const reader={book:'Fifth-Grade History & Geography',chapter:unit.unit,pages:String(day),pdf:'history-book.html?day='+day,
    plan:'5 min warm-up · 10 min reading and sources · 10 min guided map or document work · 10 min notebook · 5 min review'};
  const sourceLinks=sources(day,unit);
  if(day===1){
    const old=firstReaders.history;
    return {...old,reader:{...reader,focus:old.reader.focus,focusUrl:old.reader.focusUrl},
      intro:'Open your history book to page 1. Follow one sack of cloves from a grower to a distant kitchen. Use the linked map on page 5 of The Age of Exploration to locate Maluku.',
      sourceLinks:[['The Age of Exploration · chapter reading, pp. 2–9',old.reader.pdf],...sourceLinks]};
  }
  if(record.skills.some(k=>k.startsWith('G.'))||day>=31&&day<=35)sourceLinks.push(['Open the classroom atlas','history-book.html?day='+day+'#atlas']);
  const items=[check(record,day),{q:record.task,rubric:'Answer each part. Use a specific detail from the reading, map or document and explain how it supports your conclusion.',model:record.model},
    review(day<8?day-1:day-7)];
  if(day%45===0){
    for(const previous of [Math.floor(day/3),Math.floor(2*day/3)])items.push(review(previous));
  }
  return {title:record.title,board:record.question,reader,sourceLinks,
    intro:'Turn to page '+day+' in your history book. '+record.question+' Read the passage, then use your notebook to show how you know.',
    passage:unit.reading+'\n\n'+record.reading,example:unit.example,activity:unit.section,
    steps:[['Read for evidence',record.reading],['Work with the evidence',record.task],['Compare and explain',unit.method]],
    items};
}

export function historyCourse(day){return extendLesson(baseLesson(day),'history',day)}
