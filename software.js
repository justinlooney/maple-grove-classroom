import * as T from './three.module.js';
// CSS transforms provide the same room and camera when the browser disables WebGL.
export function cssRenderer(canvas){
 const view=document.createElement('div'),world=document.createElement('div');view.setAttribute('aria-hidden','true');view.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;background:#c3dcda;perspective-origin:50% 50%';world.style.cssText='position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d';view.append(world);canvas.before(view);
 const tex=new Map();let initialized=false,moving,prop,oldCam='',oldProp='';
 function matrix(m,camera=false){const a=m.elements.slice();if(camera){for(const i of [1,5,9,13])a[i]*=-1}else{for(const i of [4,5,6,7])a[i]*=-1}for(const i of [12,13,14])a[i]*=100;return 'matrix3d('+a.map(v=>Math.abs(v)<1e-10?0:v).join(',')+')'}
 function face(m,w,h,material,shade=1,round=false){const e=document.createElement('div');e.style.cssText='position:absolute;left:0;top:0;backface-visibility:hidden;transform-origin:center;';e.style.width=w*100+'px';e.style.height=h*100+'px';e.style.transform='translate(-50%,-50%) '+matrix(m);e.style.backgroundColor='#'+material.color.clone().multiplyScalar(shade).getHexString();if(round)e.style.borderRadius='50%';if(material.transparent)e.style.backgroundColor='transparent';
 if(material.map){const map=material.map;if(!tex.has(map))tex.set(map,map.image.toDataURL());e.style.backgroundImage='url('+tex.get(map)+')';e.style.backgroundSize=(100/map.repeat.x)+'% '+(100/map.repeat.y)+'%'}
 world.append(e);return e}
 function at(base,x,y,z,rx=0,ry=0){const q=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0,'YXZ'));q.setPosition(x,y,z);return base.clone().multiply(q)}
 const people=[];
 // Draw at source resolution before the 3D transform so a nearby face stays sharp.
 const webScale=new T.Matrix4().makeScale(.25,.25,1),photoMatrix=new T.Matrix4();
 function figure(group){
   const photo=group.userData.photo,el=photo.canvas;
   el.style.cssText='position:absolute;left:0;top:0;transform-origin:center;backface-visibility:hidden;';
   el.style.width=400*photo.width+'px';el.style.height=400*photo.height+'px';
   world.append(el);people.push({photo,el,frame:-1,pose:''})
 }
 function drawFigures(){
   for(const f of people){
     const p=f.photo;
     p.figure.updateWorldMatrix(true,false);
     photoMatrix.multiplyMatrices(p.figure.matrixWorld,webScale);
     const pose='translate(-50%,-50%) '+matrix(photoMatrix)+(p.flipped?' scaleX(-1)':'');
     if(pose!==f.pose){f.el.style.transform=pose;f.pose=pose}
   }
 }
 function bake(scene){const local=new T.Matrix4(),pos=new T.Vector3(),quat=new T.Quaternion(),scale=new T.Vector3(),one=new T.Vector3(1,1,1);
 scene.traverse(o=>{if(o.userData.studentRoot){figure(o);return}if(o.userData.studentMesh||!o.isMesh)return;if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,local);local.decompose(pos,quat,scale);const base=new T.Matrix4().compose(pos,quat,one),{x:w,y:h,z:d}=scale,mat=o.material;
 if(o.geometry.userData.flatOutline){
 const front=face(at(base,0,0,d/2),w,h,mat,.94),back=face(at(base,0,0,-d/2,0,Math.PI),w,h,mat,.84);
 front.style.clipPath=o.geometry.userData.flatOutline;back.style.clipPath=o.geometry.userData.flatOutline;continue}
 if(o.geometry.type==='SphereGeometry'){for(let s=0;s<4;s++)face(at(base,0,0,0,0,s*Math.PI/2),2*w,2*h,mat,1,true);continue}
 face(at(base,0,0,d/2),w,h,mat,.88);face(at(base,0,0,-d/2,0,Math.PI),w,h,mat,.8);face(at(base,w/2,0,0,0,Math.PI/2),d,h,mat,.85);face(at(base,-w/2,0,0,0,-Math.PI/2),d,h,mat,1);const top=face(at(base,0,h/2,0,-Math.PI/2),w,d,mat,1.1);face(at(base,0,-h/2,0,Math.PI/2),w,d,mat,.76);if(o.geometry.userData.roundTop)top.style.borderRadius='6%'
 }}else if(o.geometry.type==='PlaneGeometry'){const m=o.material;
 const el=face(o.matrixWorld,o.geometry.parameters.width,o.geometry.parameters.height,m);
 if(o.userData.writingPaper){const paper=m.map.image;paper.style.cssText='width:100%;height:100%;display:block';el.style.backgroundImage='none';el.append(paper)}}
 else{prop=o;moving=face(o.matrixWorld,.55,.55,o.material,1.1);moving.style.backfaceVisibility='visible';moving.style.clipPath='polygon(50% 0,100% 100%,50% 70%,0 100%)'}})}
 return {shadowMap:{},setPixelRatio(){},setSize(){},render(scene,cam){if(!initialized){scene.updateMatrixWorld();bake(scene);initialized=true}cam.updateMatrixWorld();drawFigures(cam);const f=innerHeight/2*cam.projectionMatrix.elements[5];view.style.perspective=f+'px';const v='translateZ('+f+'px) '+matrix(cam.matrixWorldInverse,true);if(v!==oldCam){world.style.transform=v;oldCam=v}if(moving){prop.updateMatrixWorld();const v=matrix(at(prop.matrixWorld,0,0,0,-Math.PI/2));if(v!==oldProp){moving.style.transform='translate(-50%,-50%) '+v;oldProp=v}}}}
}
