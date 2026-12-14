// Original exercises accompanying the 36 chapters in the classroom lesson book.
const goals = [
 'Place value and whole numbers','Comparing and estimating','Addition and subtraction','Multiplication and arrays',
 'Partial products','Division and remainders','Factors and multiples','Weather data','Flight-log review',
 'Parts of a whole','Equivalent fractions','Like denominators','Unlike denominators','Mixed numbers',
 'Fractions of amounts','Decimal places','Decimal sums and differences','Fraction and money review',
 'Decimal products','Decimal division and averages','Customary measurement','Metric measurement','Elapsed time',
 'Angles','Shapes and symmetry','Area and perimeter','Map calculations','Volume','Coordinates',
 'Number patterns','Radio-listening data','Scaling a recipe','Percents','Probability','Comparing flight trials','Year-end review'
];
const fmt = n => n.toLocaleString('en-US');
const money = cents => '$'+(cents/100).toFixed(2);
const gcd = (a,b) => b ? gcd(b,a%b) : a;
function fraction(a,b){
 const d=gcd(a,b),n=a/d,m=b/d;
 if(m===1)return String(n);
 return n>m ? [Math.floor(n/m)+' '+n%m+'/'+m,n+'/'+m] : n+'/'+m;
}
function problem(q,answer,hint){return {q,answer:Array.isArray(answer)?answer.map(String):String(answer),hint}}
function clock(m){
 const h=Math.floor(m/60)%24;
 return (h%12||12)+':'+String(m%60).padStart(2,'0')+(h<12?' a.m.':' p.m.');
}
function timeAnswers(m){const s=clock(m);return [s,s.replaceAll('.',''),s.split(' ')[0]]}
function expand(n){return String(n).split('').map((v,i,a)=>Number(v)*10**(a.length-i-1)).filter(Boolean).map(fmt).join(' + ')}
const whole=(q,a,h)=>problem(q,a,h);
function placeValue(number,index){
 const place=10**index;
 const digit=Math.floor(number/place)%10;
 const name=['ones','tens','hundreds','thousands'][index];
 return whole('Look at '+fmt(number)+'. How much does the '+digit+' in the '+name+' place stand for?',
  digit*place,'Each unit in the '+name+' place is worth '+fmt(place)+'. Multiply '+digit+' × '+fmt(place)+'.');
}
function build(week,day,i){
 const n=i+1, v=(n*17+day*19+week*7), a=12+(v%77), b=3+(n+day)%8;
 const kind=(i+day)%3;
 if(week===1){
  const x=1000+((n*397+day*271)%8400);
  if(day===0||day===1){
   if(i%4<2)return whole('Write '+fmt(x)+' in expanded form.',expand(x),'Write the value of each nonzero digit. Join the parts with plus signs.');
   if(i%4===2)return whole('Write '+expand(x)+' as one number.',x,'Line up thousands, hundreds, tens and ones.');
   return placeValue(x,2);
  }
  if(day===2)return whole(fmt(x)+' + '+fmt(128+7*n)+' = ?',x+128+7*n,'Add ones first, then tens and hundreds. Regroup ten of a kind.');
  if(day===3)return whole(fmt(x)+' − '+fmt(107+3*n)+' = ?',x-107-3*n,'Subtract each column and trade one ten or hundred when needed.');
  return placeValue(x,i%4);
 }
 if(week===2){
  const x=12500+n*137+day*100,y=x+(n%2?1:-1)*(6+n);
  if(day===0)return whole('Which is greater, '+fmt(x)+' or '+fmt(y)+'?',Math.max(x,y),'Compare the first place where the digits differ.');
  if(day===1||day===3){const unit=kind===0?1000:100;
   return whole('Round '+fmt(x)+' to the nearest '+fmt(unit)+'.',Math.floor((x+unit/2)/unit)*unit,'Find the two neighboring multiples. Choose the closer one; round halfway up.');}
  const z=x+28-n;return whole('Which number belongs '+(day===2?'in the middle':'first in increasing order')+'? '+[y,z,x].map(fmt).join(' · '),[x,y,z].sort((m,n)=>m-n)[day===2?1:0],'Order the numbers from least to greatest.');
 }
 if(week===3){
  const x=1266+n*68,y=397+n*13;
  if(day===0)return whole(fmt(x)+' + '+fmt(y)+' = ?',x+y,'Stack the place values and carry groups of ten to the next column.');
  if(day===3)return whole(fmt(y)+' + □ = '+fmt(x)+'. Find the missing number.',x-y,'Subtract the known addend from the total. Add back to check.');
  if(day===4)return whole('The class had '+x+' seeds, planted '+y+' and received '+n+' more. How many now?',x-y+n,'Subtract the seeds planted, then add the new seeds.');
  return whole(fmt(x)+' − '+fmt(y)+' = ?',x-y,'Regroup when necessary. Check by adding your answer to the smaller number.');
 }
 if(week===4||week===5){
  const x=week===4&&day===0?4+n:a,y=week===4&&day<3?b:11+(2*n+day)%22;
  if(day===4&&week===5)return whole(x+' notebooks cost '+y+' cents each. How many cents altogether?',x*y,'Multiply the number of notebooks by the cost in cents.');
  const q=day===4?'A plane has '+x+' rows with '+y+' seats in each row. How many seats?':x+' × '+y+' = ?';
  return whole(q,x*y,'Break '+x+' into tens and ones. Multiply each part by '+y+' and add the partial products.');
 }
 if(week===6){
  const divisor=3+(n+day)%7,quotient=8+n*3,r=1+n%(divisor-1),total=quotient*divisor;
  if(day===3)return whole('Each boat seats '+divisor+'. How many boats carry all '+(total+r)+' passengers?',quotient+1,'Leave room for every passenger. A partly filled last boat still counts.');
  if(day===2||day===4)return whole((total+r)+' ÷ '+divisor+' = ? Write the quotient and remainder.',[quotient+' R '+r,quotient+' remainder '+r,quotient+' r'+r],'Find the greatest whole number of groups. Subtract to find the leftover.');
  return whole('Share '+total+' counters equally among '+divisor+' teams. How many per team?',quotient,'Find the number that multiplies by the number of teams to make the total.');
 }
 if(week===7){
  const k=4+n, x=k*(2+b);
  if(day===0)return whole('One factor of '+x+' is '+k+'. What is its partner?',2+b,'Divide the product by the known factor.');
  if(day===1)return whole('Starting with '+k+', what is its '+['third','fourth','fifth'][kind]+' positive multiple?',k*(3+kind),'Count groups of '+k+' from one group upward.');
  if(day===2){const p=2+n;return whole('Is '+p+' prime or composite?',Array.from({length:Math.floor(Math.sqrt(p))-1},(_,j)=>j+2).some(d=>p%d===0)?'composite':'prime','Look for a factor other than 1 and the number itself.');}
  return whole('What is the greatest common factor of '+(k*3)+' and '+(k*(kind===0?4:5))+'?',k,'List factors of both numbers. Choose the largest number on both lists.');
 }
 if(week===8||week===31||week===35){
  const base=week===8?57+n:week===31?8+n:16+n*2;
  const step=2+(n%4),values=[base+step,base,base+2*step,base+step];
  const measurements=values.join(', '),units=week===8?'degrees':week===31?'minutes':'feet';
  const context=week===8?'Thermometer readings':week===31?'Radio listening times':'Glider distances';
  if(week===8&&day===1)return whole('The scale starts at '+base+'°F. Each mark is 2°F higher. Read mark '+(b+1)+' if the first mark is '+base+'°F.',base+b*2,'Count the spaces between marks, then add two degrees per space.');
  if(week===35&&day>=3){const B=[base+step-1,base+step,base+step+1];return whole('Design A flew '+values.slice(0,3).join(', ')+' ft. Design B flew '+B.join(', ')+' ft. How many feet smaller is B’s range?',2*step-2,'Calculate longest minus shortest for each design, then compare.');}
  if(week===31&&day===4)return whole('A line plot shows '+(b+2)+' marks above 10 minutes and '+b+' marks above 15 minutes. How many days in all?',2*b+2,'Each mark stands for one day. Count both stacks.');
  if((week!==8&&day===1)||(week===31&&day===2)||(week===35&&day===0))return whole(context+' in '+units+': '+measurements+'. Find the mean.',base+step,'Add all four observations, then divide by four.');
  if(week===8&&day===3)return whole('At breakfast it was '+base+'°F. By noon it was '+(base+step*3)+'°F. How many degrees did it rise?',3*step,'Subtract the starting temperature from the ending temperature.');
  return whole(context+' in '+units+': '+measurements+'. Find the range.',2*step,'Find the largest and smallest values. Subtract the smallest from the largest.');
 }
 if(week===27&&day<2){
  const first=n+2,second=3+n%4,scale=2+n%5,legs=day===0?first:first+second;
  return whole('A map key says 1 square stands for '+scale+' miles. The route runs '+first+' squares east'+(day===1?' and '+second+' more squares north':'')+'. How many miles along the route?',legs*scale,'Count the squares along the route. Multiply by the miles represented by each square.');
 }
 if(week===27&&day===2)return build(23,0,i);
 if(week===9&&day===3){
  const lengths=[86+n*3,103+n,97+n*2];
  return whole('Three gliders traveled '+lengths.join(', ')+' feet. Find the total distance.',lengths.reduce((a,b)=>a+b,0),'Add the lengths of all three flights. Check by adding them in a different order.');
 }
 if(week===9||week===18||week===27||week===36){
  const review=week===9?[3,4,6,8]:week===18?[11,13,16,17]:week===27?[21,23,24,26]:[5,13,19,23,26,28,31,35];
  const target=review[(i+day)%review.length];return build(target,(day+i)%5,i+week);
 }
 if(week===10||week===11){
  const d=3+n%11,top=1+(n*3+day)%(d-1),factor=2+Math.floor(n/5);
  if(week===10&&day<2)return whole('A '+d+'-part strip has '+top+' equal parts shaded. What fraction is shaded? Write it as shaded parts over all parts.',top+'/'+d,'The bottom number counts all equal parts. The top counts shaded parts.');
  if(week===10&&day>2){const other=1+n%(d-1);const cmp=top*(d+1)-other*d;return whole('Write <, > or = between '+top+'/'+d+' and '+other+'/'+(d+1)+'.',cmp<0?'<':cmp>0?'>':'=','Use a common denominator so each portion has the same size.');}
  if(week===11&&day===0)return whole('Write '+top*factor+'/'+d*factor+' in lowest terms.',fraction(top,d),'Divide the numerator and denominator by their greatest common factor.');
  if(week===11&&day>=2){const wholes=1+n%5;
   if(day===3)return whole('Write '+wholes+' '+top+'/'+d+' as an improper fraction with denominator '+d+'.',(wholes*d+top)+'/'+d,'Each whole contains '+d+' parts. Count all those parts, then add '+top+'.');
   return whole('Write '+(wholes*d+top)+'/'+d+' as a mixed number. Reduce the fractional part.',wholes+' '+fraction(top,d),'Divide to find the wholes. Put the remainder over the original denominator and simplify.');
  }
  return whole(top+'/'+d+' = □/'+(d*factor)+'. What numerator belongs in the box?',top*factor,'Multiply the numerator and denominator by the same factor.');
 }
 if(week>=12&&week<=15){
  const d=[4,6,8,10,12][n%5],other=week===12?d:[3,4,6][(n+day)%3],p=1+n%(d-1),r=1+(n*2+day)%(other-1);
  if(week===15){
   if(day===2||day===3)return whole('Find '+p+'/'+d+' of '+r+'/'+other+'. Give the fraction in lowest terms.',fraction(p*r,d*other),'Multiply the numerators, then the denominators. Reduce the result.');
   const dist=d*(n+3);return whole('A courier has finished '+p+'/'+d+' of a '+dist+'-mile journey. How many miles has she traveled?',p*(n+3),'Divide the whole distance by the denominator. Multiply that share by the numerator.');
  }
  const mixed=week===14||(week===12&&(day===2||day===3)),wh1=mixed?3+n%5:0,wh2=mixed?1:0;
  let x=wh1*d+p,y=wh2*other+r,den1=d,den2=other;
  const minus=day===1&&week!==13||day===2&&week===13||day===3&&week!==13||day===4&&week!==14;
  if(minus&&x*den2<y*den1){[x,y]=[y,x];[den1,den2]=[den2,den1]}
  const form=(t,k)=>t<k?t+'/'+k:Math.floor(t/k)+' '+t%k+'/'+k;
  return whole(form(x,den1)+(minus?' − ':' + ')+form(y,den2)+' = ? Give a simplified answer.',fraction(x*den2+(minus?-1:1)*y*den1,den1*den2),den1===den2?'Keep the denominator. Combine the parts, then simplify.':'Rename both amounts in the same-sized parts, combine them, and simplify.');
 }
 if(week===16){
  const cents=11+(n*3)%86,decimal=cents/100;
  if(day===0)return whole(cents+' of 100 squares are shaded. Write the shaded amount as a decimal.',decimal,'One square is one hundredth. Write two decimal places.');
  if(day===1){const x=2+n%7,y=n%10,z=1+n%9;return whole('Write '+x+' ones, '+y+' tenths and '+z+' thousandths as a decimal.',x+'.'+y+'0'+z,'Use a zero to hold an empty place. The first three places are tenths, hundredths and thousandths.');}
  if(day===4){const mill=105+(v*7)%850;return whole('Round '+(mill/1000).toFixed(3)+' to the nearest hundredth.',(Math.floor((mill+5)/10)/100).toFixed(2),'Look one place to the right of the hundredths digit.');}
  const x=Number((decimal+.009).toFixed(3));return whole('Which is '+(day===2?'greater':'smaller')+', '+decimal+' or '+x+'?',day===2?x:decimal,'Line up the decimal points. Write zeros after the last digit when they help you compare.');
 }
 if(week===17||week===19||week===20){
  const cents=27+7*n,more=35+2*n;
  if(week===17){
   if(day===0)return whole('Add '+money(cents)+' and '+money(more)+'. Give the total in dollars.',((cents+more)/100).toFixed(2),'Line up the decimal points and add cents to cents.');
   if(day===2){const m=1000+31*n;return whole('Add '+(m/1000).toFixed(3)+' and '+(more/100).toFixed(2)+'.',((m+more*10)/1000).toFixed(3),'Write zero thousandths after the shorter decimal before adding.');}
   const cost=cents+(day===3?more:0);
   return whole('Find the change in dollars from $10 for '+money(cents)+(day===3?' and '+money(more):'')+'.',((1000-cost)/100).toFixed(2),'Find the total price in cents. Subtract from 1,000 cents and convert back to dollars.');
  }
  if(week===19){
   if(day===3){const p=5+n,q=2+n%8;return whole((p/10).toFixed(1)+' × '+(q/10).toFixed(1)+' = ?',(p*q/100).toFixed(2),'Tenths times tenths gives hundredths. Multiply the whole-number digits first.');}
   const q='A store charges '+money(cents)+' per yard for ribbon. '+(day===4?'A customer buys '+b+' yards and gets '+money(more)+' in change. How many dollars did she hand over?':'What do '+b+' yards cost in dollars?');
   return whole(q,((cents*b+(day===4?more:0))/100).toFixed(2),'Multiply the price per yard by the number of yards.'+(day===4?' Add the change to get the amount handed over.':''));
  }
  if(day===3){const mid=6+n;return whole('Daily trail distances were '+(mid-3)+', '+(mid+2)+' and '+(mid+1)+' miles. What was the mean?',mid,'Add the three distances and divide by three.');}
  return whole('The total cost for '+b+' yards is '+money(cents*b)+'. What is the price per yard in dollars?',(cents/100).toFixed(2),'Divide the number of cents equally among the yards. Convert cents back to dollars.');
 }
 if(week===21||week===22){
  if(week===21){
   const groups=n+2,unit=day===2?3:day===3?16:12,extra=1+n%(unit-1);
   const [big,small]=unit===3?['yards','feet']:unit===16?['pounds','ounces']:['feet','inches'];
   if(day===0){const wholeIn=2+Math.floor(n/4),part=n%4;
    return whole('The pencil starts at zero. '+(part?'Its tip is '+part+' quarter-inch '+(part===1?'mark':'marks')+' beyond '+wholeIn+' inches.':'Its tip lines up exactly with the '+wholeIn+'-inch mark.')+' How long is it in inches?',[String(wholeIn+part/4),part?wholeIn+' '+fraction(part,4):String(wholeIn)],'Each small mark is one fourth of an inch. Four small intervals make a whole inch.');}
   const one={feet:'foot',inches:'inch',ounces:'ounce'}[small];
   return whole('Convert '+groups+' '+big+' and '+extra+' '+(extra===1?one:small)+' to '+small+'.',groups*unit+extra,'One of the larger units contains '+unit+' of the smaller units.');
  }
  if(day===0)return whole('A pencil measures '+(60+4*n)+' millimeters. Give its length in centimeters.',(60+4*n)/10,'Every 10 millimeters is one centimeter.');
  if(day===1)return whole('Convert '+((125+n*13)/100).toFixed(2)+' meters to centimeters.',125+n*13,'One meter contains 100 centimeters.');
  if(day===3)return whole('Convert '+(1500+n*125)+' grams to kilograms.',(1500+n*125)/1000,'One kilogram contains 1,000 grams.');
  return whole('Convert '+((550+n*135)/1000).toFixed(3)+' liters to milliliters.',550+n*135,'One liter contains 1,000 milliliters.');
 }
 if(week===23){
  const start=480+n*7,travel=49+n*4;
  if(day===1||day===3)return whole('The bus leaves at '+clock(start)+' and arrives at '+clock(start+travel)+'. How many minutes pass?',travel,'Count to the next full hour, then count the remaining minutes.');
  if(day===2)return whole('A trip takes '+travel+' minutes and ends at '+clock(start+travel)+'. When did it begin?',timeAnswers(start),'Count backward from the arrival time by the length of the trip.');
  const extra=day===4?15:0;
  return whole('Depart at '+clock(start)+'. Ride '+travel+' minutes'+(extra?' and wait 15 minutes for a transfer':'')+'. What time is it then?',timeAnswers(start+travel+extra),'Advance to the next hour when your minutes reach sixty.');
 }
 if(week===24){
  const angle=10+(n*7)%155;
  if(day===3||day===2)return whole('Two adjacent angles form a straight line. One measures '+angle+'°. How many degrees in the other?',180-angle,'Together the two angles make 180 degrees.');
  const degree=n%7===0?90:angle;return whole('Is a '+degree+'° angle acute, right or obtuse?',degree<90?'acute':degree===90?'right':'obtuse','Compare the opening with a square corner, which measures 90 degrees.');
 }
 if(week===25){
  const side=n+3;
  if(day===0){const lens=kind===0?[side,side,side]:kind===1?[side,side,side+1]:[side,side+1,side+2];
   return whole('Classify a triangle with sides '+lens.join(', ')+' inches. Use equilateral, isosceles or scalene.', ['equilateral','isosceles','scalene'][kind],'Use the most specific name. Count the equal sides.');}
  if(day===3){const sides=3+n;return whole('A regular polygon has '+sides+' sides. How many lines of symmetry does it have?',sides,'A regular polygon has equal sides and angles. Its symmetry lines repeat evenly around its center.');}
  const square=n%2===0;
  return whole('A four-sided tile has four right angles and sides measuring '+[side,side+(square?0:3),side,side+(square?0:3)].join(', ')+' inches in order. Give the most specific name.',square?'square':'rectangle','Four right angles make a rectangle. Check whether all four sides are equal for a more specific name.');
 }
 if(week===26){
  const l=n+6,w=b+3;
  if(day===0||day===3)return whole('A rectangular garden is '+l+' feet long and '+w+' feet wide. How many feet of fence go around it?',2*(l+w),'Trace all four sides. There are two lengths and two widths.');
  if(day===2||day===4)return whole('A '+l+'-by-'+w+'-foot garden has a 2-by-3-foot corner cut away. How many square feet remain?',l*w-6,'Find the area of the enclosing rectangle. Subtract the area missing from its corner.');
  return whole('How many square-foot tiles cover a '+l+'-by-'+w+'-foot rectangular garden?',l*w,'Count equal rows. Area is length times width.');
 }
 if(week===28){
  const l=n+3,w=b,h=2+n%5;
  if(day===4)return whole('A box holds '+l*w*h+' cubic inches. Its base is '+l+' by '+w+' inches. Find its height in inches.',h,'Divide the volume by the area of one layer.');
  if(day===2)return whole('A full stack is '+l+' cubes wide, '+w+' deep and '+h+' high. How many unit squares show in its top view?',l*w,'Look straight down. Count only the squares in the top layer.');
  return whole('Crates fill '+h+' layers. Each layer is '+l+' crates long and '+w+' crates wide. How many crates?',l*w*h,'Multiply length by width for one layer, then multiply by the number of layers.');
 }
 if(week===29){
  const x=2+n%7,y=1+Math.floor(n/3),right=2+n%4,up=2+(n+day)%3;
  if(day===4)return whole('A route goes straight from ('+x+', '+y+') to ('+(x+right)+', '+y+'). How many grid units long is it?',right,'The y-coordinate stays the same. Find the difference between the x-coordinates.');
  const pos=day===0||day===2?[x,y]:[x+right,y+up];
  return whole(day===0||day===2?'Start at the origin. Move '+x+' units right and '+y+' units up. Write the ordered pair.':'Start at ('+x+', '+y+'). Go '+right+' units right and '+up+' up. Where do you end?',
   ['('+pos.join(', ')+')',pos.join(', ')],'The across coordinate comes first and the up coordinate comes second.');
 }
 if(week===30){
  const step=2+n%5,first=1+n;
  if(day===0||day===4)return whole('Continue the pattern: '+[0,1,2,3].map(k=>first+k*step).join(', ')+', ___.',first+4*step,'Subtract neighbors to find the repeated change. Apply the rule once more.');
  if(day===3)return whole(step+' × n + 1 = '+(step*n+1)+'. Find n.',n,'Undo the addition by subtracting one. Divide by the multiplier.');
  return whole('The rule is multiply by '+step+' and then add 1. What output goes with input '+n+'?',step*n+1,'Do the multiplication before adding one.');
 }
 if(week===32){
  const cups=2+n%4,batches=2+Math.floor(n/3),num=1+n%7,den=8;
  if(day===0)return whole('A recipe calls for '+num+'/'+den+' cup of milk. How much for half a batch? Give a simplified fraction.',fraction(num,den*2),'Split each original part in half, then reduce the new fraction.');
  if(day===1)return whole('One batch takes '+num+'/'+den+' cup of oats. How much for '+batches+' batches? Give a simplified answer.',fraction(num*batches,den),'Multiply the numerator by the number of batches. Keep the size of the parts the same.');
  return whole('A recipe for '+cups+' servings uses '+b+' cups of flour. How many cups for '+(cups*batches)+' servings?',b*batches,'Find how many times the serving count grew. Multiply the flour by the same factor.');
 }
 if(week===33){
  const perc=[10,25,50,75][n%4],total=20*(1+n);
  if(day===0)return whole('Of 100 squares, '+(10+n)+' are shaded. What percent is shaded? Enter the number.',10+n,'Percent means out of one hundred.');
  if(day===1||day===3)return whole((total*perc/100)+' of '+total+' seats are filled. What percent are filled? Enter the number.',perc,'Divide filled seats by all seats and express the fraction in hundredths.');
  return whole('What is '+perc+'% of '+total+'?',total*perc/100,'Use familiar shares: 10% is a tenth, 25% a quarter, 50% a half and 75% three quarters.');
 }
 if(week===34){
  const total=4+2*n,red=1+n%3,extra=Math.min(b,total-red);
  if(day===1||day===2)return whole('A fair spinner has '+total+' equal sections and '+red+(red===1?' is':' are')+' blue. In '+total*b+' spins, about how many blues would you expect?',red*b,'Multiply the number of spins by the fraction of blue sections. It is a prediction.');
  if(day===4)return whole('In the first '+total+' spins, blue appeared '+red+' times. In the next '+total+' spins it appeared '+(red+extra)+' times. How many more blues in the second set?',extra,'Compare the observed counts by subtraction.');
  return whole('A bag holds '+red+' red and '+(total-red)+' blue counters. What is the chance of red on one random draw? Give a simplified fraction.',fraction(red,total),'Use favorable outcomes over all equally likely outcomes.');
 }
 throw new RangeError('Unknown arithmetic chapter');
}
export function arithmetic(week,weekday){
 if(!Number.isInteger(week)||week<1||week>36||!Number.isInteger(weekday)||weekday<0||weekday>4)throw new RangeError('Choose a school week and weekday');
 const items=Array.from({length:20},(_,i)=>build(week,weekday,i));
 const sample=build(week,weekday,20),guided=build(week,weekday,21);
 const answer=Array.isArray(sample.answer)?sample.answer[0]:sample.answer;
 if(week===1&&weekday===2){
  const example=[
   'Line up 1,479 and 275 so the ones digits (9 and 5) are in the same column. Start there.',
   'Ones. 9 + 5 = 14. Write 4 in the ones column. The other 10 ones make 1 ten. Carry it above the tens.',
   'Tens. 7 + 7 + 1 carried ten = 15 tens. Write 5 in the tens column. Trade 10 tens for 1 hundred and carry it.',
   'Hundreds. 4 + 2 + 1 carried hundred = 7 hundreds. Write 7. There is nothing to carry.',
   'Thousands. Only the 1 in 1,479 is in this column. Write 1. Read the answer from the left: 1,754.'
  ].join('\n\n');
  const solution=[
   'Line up 1,876 and 282 with the 6 above the 2. Leave room above the digits for carries.',
   'Ones. 6 + 2 = 8. Write 8. There is nothing to carry.',
   'Tens. 7 + 8 = 15 tens. Write 5 under the tens. Trade the other 10 tens for 1 hundred and carry it above the 8 in 1,876.',
   'Hundreds. 8 + 2 + 1 carried hundred = 11 hundreds. Write 1 under the hundreds. Trade the other 10 hundreds for 1 thousand and carry it above the 1 in 1,876.',
   'Thousands. 1 + 1 carried thousand = 2 thousands. Write 2. Read the digits from the left: 2,158.',
   'Check by splitting 282 into 200 + 80 + 2. Start at 1,876 and add each part: 2,076, then 2,156, then 2,158.'
  ].join('\n\n');
  return {title:goals[0],intro:'Line up the ones, tens and hundreds. Write each carried 1 above the column where it belongs.',
   example,together:{...guided,solution},items};
 }
 if(week===1&&weekday===0)return {
  title:goals[0],intro:'Open your arithmetic book to the first place-value lesson. Put your pencil down for our example. Then try one with me before starting numbers 1 through 20.',
  example:'I see four digits in 3,472. Starting at the left, I write 3,000 + 400 + 70 + 2. Put those amounts back together and I get 3,472 again.',
  together:whole('Your turn. Write 2,506 in expanded form.','2,000 + 500 + 6','The zero means there are no tens. Name the thousands, hundreds and ones.'),items
 };
 return {title:goals[week-1],intro:'Today we are working on '+goals[week-1].toLowerCase()+'. Follow my example, try one with me, then number your paper from 1 to 20.',
  example:sample.q+' '+sample.hint+' My answer is '+answer+'.',together:guided,items};
}
