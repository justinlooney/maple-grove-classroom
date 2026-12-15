import {studentPanel,badge} from './students-ui.js';
import {asOwner} from './student-guard.js';
import {reviewStatus} from './notebook-review.js';
import {makeBackup,checkBackup,restoreBackup,summary} from './progress-files.js';
import './student-guard.js';
import {meter,keep} from './storage-meter.js';
import {packOldInk} from './ink-records.js';
import {isStale} from './student-guard.js';
const $=id=>document.getElementById(id);
let pending=null;
function refresh(){
 try{if(!isStale()){const place=JSON.parse(localStorage.getItem('maple-school-v1:place')||'null');if(Number.isInteger(place?.day))packOldInk(localStorage,place.day-2)}}catch{}
 meter($('storageMeter'));
 try{
  const {entries}=makeBackup(localStorage);
  const hasWork=Object.keys(entries).some(k=>entries[k]!=='null');
  $('local').textContent=hasWork?'On this device: '+summary(entries)+'. Answers save automatically as you work.':'This browser has no saved classroom work yet.';
  const list=$('papers');list.replaceChildren();
  const rows=[];
  for(const [key,raw] of Object.entries(entries)){
   const match=/^maple-school-v1:paper:(\d+):(2|5):reader$/.exec(key);
   if(!match)continue;
   const paper=JSON.parse(raw);if(!paper.done)continue;
   rows.push({day:Number(match[1]),subject:match[2]==='2'?'reading':'composition',status:reviewStatus(paper)});
  }
  rows.sort((a,b)=>b.day-a.day||a.subject.localeCompare(b.subject));
  for(const row of rows){
   const li=document.createElement('li'),a=document.createElement('a');
   a.href='index.html?lesson='+row.subject+'&day='+row.day;
   a.textContent='Day '+row.day+' '+row.subject+' · '+row.status;
   li.append(a);list.append(li);
  }
  $('conferences').hidden=!rows.length;
  $('download').disabled=!hasWork;
 }catch{$('local').textContent='This browser could not access saved work.';$('download').disabled=true}
}
keep();
refresh();
badge();
studentPanel($('studentPanel'),{onChange:refresh});
$('download').onclick=()=>{
 try{
  const backup=makeBackup(localStorage);
  const url=URL.createObjectURL(new Blob([JSON.stringify(backup)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='Maple-Grove-progress-'+backup.savedAt.replace(/[:.]/g,'-')+'.json';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  $('message').textContent='Backup prepared. Keep the file in your downloads or another safe location.';
 }catch{$('message').textContent='Could not prepare a backup on this device.'}
};
let selection=0;
$('file').onchange=async()=>{
 const attempt=++selection,file=$('file').files[0];pending=null;$('restore').hidden=true;$('message').textContent='';
 if(!file)return;
 try{
  const backup=checkBackup(JSON.parse(await file.text()));
  if(attempt!==selection)return;
  pending=backup;$('message').textContent=summary(backup.entries)+'. Restoring replaces the classroom work saved in this browser. You can download your current work first.';
  $('restore').hidden=false;
 }catch{if(attempt===selection)$('message').textContent='This file could not be read as a Maple Grove progress backup.'}
};
$('restore').onclick=()=>{
 if(!pending)return;
 try{
  asOwner(()=>restoreBackup(localStorage,pending));pending=null;$('restore').hidden=true;$('file').value='';refresh();studentPanel($('studentPanel'),{onChange:refresh});badge(true);
  $('message').textContent='Work restored. Open the classroom to continue.';
 }catch{$('message').textContent='Restore failed. Check this browser’s available storage and try again.'}
};
