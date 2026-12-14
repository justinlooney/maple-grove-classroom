import * as T from './three.module.js';
import {firstName} from './profiles.js';

export function classroomChat({students,cam,ui,button,resume,available,clear,getStage}){
 let active=null,nearest=null,previousView=null,lastRefresh=-1000;
 const met=new Set(),talk=document.createElement('button');
 talk.id='talk';talk.hidden=true;talk.type='button';
 const tray=document.getElementById('tray');tray.append(talk);
 const ray=new T.Raycaster(),target=new T.Vector3();
 function end(){
   if(!active)return;
   active=null;if(previousView)cam.quaternion.copy(previousView);previousView=null;
   nearest=null;lastRefresh=-1000;clear();resume()
 }
 function start(s){
   if(!s||active||!available())return;
   clear();active=s;talk.hidden=true;previousView=cam.quaternion.clone();
   target.set(s.root.position.x,1.09,s.root.position.z);cam.lookAt(target);
   const greeting=met.has(s.id)?'Hey, '+firstName()+'. What’s up?':s.def[6];met.add(s.id);
   topics(greeting)
 }
 function topics(message){
   const s=active,d=s.def;
   ui('Talking with a classmate',s.name,message);
   button(d[7],()=>response(d[8]));button(d[9],()=>response(d[10]));
   if(getStage()>=3)button('Tell them about the flight',()=>response('So the nose clip went farther? Let’s mark the landing spot for the next group.'));
   button('Back to class',end)
 }
 function response(message){ui('Talking with a classmate',active.name,message);button('Keep talking',()=>topics('What else did you want to talk about?'));button('Back to class',end)}
 function update(now){
   if(now-lastRefresh<140)return;lastRefresh=now;
   if(active||!available()){nearest=null;talk.hidden=true;return}
   let best=Infinity;nearest=null;
   for(const s of students){target.set(s.root.position.x,1.07,s.root.position.z);
     const d=target.distanceTo(cam.position);if(d>2.15)continue;
     target.project(cam);if(target.z<0||target.z>1||Math.abs(target.x)>1.08||Math.abs(target.y)>1.1)continue;
     const score=d+.45*Math.abs(target.x);if(score<best){best=score;nearest=s}
   }
   talk.hidden=!nearest;if(nearest)talk.textContent='Talk to '+nearest.name
 }
 function tap(x,y){
   if(active||!available())return;
   ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);
   let choice=null,best=Infinity;
   for(const s of students){
     for(const h of [.88,1.09]){target.set(s.root.position.x,h,s.root.position.z);
       const d=cam.position.distanceTo(target);if(d<=2.75&&d<best&&ray.ray.distanceToPoint(target)<.18){best=d;choice=s}}
   }
   if(choice)start(choice)
 }
 talk.onclick=()=>start(nearest);
 document.addEventListener('keydown',e=>{
   if(e.target.tagName==='INPUT'||document.querySelector('dialog[open]'))return;
   if(e.key==='Escape'&&active){e.preventDefault();end()}
   else if(e.key.toLowerCase()==='e'&&nearest&&!active){e.preventDefault();start(nearest)}
 });
 return {update,tap,end,get active(){return active}}
}
