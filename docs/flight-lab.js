import {awardFlight} from './rewards.js';
const shifts={N:[0,1],S:[0,-1],E:[1,0],W:[-1,0]};
export function fly(program,mission){
 const trace=[[0,0]],lines=program.trim().toUpperCase().split(/\n/);
 const last=()=>trace[trace.length-1];
 function next(dir){return last().map((v,i)=>v+shifts[dir][i])}
 function open(p){return p.every(n=>n>=0&&n<=4)&&!mission.walls.some(w=>w[0]===p[0]&&w[1]===p[1])}
 if(lines.length>60)return {trace,message:'Use at most 60 lines.'};
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim();if(!line)continue;
  const m=/^(?:([NSEW])|REPEAT ([1-9]) ([NSEW])|TRY ([NSEW]) ELSE ([NSEW]))$/.exec(line);
  if(!m)return {trace,message:'Line '+(i+1)+': use a direction, REPEAT 1–9 and a direction, or TRY E ELSE N.'};
  const dir=m[1]||m[3]||(open(next(m[4]))?m[4]:m[5]);
  for(let n=0;n<Number(m[2]||1);n++){
   const p=next(dir);if(!open(p))return {trace,message:'Line '+(i+1)+' cannot enter ('+p.join(',')+'). Inspect the edge or closed square.'};
   trace.push(p);
  }
 }
 const hit=last().every((v,i)=>v===mission.target[i]);
 return {trace,hit,message:(hit?'At the destination.':'Try another route.')+' Ended at ('+last().join(',')+') in '+(trace.length-1)+' steps.'};
}
function make(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e}
export function mountFlight(root,mission,initial='',changed=()=>{},locked=false){
 const label=make('label','Flight program (one command per line)'),input=make('textarea');input.rows=4;input.spellcheck=false;input.value=initial;input.readOnly=locked;label.append(input);
 const btn=make('button','Run flight'),status=make('p'),grid=make('table');btn.type='button';status.setAttribute('aria-live','polite');grid.setAttribute('aria-label','Route map, north at top');grid.style.cssText='width:100%;max-width:19rem;text-align:center;border-collapse:collapse';
 function draw(trace){
  grid.replaceChildren();const end=trace[trace.length-1];
  for(let y=4;y>=0;y--){const row=grid.insertRow();for(let x=0;x<5;x++){
   const cell=row.insertCell(),at=p=>p[0]===x&&p[1]===y;
   cell.textContent=at(end)?'✈':mission.walls.some(at)?'×':at(mission.target)?'◎':trace.some(at)?'•':'·';
   cell.style.cssText='border:1px solid #829889;padding:2px;color:#183a2d;background:#faf8ed;text-align:center';
  }}
 }
 btn.onclick=()=>{const r=fly(input.value,mission);draw(r.trace);status.textContent=r.message+' Trace: '+r.trace.map(p=>'('+p.join(',')+')').join(' → ');if(r.hit && awardFlight())status.append(' 🛩️ You earned Flight Crew!')};
 input.oninput=()=>changed(input.value);draw([[0,0]]);root.append(make('p','Start (0,0) at lower left. Destination ('+mission.target.join(',')+'). Closed squares: '+(mission.walls.map(p=>'('+p.join(',')+')').join(', ')||'none')+'.'),grid,label,btn,status);
}
export function spanishAudio(root,dialog){
 const b=make('button','Hear the Spanish'),feedback=make('span');b.type='button';feedback.setAttribute('aria-live','polite');
 b.onclick=()=>{if(!('speechSynthesis' in window)){feedback.textContent='Read the Spanish lines with a partner or aloud.';return}
 const u=new SpeechSynthesisUtterance(dialog.dialog);u.lang='es';u.rate=.82;u.onerror=()=>{feedback.textContent='Use the printed Spanish for partner reading.'};speechSynthesis.cancel();speechSynthesis.speak(u)};
 root.append(b,feedback);
}
