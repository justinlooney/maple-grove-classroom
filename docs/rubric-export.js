import {assignment,periods} from './day-schedule.js';
import {activityRubric,dailyRubrics} from './assignment-rubrics.js';

export function downloadRubrics(cards,subjects,rows){
 const header=['Assignment type','Day','Subject','Lesson or activity','Assignment link','Criterion group','Assigned work','What to include','Scale','Criterion','4 · Excellent / above grade level','3 · Satisfactory / grade-level range','2 · Developing / approaching','1 · Needs improvement / below grade level','Correct','Revisit','Scoring note','Official rubric'];
 const lines=[];
 const encode=x=>'"'+String(x??'').replaceAll('"','""')+'"';
 function write(values){lines.push(values.map(encode).join(','))}
 write(header);
 function append(kind,day,subject,title,path,groups){
  const prefix=[kind,day,subject,title,new URL(path,location.href).href];
  for(const g of groups)for(const dim of g.dimensions){
   const descriptors=g.levels.length===2?['','','','',...dim.levels]:[...dim.levels,'',''];
   write([...prefix,g.title,g.target,g.expect,g.scale,dim.name,...descriptors,g.note,g.url]);
  }
 }
 for(let day=1;day<=180;day++){
  for(let slot=0;slot<periods.length;slot++){
   const p=periods[slot];if(!p.book)continue;
   const l=assignment(day,slot);
   append('Daily notebook',day,p.label,l.title,'index.html?lesson='+p.key+'&day='+day,dailyRubrics(p.key,day,l));
  }
 }
 const targets=new Map();
 for(const r of rows){
  if(!targets.has(r.card))targets.set(r.card,[]);
  targets.get(r.card).push(r.label);
 }
 for(const [id,c] of cards){
  append('Outcome activity',c.day,subjects[c.subject],c.title,'outcomes.html?'+new URLSearchParams({task:id}),[activityRubric(id,c,targets.get(id))]);
 }
 const blob=new Blob(['\ufeff',lines.join('\r\n')],{type:'text/csv;charset=utf-8'});
 const href=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=href;a.download='Maple-Grove-assignment-rubrics.csv';a.click();setTimeout(()=>URL.revokeObjectURL(href),2000);
}
