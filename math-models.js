// Draw the worked example at book size. The caption also gives its full numerical meaning.
export function drawModel(container,skill) {
  const sets={
    tiles:['tileArea','mixedProduct'], dots:['dotPlot'], graph:['lineGraph'],
    coordinates:['coordinate','paired'], strip:['unitShare','unitGroups','unitBoth'],
    places:['decimalParts','decimalForms','decimalLine','decimalRound','powers','decimalShift']
  };
  const type=Object.keys(sets).find(key=>sets[key].includes(skill));
  if(!type)return;
  const fig=document.createElement('figure'),cap=document.createElement('figcaption');
  container.append(fig);
  if(type==='places'){
    const t=document.createElement('table');
    const row=(tag,values)=>{const tr=t.insertRow();for(const v of values){const cell=document.createElement(tag);cell.textContent=v;tr.append(cell)}};
    row('th',['Ones','Tenths','Hundredths','Thousandths']);row('td',['3','1','6','0']);
    fig.append(t);cap.textContent='3.160 has one tenth and six hundredths after the whole units. Trading the tenth gives sixteen hundredths.';fig.append(cap);return;
  }
  const canvas=document.createElement('canvas');canvas.width=600;canvas.height=255;canvas.setAttribute('aria-hidden','true');
  fig.append(canvas,cap);const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.font='16px sans-serif';ctx.fillStyle='#1c392b';ctx.lineWidth=2;
  function line(x,y,u,v,color='#566f5b'){ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
  function dot(x,y){ctx.beginPath();ctx.arc(x,y,5,0,2*Math.PI);ctx.fill()}
  if(type==='tiles'){
    for(let y=0;y<3;y++)for(let x=0;x<5;x++){ctx.fillStyle='#c4d8bc';ctx.fillRect(60+x*55,20+y*55,55,55);ctx.strokeStyle='#4b6955';ctx.strokeRect(60+x*55,20+y*55,55,55)}
    ctx.fillStyle='#1c392b';ctx.fillText('5 half-foot intervals',96,220);
    cap.textContent='Five columns and three rows make 15 half-foot squares. Each tile is ¼ square foot; the rectangle covers 3¾ square feet.';
  }else if(type==='strip'){
    for(let j=0;j<12;j++){ctx.fillStyle=j<3?'#aacba0':'#faf7ee';ctx.fillRect(27+j*44,68,44,54);ctx.strokeStyle='#4b6955';ctx.strokeRect(27+j*44,68,44,54)}
    ctx.fillStyle='#1c392b';ctx.fillText('One whole divided into twelfths',35,163);
    cap.textContent='Three shaded twelfths make one quarter. Share this quarter among three pupils: each gets one twelfth of the original whole.';
  }else if(type==='dots'){
    const labels=['0','¼','½','¾','1'],counts=[0,2,1,2,0];
    line(45,181,493,181);labels.forEach((v,i)=>{const x=50+i*108;line(x,175,x,187);ctx.fillText(v,x-4,211);for(let j=0;j<counts[i];j++)dot(x,155-j*23)});
    cap.textContent='Ribbon lengths (yards): two dots at ¼, one at ½ and two at ¾. Each dot counts one measured ribbon.';
  }else {
    const coordinates=type==='coordinates';
    const pts=skill==='paired'?[[0,0],[2,6],[4,12],[6,18]]:coordinates?[[1,2],[2,6],[3,8]]:[[0,1],[1,1.5],[2,1.25],[3,2]];
    const maxX=pts.at(-1)[0],maxY=pts.at(-1)[1], ticks=skill==='paired'?6:4;
    const X=n=>58+n*420/maxX,Y=n=>201-n*155/maxY;
    for(let j=0;j<=ticks;j++){const val=maxY*j/ticks;line(52,Y(val),485,Y(val),'#b8c4b5');ctx.fillText(String(val),12,Y(val)+5)}
    for(let j=0;j<=maxX;j++){line(X(j),40,X(j),207,'#c8d2c4');ctx.fillText(String(j),X(j)-4,226)}
    line(58,40,58,201);line(58,201,485,201);
    pts.forEach(([x,y],i)=>{if(!coordinates&&i){const prev=pts[i-1];line(X(prev[0]),Y(prev[1]),X(x),Y(y))}dot(X(x),Y(y))});
    const axes=skill==='paired'?['A','B']:coordinates?['Week','Height (inches)']:['Hour','Gauge (inches)'];
    ctx.fillText(axes[1],15,21);ctx.fillText(axes[0],492,224);
    cap.textContent=axes[0]+' on the horizontal axis, '+axes[1].toLowerCase()+' on the vertical axis. Points: '+pts.map(p=>'('+p.join(', ')+')').join(', ')+'.';
  }
}
