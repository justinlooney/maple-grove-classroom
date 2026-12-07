import * as T from './three.module.js';

// A single-line alphabet. Spaces and separate strokes are travel with the pencil lifted.
const letters={
 a:'16 06 04 13 33 36 26 16|33 36 46', b:'00 06 14 23 33 35 26 06',
 c:'33 23 13 04 05 16 36', d:'33 13 04 05 16 26 33 30 36 46',
 e:'04 24 33 23 13 04 05 16 36', f:'06 14 20 30|03 33',
 g:'33 13 04 05 16 26 33 37 28 18', h:'00 06 14 23 33 36',
 i:'13 16 26|11 11', j:'23 27 18 08|21 21', k:'00 06|33 14 36',
 l:'10 15 26', m:'03 06 14 23 24 26 34 43 54 56',
 n:'03 06 14 23 34 36', o:'23 13 04 05 16 26 35 34 23',
 p:'03 08|04 13 23 34 35 26 16 05', q:'33 13 04 05 16 26 33 38',
 r:'03 06 14 23 33', s:'33 13 04 14 25 26 16 06',
 t:'20 15 16 36|03 33', u:'03 05 16 26 34 33 36 46',
 v:'03 16 23 33', w:'03 16 24 36 43', x:'03 36|33 06',
 y:'03 15 25 33 37 28 18', z:'03 33 06 36'
};
const notes=[
 ['Wing test','first flight','one paper clip','a gentle toss'],
 ['Flying fish','fins spread wide','above the water','then down again'],
 ['Side view','fold the wing','turn the page','draw the bend'],
 ['The eagle','left wing','right wing','match the tips'],
 ['Trial one','count the tiles','mark the spot','try once more'],
 ['Winter story','one cold day','the little raccoon','looked outside'],
 ['Science notes','make a guess','test the plane','write it down'],
 ['Paper folds','line up corners','press the crease','open both wings']
];
function strokesFor(id){
 const trace=[];let x=26,y=48;
 function go(ex,ey,down){
  const length=Math.hypot(ex-x,ey-y);
  trace.push({x,y,ex,ey,down,duration:down?Math.max(.035,length/(37+id*2)):Math.max(.09,length/110)});
  x=ex;y=ey;
 }
 for(let row=0;row<8;row++){
  const line=notes[id][1+row%3],baseline=52+row*20;
  let left=27;
  for(let i=0;i<line.length;i++){
   const ch=line[i];
   if(ch===' '){left+=5;continue}
   const scale=1.45+.09*Math.sin(i*1.6+id);
   const paths=letters[ch].split('|');
   let wide=0;
   for(const path of paths){
    path.split(' ').forEach((pair,j)=>{
     const col=Number(pair[0]),r=Number(pair[1]);wide=Math.max(wide,col);
     go(left+col*scale+(6-r)*.19,baseline+(r-6)*scale+.55*Math.sin(i+id),j>0);
    });
   }
   left+=(wide+1.35)*scale;
  }
 }
 return trace;
}
export function addWritingPaper(scene,desk,id){
 const el=document.createElement('canvas');el.width=200;el.height=246;
 const c=el.getContext('2d'),texture=new T.CanvasTexture(el);
 texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
 const mesh=new T.Mesh(new T.PlaneGeometry(.255,.302),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
 mesh.rotation.order='YXZ';mesh.rotation.x=-Math.PI/2;mesh.rotation.y=(id%4-1.5)*.04;
 mesh.position.set(desk.x+.014,.795,desk.z+.12);mesh.userData.writingPaper=true;scene.add(mesh);
 function ruleSheet(){
 c.fillStyle='#faf6e8';c.fillRect(0,0,200,246);c.strokeStyle='#b7c9df';c.lineWidth=.85;
 for(let y=32;y<240;y+=20){c.beginPath();c.moveTo(0,y);c.lineTo(200,y);c.stroke()}
 c.fillStyle='#dbb2b0';c.fillRect(21,0,1,246);c.fillStyle='#534b41';c.font='italic 13px Georgia, serif';c.fillText(notes[id][0],28,30);
 }
 ruleSheet();
 const trace=strokesFor(id),tip=new T.Vector3(),center=new T.Vector3();
 c.strokeStyle='#504c45';c.lineWidth=1.4;c.lineCap='round';
 function point(out,x,y,lift){
  const dx=(x/200-.5)*.255,dz=(y/246-.5)*.302,a=mesh.rotation.y;
  return out.set(mesh.position.x+dx*Math.cos(a)+dz*Math.sin(a),mesh.position.y+.001+lift,mesh.position.z-dx*Math.sin(a)+dz*Math.cos(a));
 }
 point(center,88,122,0);
 let index=0,elapsed=0;
 point(tip,trace[0].x,trace[0].y,0);
 function advance(dt){
  let changed=false;
  while(dt>1e-8&&index<trace.length){
   const s=trace[index],used=Math.min(dt,s.duration-elapsed),a=elapsed/s.duration;
   elapsed+=used;dt-=used;
   const b=Math.min(1,elapsed/s.duration),dx=s.ex-s.x,dy=s.ey-s.y;
   const x=s.x+dx*b,y=s.y+dy*b;
   if(s.down){
    c.beginPath();c.moveTo(s.x+dx*a,s.y+dy*a);c.lineTo(x,y);c.stroke();changed=true;
   }
   point(tip,x,y,s.down?0:.012*Math.sin(Math.PI*b));
   if(b>=1-1e-8){index++;elapsed=0}
  }
  if(changed)texture.needsUpdate=true;
 }
 advance(3+id*2.1);
 function newSheet(){
  index=0;elapsed=0;ruleSheet();c.strokeStyle='#504c45';c.lineWidth=1.4;texture.needsUpdate=true;
  point(tip,trace[0].x,trace[0].y,0);
 }
 return {center,tip,advance,newSheet,get finished(){return index>=trace.length}};
}
