import {periods} from './day-schedule.js';
import * as T from './three.module.js';
import {classroomTeacher} from './teacher.js';
import {schoolDay} from './school-day.js?v=narrator-player-1';
import {addClassmates} from './students.js';
import {classroomChat} from './class-chat.js';

import {cssRenderer} from './software.js';
import {buildClassroom} from './classroom.js';
import {students,studentName} from './profiles.js';
import './student-guard.js';
const $=id=>document.getElementById(id), canvas=$('room');
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'})}catch{renderer=cssRenderer(canvas)}
if(renderer)start();
function start(){
 const scene=new T.Scene();scene.background=new T.Color(0xc3dcda);scene.fog=new T.FogExp2(0xd3d8c7,.019);
 const cam=new T.PerspectiveCamera(68,1,.055,80);cam.rotation.order='YXZ';cam.position.set(5.03,1.40,4.09);cam.rotation.set(-.085,.44,0,'YXZ');
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.add(new T.HemisphereLight(0xfff3d8,0xa3a997,2));
 const sun=new T.DirectionalLight(0xffe3ad,2.3);sun.position.set(-12,7,2);sun.target.position.set(0,0,-1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-10,right:10,top:9,bottom:-9,near:.1,far:35});sun.shadow.normalBias=.019;sun.shadow.bias=-.0002;scene.add(sun,sun.target);
 const fill=new T.DirectionalLight(0xfff5dd,.85);fill.position.set(1,3,4);scene.add(fill);
 const obstacles=buildClassroom(scene);
 const teacher=classroomTeacher(scene);obstacles.push([-1.89,-4.93,.2,.15]);
 const classmates=addClassmates(scene);
 for(const s of classmates.students)obstacles.push([s.root.position.x,s.root.position.z,.17,.17]);
 const paper=new T.BufferGeometry();paper.setAttribute('position',new T.Float32BufferAttribute([0,0,-.28,-.29,.05,.2,-.035,0,.15,0,0,-.28,.035,0,.15,.29,.05,.2,0,0,-.28,-.035,0,.15,0,-.07,.15,0,0,-.28,0,-.07,.15,.035,0,.15],3));paper.computeVertexNormals();
 const glider=new T.Mesh(paper,new T.MeshStandardMaterial({color:0xfff4d6,side:T.DoubleSide}));glider.castShadow=true;scene.add(glider);
 const deskPose=new T.Vector3(1.26,1.12,2.16);let seated=false,transition=null,flight=-1,clip='nose',audio=null,sound=false,stepTimer=0,walkPointer=null,look=null;
 let stage=0;try{stage=Math.max(0,Math.min(3,Number(localStorage.getItem('maple-3d-progress'))||0))}catch{}
 const keys=new Set(),dirs={forward:false,back:false,left:false,right:false};const clear=()=>{keys.clear();for(const d in dirs)dirs[d]=false;walkPointer=null;look=null};window.addEventListener('blur',clear);
 let seatMode='day';
 const day=schoolDay({teacher,ui,button,bell,refreshEntry:()=>{if(!seated&&!transition)roomOverview()},sound:()=>sound,stand,faceFront:()=>{cam.lookAt(-.6,1.6,-5.1);$('mainTitle').textContent='Fifth grade'}});
 const startDay=()=>sit('day'),lab=()=>sit('lab');
 function progressButtons(){
  const target=day.resumeTarget;
  if(target?.practice)button('Resume '+periods[target.slot].label+' · Day '+target.day,day.resumeBook);
  button(day.started?'Resume '+day.placeLabel:'Start school day',startDay);
 }
 const chat=classroomChat({students:classmates.students,cam,ui,button,clear,resume:wander,getStage:()=>stage,available:()=>!seated&&!transition&&flight<0&&!document.querySelector('dialog[open]')});
 function save(s){stage=s;try{localStorage.setItem('maple-3d-progress',String(stage))}catch{}}
 function tone(f,when,duration,volume,type='sine',end=f){if(!sound||!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,when);o.frequency.exponentialRampToValueAtTime(end,when+duration);g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(volume,when+.013);g.gain.exponentialRampToValueAtTime(.0001,when+duration);o.connect(g).connect(audio.destination);o.start(when);o.stop(when+duration+.01)}
 function bell(){if(audio&&sound){tone(690,audio.currentTime,.65,.075);tone(1036,audio.currentTime+.025,.43,.025)}}
 $('audio').onclick=async()=>{try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();await audio.resume();sound=!sound;$('audio').textContent=sound?'Sound on':'Sound off';$('audio').setAttribute('aria-pressed',String(sound));if(sound)bell();day.soundChanged()}catch{$('audio').textContent='Sound unavailable'}};
 function button(t,fn){const b=document.createElement('button');b.textContent=t;b.onclick=fn;$('actions').append(b);return b}
 function ui(place,title,msg){$('place').textContent=place;$('heading').textContent=title;$('message').textContent=msg;$('actions').replaceChildren()}
 function wander(){ui('Lakeview · Fall 1988','Before the first bell','Walk with the arrows or WASD. Stop by a classmate’s desk to talk.');progressButtons();button('Science glider lab',lab);button('Room overview',roomOverview)}
 function sit(mode='day'){if(transition)return;seatMode=mode;clear();seated=false;const path=new T.CurvePath();const from=cam.position.clone();
 // Use the open aisle and the back of the room for the guided approach.
 const aisle=[-3.73,-1.78,.19,2.22,4.22].reduce((a,b)=>Math.abs(b-from.x)<Math.abs(a-from.x)?b:a);
 const pts=[from,new T.Vector3(aisle,1.42,from.z),new T.Vector3(aisle,1.42,3.1),new T.Vector3(1.26,1.42,3.1),deskPose.clone()];
 for(let i=1;i<pts.length;i++)if(pts[i-1].distanceTo(pts[i])>.01)path.add(new T.LineCurve3(pts[i-1],pts[i]));
 transition={path,start:performance.now(),duration:Math.min(3300,750+path.getLength()*220),yaw:cam.rotation.y,pitch:cam.rotation.x};ui('Mrs. Ellis’s classroom','Taking your seat','Your notebook is on the desk.')}
 function stand(){if(day.active)day.leave();seated=false;flight=-1;cam.position.set(1.26,1.4,2.93);cam.rotation.x=-.08;wander()}
 function seatedUI(){
 if(seatMode==='day'){if(day.active)day.front();else day.start();return}
 if(stage===0){ui('At your desk · Morning work','Open your notebook','Four paper gliders need six clips each. How many clips should your table collect?');
 const input=document.createElement('input');input.type='number';input.inputMode='numeric';input.setAttribute('aria-label','Number of paper clips');$('actions').append(input);
 const check=()=>{if(input.value.trim()&&Number(input.value)===24){save(1);seatedUI()}else{$('message').textContent='Count six clips four times. What total do you get?';input.focus()}};button('Check',check);input.onkeydown=e=>{if(e.key==='Enter')check()}}
 else if(stage===1){ui('Science · First flight','Try your glider','With a clip at the tail, how far will your glider go?');button('Launch glider',()=>launch('tail'))}
 else if(stage===2){ui('Science · Second flight','Move the clip','Flight Crew sticker earned! The tail dropped and the nose tipped up. Move the clip forward and try again.');button('Clip the nose & launch',()=>launch('nose'))}
 else{ui('Science · Morning complete','Two flights, one change','The nose-weighted glider stayed level longer in this experiment.');button('Fly again',()=>launch('nose'));button('Lesson book',()=>location.href='lesson-book.html')}
 button('Stand up',stand)}
 function launch(where){clip=where;flight=performance.now();cam.rotation.x=-.09;cam.rotation.y=.1;ui('Science · In flight',where==='tail'?'First throw':'Second throw','Follow the glider down the aisle.');if(sound)tone(420,audio.currentTime,.19,.014,'sine',180)}
 function roomOverview(){
  if(day.active)day.leave();clear();transition=null;flight=-1;seated=false;cam.position.set(1.99,1.49,-2.95);cam.rotation.set(-.105,2.90,0,'YXZ');
  ui('Maple Grove · 1988–89','Mrs. Ellis’s classroom','Mrs. Ellis is at the front. Take your seat for the school day, or walk over to a classmate.');
  progressButtons();button('Science glider lab',lab);button('Class books',()=>day.schedule());button('Practice room',()=>location.href='practice.html');button('Reading corner',()=>location.href='reading.html');button('Saved work',()=>location.href='progress.html');if(students().length>1)button('Switch student · '+studentName(),()=>location.href='progress.html#students')
 }
 $('firstView').onclick=roomOverview;
 $('desk').onclick=startDay;
 const keyboard=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'];
 document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,dialog')||document.querySelector('dialog[open]'))return;const k=e.key.toLowerCase();if(keyboard.includes(k)){e.preventDefault();keys.add(k)}});document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 document.querySelectorAll('[data-walk]').forEach(b=>{b.onpointerdown=e=>{if(seated||transition||chat.active)return;e.preventDefault();walkPointer=e.pointerId;b.setPointerCapture(e.pointerId);dirs[b.dataset.walk]=true};b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{dirs[b.dataset.walk]=false;walkPointer=null}});
 canvas.onpointerdown=e=>{if(transition||look||chat.active)return;canvas.focus();look={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!look||look.id!==e.pointerId)return;if(Math.hypot(e.clientX-look.startX,e.clientY-look.startY)>7)look.moved=true;cam.rotation.y-=(e.clientX-look.x)*.005;cam.rotation.x=T.MathUtils.clamp(cam.rotation.x-(e.clientY-look.y)*.004,-1.15,1.1);look.x=e.clientX;look.y=e.clientY};canvas.onpointerup=e=>{const hit=look&&e.pointerId===look.id&&!look.moved;look=null;if(hit&&day.active){const ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);if(ray.intersectObject(teacher.book).length)day.openDesk()}else if(hit)chat.tap(e.clientX,e.clientY)};canvas.onpointercancel=canvas.onlostpointercapture=()=>{look=null};
 function blocked(x,z){return Math.abs(x)>5.66||(z< -5.6||z>4.33)||(x< -4.45&&z>1.02)||obstacles.some(([cx,cz,w,d])=>Math.abs(cx-x)<w+.13&&Math.abs(cz-z)<d+.16)}
 let prev=performance.now();function tick(now){const dt=Math.min((now-prev)/1000,.05);prev=now;
 if(transition){const t=Math.min(1,(now-transition.start)/transition.duration),smooth=t*t*(3-2*t);cam.position.copy(transition.path.getPointAt(smooth));cam.rotation.y=transition.yaw+Math.atan2(Math.sin(-transition.yaw),Math.cos(-transition.yaw))*smooth;cam.rotation.x=T.MathUtils.lerp(transition.pitch,-.22,smooth);if(t===1){seated=true;transition=null;seatedUI()}}
 else if(!seated&&!chat.active){const f=Number(dirs.forward||keys.has('w')||keys.has('arrowup'))-Number(dirs.back||keys.has('s')||keys.has('arrowdown'));const s=Number(dirs.right||keys.has('d')||keys.has('arrowright'))-Number(dirs.left||keys.has('a')||keys.has('arrowleft'));if(f||s){const v=dt*2.1/Math.hypot(f,s),a=cam.rotation.y;const x=cam.position.x+v*(s*Math.cos(a)-f*Math.sin(a)),z=cam.position.z+v*(-s*Math.sin(a)-f*Math.cos(a));if(!blocked(x,cam.position.z))cam.position.x=x;if(!blocked(cam.position.x,z))cam.position.z=z;stepTimer+=dt;cam.position.y=1.4+.018*Math.sin(stepTimer*12);if(stepTimer>.53){stepTimer=0;if(sound)tone(102,audio.currentTime,.075,.045,'sine',56)}}}
 if(flight>=0){let duration=clip==='tail'?2.1:3.1,t=Math.min(1,Math.max(0,now-flight)/(duration*1000));glider.position.set(1.26-.85*t,1.16+(clip==='tail'?.72:.37)*Math.sin(t*Math.PI)-.34*t,1.48-(clip==='tail'?2:5.9)*t);glider.rotation.set((clip==='tail'?.8:.26)*Math.cos(t*Math.PI),.12,.12*Math.sin(t*7));if(t===1){flight=-1;save(clip==='tail'?2:3);seatedUI()}}
 else{glider.position.set(1.57,.86,1.37);glider.rotation.set(0,-.16,0)}
 teacher.animate(now);day.tick(now);classmates.update(now,cam,chat.active,flight>=0||day.listening);cam.updateMatrixWorld();chat.update(now);
 renderer.render(scene,cam);requestAnimationFrame(tick)}
 function resize(){renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect>1.3?47:64;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();roomOverview();classmates.update(performance.now(),cam,null,false);renderer.render(scene,cam);window.classroomReady=true;const params=new URLSearchParams(location.search);if(params.has('books'))day.schedule();else day.openReader(params.get('lesson'),Number(params.get('day')||1));requestAnimationFrame(tick)
}

window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
