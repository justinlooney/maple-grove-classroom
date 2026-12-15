import {isInkKey,validInk,isInkPackKey,validInkPack,packedStrokes} from './ink-records.js';
import {unpackJSON} from './compact.js';
const ns='maple-school-v1:';
const paperPattern=/^maple-school-v1:paper:([1-9]\d{0,2}):(10|[0-9])(:reader)?$/;
const special=new Set([ns+'place',ns+'bookmark',ns+'rewards','maple-3d-progress','maple-day-v1']);
// Learning-tool records (practice room, reading corner, benchmark, parent dashboard).
const tools=new Set(['practice','facts','spelling','reading','benchmark','home','ai'].map(k=>ns+k));
const toolLimit=400000;
// Student profiles: one registry, plus the saved work of each student who is not active.
export const profileRegistry='maple-profiles-v1';
const stashPattern=/^maple-profile-v1:s[0-9a-z]{1,12}$/;
export const stashKey=id=>'maple-profile-v1:'+id;
// A stash holds {entries} or, to save space, {packed} with the same entries compressed.
export function stashEntries(value){
 if(!object(value))return null;
 if(typeof value.packed==='string'){const e=unpackJSON(value.packed);return object(e)?e:null}
 return object(value.entries)?value.entries:null;
}
// Records that belong to one student (the parent PIN and helper settings are shared).
export function isStudentKey(key){return key!==ns+'home'&&key!==profileRegistry&&!stashPattern.test(key)&&known(key)}
const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const daySlot=v=>object(v)&&Number.isInteger(v.day)&&v.day>=1&&v.day<=180&&Number.isInteger(v.slot)&&v.slot>=0&&v.slot<=10;
const outcomeKey=/^maple-school-v1:outcome:[A-Za-z0-9 .:~-]{1,120}$/;
const offlineKey=/^maple-school-v1:offline:([1-9]\d{0,2}):(?:0|1|2|4|5|6|8|9)$/;
function known(key){
 const offline=offlineKey.exec(key);if(offline)return Number(offline[1])<=180;
 const p=paperPattern.exec(key);
 return key===profileRegistry||stashPattern.test(key)||isInkKey(key)||isInkPackKey(key)||outcomeKey.test(key)||special.has(key)||tools.has(key)||!!(p&&Number(p[1])<=180&&(!p[3]||['1','2','4','5','6','8','9'].includes(p[2])||(Number(p[1])>2&&p[2]==='0')));
}
function validConference(record){
 if(!object(record)||!['Submitted','Needs revision','Demonstrated'].includes(record.status))return false;
 if(!Array.isArray(record.versions)||!record.versions.length||!record.versions.every(v=>object(v)&&typeof v.text==='string'))return false;
 if(!Array.isArray(record.events)||!record.events.every(e=>object(e)&&typeof e.note==='string'&&['Student','Reviewer'].includes(e.by)))return false;
 return record.draft===undefined||typeof record.draft==='string';
}
function validHome(h){
 return object(h)&&['Approved','Redo'].includes(h.status)&&typeof h.note==='string'&&h.note.length<=4000;
}
function validRegistry(r){
 if(!object(r)||!Array.isArray(r.students)||!r.students.length||r.students.length>12)return false;
 const ids=new Set();
 for(const st of r.students){
  if(!object(st)||!/^s[0-9a-z]{1,12}$/.test(st.id)||ids.has(st.id)||typeof st.name!=='string'||!st.name.trim()||st.name.length>30)return false;
  ids.add(st.id);
 }
 return ids.has(r.active);
}
function valid(key,value){
 if(offlineKey.test(key))return typeof value==='boolean';
 if(key===profileRegistry)return validRegistry(value);
 if(stashPattern.test(key))return object(value)&&object(stashEntries(value))&&Object.entries(stashEntries(value)).every(([k,raw])=>isStudentKey(k)&&typeof raw==='string'&&(()=>{try{return valid(k,JSON.parse(raw))}catch{return false}})());
 if(key===ns+'rewards')return object(value)&&[undefined,true].includes(value.flight)&&[undefined,null,'editor','chapter','flight'].includes(value.pin);
 if(isInkKey(key))return validInk(value);
 if(isInkPackKey(key))return validInkPack(key,value);
 if(tools.has(key))return object(value)&&JSON.stringify(value).length<=toolLimit;
 if(outcomeKey.test(key))return object(value)&&typeof value.text==='string'&&value.text.length<=30000;
 if(key===ns+'place')return daySlot(value)&&Number.isFinite(value.seconds)&&value.seconds>=0&&[1,6].includes(value.pace)&&typeof value.ended==='boolean';
 if(key===ns+'bookmark')return value===null||(daySlot(value)&&typeof value.practice==='boolean');
 if(key==='maple-3d-progress')return Number.isInteger(value)&&value>=0&&value<=3;
 if(key==='maple-day-v1')return object(value)&&(!('scene' in value)||[0,1,2].includes(value.scene));
 return object(value)&&(!Object.hasOwn(value,'conference')||validConference(value.conference))&&(!Object.hasOwn(value,'home')||validHome(value.home))&&object(value.answers)&&Object.values(value.answers).every(x=>typeof x==='string')&&(!('guided' in value)||typeof value.guided==='string');
}
function snapshot(storage){
 const entries={};
 for(let i=0;i<storage.length;i++){
  const k=storage.key(i);
  if(known(k))entries[k]=storage.getItem(k)
 }
 return entries;
}
export function makeBackup(storage){
 return {format:'maple-grove-progress',version:1,savedAt:new Date().toISOString(),entries:snapshot(storage)};
}
export function checkBackup(payload){
 // Translate older classroom exports into this project's storage namespace.
 if(typeof payload?.format==='string'&&/^[a-z-]+-progress$/.test(payload.format)&&payload.format!=='maple-grove-progress'&&object(payload.entries)){
  const entries={};
  for(const [k,value] of Object.entries(payload.entries)){
   const key=k.replace(/^[a-z-]+-school-v1:/,ns).replace(/^[a-z-]+-3d-progress$/,'maple-3d-progress').replace(/^[a-z-]+-day-v1$/,'maple-day-v1');
   if(!known(key)||Object.hasOwn(entries,key))throw Error('Unrecognized progress record.');
   entries[key]=value;
  }
  payload={...payload,entries,format:'maple-grove-progress'};
 }
 if(payload?.format!=='maple-grove-progress'||payload.version!==1||!object(payload.entries)||!Object.keys(payload.entries).length)throw Error('Choose a Maple Grove progress backup that contains saved work.');
 for(const [key,raw] of Object.entries(payload.entries)){
  if(!known(key)||typeof raw!=='string'||!valid(key,JSON.parse(raw)))throw Error('This file contains an unreadable classroom record.');
 }
 return payload;
}
export function summary(entries){
 const place=JSON.parse(entries[ns+'place']||'null');
 const papers=Object.keys(entries).filter(k=>paperPattern.test(k));
 const saved=papers.map(k=>JSON.parse(entries[k]));
 const filed=saved.filter(p=>p.done).length;
 const drafts=saved.filter(p=>!p.done&&(p.guided||p.guidedOK||p.boardChoice||p.flightCode||Object.keys(p.answers||{}).length)).length;
 const inkKeys=Object.keys(entries).flatMap(k=>isInkKey(k)?[k]:isInkPackKey(k)?Object.keys((()=>{try{return packedStrokes(JSON.parse(entries[k]),Number(k.split(':')[2]))||{}}catch{return {}}})()):[]);
 const sheets=new Set(inkKeys.map(key=>key.slice(0,key.lastIndexOf(':')))).size;
 const notes=Object.keys(entries).filter(key=>outcomeKey.test(key)).length;
 const tool=k=>{try{return JSON.parse(entries[ns+k]||'null')}catch{return null}};
 const reg=(()=>{try{return JSON.parse(entries[profileRegistry]||'null')}catch{return null}})();
 const who=reg&&reg.students.length>1?reg.students.length+' students (showing '+reg.students.find(x=>x.id===reg.active).name+')':null;
 const practiced=Object.keys(tool('practice')?.skills||{}).length,books=(tool('reading')?.log||[]).length,tests=(tool('benchmark')?.attempts||[]).length;
 return [who,place?'School day '+place.day:null,sheets?sheets+' handwritten '+(sheets===1?'page':'pages'):null,notes?notes+' outcome '+(notes===1?'note':'notes'):null,filed+' filed '+(filed===1?'assignment':'assignments'),drafts?drafts+' unfinished '+(drafts===1?'assignment':'assignments'):null,practiced?practiced+' practiced math '+(practiced===1?'skill':'skills'):null,books?books+' reading log '+(books===1?'entry':'entries'):null,tests?tests+' benchmark '+(tests===1?'attempt':'attempts'):null].filter(Boolean).join(' · ');
}
export function restoreBackup(storage,payload){
 payload=checkBackup(payload);
 const original=snapshot(storage);
 function replace(oldEntries,newEntries){
  // Free space for changed records before writing, including during rollback.
  for(const [key,value] of Object.entries(oldEntries))if(newEntries[key]!==value)storage.removeItem(key);
  for(const [key,value] of Object.entries(newEntries))if(oldEntries[key]!==value)storage.setItem(key,value);
 }
 try{replace(original,payload.entries)}catch(error){
  replace(snapshot(storage),original);throw error
 }
}
