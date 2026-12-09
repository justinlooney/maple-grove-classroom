// Small, explicit models for tests that benefit from changing one condition.
function element(tag,text){
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  return n;
}
function choice(parent,label,values){
  const wrap=element('label',label+' '),select=element('select');
  for(const [value,title] of values)select.add(new Option(title,String(value)));
  wrap.append(select);parent.append(wrap);return select;
}
function button(parent,label,fn){
  const control=element('button',label);control.type='button';
  control.addEventListener('click',fn);parent.append(control);return control;
}
function tools(parent,title,guide){
  parent.append(element('h3',title),element('p',guide));
  const controls=element('div'),out=element('p');
  controls.className='lab-controls';out.setAttribute('aria-live','polite');out.className='observation';
  parent.append(controls,out);return {controls,out};
}
function charges(parent){
  const {controls,out}=tools(parent,'Bring two objects close','Predict the motion before each test. Start with a charged strip, then change only the second object. The objects do not touch.');
  const fixed=choice(controls,'First strip',[['+','Positive'],['-','Negative']]);
  const test=choice(controls,'Second object',[['+','Positive'],['-','Negative'],['0','Neutral paper']]);
  button(controls,'Bring them close',()=>{
    out.textContent=test.value==='0'?'The paper moves toward the strip. Charge shifts slightly within the paper, although its net charge is still zero.':
      test.value===fixed.value?'The two strips move apart. Their charges have the same sign.':'The two strips move toward each other. Their charges have opposite signs.';
  });
}
function circuit(parent){
  const {controls,out}=tools(parent,'Test the circuit','A model battery, bulb and two separate bulb contacts are wired in a loop with a switch and a test gap. Predict whether the bulb will light. Test one change at a time.');
  const sw=choice(controls,'Switch',[['open','Open'],['closed','Closed']]);
  const bridge=choice(controls,'Across the test gap',[['metal','Copper strip'],['foil','Aluminum foil'],['plastic','Dry plastic'],['air','Empty gap']]);
  button(controls,'Test the lamp',()=>{
    const conducts=['metal','foil'].includes(bridge.value);
    const breaks=[...(sw.value==='open'?['the open switch']:[]),...(!conducts?[bridge.value==='air'?'the empty gap':'the dry plastic']:[])];
    out.textContent=breaks.length?'The lamp is dark. Trace the break at '+breaks.join(' and ')+'.':'The lamp lights. Both the switch and the conducting sample complete the path through the bulb back to the battery.';
  });
}
function carts(parent){
  const {controls,out}=tools(parent,'Give the cart a one-second push','Each model cart starts at rest on a level track. Choose its mass and the net force to the right. Predict the result, then compare two runs that differ in just one setting.');
  const mass=choice(controls,'Mass',[[1,'1 kg'],[2,'2 kg'],[4,'4 kg']]);
  const force=choice(controls,'Net force',[[1,'1 N'],[2,'2 N'],[4,'4 N']]);
  const log=element('ol');parent.append(log);
  button(controls,'Run one trial',()=>{
    const report=mass.value+' kg cart, '+force.value+' N for 1 s: speed increases by '+Number(force.value)/Number(mass.value)+' m/s.';
    log.append(element('li',report));out.textContent='Trial '+log.children.length+' recorded.';
  });
  button(controls,'Clear trials',()=>{log.replaceChildren();out.textContent='Trial log cleared.'});
}
function water(parent){
  const {controls,out}=tools(parent,'Trace a water journey','Start in the Atlantic. Choose a process and record each reservoir your water visits. Try a different route on your next journey.');
  const paths={
    Ocean:[['Evaporate','Air (vapor)']],
    'Air (vapor)':[ ['Condense','Cloud droplets'] ],
    'Cloud droplets':[['Rain over land','Land surface'],['Rain over open water','Ocean'],['Freeze and fall as snow','Snowpack']],
    'Land surface':[['Soak into ground','Groundwater'],['Run off','River'],['Evaporate','Air (vapor)']],
    Groundwater:[['Flow into a spring-fed stream','River']],
    Snowpack:[['Melt and flow downhill','River']],
    River:[['Flow to the sea','Ocean'],['Evaporate','Air (vapor)']]
  };
  let reservoir='Ocean';
  const status=element('strong'),actions=element('span'),trail=element('ol');
  controls.append(status,actions);parent.append(trail);
  function show(){
    status.textContent='Now in '+reservoir+'. ';actions.replaceChildren();
    for(const [label,destination] of paths[reservoir])button(actions,label,()=>{
      trail.append(element('li',reservoir+' → '+label.toLowerCase()+' → '+destination));
      reservoir=destination;out.textContent='Arrived at '+reservoir+'.';show();
    });
  }
  button(controls,'Start again',()=>{reservoir='Ocean';trail.replaceChildren();out.textContent='Back at the ocean.';show()});
  show();
}
function organs(parent){
  const {controls,out}=tools(parent,'Follow a body system','Choose a pathway and predict each next step. Trace one stage at a time. Compare the material being carried and the organs that handle it.');
  const paths={
    Oxygen:['Air enters the lungs.','Oxygen crosses from air sacs into nearby blood.','Blood carrying oxygen returns to the heart.','The heart pumps blood to body tissues.','Oxygen moves from blood to cells, including muscle cells.'],
    Food:['Food passes down the esophagus.','The stomach mixes food and begins digestion.','In the small intestine bile and digestive juices help break food down.','Most digested nutrients pass through the small intestine’s lining.','The large intestine absorbs remaining water from undigested material.'],
    Urine:['Blood carries dissolved wastes to the kidneys.','Kidneys form urine as they balance water and wastes.','Urine moves through tubes called ureters.','The bladder stores urine.','Urine leaves through a tube called the urethra.']
  };
  const select=choice(controls,'Pathway',Object.keys(paths).map(k=>[k,k]));
  const log=element('ol');parent.append(log);
  let step=0;const next=button(controls,'Trace next step',()=>{
    const label=paths[select.value][step++];log.append(element('li',label));out.textContent=label;
    next.disabled=step===paths[select.value].length;
  });
  function reset(){step=0;log.replaceChildren();next.disabled=false;out.textContent='Ready to trace '+select.value.toLowerCase()+'.'}
  select.onchange=reset;button(controls,'Start again',reset);
}
export function showScienceLab(parent,day){
  const lab=day>=51&&day<=55?charges:day>=56&&day<=65?circuit:day>=66&&day<=80?carts:
      day>=91&&day<=100?water:day>=131&&day<=140?organs:null;
  if(lab){parent.className='example';lab(parent)}else parent.hidden=true;
}
