import {illustrate} from './illustration.js';
import {addWritingPaper} from './pencil-writing.js';
import {desks} from './seating.js';
import * as T from './three.module.js';

// Fictional classmates. The seats refer to the same row-major layout as the desks.
const cast=[
 [2,'Jamie','white','part','#bf835c','#403128','I tried folding my glider with the wings tipped up. Want to try one after class?','Ask about flying','My dad says pilots keep a logbook. I started one for my paper planes.','Ask about the lesson','I counted the clips in four little piles. That way I could check my answer.'],
 [4,'Nora','blue','bob','#edc09b','#ab7544','Can I show you my library book? There’s a picture of a flying fish in it.','Ask about the book','It spreads its fins and glides above the water. I drew one on my bookmark.','Ask about recess','I want to see how far we can glide a sheet of paper without throwing it hard.'],
 [7,'Marcus','teal','curl','#956748','#332923','I’m drawing the wing from the side. It looks completely different from up here.','Ask about his drawing','Look where the paper bends. I made that line darker so I’ll remember the fold.','Suggest a test','Let’s keep the same wings and move just one clip. Then we’ll know what changed.'],
 [8,'Annie','plaid','pony','#deb08c','#65432d','I keep looking at that eagle above the presidents. I think the wings would take a whole sheet of paper.','Ask about the eagle','I tried drawing one wing and folding the page so the other side would match.','Ask about lunch','I traded a pudding cup for a pack of crackers yesterday. I think I got the short end.'],
 [10,'Ben','stripe','part','#efc6a3','#ad8054','I think I can make a glider that lands right on the chalk tray.','Ask about his aim','Yesterday I hit my own shoe. Today I’m aiming a little higher.','Offer to measure','Deal. You count the floor tiles and I’ll mark where it lands.'],
 [11,'Leah','rose','bob','#b88362','#46352d','I put my story up on Winter Wonders. Mine has a raccoon in it.','Ask about the story','It’s about a raccoon that sees frost for the first time and thinks the grass turned white overnight.','Ask about writing','I write the last sentence first sometimes. Then I know where I’m going.'],
 [13,'Owen','navy','curl','#d7a27e','#573e2a','Got a favorite subject yet? Mine’s science if we get to build something.','Talk about science','If our glider dives, let’s sketch what it did before we change anything.','Talk about becoming a pilot','You can be the test pilot. I’ll write down what happens on each flight.'],
 [15,'Ruth','cream','pony','#dfb58d','#49332c','I’m trying to get my folds even. One wing always comes out wider.','Offer a folding tip','Matching the corners first? That worked. Here, hold this end for me.','Ask about her binder','It’s the pink one on the shelf. I keep the good sheets of notebook paper in front.']
];
const clothes={white:['#f2ede0','#303953'],blue:['#9ebdd0','#708da6'],teal:['#427e82','#394e65'],plaid:['#ac554e','#32536b'],stripe:['#85a7a4','#425569'],rose:['#d1a2a1','#68535c'],navy:['#475974','#384456'],cream:['#ddd5b9','#816950']};
const ball=new T.SphereGeometry(1,14,10),tube=new T.CylinderGeometry(1,1,1,12);
const crown=new T.SphereGeometry(1,18,10,0,Math.PI*2,0,Math.PI*.52);
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.91});
const V=(x,y,z)=>new T.Vector3(x,y,z);
function sculpt(){
 const positions=[],normals=[],colors=[];
 function piece(geo,pos,sc,color,rot=new T.Quaternion()){
   const m=new T.Matrix4().compose(pos,rot,sc),nm=new T.Matrix3().getNormalMatrix(m),c=new T.Color(color);
   const src=geo.attributes.position,ns=geo.attributes.normal,ix=geo.index;
   for(let i=0;i<(ix?ix.count:src.count);i++){
     const j=ix?ix.getX(i):i,p=new T.Vector3().fromBufferAttribute(src,j).applyMatrix4(m),n=new T.Vector3().fromBufferAttribute(ns,j).applyNormalMatrix(nm);
     positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);colors.push(c.r,c.g,c.b)
   }
 }
 function oval(x,y,z,rx,ry,rz,color){piece(ball,V(x,y,z),V(rx,ry,rz),color)}
 function length(a,b,r,color){const delta=b.clone().sub(a);piece(tube,a.clone().lerp(b,.5),V(r,delta.length(),r),color,new T.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()))}
 function finish(){
   const g=new T.BufferGeometry();for(const [k,v] of [['position',positions],['normal',normals],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));
   const mesh=new T.Mesh(g,material);mesh.castShadow=true;mesh.userData.studentMesh=true;return mesh
 }
 return {piece,oval,length,finish}
}
function shapeStudent(def,id){
 const [seat,name,style,hair,skin,hairColor]=def,[shirt,pants]=clothes[style];
 const root=new T.Group(),body=sculpt(),head=sculpt(),arms=sculpt();
 const scale=.95+((id*7)%11)*.009;
 // All parts share a seat anchor. Growth above the hips varies with the student.
 const pelvis=.49,shoulder=.90,neck=.98;
 const profile=[[.105,.46],[.13,.52],[.126,.63],[.151,.855],[.165,.89],[.106,.929],[.072,.95]].map(([r,y])=>new T.Vector2(r,y));
 body.piece(new T.LatheGeometry(profile,18),V(0,0,0),V(1,1,.71),shirt);
 body.oval(0,pelvis+.002,.001,.136,.081,.103,pants);
 body.oval(0,.953,0,.054,.068,.052,skin);
 for(const s of [-1,1]){
   body.length(V(s*.087,.485,0),V(s*.086,.465,-.23),.066,pants);
   body.oval(s*.086,.457,-.233,.066,.062,.061,pants);
   body.length(V(s*.086,.46,-.23),V(s*.091,.118,-.217),.048,pants);
   body.oval(s*.092,.076,-.257,.053,.045,.095,'#413c34');
   const sh=V(s*.143,shoulder-.008,.005),el=V(s*.207,.79,-.132),hand=V(s*.147,.809,-.276-(id%2)*.022);
   body.oval(sh.x,sh.y,sh.z,.055,.061,.052,shirt);body.length(sh,el,.045,shirt);
   body.oval(el.x,el.y,el.z,.044,.043,.04,shirt);arms.length(el,hand,.032,skin);
   arms.oval(hand.x,hand.y,hand.z,.042,.023,.056,skin);
   const trim=style==='white'?'#dcdace':shirt;
   body.length(V(s*.045,.938,-.045),V(s*.083,.889,-.087),.017,trim)
 }
 if(['white','navy'].includes(style)){body.oval(0,.897,-.108,.023,.025,.012,'#4a3b40');body.oval(0,.805,-.108,.02,.078,.009,style==='white'?'#67444a':'#a38972')}
 if(['teal','plaid','stripe'].includes(style)){
   for(let i=-2;i<=2;i++)body.length(V(i*.045,.858,-.103+Math.abs(i)*.011),V(i*.04,.58,-.089+Math.abs(i)*.011),.004,pants);
   if(style==='plaid')for(let j=0;j<4;j++)body.length(V(-.104,.65+j*.052,-.084),V(.104,.65+j*.052,-.084),.004,'#d3a587')
 }
 if(id%2===0)arms.length(V(.14,.822,-.28),V(.106,.87,-.355),.005,'#c39b46');
 // Face is oriented toward negative Z, in the same direction as the desks.
 head.oval(0,.105,0,.108,.137,.10,skin);
 head.oval(0,.046,-.019,.084,.078,.083,skin);
 for(const s of [-1,1]){
   head.oval(s*.102,.102,.002,.022,.035,.017,skin);
   head.oval(s*.043,.121,-.090,.022,.012,.009,'#f2e7d4');
   head.oval(s*.043,.121,-.098,.009,.011,.004,'#46382f');
   head.length(V(s*.025,.145,-.094),V(s*.063,.148,-.083),.004,hairColor)
 }
 head.oval(0,.094,-.097,.016,.023,.019,skin);
 head.oval(0,.061,-.104,.024,.004,.004,'#975e54');
 head.piece(crown,V(0,.134,.008),V(.116,.127,.106),hairColor);
 head.oval(0,.11,.058,.107,.102,.054,hairColor);
 if(hair==='part'){head.oval(-.049,.185,-.064,.071,.034,.043,hairColor)}
 if(hair==='curl'){for(let i=0;i<11;i++){let a=i*2.4;head.oval(.085*Math.sin(a),.185+.038*Math.cos(i*.7),.077*Math.cos(a),.038,.04,.038,hairColor)}}
 if(hair==='bob'||hair==='pony'){
   for(const s of [-1,1])head.oval(s*.09,.104,.033,.029,.082,.057,hairColor);
   if(hair==='pony'){head.oval(0,.117,.127,.064,.077,.054,hairColor);head.oval(0,.054,.15,.05,.078,.044,hairColor)}
 }
 const torso=body.finish(),face=head.finish(),hands=arms.finish();
 face.position.y=neck;root.add(torso,hands,face);root.userData.studentRoot=true;face.name='head';root.name=name;
 root.scale.set(scale,scale,scale);root.position.y=.46*(1-scale);
 root.position.x=desks[seat].x;root.position.z=desks[seat].z+.51;
 return {name,root,head:face,hands,phase:id*1.89,def,id}
}
export function addClassmates(scene){
 const students=cast.map(shapeStudent);students.forEach(s=>{
   const paper=addWritingPaper(scene,desks[s.def[0]],s.id);
   s.paper=paper;
   const canvas=document.createElement('canvas');canvas.width=200;canvas.height=400;
   illustrate(canvas,{skin:s.def[4],hair:s.def[5],shirt:clothes[s.def[2]][0]});
   const marker=new T.Object3D();marker.position.y=.67;s.root.add(marker);
   s.root.userData.photo={figure:marker,canvas,width:.70,height:1.32};
   scene.add(s.root)
 });let previous=0;
 function update(now,cam,active,flight){
   const t=now/1000,dt=previous?Math.min(.1,(now-previous)/1000):0;previous=now;
   for(const s of students){
     const dx=cam.position.x-s.root.position.x,dz=cam.position.z-s.root.position.z,near=dx*dx+dz*dz<3;
     s.root.userData.photo.figure.rotation.y=Math.atan2(dx,dz);
     if(!active&&!flight){if(s.paper.finished)s.paper.newSheet();s.paper.advance(dt)}
     const yaw=Math.atan2(-dx,-dz);
     const watching=(near&&Math.abs(yaw)<1.8)||active===s;
     const target=watching?T.MathUtils.clamp(yaw,-1.0,1.0):flight?-.26+.15*Math.sin(t):.075*Math.sin(.54*t+s.phase);
     s.head.rotation.y=target;
     s.head.rotation.x=watching?-.035+.025*Math.sin(t*2+s.phase):flight?-.12:.07+.045*Math.sin(.85*t+s.phase);
     s.hands.position.x=.006*Math.sin((s.id%2?1.2:3.8)*t+s.phase);s.hands.position.z=.003*Math.cos(t*2+s.phase)
   }
 }
 return {students,update};
}
