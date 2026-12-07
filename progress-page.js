import {makeBackup,checkBackup,restoreBackup,summary} from './progress-files.js';
const $=id=>document.getElementById(id);
let pending=null;
function refresh(){
 try{
  const {entries}=makeBackup(localStorage);
  const hasWork=Object.keys(entries).some(k=>entries[k]!=='null');
  $('local').textContent=hasWork?'On this device: '+summary(entries)+'. Answers save automatically as you work.':'This browser has no saved classroom work yet.';
  $('download').disabled=!hasWork;
 }catch{$('local').textContent='This browser could not access saved work.';$('download').disabled=true}
}
refresh();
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
  restoreBackup(localStorage,pending);pending=null;$('restore').hidden=true;$('file').value='';refresh();
  $('message').textContent='Work restored. Open the classroom to continue.';
 }catch{$('message').textContent='Restore failed. Check this browser’s available storage and try again.'}
};
