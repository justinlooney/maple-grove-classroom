import * as T from './three.module.js';

// A stamped school-desk side panel has a wide foot and an arched cutaway.
const outline=[[0,.02],[.08,.02],[.15,.15],[.25,.30],[.41,.39],[.69,.42],[.85,.34],[.90,.17],[.91,.04],[1,.04],[.97,.86],[.91,.97],[.08,.98],[.02,.90]];
const stencil='polygon('+outline.map(([x,y])=>(100*x)+'% '+(100*(1-y))+'%').join(',')+')';
function stampedSide() {
  const shape=new T.Shape();
  outline.forEach(([x,y],i)=>{if(i)shape.lineTo(x-.5,y-.5);else shape.moveTo(x-.5,y-.5)});
  shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});
  geo.translate(0,0,-.5);
  geo.userData.flatOutline=stencil;
  return geo;
}
function roundedTop(){
  const s=new T.Shape(),r=.07;
  s.moveTo(-.5+r,-.5);s.lineTo(.5-r,-.5);s.quadraticCurveTo(.5,-.5,.5,-.5+r);
  s.lineTo(.5,.5-r);s.quadraticCurveTo(.5,.5,.5-r,.5);s.lineTo(-.5+r,.5);s.quadraticCurveTo(-.5,.5,-.5,.5-r);
  s.lineTo(-.5,-.5+r);s.quadraticCurveTo(-.5,-.5,-.5+r,-.5);
  const geo=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:4});geo.translate(0,0,-.5);geo.rotateX(-Math.PI/2);
  geo.userData.roundTop=true;return geo;
}
export function makeDeskBuilder(part,plane,texture,blocks,images){
  const side=stampedSide(),rounded=roundedTop();
  function surface(base,wood){
    return texture(384,256,(c,w,h)=>{
      c.fillStyle=base;c.fillRect(0,0,w,h);
      let n=7331;const noise=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296};
      for(let i=0;i<(wood?5500:15500);i++){
        c.fillStyle=i%2?'#faf2cb':'#4a3821';c.globalAlpha=wood?.065:.055;
        const x=noise()*w,y=noise()*h;c.fillRect(x,y,wood?2+noise()*35:1+noise()*2,1);
      }
      c.globalAlpha=.65;c.strokeStyle=wood?'#674a30':'#aa935f';c.lineWidth=.8;
      for(let i=0;i<12;i++){const x=noise()*w,y=noise()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+noise()*11,y+noise()*2);c.stroke()}
    });
  }
  function materialCrop(name,fallback,grain){
    const im=images[name];return im?texture(im.width,im.height,c=>c.drawImage(im,0,0)):surface(fallback,grain)
  }
  const laminate=materialCrop('desktop','#bba16f',false);
  const wood=materialCrop('chair-back','#96693e',true);
  const iron=new T.MeshStandardMaterial({map:materialCrop('metal','#847e68',false),roughness:.95});
  const frontPanel=stampedSide();

  const shadow=texture(128,128,(c,w,h)=>{
    const g=c.createRadialGradient(w/2,h/2,5,w/2,h/2,63);
    g.addColorStop(0,'rgba(40,37,26,.34)');g.addColorStop(.45,'rgba(46,43,31,.22)');g.addColorStop(1,'rgba(44,43,33,0)');c.fillStyle=g;c.fillRect(0,0,w,h)
  });
  return function desk(x,z,n){
    plane(x,.008,z+.17,1.39,1.69,shadow,0,-Math.PI/2,true);
    blocks.push([x,z,.48,.46]);
    const metal=['#827f66','#8b8971','#777763'][n%3],rim='#4a3b28';
    part(x,.754,z,.92,.038,.59,rim,0,0,0,rounded);
    part(x,.778,z,.916,.018,.59,'#b69e73',0,0,0,rounded);
    plane(x,.788,z,.88,.552,laminate,0,-Math.PI/2);
    // Recess for pencils and the open metal book box beneath the lid.
    part(x+.15,.79,z-.237,.33,.005,.014,'#75664a');
    part(x,.62,z-.025,.82,.027,.46,metal);
    part(x,.485,z-.235,.803,.51,.023,iron,0,0,0,frontPanel);
    part(x,.689,z-.245,.81,.14,.028,metal);
    for(const dx of [-.385,.385]){
      part(x+dx,.391,z+.04,.68,.73,.037,metal,0,Math.PI/2,0,side);
      part(x+dx,.075,z+.14,.078,.043,.45,'#696956');
      part(x+dx,.45,z+.44,.032,.04,.40,metal);
    }
    part(x,.437,z+.50,.43,.035,.39,'#9c6c40',0,0,0,rounded);
    plane(x,.457,z+.50,.38,.35,wood,0,-Math.PI/2);
    part(x,.731,z+.69,.43,.223,.029,'#8c603c',-.075);
    plane(x,.731,z+.672,.405,.19,wood,Math.PI,.075);
    plane(x,.731,z+.708,.405,.19,wood,0,-.075);
    for(const dx of [-.15,.15]){
      part(x+dx,.57,z+.692,.028,.51,.029,metal,-.06);
      part(x+dx,.731,z+.661,.012,.012,.008,'#514b3b');
    }
    if(n===14){part(x-.13,.798,z+.05,.23,.01,.20,'#ecebd9',0,.09);part(x+.14,.799,z+.08,.14,.012,.012,'#cc9743',0,-.18)}
  }
}
