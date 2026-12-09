// Draw two views of the same scene; their different framing is the object of the lesson.
export function readerPanels(root,day){
 if(day<171||day>175)return;
 const figure=document.createElement('figure'),canvas=document.createElement('canvas');
 canvas.width=720;canvas.height=260;canvas.style.maxWidth='100%';canvas.style.height='auto';
 const c=canvas.getContext('2d');if(!c)return;
 c.fillStyle='#d9e9e7';c.fillRect(0,0,720,260);
 c.fillStyle='#bfccaa';c.fillRect(0,145,720,115);
 c.fillStyle='#b79974';c.beginPath();c.moveTo(290,145);c.lineTo(305,145);c.lineTo(355,260);c.lineTo(230,260);c.fill();
 c.strokeStyle='#725f49';c.lineWidth=4;
 for(let i=0;i<5;i++){c.beginPath();c.moveTo(20+i*34,165);c.lineTo(20+i*34,118);c.stroke()}
 c.beginPath();c.moveTo(12,139);c.lineTo(170,139);c.stroke();
 c.fillStyle='#725343';c.beginPath();c.arc(111,122,12,0,Math.PI*2);c.fill();
 c.fillStyle='#375d74';c.fillRect(100,134,22,48);c.fillStyle='#fffdf0';c.fillRect(121,150,16,11);
 c.fillStyle='#375d74';c.beginPath();c.arc(378,242,87,0,2*Math.PI);c.fill();
 c.fillStyle='#fff9df';c.fillRect(461,72,212,142);c.fillStyle='#303b35';c.font='bold 20px sans-serif';c.fillText('RETURN ROUTE',475,101);
 c.strokeStyle='#53735e';c.lineWidth=3;c.setLineDash([6,5]);c.beginPath();c.moveTo(477,175);c.lineTo(528,146);c.lineTo(594,157);c.lineTo(624,121);c.stroke();c.setLineDash([]);
 c.fillStyle='#526659';c.fillRect(617,111,16,10);c.fillStyle='#faf7ed';c.fillRect(354,0,10,260);
 const cap=document.createElement('figcaption');cap.textContent='The wide panel leaves the paper unreadable. The close panel shows the return route ending at a gate. How does framing change what you infer?';canvas.setAttribute('aria-label',cap.textContent);figure.append(canvas,cap);root.append(figure);
}
