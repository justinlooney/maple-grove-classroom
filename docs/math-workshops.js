// Each workshop supplies an explicit method, a worked example and a family of practice problems.
const q = (text, answer, hint, form) => ({
  q:text, answer:Array.isArray(answer) ? answer.map(String) : String(answer), hint, ...(form ? {form} : {})
});
const gcd = (a,b) => b ? gcd(b,a%b) : a;
function ratio(n,d) {
  const g=gcd(n,d);
  return d/g===1 ? String(n/g) : (n/g)+'/'+(d/g);
}
const dollars = cents => '$'+(cents/100).toFixed(2);
const num = value => value.toLocaleString('en-US');
const smallWords=['zero','one','two','three','four','five','six','seven','eight','nine'];
function workshop(method, example, activity, problems, pages) {
  return {method, example, activity, problems, pages};
}
export const workshops = {
 powers:workshop(
  'Moving a digit one place left makes its value ten times as large. Two places multiply its value by 100. The exponent in 10² counts the two factors of ten.',
  'In 4.06, the 6 stands for six hundredths. In 40.6 it stands for six tenths: ten times its former value. Multiplying the original number by 10² gives 406.',
  'Make a place-value chart through thousandths. Move a digit left twice and then right three places. Label its value at each stop.',
  i=>{const v=2+i%8,k=1+i%3,f=10**k;
   if(i%2)return q('A digit worth '+v+' tenths moves '+k+(k===1?' place':' places')+' left. What is its new value?',v*f/10,'Multiply its original value by ten for each place.');
   return q(num(v*(i+2))+' ÷ 10^'+k+' = ?',(v*(i+2)/f).toFixed(k),'The exponent counts factors of ten. Each division moves digit values one place right.');
  },'23'),
 longProduct:workshop(
  'Multiply by each digit of the second factor, starting with its ones. In the standard algorithm the next row starts one place to the left because it represents tens. Add the rows and compare with an estimate.',
  '324 × 26: the ones row is 324 × 6 = 1,944. The tens row is 324 × 20 = 6,480. Their sum is 8,424, near 320 × 25 = 8,000.',
  'Set up 407 × 32 vertically. Label the ones row and tens row. Check the result using (400 + 7) × 32.',
  i=>{const a=213+i*37,b=(i%4===3?100:0)+23+(i*7)%64;
   if(i%3===1)return q('In '+num(a)+' × '+b+', how much does the tens row contribute?',a*(Math.floor(b/10)%10)*10,'Multiply by the value of the tens digit alone. Keep any hundreds row separate.');
   if(i%3===2)return q('Each of '+b+' cartons contains '+num(a)+' cards. Find the total number of cards.',a*b,'Multiply the number per carton by the number of cartons. Include a hundreds row for a three-digit factor.');
   return q('Use the standard algorithm on paper. What is '+num(a)+' × '+b+'?',a*b,'Add the place-value rows, then estimate to check.');
  },'25'),
 longDivide:workshop(
  'Estimate a quotient first. Divide from the left. At each place, multiply the quotient digit by the divisor, subtract, and bring down the next digit. A zero inside the quotient holds a place.',
  '12,624 ÷ 24: 24 fits into 126 five times, leaving 6. Bring down 2 to make 62; take 2 groups, leaving 14. Bring down 4 to make 144; take 6. Check 526 × 24 = 12,624.',
  'Show the long division for 14,436 ÷ 36. Explain why a zero belongs in the quotient 401, then check by multiplication.',
  i=>{const d=12+i%56,a=204+7*i,r=1+i%(d-1);
   if(i%3===1)return q('When '+num(d*a+r)+' is divided by '+d+', what remainder is left?',r,'Subtract divisor × whole-number quotient. The remainder must be smaller than the divisor.');
   return q(i%3===0?'Use long division: '+num(d*a)+' ÷ '+d+' = ?':num(d*a)+' labels fill '+d+' equal boxes. How many labels per box?',a,'Divide one place at a time. Multiply your quotient by the divisor to check.');
  },'131'),
 remainders:workshop(
  'Read what the answer counts. Complete groups, leftovers, and the number of containers needed can give three different answers to the same division.',
  'Start with 68 cards and receive 9. With 8 to a pack, 77 ÷ 8 = 9 remainder 5. Make 9 full packs, or use 10 envelopes if every card must be stored.',
  'Draw equal boxes for 53 objects shared in groups of 6. Label the number of full groups, spare objects and boxes needed for all of them.',
  i=>{const d=6+i%12,a=11+i,r=1+i%(d-1),n=a*d+r,add=7+i%9;
   const tasks=['How many full boxes can be filled?','How many extra cards remain after filling complete boxes?','How many boxes are needed to hold every card?'];
   return q('There are '+(n-add)+' cards. Another '+add+' arrive. Each box holds '+d+'. '+tasks[i%3],[a,r,a+1][i%3],'Add first. Divide the total, then decide what the leftover means for this question.');
  },'64'),
 fractionQuotient:workshop(
  'A fraction bar means division. When pieces can be split, share the leftover part as well. Keep the same-sized whole in your drawing.',
  'Seven boards of equal length shared among four teams give 7/4 board per team. Each team gets one full board and three fourths. Four times 1¾ checks the original seven.',
  'Draw five equal paper strips and share them among three pupils. Use third-sized pieces to show why their shares add back to five strips.',
  i=>{const d=3+i%10,r=1+i%(d-1),n=i%2?d*(1+i%4)+r:r;
   return q('Share '+n+' equal ribbons equally among '+d+' pupils. Write each share as a fraction of one ribbon.',ratio(n,d),'Write total divided by number of recipients as numerator over denominator.','fraction');
  },'79'),
 translate:workshop(
  'Find the operation words and identify which amount is one group. Parentheses keep a whole group together. Read an expression aloud before calculating.',
  '“Four times the sum of nine and two” is 4 × (9 + 2). A purchase of four items at nine dollars plus one two-dollar fee is (4 × 9) + 2. The totals differ.',
  'Write a short store story for 3 × (6 + 2). Then tell a different story for (3 × 6) + 2.',
  i=>{const a=2+i%7,b=8+i,c=2+i%5;
   if(i%2)return q('Which description matches '+a+' × ('+b+' + '+c+')? Enter A for “multiply the sum by '+a+'” or B for “add '+c+' after multiplying.”','A','Read the grouped sum first.');
   return q('Which expression charges '+a+' teams '+b+' dollars each plus ONE '+c+'-dollar delivery fee? Enter A for '+a+' × ('+b+' + '+c+') or B for ('+a+' × '+b+') + '+c+'.','B','Only the team price is repeated; add the single fee afterward.');
  },'125'),
 lineGraph:workshop(
  'Record a measurement with its unit and time. Put time on the horizontal axis and the measured quantity on the vertical axis. Choose evenly spaced scales and connect consecutive observations to show change.',
  'At hours 0, 1, 2 and 3 a gauge reads 1.00, 1.50, 1.25 and 2.00 inches. Plot (0,1), (1,1.5), (2,1.25), (3,2). From hour 1 to hour 2 it falls by 0.25 inch.',
  'Collect four measurements at equal intervals or use the four gauge readings above. Make a two-column table and a labeled line graph. Estimate a height between two marked ticks.',
  i=>{const a=1+i%9,d=(1+i%3)/4,values=[a,a+d,a+3*d,a+2*d];
   const v=i%3;return q('Plot the values at hours 0, 1, 2, 3: '+values.join(', ')+' inches. '+['How many inches higher is hour 2 than hour 0?','At which hour is the reading highest?','What height is halfway between the hour-2 and hour-3 points on the connecting segment?'][v],[3*d,2,(values[2]+values[3])/2][v],'Read horizontal position as time and vertical position as height. A midpoint on a straight segment is halfway between the readings.');
  },'87'),
 centers:workshop(
  'Put data in order to find the median (middle) and the mode (most frequent). For an even count, average the two middle values. Range measures spread; mean is the equal share of the total.',
  'For 2, 3, 3, 6, 11 the median and mode are 3, the range is 9, and the mean is 25 ÷ 5 = 5. For 2, 3, 6, 11 the median is (3 + 6) ÷ 2 = 4.5.',
  'Make a frequency table for 2, 2, 3, 5, 5. Identify both modes. Replace one 5 with 15 and compare the effect on the mean and median.',
  i=>{const a=2+i,d=1+i%3,k=i%5,values=k===3?[a+6*d,a,a+3*d,a+d]:[a+6*d,a+d,a,a+2*d,a+d];const label=['mean','mode','median','median','range'][k];return q('Flight times (seconds): '+values.join(', ')+'. Find the '+label+'.',[a+2*d,a+d,a+d,a+2*d,6*d][k],'Order the values. Use the definition of '+label+'; keep both middle values when the count is even.');
  },'93'),
 fractionStories:workshop(
  'Decide whether the story combines lengths or removes a length. Rename fractions using equal-sized pieces before adding or subtracting. Trade one whole when necessary.',
  'A strip is 3½ yards long. Remove 1¾ yards. In fourths, rename 3 2/4 as 2 6/4. Subtract 1 3/4 to leave 1¾ yards. Add the piece back to check.',
  'Draw a bar diagram for 2⅓ + 1¾ yards. Estimate the sum first and then check that it lies between four and five yards.',
  i=>{const a=2+i%7,b=1+i%3;if(i%2)return q('Two paths are '+a+' 1/3 and '+b+' 3/4 miles long. Find their combined length in miles.',ratio(12*(a+b)+13,12),'Use twelfths for both fractional parts.');
   return q('A board is '+(a+b)+' 1/2 feet long. Cut off '+b+' 3/4 feet. How many feet remain?',ratio(4*a-1,4),'Write halves as fourths, then trade a whole for four fourths.');
  },'135'),
 benchmarkFraction:workshop(
  'Use 0, one half and 1 as landmarks. Compare fractions with a common whole. An estimate can rule out an impossible sum before you find a common denominator.',
  '7/8 is close to 1 and 5/12 is close to 1/2. Their sum is near 1½. In twenty-fourths it is 21/24 + 10/24 = 31/24, so an answer below 1 cannot work.',
  'Place 1/8, 5/12 and 7/8 on the same number line. For each, explain which benchmark is closest.',
  i=>{const d=8+2*(i%6),n=[1,d/2-1,d-1][i%3];return q('Which benchmark is closest to '+n+'/'+d+': 0, 1/2 or 1?',[0,'1/2',1][i%3],'Compare the distance from the fraction to each benchmark on a strip.');
  },'118'),
 scaling:workshop(
  'A positive factor below 1 takes a part of the original. A factor above 1 takes more than one copy. Exactly 1 preserves the quantity.',
  'Without multiplying, ⅞ × 12 is below 12: it is missing one eighth of a full copy. In contrast 1⅛ × 12 adds an eighth of a copy.',
  'Draw a whole ribbon. Under it shade 3/4 of a copy and then 5/4 copies. Explain each comparison before calculating.',
  i=>{const d=3+i%12,n=[d-1,d,d+2][i%3],v=4+i;return q('Before calculating, compare '+n+'/'+d+' × '+v+' with '+v+'. Enter <, = or >.',['<','=','>'][i%3],'Compare the multiplier to one. On paper, explain how many copies it represents.');
  },'A9.49'),
 mixedProduct:workshop(
  'Convert a mixed number to equal fractional pieces, then multiply numerators and denominators. Estimate using the whole-number parts before accepting the result.',
  'A 2½-by-1⅓-foot panel covers (5/2) × (4/3) = 20/6 = 3⅓ square feet. A rectangle split at whole feet gives the same area.',
  'Sketch a 1½-by-2¼ rectangle. Split at the whole-number marks and add the four partial areas. Compare with multiplying improper fractions.',
  i=>{const a=1+i%5,b=1+i%4;return q(i%2?'A recipe needs '+a+' 1/2 cups per batch. Find the cups for '+b+' 1/3 batches.':'Find '+a+' 1/2 × '+b+' 1/3.',ratio((2*a+1)*(3*b+1),6),'Change the mixed numbers to halves and thirds; multiply, then simplify.');
  },'A9.53'),
 decimalForms:workshop(
  'The decimal point separates ones from tenths. The last digit names the smallest unit being counted. Zero holds an empty place.',
  'Seven and forty-two thousandths is 7.042. Its expanded form is 7 + 0.04 + 0.002. Read 7.42 as seven and forty-two hundredths.',
  'Write 8.305 in standard, word and expanded form. Label each nonzero digit with its place-value unit.',
  i=>{const a=1+i%9,b=1+(i*3)%8,c=1+i%7,x=a+b/10+c/1000;
   if(i%3===1)return q('Write '+a+' + '+(b/10)+' + '+(c/1000)+' as one decimal.',x.toFixed(3),'Place ones, tenths and thousandths in separate columns.');
   if(i%3===2)return q('For '+x.toFixed(3)+', which word form is right? A: '+smallWords[a]+' and '+smallWords[b]+' hundred '+smallWords[c]+' thousandths. B: '+smallWords[a]+' and '+smallWords[b]+' hundred '+smallWords[c]+' hundredths. Enter A or B.','A','Three places after the point name thousandths.');
   return q('Write '+smallWords[a]+' and '+smallWords[b]+' hundred '+smallWords[c]+' thousandths as a decimal.',x.toFixed(3),'Make a three-digit group after the point; its middle place is zero.');
  },'111'),
 decimalParts:workshop(
  'A tenth trades for ten hundredths or a hundred thousandths. Regroup without changing the total, just as ten ones trade for one ten.',
  '2.305 = 2 ones + 3 tenths + 5 thousandths. The same number is 2 ones + 30 hundredths + 5 thousandths, or 2,305 thousandths.',
  'Make and label two different place-value drawings for 3.240. Trade one tenth for ten hundredths in the second drawing.',
  i=>{const a=2+i%9,b=1+i%8,c=1+i%7;
   return i%2?q('Write '+a+' ones + '+(10*b)+' hundredths + '+c+' thousandths in standard form.',(a+b/10+c/1000).toFixed(3),'Trade ten hundredths for one tenth.'):q('How many thousandths are in '+(a+b/10+c/1000).toFixed(3)+'?',1000*a+100*b+c,'Each whole contains 1,000 thousandths.');
  },'111'),
 decimalLine:workshop(
  'Write equal numbers of decimal places before comparing digits. Plot from the smaller endpoint using equal intervals; the leftmost point represents the least number.',
  'Between 2.410 and 2.420, each of ten equal intervals is 0.001. The fourth tick after 2.410 is 2.414, to the left of 2.419.',
  'Draw a line from 0.79 to 0.80 with ten equal intervals. Plot 0.795, 0.791 and 0.798; read them back in order.',
  i=>{const base=1100+10*i,k=1+i%8,fmt=x=>(x/1000).toFixed(3);return i%2?q('Order '+[base+k,base+9,base].map(fmt).join(', ')+' on a number line. What is the middle value?',fmt(base+k),'Use thousandths to compare all three values.'):q('Split '+fmt(base)+' to '+fmt(base+10)+' into ten equal spaces. What is the value '+k+' spaces right of the start?',fmt(base+k),'Count intervals of one thousandth.');
  },'111'),
 decimalRound:workshop(
  'Identify two neighboring multiples of the target unit. The halfway point decides which neighbor is closest. For these positive numbers, a tie rounds upward.',
  '6.895 lies halfway between 6.89 and 6.90, so it rounds to 6.90 at hundredths. It rounds to 6.9 at tenths and 7 at whole numbers.',
  'Mark 3.949 and 3.950 on a line with tenths labeled. Explain why they round differently to tenths.',
  i=>{const m=2045+137*i,k=i%3,div=[1000,100,10][k];return q('Round '+(m/1000).toFixed(3)+' to the nearest '+['whole number','tenth','hundredth'][k]+'.',Math.floor((m+div/2)/div)*div/1000,'Locate the halfway point between the neighboring multiples of the requested unit.');
  },'14'),
 thousandDiff:workshop(
  'Line up the decimal points. Append zeros if the numbers use different units. Regroup from the next column left exactly as in whole-number subtraction.',
  '6.2 − 1.875 = 6.200 − 1.875. In thousandths this is 6,200 − 1,875 = 4,325, or 4.325. Add 1.875 to check.',
  'Subtract 0.809 from 3.02 on a place-value chart. Label the trade that makes subtraction in the thousandths column possible.',
  i=>{const a=4000+i*120,b=713+i*19;return q('Find '+String(a/1000)+' − '+(b/1000).toFixed(3)+'.',(a-b)/1000,'Align the points and use zeros to show missing places.');
  },'115'),
 money:workshop(
  'Compare purchases using the same quantity and the same unit. Track the total cost, money handed over, and change on separate lines.',
  'Three small packs at $1.45 cost $4.35. A large pack holding the same amount costs $4.10. Buying it saves $0.25; change from $5 is $0.90.',
  'Find two ways to buy twelve pencils when packs of three cost $0.80 and packs of six cost $1.55. Which purchase saves money, and how much?',
  i=>{const price=85+3*i,count=2+i%5,save=4+i%18,total=price*count-save;return q(count+' small packs at '+dollars(price)+' each hold as much as one large pack at '+dollars(total)+'. '+(i%2?'How much do you save on the large pack, in dollars?':'How much change from $20 after buying the large pack, in dollars?'),((i%2?save:2000-total)/100).toFixed(2),'Find both costs first, then subtract the amounts named in the question.');
  },'120'),
 decimalProduct:workshop(
  'Estimate with nearby whole numbers first. Multiply in whole-number units, then name the product’s unit: hundredths times tenths gives thousandths.',
  '2.35 × 1.2 is near 2.4. Calculate 235 × 12 = 2,820. Two hundredths digits and one tenths digit give 2.820, or 2.82.',
  'Draw 1.2 by 0.8 on a tenths grid. Compare the shaded area with one square unit before counting hundredths.',
  i=>{const a=128+7*i,b=12+i%8;return q(i%2?'At '+dollars(a)+' per meter, a roll '+(b/10)+' meters long costs how many dollars before rounding?':'Estimate first, then find the exact product '+(a/100)+' × '+(b/10)+'.',(a*b/1000).toFixed(3),'Multiply whole-number digits; use the estimate to check your decimal point.');
  },'A11.67'),
 decimalDiv:workshop(
  'Use equal units in both quantities. Multiplying dividend and divisor by the same power of ten preserves the quotient. Estimate with a nearby easy divisor before you calculate.',
  '9.24 ÷ 0.42 is close to 9 ÷ 0.45 = 20. Rename both in hundredths: 924 ÷ 42 = 22. Check 0.42 × 22 = 9.24.',
  'Draw equal 0.4-meter segments along 2 meters. Explain why dividing by a number below one can give a larger numerical answer.',
  i=>{const d=12+i%37,v=6+i%15,n=v*d;return i%3===1?q('Estimate '+(n/100)+' ÷ '+(d/100)+' to the nearest five whole groups.',5*Math.round(v/5),'Try nearby multiples of five groups and compare the amounts those groups use.'):q('How many '+(d/100)+'-meter pieces fit in '+(n/100)+' meters?',v,'Rename both lengths in centimeters and divide.');
  },'A11.73'),
 decimalShift:workshop(
  'A tenth of a quantity is one of ten equal parts. Dividing by one tenth asks how many tenths fit. A hundredth changes place values by two places.',
  '24.6 × 0.1 = 2.46; 24.6 × 0.01 = 0.246. There are 246 tenths or 2,460 hundredths in 24.6, so dividing gives 246 or 2,460.',
  'Use one place chart for 18.4 × 0.01 and 18.4 ÷ 0.01. Point to where the original 8 appears in each answer.',
  i=>{const t=123+7*i,k=i%4,f=[10,100,10,100][k];return q((t/10)+' '+(k<2?'×':'÷')+' '+(1/f)+' = ?',k<2?t/(10*f):t*f/10,'For multiplication, take a smaller share. For division, count how many small units fit.');
  },'A11.59'),
 capacity:workshop(
  'Choose one unit before comparing or subtracting capacities. One gallon is four quarts, one quart is two pints, and each pint is two cups.',
  'A jug holds 1½ gallons = 6 quarts = 24 cups. After pouring five 2-cup servings, 24 − 10 = 14 cups remain.',
  'Draw a gallon as four quarts. Split each quart into pints and cups. Use the diagram to decide whether three pints will fit in a quart jar.',
  i=>{const g=1+i%4,c=3+i%7;return i%2?q('A jug holds '+g+' gallons plus 1 quart. Pour '+c+' cups out. How many cups remain?',16*g+4-c,'Convert both starting amounts to cups before subtracting.'):q('Combine '+g+' gallons with '+(2*c)+' pints. How many quarts altogether?',4*g+c,'One gallon is 4 quarts. Each 2 pints make 1 quart.');
  }),
 metric:workshop(
  'Choose a common metric unit, then do the operation the story asks for. Use 1,000 mL per liter, 100 cm per meter and 1,000 g per kilogram.',
  'Three 0.65 L bottles contain 1.95 L = 1,950 mL. A 2 L jug holds 2,000 mL, so 50 mL of space remains.',
  'Compare two 1.25-meter strips with one 240-centimeter strip. Convert before finding the difference.',
  i=>{const n=2+i%7,ml=125+25*(i%8),cm=125+i*5;return i%2?q('A jug begins with '+n+' liters. Pour '+ml+' mL into each of two cups. How many mL remain?',1000*n-2*ml,'Convert liters to mL; subtract the amount in both cups.'):q('Join '+n+' strips, each '+cm+' cm. How many meters long is the joined strip?',n*cm/100,'Multiply the number of strips by the length in centimeters, then divide by 100.');
  },'27'),
 triangles:workshop(
  'Classify each triangle twice: by its angles and by its sides. Acute triangles have three acute angles, right triangles one right angle, and obtuse triangles one obtuse angle. Equal angles face equal sides.',
  'A triangle with angles 40°, 40°, 100° is obtuse and isosceles. Its largest angle exceeds 90° and it has two matching angles. An equilateral triangle is also isosceles under the “at least two equal sides” definition.',
  'Draw and label a right isosceles triangle and an obtuse isosceles triangle. Which property is shared? Which property changes?',
  i=>{const k=i%4,a=18+i%20;const angles=[[a,a,180-2*a],[a,90-a,90],[55+i%4,60,65-i%4],[60,60,60]][k];const angle=['obtuse','right','acute','acute'][k],side=['isosceles','scalene','scalene','equilateral'][k];return i%3?q('Triangle angles: '+angles.join('°, ')+'°. Give its angle class: acute, right or obtuse.',angle,'Look at the largest angle.'):q('Triangle angles: '+angles.join('°, ')+'°. Give its most specific side class.',side,'Equal angles face equal sides. Compare all three angles.');
  },'140'),
 quads:workshop(
  'Sort figures by properties, and let one figure belong to several classes. A rectangle has four right angles; a rhombus has four equal sides. Both are parallelograms. In this book a trapezoid has at least one pair of parallel sides.',
  'A square belongs to rectangles and rhombi: it has both four right angles and four equal sides. A 3-by-5 rectangle is a parallelogram, but its four sides are not all equal.',
  'Draw a family tree of quadrilaterals. Place a square in both the rectangle and rhombus branches; add an example of a trapezoid with exactly one parallel pair.',
  i=>{const cases=[
   ['Which family requires four equal sides but need not have right angles?','rhombus'],
   ['A quadrilateral has exactly one pair of parallel sides. Name its family.','trapezoid'],
   ['True or false: every rectangle has two pairs of parallel sides.','true'],
   ['Give the most specific name for a rhombus with one right angle.','square'],
   ['True or false: every parallelogram has four right angles.','false'],
   ['Two pairs of opposite sides are parallel. No angles or lengths are given. Which family is guaranteed?','parallelogram'],
   ['True or false: a square can be classified as both a rhombus and a rectangle.','true'],
   ['What is the most specific name for a parallelogram with four right angles and unequal adjacent lengths?','rectangle']
  ];const [p,a]=cases[i%cases.length];return q(p,a,'Check what the given properties guarantee. A family can contain more specific families.');
  },'41'),
 solids:workshop(
  'A right prism has matching parallel polygon bases and rectangular sides. A right pyramid has one polygon base and triangular sides meeting at an apex. A cylinder has two circular bases, a cone has one circular base and an apex, and a sphere has no flat face.',
  'A triangular prism has two triangle bases and three rectangular side faces: five flat faces in all. A square pyramid also has five faces but only one base and an apex.',
  'Sort a ball, can, cone and two drawn solids by number and shape of bases. Give a clue that distinguishes a pyramid from a prism even if their face counts match.',
  i=>{const shapes=[
   ['Two circular bases and one curved side. Name the solid.',['cylinder','right circular cylinder']],
   ['One circular base and one apex. Name the solid.',['cone','right circular cone']],
   ['A curved surface with no base, flat face or apex. Name the solid.','sphere'],
   ['One square base and four triangle faces meeting at an apex. Name the solid.',['square pyramid','right square pyramid']],
   ['Two triangular bases and three rectangular sides. Name the solid.',['triangular prism','right triangular prism']],
   ['How many faces, including both bases, has a right pentagonal prism?',7],
   ['How many triangular side faces meet at the apex of a hexagonal pyramid?',6],
   ['Two matching hexagonal bases are joined by rectangular faces. Name the solid.',['hexagonal prism','right hexagonal prism']],
   ['How many circular bases does a right circular cylinder have?',2],
   ['How many flat faces does a sphere have?',0]
  ];const [p,a]=shapes[i%shapes.length];return q(p,a,'Count the bases, inspect their shape, and look for an apex or curved surface.');
  },'56'),
 tileArea:workshop(
  'For fractional side lengths, tile with smaller equal squares. A square with side 1/2 unit covers 1/4 square unit. Count the tiles and multiply by the area of one tile.',
  'A 2½-by-1½-foot rectangle has five half-foot tiles along one edge and three along the other. Its 15 tiles each cover ¼ square foot: area = 15/4 = 3¾ square feet.',
  'Draw a 1½-by-2¼ rectangle on quarter-unit graph paper. Count the six by nine little squares and explain why each covers 1/16 square unit.',
  i=>{const a=3+2*(i%7),b=3+2*(i%4);return i%3===1?q('A rectangle measures '+a+'/2 by '+b+'/2 feet. How many HALF-foot-by-half-foot tiles cover it?',a*b,'Count half-foot intervals along both edges, then multiply.'):q('Find the area of a '+a+'/2-by-'+b+'/2-foot rectangle in square feet.',ratio(a*b,4),'Multiply the edge lengths. Four half-foot tiles cover one square foot.');
  },'45'),
 decimalRect:workshop(
  'Perimeter is a trip around the boundary, in length units. Area measures the tiled surface, in square units. Fractional or decimal side lengths use the same formulas.',
  'For a 3.5 m by 1.2 m mat, perimeter is 2 × (3.5 + 1.2) = 9.4 meters. Area is 3.5 × 1.2 = 4.2 square meters.',
  'Sketch a mat 2¾ yards long and 1½ yards wide. Label all edges. Give the perimeter in yards and the area in square yards.',
  i=>{const a=24+i,b=12+i%7;return i%2?q('Find the area in square meters of a '+(a/10)+' m by '+(b/10)+' m mat.',a*b/100,'Multiply length by width.'):q('How many meters of edging enclose a '+(a/10)+' m by '+(b/10)+' m mat?',2*(a+b)/10,'Double the sum of the two side lengths.');
  },'48'),
 composite:workshop(
  'Split a stepped solid into rectangular prisms that do not overlap. Sketch each prism, label its three dimensions and add its cubic units. A gap contributes no volume.',
  'A 6-by-4-by-2 base holds 48 cubes. A 3-by-4-by-1 layer sits on part of the base and adds 12. Total = 60 cubic units. The top layer covers only half the base.',
  'Draw the 60-cube step from the example. Split it vertically instead. Show that two 3-by-4 sections of heights 3 and 2 give the same total.',
  i=>{const a=4+i%11,b=2+i%6,c=2+i%4,t=2+i%3;return q('A '+a+' by '+b+' by '+c+' inch base supports a separate 2 by '+b+' by '+t+' inch top block. Find their combined volume in cubic inches.',a*b*c+2*b*t,'Compute the bottom and top volumes separately, then add.');
  },'60'),
 missingEdge:workshop(
  'Write V = length × width × height. Count cubes in one layer. Dividing the total cubic units by the base area gives the unknown number of layers.',
  'A crate holds 96 cubic feet and its base is 4 feet by 6 feet. Write 4 × 6 × h = 96. One layer holds 24 cubes; 96 ÷ 24 = 4, so its height is 4 feet.',
  'Sketch the crate, label the unknown h and write the equation before solving. Change the base while keeping the same volume.',
  i=>{const a=3+i%8,b=2+i%7,h=2+i%6;return q('A '+a+'-by-'+b+'-foot base belongs to a box of volume '+a*b*h+' cubic feet. Write an equation with h on paper. What is h in feet?',h,'Divide the volume by the base area; check by multiplying all three edges.');
  },'60'),
 coordinate:workshop(
  'Label the origin (0,0), the horizontal x-axis and the vertical y-axis, with units. An ordered pair reports the horizontal quantity first. Scales can count by twos, fives or other equal steps.',
  'A chart uses weeks on x and height in inches on y. The point (3,8) means 8 inches in week 3. If each vertical interval is 2 inches, plot the point four intervals above the horizontal axis.',
  'Build a two-column table for weeks 1, 2, 3 and heights 2, 6, 8 inches. Plot the rows, label the axes and explain what one point tells a gardener.',
  i=>{const x=1+i%9,y=2*(2+i%7);if(i%3===0)return q('Horizontal axis: weeks. Vertical axis: inches. Where do you plot a height of '+y+' inches in week '+x+'? Write (x, y).','('+x+', '+y+')','Week is the x-coordinate and height is the y-coordinate.','pair');
   return i%3===1?q('A graph of weeks and height (inches) has a point ('+x+', '+y+'). What height does it report?',y,'Read the second coordinate and its axis label.'):q('One vertical grid interval stands for 2 inches. How many intervals above zero is ('+x+', '+y+')?',y/2,'Divide the y-value by the scale of one vertical interval.');
  },'98'),
 rules:workshop(
  'Look for equal changes in output when input increases by one. The change gives the multiplier in a linear rule. The output at input zero is the starting amount.',
  'For inputs 0, 1, 2, 3 and outputs 5, 8, 11, 14, the outputs grow by 3. Start with 5: the rule is 3 × n + 5. Input 4 gives 17.',
  'Make a two-column table for 2 × n + 3 using inputs 0 through 4. Cover the rule and explain how the table lets you recover it.',
  i=>{const m=2+i%7,b=1+i%6,x=4+i%9;if(i%3===0)return q('At inputs 0, 1, 2 the outputs are '+[b,b+m,b+2*m].join(', ')+'. For this constant-change rule, what multiplies n?',m,'Compare outputs when the input rises by one.');
   if(i%3===1)return q('The rule is '+m+' × n + '+b+'. Fill the table row for n = '+x+'.',m*x+b,'Multiply the input, then add the starting amount.');
   return q('At inputs 0, 1, 2 the outputs are '+[b,b+m,b+2*m].join(', ')+'. Write the rule in the form a × n + b.',m+' × n + '+b,'Use the change per step for a, and the output at zero for b.','rule');
  },'125'),
 paired:workshop(
  'Generate two patterns with the same input and pair their outputs. Compare corresponding terms. Plot the output of the first on the x-axis and the second on the y-axis.',
  'Starting at zero, add 2 to A and 6 to B each round. The pairs are (0,0), (2,6), (4,12), (6,18). B is always three times A.',
  'Make a two-column table of four output pairs from the example. Plot them and explain why reversing the values changes the graph.',
  i=>{const step=2+i%5,k=2+i%4,n=2+i%7,a=step*n;return i%2?q('Two patterns start at zero and add '+step+' and '+step*k+'. How many times as large is each nonzero second term as its partner?',k,'Compare the size of one step in each pattern.'):q('Start both at zero. Add '+step+' to A and '+step*k+' to B each round. Give (A,B) after '+n+' rounds.','('+a+', '+a*k+')','Multiply each step size by the number of rounds.','pair');
  },'33'),
 dotPlot:workshop(
  'Draw equally spaced marks and place one dot per measurement. A stack shows frequency. To add the measured amounts, multiply each mark’s value by its dot count before combining.',
  'Ribbon lengths in yards: ¼, ¼, ½, ¾, ¾. The stacks have 2, 1 and 2 dots. The total is 2 × ¼ + ½ + 2 × ¾ = 2½ yards; the difference between longest and shortest is ½ yard.',
  'Measure five paper strips to the nearest eighth inch or use 3/8, 1/2, 1/2, 5/8, 3/4. Make a line plot, then find the total and range.',
  i=>{const a=1+i%5,b=1+i%4,c=1+i%3,d=i%2?4:8;const which=i%3;return q('A line plot of lengths has '+a+' dots at 1/'+d+' yard, '+b+' at 2/'+d+', and '+c+' at 3/'+d+'. '+['What is the total length in yards?','How many pieces were measured?','How much longer in yards is the longest than the shortest?'][which],[ratio(a+2*b+3*c,d),a+b+c,ratio(2,d)][which],'Each dot represents one piece. Total length uses mark value times frequency.');
  }),
 unitShare:workshop(
  'Dividing a unit fraction by a whole number shares one small piece. Divide that piece into equal smaller pieces. The result must be smaller than the starting fraction when more than one person shares it.',
  'One third of a yard shared among four pupils is 1/12 yard each. Cut each third into four equal pieces: twelve fit in a yard. Check 4 × 1/12 = 1/3.',
  'Fold or draw one whole strip in fourths. Divide one fourth among three people. Mark one share relative to the original whole.',
  i=>{const d=2+i%9,n=2+i%6;return q('Share 1/'+d+' of a yard equally among '+n+' pupils. How many yards does each get?',ratio(1,d*n),'Divide just the given unit fraction into the required number of pieces.');
  }),
 unitGroups:workshop(
  'Dividing by a unit fraction counts portions. Count how many of the small portions fit in one whole, then count that many in every whole.',
  'Three cups poured in ¼-cup portions give 12 portions: four portions in each of three cups. Check 12 × ¼ cup = 3 cups.',
  'Draw three one-cup bars. Show the difference between 3 ÷ ¼ and ¼ ÷ 3, including what each answer counts.',
  i=>{const d=2+i%10,n=2+i%8;return q('There are '+n+' cups of oats. Each serving takes 1/'+d+' cup. How many servings?',n*d,'There are '+d+' of these portions in every full cup.');
  }),
 order:workshop(
  'Evaluate parentheses first. Multiply and divide from left to right, then add and subtract from left to right. Brackets in an expression also mark a group.',
  '24 ÷ 4 × 2 + 1½ = 6 × 2 + 1½ = 13½. With parentheses, 24 ÷ (4 × 2) + 1½ = 4½. The position of the grouping marks matters.',
  'Write and evaluate two expressions with 12, 3 and 2 that differ only in their parentheses. Explain the first operation in each.',
  i=>{const a=4+i%9,b=2+i%5,c=2+i%4;const k=i%4;return q('Evaluate '+[num(a*b)+' ÷ '+b+' × '+c+' + 0.5',a+' × ('+b+' + 1/2)',a+' + '+b+' × '+c,num(a*b*c)+' ÷ ['+b+' × '+c+']'][k]+'.',[a*c+.5,a*(b+.5),a+b*c,a][k],'Mark groups, then work left to right within each operation level.');
  },'11'),
 equality:workshop(
  'An equals sign claims the expressions on its two sides have the same value. Evaluate both sides separately to test the claim.',
  'Is 2.5 + (3 × 4) = 16 − 1.5? The left side is 14.5 and the right side is 14.5, so the claim is true.',
  'Write a true equation with multiplication on one side and addition on the other. Change one number to make it false and explain the change.',
  i=>{const a=3+i%8,b=2+i%6,k=i%2;return q('True or false? '+a+' × ('+b+' + 1) = '+a*b+' + '+(a+k)+'.',['true','false'][k],'Evaluate each side separately. Record both values on your paper.');
  },'121'),
 equation:workshop(
  'Name the unknown and write an equation before calculating. The unknown can be at the beginning, middle or end. Undo operations and substitute the answer to check both sides.',
  'We start with 85 sheets. After making packs of 6 we have 7 left. Write 85 − 6 × p = 7. Thus 6p = 78 and p = 13. Check: 85 − 78 = 7.',
  'Write an equation for an unknown starting number of cards: after giving four away and receiving seven, you have nineteen. Solve and check.',
  i=>{const n=3+i%20,b=2+i%9,c=1+i%8,k=i%3,loose=1+c%(b-1||1);return q([
   'After '+b+' sheets are removed from an unknown stack, '+n+' remain. Write a letter equation on paper and enter the starting count.',
   'You pack '+(b*n+loose)+' cards into groups of '+b+' and leave '+loose+' loose. Write an equation and enter the number of full packs.',
   'Solve the balance: x + '+b+' = '+n+' × '+c+'. Enter x.'
  ][k],[n+b,n,n*c-b][k],'Use the same value on both sides. Substitute your answer to check.');
  },'124')
};
workshops.unitBoth=workshop(
 'Identify what the quotient counts before choosing an operation: a share of one piece, or the number of small pieces that fit.',
 'Half a cup shared among three people gives 1/6 cup per person. Three cups divided into half-cup servings give 6 servings. The units distinguish the two answers.',
 'Draw both division stories and label each quotient with its unit. Use multiplication to check both.',
 i=>(i%2?workshops.unitShare:workshops.unitGroups).problems(i)
);
