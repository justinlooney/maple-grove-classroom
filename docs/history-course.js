import {extendLesson} from './workshop-course.js';
import {firstReaders} from './day-one-readers.js';
import {historyUnits} from './history-units.js';
import {historyExamples} from './history-chalkboard.js';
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
  const {record}=historyDay(day);
  return check(record,day,'Review from page '+day+' · '+record.title+'. ');
}

// A comparison may use evidence taught earlier. Put that evidence beside the assignment.
const companionPages = {
  8:[7],10:[9],14:[12],15:[9,11,12,13],18:[17],20:[17,18,19],34:[31,32,33],
  35:[31,32,33],41:[24],45:[38,44],55:[51],62:[61],65:[63],69:[65],70:[65,67,69],
  87:[80],90:[51,81,86],94:[93],99:[98],103:[101,102],105:[101,102],112:[111],
  129:[126,127],133:[132],134:[132,133],144:[141],145:[141,142,143,144],150:[146,147,149],
  152:[151],155:[152,153,154],159:[108,152,157],160:[156,157,158],175:[171,172,174],
  176:[7,19],178:[51,152,153,155],179:[101,104,133],180:[102,153]
};
function sources(day,unit){
  const keys=[unit.source];
  if(day>=31&&day<=35)keys.push('colonialmap');
  if(day>=91&&day<=95)keys.push('house','state','constitution');
  if((day>=96&&day<=100)||(day>=151&&day<=155))keys.push('amend');
  if(day>=171&&day<=175)keys.push('prewar');
  if(day>=176)keys.push('declaration','purchase','amend');
  if(day===90)keys.push('declaration','constitution','rights');
  const links=[...new Set(keys)].map(k=>historySources[k]);
  if(day===2)links.push(
    ['Source A · Original photograph and credit', "https://commons.wikimedia.org/wiki/File:Cassier's_Magazine_-_The_Tower_Bridge,_London,_on_the_Opening_Day,_June_30,_1894.jpg"],
    ['Source B · Tower Bridge history used for the classroom caption', 'https://www.towerbridge.org.uk/stories/why-was-tower-bridge-built']);
  if(day===24)links.push(['Land use comparison · Pilgrim Hall Museum', 'https://www.pilgrimhall.org/landways/']);
  if(day===171||day===175)links.push(['Assigned photograph gallery with captions · US Holocaust Memorial Museum','https://encyclopedia.ushmm.org/content/en/gallery/jewish-life-in-europe-before-the-holocaust-photographs']);
  return links;
}

function baseLesson(day){
  const {unit,record}=historyDay(day);
  const reader={book:'Fifth-Grade History & Geography',chapter:record.title,pages:String(day),pdf:'history-book.html?day='+day,
    plan:'5 min warm-up · 10 min reading and sources · 10 min guided map or document work · 10 min notebook · 5 min review'};
  const sourceLinks=sources(day,unit);
  if(day===1){
    const old=firstReaders.history;
    return {...old,reader:{...reader,focus:old.reader.focus,focusUrl:old.reader.focusUrl},
      intro:'Open your history book to page 1. Follow one sack of cloves from a grower to a distant kitchen. Use the linked map on page 5 of The Age of Exploration to locate Maluku.',
      sourceLinks:[['The Age of Exploration · chapter reading, pp. 2–9',old.reader.pdf],...sourceLinks]};
  }
  if(record.skills.some(k=>k.startsWith('G.'))||day>=31&&day<=35)sourceLinks.push(['Open the classroom atlas','history-book.html?day='+day+'#atlas']);
  const reviewPages=[day<8?day-1:day-7];
  if(day%45===0)reviewPages.push(Math.floor(day/3),Math.floor(2*day/3));
  const companions=companionPages[day]||[];
  for(const page of new Set([...companions,...reviewPages])){
    const label=companions.includes(page)?'Comparison reading':'Review reading';
    sourceLinks.push([label+' · page '+page+' · '+historyDay(page).record.title,'history-book.html?day='+page]);
  }
  const items=[check(record,day),{q:record.task,rubric:'Answer each part. Use a specific detail from the reading, map or document and explain how it supports your conclusion.',model:record.model},
    ...reviewPages.map(review)];
  const steps=companions.map(page=>['Evidence from page '+page+' · '+historyDay(page).record.title,historyDay(page).record.reading]);
  steps.push(['Today’s assignment',record.task]);
  return {title:record.title,board:record.question,reader,sourceLinks,
    exampleFigure: day === 3 ? {
      file: 'history-timeline.svg',
      alt: 'Timeline with equally spaced marks every 50 years from 1550 to 1800. The dots for 1565 and 1607 are closer together than the dots for 1607 and 1776.',
      caption: 'Find 1600. Jamestown was founded just 7 years later, so its dot sits a little to the right. On your paper, leave one inch between each pair of 50-year marks.'
    } : undefined,
    intro:'Open the history book to page '+day+' and read “'+record.title+'.” Answer the two questions about today’s reading. Questions marked Review tell you which earlier page to use.',
    passage:record.reading,sourcePhoto:day===2?{file:'tower-bridge-1894.webp',alt:'Two stone towers span a river. Boats are visible near the bridge, including one in the lower right.',credit:'Source A · Valentine & Sons, June 30, 1894. Published in Cassier’s Magazine. Public domain.'}:undefined,example:historyExamples[day],activity:'At your desk',steps,
    items};
}

export function historyCourse(day){return extendLesson(baseLesson(day),'history',day)}
