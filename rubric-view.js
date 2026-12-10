import {noEvidence} from './assignment-rubrics.js';

function node(tag,text){
 const element=document.createElement(tag);
 if(text)element.textContent=text;
 return element;
}
function attachStyles(){
 if(document.querySelector('link[data-assignment-rubrics]'))return;
 const link=document.createElement('link');
 link.rel='stylesheet';link.href=new URL('./rubric.css',import.meta.url);link.dataset.assignmentRubrics='';
 document.head.append(link);
}
export function rubricPanel(rubrics,anchorId){
 attachStyles();
 const panel=node('details');panel.className='grading-guide';
 panel.append(node('summary','Assignment rubric'));
 if(anchorId){panel.id=anchorId;if(location.hash==='#'+anchorId){panel.open=true;requestAnimationFrame(()=>panel.scrollIntoView())}}
 // Build the long form only when the student asks to see it.
 panel.addEventListener('toggle',()=>{
  if(!panel.open||panel.children.length>1)return;
  panel.append(node('p','Read the prompt and what to include first. Level 3 describes work that meets expectations. Judge each criterion separately. '+noEvidence));
  for(const r of rubrics){
   const section=node('section');
   section.append(node('h3',r.title),node('p',r.target));
   if(r.expect)section.append(node('p','What to include · '+r.expect));
   section.append(node('small',r.scale));
   for(const dim of r.dimensions){
    section.append(node('h4',dim.name));
    const list=node('dl');
    for(let i=0;i<r.levels.length;i++)list.append(node('dt',r.levels[i]),node('dd',dim.levels[i]));
    section.append(list);
   }
   if(r.note)section.append(node('p',r.note));
   if(r.url){const a=node('a','Florida’s full scoring rubric (PDF)');a.href=r.url;section.append(a)}
   panel.append(section);
  }
 });
 return panel;
}
