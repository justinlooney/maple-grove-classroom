import {desks} from './seating.js';
import * as T from './three.module.js';
import {makeDeskBuilder} from './period-desks.js';

export function buildClassroom(scene,images={}){
 const blocks=[],batch=new Map(),box=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14),tmp=new T.Object3D(),materials=new Map();
 let seed=1988;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 function mat(color){if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.8}));return materials.get(color)}
 function part(x,y,z,w,h,d,color,rx=0,ry=0,rz=0,geo=box){const material=typeof color==='string'?mat(color):color;
 const key=geo.uuid+material.uuid;if(!batch.has(key))batch.set(key,{geo,material,poses:[]});tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();batch.get(key).poses.push(tmp.matrix.clone())}
 function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');draw(ctx,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 function plane(x,y,z,w,h,map,ry=0,rx=0,transparent=false){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:1,transparent,depthWrite:!transparent,polygonOffset:transparent,polygonOffsetFactor:-1}));m.rotation.set(rx,ry,0,'YXZ');m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m}
 if(images.plaster){
   const plaster=texture(128,128,c=>c.drawImage(images.plaster,0,0,128,128));
   plaster.wrapS=plaster.wrapT=T.RepeatWrapping;plaster.repeat.set(6,2);
   materials.set('#d3e1dc',new T.MeshStandardMaterial({map:plaster,roughness:.97}));
 }
 const floor=texture(256,256,(c,w,h)=>{c.fillStyle='#a7a698';c.fillRect(0,0,w,h);for(let i=0;i<2000;i++){c.fillStyle=i%2?'#aeaa94':'#dfd7bf';c.globalAlpha=rand()*.6;c.fillRect(rand()*w,rand()*h,rand()*3,1)}c.globalAlpha=1;c.strokeStyle='#918f81';c.strokeRect(0,0,w,h)});floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(21,20);plane(0,0,0,12,12,floor,0,-Math.PI/2);
 const wall='#d3e1dc',trim='#777b6d',oak='#9c6e46',metal='#888e85';
 part(0,1.8,-6,12,3.6,.14,wall);part(6,1.8,0,.14,3.6,12,wall);part(0,1.8,4.72,12,3.6,.14,wall);
 part(-6,.55,0,.14,1.1,12,wall);part(-6,3.34,0,.14,.52,12,wall);
 for(const z of [-5.65,-3.75,-1.25,1.25,3.75,5.65])part(-6,2.07,z,.15,2,.18,wall);
 part(-5.94,1.1,0,.26,.08,12,'#e4dcc5');part(-5.97,2.12,0,.11,.05,12,'#afa993');part(0,3.63,0,12,.09,12,'#d4d1be');
 for(const z of [-5,-3,-1,1,3,5])part(0,3.565,z,12,.018,.016,'#aaa99d');for(const x of [-5,-3,-1,1,3,5])part(x,3.565,0,.016,.018,12,'#aaa99d');
 for(const x of [-3.4,1.5])for(const z of [-3,1,4]){part(x,3.48,z,1.9,.12,.38,'#a4a595');part(x,3.408,z,1.77,.015,.3,new T.MeshBasicMaterial({color:0xfff3cc}))}
 for(const z of [-5.89,4.62])part(0,.075,z,12,.15,.04,trim);for(const x of [-5.89,4.62])part(x,.075,0,.04,.15,12,trim);
 // Exterior is visible directly through the banks of windows.
 part(-17,-.12,0,23,.15,54,'#87a563');
 for(let i=0;i<20;i++){const x=-10-rand()*13,z=rand()*35-16;part(x,1.2,z,.27,2.4,.25,'#806449');for(let j=0;j<5;j++)part(x+rand()*1.8-.9,2.1+rand()*1.5,z+rand()*1.8-.9,1.3,.85,1.2,['#679459','#769d5d','#548653'][j%3],0,0,0,sphere)}
 const board=texture(1536,640,(c,w,h)=>{c.fillStyle='#344c40';c.fillRect(0,0,w,h);for(let i=0;i<8000;i++){c.fillStyle=i%2?'#bccbb3':'#1d352c';c.globalAlpha=rand()*.12;c.fillRect(rand()*w,rand()*h,rand()*10+1,1)}c.globalAlpha=.92;c.fillStyle='#eeeeda';c.font='italic 92px Georgia';c.fillText('Good morning!',92,155);c.font='45px Georgia';c.fillText('Mrs. Ellis  •  Fifth Grade',100,241);c.fillText('Morning work',106,390);c.fillText('4 gliders × 6 clips = ?',120,468);c.strokeStyle='#dcdbad';c.lineWidth=4;c.beginPath();c.moveTo(96,260);c.lineTo(883,256);c.stroke();c.beginPath();c.moveTo(1100,400);c.lineTo(1390,286);c.lineTo(1250,460);c.lineTo(1215,390);c.closePath();c.moveTo(1215,390);c.lineTo(1390,286);c.stroke()});
 part(-.65,1.88,-5.86,6.64,1.63,.13,oak);const boardFace=plane(-.65,1.88,-5.78,6.5,1.51,board);boardFace.name="front-board";boardFace.userData.writingPaper=true;part(-.65,1.055,-5.72,6.65,.065,.23,metal);part(-1.2,1.1,-5.65,.19,.032,.035,'#eee7d4');part(.7,1.12,-5.67,.21,.065,.075,'#333831');
 const alphabet=texture(2048,120,(c,w,h)=>{c.fillStyle='#f0e5c9';c.fillRect(0,0,w,h);c.textAlign='center';c.font='42px Georgia';for(let i=0;i<26;i++){c.fillStyle=i%2?'#365471':'#9b4c37';let a=String.fromCharCode(65+i);c.fillText(a+a.toLowerCase(),(i+.5)*w/26,76)}});plane(-.65,2.94,-5.78,7.4,.32,alphabet);
 const pins=texture(640,640,(c,w,h)=>{c.fillStyle='#ab8052';c.fillRect(0,0,w,h);for(let i=0;i<8000;i++){c.fillStyle=i%2?'#c29b68':'#8d6943';c.fillRect(rand()*w,rand()*h,2,2)}c.fillStyle='#fbefcc';c.fillRect(65,46,510,79);c.fillStyle='#384a3e';c.font='bold 42px Georgia';c.fillText('Our science corner',141,102);for(let n=0;n<6;n++){let x=58+n%3*185,y=165+Math.floor(n/3)*215;c.save();c.translate(x+70,y+70);c.rotate((rand()-.5)*.13);c.fillStyle=['#d9dec8','#ede4be','#d4dfdf'][n%3];c.fillRect(-66,-72,132,166);c.strokeStyle='#897d5f';c.beginPath();c.ellipse(0,-4,32,22,n,.1,6.2);c.stroke();for(let j=0;j<3;j++)c.fillRect(-45,38+j*12,92,1);c.fillStyle='#965d43';c.fillRect(-3,-68,6,6);c.restore()}});part(4.15,1.98,-5.85,2.05,1.71,.12,oak);plane(4.15,1.98,-5.77,1.92,1.58,pins);
 const desk=makeDeskBuilder(part,plane,texture,blocks,images);
 desks.forEach(({x,z},index)=>desk(x,z,index));
 // Teacher's desk, index-card drawers, books and globe.
 part(-3.53,.88,-4.48,2.1,.095,.86,oak);part(-4.18,.42,-4.48,.57,.83,.74,'#997c60');part(-2.83,.42,-4.48,.13,.83,.73,oak);blocks.push([-3.53,-4.48,1.07,.44]);
 for(let i=0;i<3;i++){part(-4.18,.2+.24*i,-4.09,.5,.21,.03,'#ae8764');part(-4.18,.25+.24*i,-4.065,.13,.025,.02,metal)}
 part(-3.95,1.16,-4.48,.22,.22,.22,'#6e9fa3',0,0,0,sphere);part(-3.95,.96,-4.48,.2,.06,.17,'#735d46');
 for(let i=0;i<4;i++)part(-3.08,.95+i*.038,-4.47,.34,.037,.23,['#735a4b','#b9a477','#597169','#ab785f'][i],0,i*.04,0);
 for(const z of [-2.5,1.8]){part(5.52,.44,z,.71,.86,2.75,'#967250');part(5.13,.47,z,.06,.06,2.68,'#b18d67');for(let i=0;i<28;i++)part(5.13,.22+(i%2)*.43,z-1.19+Math.floor(i/2)*.17,.25,.25+rand()*.12,.09,['#786854','#5b7976','#9a6753','#aaa477'][i%4]);blocks.push([5.52,z,.5,1.43])}
 part(5.05,1.19,4.62,1.4,2.38,.08,oak);part(5.03,1.19,4.56,1.27,2.29,.05,'#a98965');part(5.02,1.63,4.51,.47,.55,.045,'#758d89');part(4.51,1.0,4.47,.065,.065,.085,'#ccb87f');
 for(const [i,title] of ['Winter writing','American history','Our projects'].entries()){
  const x=(i-1)*3.4;part(x,2.14,4.52,2.94,1.6,.05,oak);
  const display=texture(600,320,(c,w,h)=>{c.fillStyle=['#384c62','#3a5850','#82554d'][i];c.fillRect(0,0,w,h);c.fillStyle='#ffebc4';c.font='34px Georgia';c.fillText(title,35,55);for(let j=0;j<4;j++){const x=28+j*140;c.fillStyle='#f1e9d5';c.fillRect(x,85,115,190);c.strokeStyle='#888978';for(let k=0;k<5;k++){c.beginPath();c.moveTo(x+10,145+18*k);c.lineTo(x+99,145+18*k);c.stroke()}}});
  plane(x,2.14,4.47,2.8,1.49,display,Math.PI);
 }
 const clock=texture(256,256,(c)=>{c.fillStyle='#f0ece0';c.fillRect(0,0,256,256);c.strokeStyle='#414b40';c.lineWidth=12;c.beginPath();c.arc(128,128,117,0,Math.PI*2);c.stroke();c.font='22px Georgia';c.fillStyle='#323a32';c.textAlign='center';for(let i=1;i<=12;i++)c.fillText(String(i),128+86*Math.sin(i*Math.PI/6),135-86*Math.cos(i*Math.PI/6));c.lineWidth=5;c.beginPath();c.moveTo(85,148);c.lineTo(128,128);c.lineTo(108,48);c.stroke()});const clockFace=plane(2.79,3.01,-5.8,.45,.45,clock);clockFace.name='wall-clock';clockFace.userData.writingPaper=true;
 for(const {geo,material,poses} of batch.values()){const m=new T.InstancedMesh(geo,material,poses.length);poses.forEach((p,i)=>m.setMatrixAt(i,p));m.castShadow=true;m.receiveShadow=true;scene.add(m)}
 return blocks;
}
