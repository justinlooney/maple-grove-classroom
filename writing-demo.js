function section(title,text){
  const box=document.createElement('div'),h=document.createElement('h4');
  h.textContent=title;box.append(h);
  for(const part of text.split('\n')){
    if(!part)continue;
    const p=document.createElement('p');p.textContent=part;box.append(p);
  }
  return box;
}
export function writingComparison({weak,strong,reason}){
  const box=document.createElement('div');box.className='writing-comparison';
  box.append(section('Needs work',weak),section('One way to fix it',strong),section('Why the change works',reason));
  return box;
}
export function writingDemonstration(demo){
  const box=writingComparison(demo);
  if(demo.strong!==demo.model){
    const details=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='Read a complete example of today’s work';details.append(summary,section('Student model',demo.model));box.append(details);
  }
  box.append(section('Your turn',demo.criteria));return box;
}
export function writingHelp(comparison){
  const details=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent=comparison.heading+' · see an example';details.append(summary,writingComparison(comparison));return details;
}
