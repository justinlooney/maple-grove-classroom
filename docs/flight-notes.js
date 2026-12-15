// Each note describes the same classroom investigation.
const notes=[
  ['The glider landed 2 meters from the line.',true,'The crew can measure the distance with a tape.'],
  ['A bent wing may have made the glider turn.',false,'This offers a reason for the turn. The crew could test it.'],
  ['The left wing touched the floor first.',true,'Someone watching the landing could see which wing touched first.'],
  ['The second flight lasted 3 seconds.',true,'A timer can record how long the flight lasted.'],
  ['Moving the clip probably helped the glider fly farther.',false,'The crew is explaining the distance. Another trial could test that idea.'],
  ['The glider may have turned because air came through the window.',false,'The note suggests a cause. The crew could compare flights with the window closed.']
];
const $=id=>document.getElementById(id);
let index=0, finished=false;
function show(){
  finished=false;
  $('round').textContent='Note '+(index+1)+' of '+notes.length;
  $('note').textContent=notes[index][0];
  $('feedback').textContent='';
  $('choices').hidden=false;$('advance').hidden=true;
  $('observe').disabled=$('infer').disabled=false;
}
function choose(observed){
  const [,answer,reason]=notes[index];
  if(observed!==answer){
    $('feedback').textContent=answer?'Could the crew see or measure this directly? Try again.':'Does this suggest why something happened? Try again.';
    return;
  }
  $('feedback').textContent='That’s right. '+reason;
  $('observe').disabled=$('infer').disabled=true;
  $('advance').textContent=index===notes.length-1?'Finish flight notes':'Next note →';
  $('advance').hidden=false;$('advance').focus();
}
$('observe').onclick=()=>choose(true);$('infer').onclick=()=>choose(false);
$('advance').onclick=()=>{
  if(finished){index=0;show();}
  else if(index+1<notes.length){index++;show();}
  else {
    finished=true;$('choices').hidden=true;$('round').textContent='Flight log complete';
    $('note').textContent='You sorted all six notes.';
    $('feedback').textContent='Try the investigation yourself with the printable flight log.';
    $('advance').textContent='Play again';
  }
  $('note').focus();
};
$('print').onclick=()=>window.print();
show();
