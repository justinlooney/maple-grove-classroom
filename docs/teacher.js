import {illustrate} from './illustration.js';
import * as T from './three.module.js';

export function classroomTeacher(scene){
 const board=scene.getObjectByName('front-board').material.map;
 const clock=scene.getObjectByName('wall-clock').material.map;
 const original=document.createElement('canvas');original.width=board.image.width;original.height=board.image.height;
 original.getContext('2d').drawImage(board.image,0,0);
 const portrait=document.createElement('canvas');portrait.width=460;portrait.height=1000;
 const tex=new T.CanvasTexture(portrait);tex.colorSpace=T.SRGBColorSpace;
 const figure=new T.Mesh(new T.PlaneGeometry(.80,1.74),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.07,side:T.DoubleSide,toneMapped:false}));
 figure.position.y=.87;figure.userData.studentMesh=true;
 const teacher=new T.Group();teacher.userData.studentRoot=true;teacher.userData.photo={figure,canvas:portrait,width:.80,height:1.74,view:0,flipped:false};
 teacher.add(figure);teacher.position.set(-1.89,.006,-4.93);scene.add(teacher);
 illustrate(portrait,{skin:'#b67c54',hair:'#3e3029',shirt:'#526d60',teacher:true});tex.needsUpdate=true;
 const quiet=matchMedia('(prefers-reduced-motion:reduce)');
 let voiced=false,until=0,lastMinute='',speechRun=0;
 function gesture(){until=performance.now()+6500}
 function animate(now){
  if(quiet.matches)return;
  const talk=voiced||now<until;
  figure.scale.y=1+.0017*Math.sin(now*.0016);
  figure.rotation.z=.002*Math.sin(now*.0013)+(talk?.006*Math.sin(now*.0021):0);
  figure.rotation.y=.09+.025*Math.sin(now*.00065)+(talk?.04:0);
 }
 function speak(text,enabled){
  gesture();
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
  const run=++speechRun;
  window.speechSynthesis.cancel();voiced=false;
  if(!enabled||!text)return;
  const parts=text.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+(?:$|[.!?])/g)||[text];
  const voices=speechSynthesis.getVoices();
  const voice=voices.find(v=>/^en-US/i.test(v.lang)&&/samantha|jenny|zira|female/i.test(v.name))||voices.find(v=>/^en-US/i.test(v.lang));
  function say(i){
   if(run!==speechRun||i>=parts.length){if(run===speechRun)voiced=false;return}
   const u=new SpeechSynthesisUtterance(parts[i].trim());u.lang='en-US';u.rate=.94;if(voice)u.voice=voice;
   u.onstart=()=>{if(run===speechRun)voiced=true};u.onend=()=>say(i+1);u.onerror=()=>{if(run===speechRun)voiced=false};speechSynthesis.speak(u);
  }
  say(0);
 }
 const bookCanvas=document.createElement('canvas');bookCanvas.width=320;bookCanvas.height=400;
 const bookTex=new T.CanvasTexture(bookCanvas);bookTex.colorSpace=T.SRGBColorSpace;
 const book=new T.Mesh(new T.PlaneGeometry(.25,.31),new T.MeshBasicMaterial({map:bookTex}));
 book.rotation.set(-Math.PI/2,0,-.04);book.position.set(1.30,.805,1.44);book.userData.writingPaper=true;scene.add(book);
 function bookCover(label,page){
  const c=bookCanvas.getContext('2d');c.fillStyle=({Arithmetic:'#743e34',Reading:'#344c66',Grammar:'#59543b',Composition:'#3d4c49',History:'#744d37',Science:'#355642',Specials:'#47516b'})[label]||'#63444a';c.fillRect(0,0,320,400);
  c.fillStyle='#997054';c.fillRect(18,0,4,400);c.strokeStyle='#cbae80';c.lineWidth=2;c.strokeRect(35,29,256,342);
  c.fillStyle='#f4dfab';c.textAlign='center';c.font='small-caps 22px Georgia';c.fillText('MAPLE GROVE',160,88);
  c.font='bold 31px Georgia';c.fillText(label,162,191,232);c.font='19px Georgia';c.fillText(page?'Page '+page:'Grade five',162,241);bookTex.needsUpdate=true;
 }
 bookCover('Fifth Grade');
 function setBoard(subject,lines,date,page){
  const c=board.image.getContext('2d'),w=board.image.width,h=board.image.height;
  c.save();c.globalAlpha=1;c.scale(w/1200,h/279);c.fillStyle='#304a3d';c.fillRect(0,0,1200,279);
  c.fillStyle='#efedcf';c.font='italic 24px Georgia';c.fillText(date,32,38);
  c.font='41px Georgia';c.fillText(subject,32,102,1080);c.strokeStyle='#aab7a0';c.beginPath();c.moveTo(32,123);c.lineTo(1160,123);c.stroke();
  c.font='29px Georgia';
  const rows=[];
  for(const line of lines){
   let row='';
   for(const word of line.split(/\s+/)){
    if(row&&c.measureText(row+' '+word).width>900){rows.push(row);row=''}
    row+=(row?' ':'')+word;
   }
   if(row)rows.push(row);
  }
  rows.slice(0,3).forEach((line,i)=>c.fillText(i===2&&rows.length>3?line+'…':line,242,165+i*42,915));
  c.restore();board.needsUpdate=true;bookCover(subject,page);
 }
 function setTime(minutes){
  const m=Math.floor(minutes);if(lastMinute===m)return;lastMinute=m;
  const c=clock.image.getContext('2d');c.fillStyle='#eceada';c.fillRect(0,0,256,256);
  c.strokeStyle='#424c42';c.lineWidth=11;c.beginPath();c.arc(128,128,117,0,2*Math.PI);c.stroke();
  c.fillStyle='#303c32';c.font='23px Georgia';c.textAlign='center';
  for(let n=1;n<=12;n++)c.fillText(n,128+90*Math.sin(n*Math.PI/6),136-90*Math.cos(n*Math.PI/6));
  const hand=(a,r,l)=>{c.lineWidth=l;c.beginPath();c.moveTo(128,128);c.lineTo(128+r*Math.sin(a),128-r*Math.cos(a));c.stroke()};
  hand(m/720*2*Math.PI,53,8);hand(m/60*2*Math.PI,82,5);clock.needsUpdate=true;
 }
 function clear(){speak('',false);board.image.getContext('2d').drawImage(original,0,0);board.needsUpdate=true;bookCover('Fifth Grade')}
 return {setBoard,setTime,animate,speak,gesture,clear,book};
}
