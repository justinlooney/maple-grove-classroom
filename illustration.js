// Draw a fictional figure for the teacher and the low-graphics classroom.
export function illustrate(canvas,{skin,hair,shirt,teacher=false}){
 const c=canvas.getContext('2d');c.save();c.scale(canvas.width/200,canvas.height/400);
 const oval=(x,y,w,h,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()};
 const line=(x,y,xx,yy,width,color)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()};
 const top=teacher?64:82;
 line(80,244,78,369,24,'#3c4c58');line(116,244,126,369,24,'#3c4c58');
 oval(73,377,20,9,'#38332e');oval(129,377,20,9,'#38332e');
 oval(100,top+123,39,77,shirt);line(80,top+76,57,top+139,18,shirt);line(120,top+77,143,top+122,18,shirt);
 line(57,top+139,73,top+152,13,skin);line(143,top+122,teacher?163:115,top+(teacher?90:144),14,skin);
 oval(100,top+4,28,37,hair);oval(100,top+12,23,29,skin);oval(96,top-8,24,12,hair);
 oval(92,top+11,2,2,'#443936');oval(108,top+11,2,2,'#443936');line(95,top+25,104,top+25,2,'#9c6457');c.restore();
}
