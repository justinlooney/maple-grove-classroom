// A shared-device conference record. Self-review and adult review are identified explicitly.
export const reviewStatus = paper => paper?.conference?.status || 'Submitted';
export function reviewPanel(parent, paper, item, subject, day, persist, refresh) {
 const node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
 const panel=node('section');parent.append(panel);
 function render(){
  panel.replaceChildren();
  const r=paper.conference||{status:'Submitted',versions:[{text:String(paper.answers[0]||'')}],events:[]};
  const versions=Array.isArray(r.versions)?r.versions:[];
  const latest=versions.at(-1)?.text??String(paper.answers[0]||'');
  const status=node('p',reviewStatus(paper));status.setAttribute('role','status');
  panel.append(node('h3','Notebook conference'),status,node('p',item.rubric||'Explain your thinking using evidence from this lesson.'));
  if(day%5===0)panel.append(node('p','Weekly conference: explain one choice aloud and point to the words that support it.'));
  const lastNote=r.events?.at(-1);
  if(lastNote)panel.append(node('p',lastNote.by+' · '+lastNote.note));
  if(subject==='composition'&&day===2&&latest.trim().split(/\n\s*\n|\n/).filter(s=>s.trim()).length<2)
   panel.append(node('p','Mrs. Ellis: The assignment calls for two paragraphs. Put the reader in one place in your first paragraph. Start a new paragraph to show what happens next.'));
  function change(next,answers=paper.answers){
   const prev=paper.conference,oldAnswers=paper.answers;
   paper.conference=next;paper.answers=answers;
   if(persist())return true;
   paper.conference=prev;paper.answers=oldAnswers;status.textContent='Could not save this change. Keep the page open and try again.';return false;
  }
  const button=(label,fn)=>{const b=node('button',label);b.type='button';b.onclick=fn;return b};
  const input=(label,value)=>{const wrap=node('label',label),field=node('textarea');field.value=value;wrap.className='qfield';wrap.append(field);return [wrap,field]};
  const student=node('details');student.open=r.status==='Needs revision'||r.draft!==undefined;
  const [line,draft]=input('Your revised response to question 1',r.draft??latest);
  student.append(node('summary','Revise my response'),line);panel.append(student);
  draft.oninput=()=>{if(change({...r,draft:draft.value}))r.draft=draft.value};
  student.append(button('Submit revised response',()=>{
   if(!draft.value.trim()||draft.value.trim()===latest.trim()){status.textContent='Change your response before submitting a revision.';return}
   const next={...r,status:'Submitted',versions:[...versions,{text:draft.value}],events:[...(r.events||[]),{by:'Student',note:'Submitted a revised response.'}]};delete next.draft;
   if(change(next,{...paper.answers,0:draft.value}))refresh();
  }));
  const adult=node('details'),[wrap,note]=input('Feedback or next step','');
  adult.append(node('summary','Teacher or adult reviewer'),node('p','Review question 1 against the criteria above. Read the student’s explanation, then describe the evidence for your decision.'),wrap);
  const confirm=node('label'),tick=node('input');tick.type='checkbox';confirm.append(tick,document.createTextNode(' I am reviewing this student’s work as their teacher or adult reviewer.'));adult.append(confirm);
  for(const mark of ['Needs revision','Demonstrated']){
   adult.append(button('Record '+mark.toLowerCase(),()=>{
    if(!tick.checked||!note.value.trim()){status.textContent='The reviewer must confirm their role and enter specific feedback.';return}
    if(change({...r,status:mark,events:[...(r.events||[]),{by:'Reviewer',note:note.value.trim(),mark,version:versions.length}]}))render();
   }));
  }
  panel.append(adult);
  const history=node('details');history.append(node('summary','Drafts and feedback'));
  versions.forEach((v,i)=>history.append(node('h4',i?'Revision '+i:'First submission'),node('p',v.text)));
  for(const e of r.events||[])history.append(node('p',e.by+(e.mark?' · '+e.mark+' · draft '+e.version:'')+' · '+e.note));
  panel.append(history);
 }
 render();
}
