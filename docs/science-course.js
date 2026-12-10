import {extendLesson} from './workshop-course.js';
import {firstReaders} from './day-one-readers.js';
import {scienceUnits} from './science-units.js';

export function scienceDay(day){
  const unit=scienceUnits[Math.floor((day-1)/5)];
  return {unit,record:unit.cases[(day-1)%5]};
}

function question(record,day,prefix=''){
  const [answer,second,third]=record.options;
  const orders=[[answer,third,second],[second,answer,third],[third,second,answer]];
  return {q:prefix+record.question,choices:orders[(day+Math.floor(day/3))%3],answer,hint:record.evidence};
}

function revisit(target){
  const {record}=scienceDay(target);
  return question(record,target,'From page '+target+'. '+record.evidence+' ');
}

function baseLesson(day){
  const {unit,record}=scienceDay(day);
  const reader={book:'Fifth-Grade Science Fieldbook',chapter:unit.unit,pages:String(day),pdf:'science-book.html?day='+day,
    plan:'7 min read and discuss · 5 min teacher example · 16 min investigation · 8 min notebook · 4 min review'};
  if(day===1){
    const original=firstReaders.science;
    return {...original,reader:{...reader,focus:'Additional reading · Investigating Matter, pp. 1–6',focusUrl:original.reader.pdf},
      intro:'Open your Science Fieldbook to page 1. I have three silvery blocks on the table. You know the names of two. How could we use them to identify the third?'};
  }
  const practice={q:record.task,rubric:'Include the requested comparison, path, calculation or design. Use a specific detail from the case and explain what it shows.',model:record.model};
  const earlier=day<8?day-1:day-7;
  const items=[question(record,day),practice,revisit(earlier)];
  if(day%45===0){
    for(const previous of [Math.floor(day/3),Math.floor(2*day/3)])items.push(revisit(previous));
  }
  return {title:record.title,board:record.question,reader,passage:unit.reading,
    intro:'Open your fieldbook to page '+day+'. '+record.evidence,
    example:day===3?record.model+" A marker from 4 to 11 cm spans 11 − 4 = 7 cm. Count the spaces between the marks to check.":record.model,activity:'At the science table',
    steps:[['Read the case and make a prediction',record.evidence+' '+record.question],
      ['Investigate and record',record.task+' Use a labeled sketch, a small table or complete sentences. Label supplied observations as class data.'],
      ['Continue the unit investigation',unit.workshop]],
    items};
}

export function scienceCourse(day){return extendLesson(baseLesson(day),'science',day)}
