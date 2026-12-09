import {mapData} from './history-map-data.js';

const modes=[
  ['capitals','States and capitals','A dot locates the selected state capital. Alaska and Hawaii appear in insets.'],
  ['colonies','Thirteen colonies','Each dot marks one colonial town. The markers locate settlements; use the linked 1755 map for historical boundaries.'],
  ['physical','Land and water','Each dot marks an example location on a larger physical feature.'],
  ['territories','Territories and federal district','A world map locates five inhabited U.S. territories and Washington, D.C. Nearby islands may appear close together at this scale.']
];
export function mountAtlas(container,day){
  const canvas=document.createElement('canvas');
  canvas.width=1000;canvas.height=610;canvas.setAttribute('aria-label','Classroom locator map');
  const group=document.createElement('select'),place=document.createElement('select');
  function control(text,select){const label=document.createElement('label');label.append(text+' ',select);return label}
  const note=document.createElement('p'),caption=document.createElement('p');
  caption.setAttribute('aria-live','polite');
  for(const [key,label] of modes)group.add(new Option(label,key));
  group.value=day>=31&&day<=35?'colonies':day===163?'territories':day===164?'physical':'capitals';
  const controls=document.createElement('div');controls.className='lab-controls';
  controls.append(control('Map',group),control('Find',place));
  container.append(controls,canvas,caption,note);
  const ctx=canvas.getContext('2d');
  const outlines=mapData.states.map(([name,path])=>[name,new Path2D(path)]);
  const land=new Path2D(mapData.land);
  function draw(){
    const mode=group.value, entries=mapData[mode], selected=Number(place.value);
    const [name,detail,x,y]=entries[selected];
    caption.textContent=name+' · '+detail;
    note.textContent=modes.find(m=>m[0]===mode)[2];
    if(!ctx)return;
    ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#dfeced';ctx.fillRect(0,0,canvas.width,canvas.height);
    if(mode==='colonies'){ctx.scale(1.75,1.75);ctx.translate(-550,-115)}
    if(mode==='physical'){ctx.scale(4.2,4.2);ctx.translate(-119,-119)}
    if(mode==='territories'||mode==='physical'){
      ctx.fillStyle='#c0cdb9';ctx.fill(land);
    }else{
      for(const [state,path] of outlines){
        ctx.fillStyle=mode==='capitals'&&state===name?'#f4c983':'#d1dcc4';ctx.fill(path);
        if(mode==='capitals'){ctx.strokeStyle='#718676';ctx.lineWidth=1.25;ctx.stroke(path)}
      }
    }
    if(mode==='physical'){
      ctx.fillStyle='#3e5347';ctx.font='4px sans-serif';ctx.fillText('CANADA',211,160);ctx.fillText('UNITED STATES',231,204);ctx.fillText('MEXICO',228,239);
    }
    if(mode!=='capitals'){
      ctx.fillStyle='#5e756e';
      for(const [, ,px,py] of entries){ctx.beginPath();ctx.arc(px,py,mode==='physical'?0.9:2.8,0,2*Math.PI);ctx.fill()}
    }
    ctx.beginPath();ctx.arc(x,y,mode==='physical'?2.1:mode==='colonies'?5:8,0,2*Math.PI);ctx.fillStyle='#a32b24';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=mode==='physical'?0.65:2;ctx.stroke();
    canvas.setAttribute('aria-label',name+' highlighted. '+detail+'. '+note.textContent);
  }
  function list(){place.replaceChildren();mapData[group.value].forEach(([name],i)=>place.add(new Option(name,String(i))));draw()}
  group.onchange=list;place.onchange=draw;list();
}
