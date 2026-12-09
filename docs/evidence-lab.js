function el(tag,text){const element=document.createElement(tag);if(text!==undefined)element.textContent=text;return element}
const investigations={
 26:{title:'Filter test bench',prompt:'Use the same simulated 100 mL cloudy sample for each design. Predict which lets you see the most stripes.',cases:[['Coarse mesh','2 of 5 stripes visible · 8 seconds'],['Mesh and cloth','4 of 5 stripes visible · 23 seconds'],['Two cloth layers','5 of 5 stripes visible · 44 seconds']]},
 36:{title:'Sealed-bag balance',prompt:'Choose each sealed bag. Record both masses before drawing and labeling a graph on paper.',cases:[['Bag A','Solid 42 g · melted 42 g'],['Bag B','Solid 57 g · melted 57 g'],['Bag C','Solid 68 g · melted 68 g']]},
 166:{title:'Composter comparison',prompt:'The designs use the same materials, start date and moisture. Compare the observations at matching times.',cases:[['Week 1, aerated','Leaves largely intact; a few softened edges'],['Week 1, unaerated','Leaves largely intact; a few softened edges'],['Week 4, aerated','Many soft fragments; few recognizable leaves'],['Week 4, unaerated','Many intact leaves; some soft fragments']]}
};
investigations[27]=investigations[26];
export function evidenceLab(root,day){
 const task=investigations[day];if(!task)return;
 root.hidden=false;
 const holder=el('section');holder.append(el('h3',task.title),el('p',task.prompt+' These are supplied classroom model results.'));
 const output=el('ul');output.setAttribute('aria-live','polite');const seen=new Set();
 for(const [label,result] of task.cases){const b=el('button',label);b.type='button';b.onclick=()=>{
  if(seen.has(label))return;seen.add(label);output.append(el('li',label+' · '+result));b.disabled=true;
 };holder.append(b,document.createTextNode(' '))}
 holder.append(output);root.append(holder);
}
