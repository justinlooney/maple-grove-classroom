import {learningCheck} from './learning-checks.js';
import {placeValueCheck} from './place-value-check.js';
import {extendLesson} from './workshop-course.js';
import {arithmetic} from './day-arithmetic.js';
import {bookPage,mathReading} from './math-readers.js';
import {mathPlan} from './math-plan.js';
import {workshops} from './math-workshops.js';

// These are earlier taught days. Each checkpoint deliberately samples several different strands.
const reviews = {
  41:[3,4,14,15], 45:[10,14,19,24,27,29,30,35,38,40],
  86:[51,54,60,62,68,72], 90:[28,35,50,59,68,73,75,77,80,85],
  135:[92,95,97,101,105,110,114,119,123,127,129,130],
  176:[10,15,24,27,29,30,77,78,79,80],
  177:[48,53,59,64,68,73,74,75,156,157],
  178:[83,84,85,94,95,97,100,105,110,115],
  179:[119,123,125,128,137,139,140,143,148,149,164,165],
  180:[24,27,48,68,74,75,78,84,97,105,123,128,139,143,149,154,158,164,165]
};
const exitTasks = {
 translate:['Write an expression for five times the sum of 8 and 3. Then describe 5 × 8 + 3 in words.','5 × (8 + 3). The second expression means multiply five by eight, then add three.'],
 equation:['A club buys 4 equally priced folders, pays $2 more for paper and spends $26. Write and solve a letter equation.','4 × f + 2 = 26. Subtract 2, then divide 24 by 4. Each folder costs $6.'],
 rules:['Use n for the input in a table. At 0, 1, 2, 3 the outputs are 7, 11, 15, 19. Write the rule and test it on input 5.','4 × n + 7. At 5 the result is 27. Four is the change per step and seven is the starting value.'],
 solids:['Two solids each have five faces. Describe a triangular prism and a square pyramid so a classmate can tell them apart.','A triangular prism has two triangular bases and three rectangles. A square pyramid has one square base and four triangles meeting at an apex.'],
 quads:['Explain why every square is a rectangle. Give one example showing that a rectangle need not be a square.','A square has four right angles. A 3-by-5 rectangle also has four right angles, but its sides are not all equal.'],
 triangles:['Can a triangle be both obtuse and isosceles? Give an example and explain both names.','Yes. Angles of 40°, 40°, and 100° give two equal sides opposite the equal angles and one obtuse angle.'],
 tileArea:['A mat is 1½ by 2½ feet. Explain its area using half-foot square tiles. Include the area unit.','Three by five makes 15 little tiles. Each is 1/4 square foot, so the area is 3¾ square feet.'],
 missingEdge:['A 5-by-4-foot base supports 80 cubic feet of boxes. Write and solve an equation for the missing height. Include units.','5 × 4 × h = 80. Since one layer holds 20 cubic feet, h = 4 feet.'],
 decimalRect:['For a 1.5-by-2.5-meter rectangle, give the perimeter and area with the correct units.','Twice (1.5 + 2.5) gives 8 meters of perimeter. Multiplying gives 3.75 square meters of area.'],
 scaling:['Without multiplying, compare 17 × 6/7 and 17 × 8/7 with 17. Explain both predictions.','Six sevenths takes less than one copy so the product is smaller. Eight sevenths takes more than one copy so the product is larger.'],
 decimalForms:['Write 5.072 in words and in expanded form.','Five and seventy-two thousandths; 5 + 0.07 + 0.002.'],
 decimalParts:['Draw or describe two place-value models for 3.16. Explain one trade.','Three ones, one tenth and six hundredths equals three ones and sixteen hundredths, because a tenth contains ten hundredths.'],
 lineGraph:['Record four measurements with their times, or use 1, 1.5, 1.25, 2 inches at hours 0–3. Make a line graph on paper. Describe one interval using numbers and units.','Label time horizontally and inches vertically. For the sample, the height fell from 1.5 to 1.25 inches between hours 1 and 2, a drop of 0.25 inch.'],
 dotPlot:['Draw a line plot for 1/4, 1/2, 1/2 and 3/4 yard. Describe the stacks and find the total length.','One dot at 1/4, two at 1/2, one at 3/4. Their lengths total 2 yards.'],
 paired:['Start both patterns at zero. Add 3 to A and 6 to B each turn. Plot the first four pairs, including the origin. Explain the relationship.','(0,0), (3,6), (6,12), (9,18). B increases twice as fast; its output is double A at every step.'],
 coordinate:['Plot (2,6) on a graph with weeks on x and inches on y. Explain why (6,2) would tell a different story.','(2,6) reports six inches in week two. Reversing the order would report two inches in week six.'],
 unitBoth:['Use a diagram or words to explain the difference between 4 ÷ 1/3 and 1/3 ÷ 4. Include units in a story.','Four yards contain twelve one-third-yard pieces. A third of a yard shared four ways gives each person 1/12 yard.'],
 equality:['Is 18 ÷ 3 × 2 = 18 ÷ (3 × 2)? Show the value of each side.','False. The left side is 6 × 2 = 12; the right side is 18 ÷ 6 = 3.']
};
function dayInfo(day) {
  const week=Math.ceil(day/5), weekday=(day-1)%5;
  const [title,skill]=mathPlan[week-1][weekday];
  return {week,weekday,title,skill};
}
const answerText = item => [].concat(item.answer)[0];
function requestedForm(item) {
  if(item.form||item.answer===undefined)return item;
  if(/as a mixed number/i.test(item.q))return {...item,form:'mixed'};
  if(/as an improper fraction with denominator|as shaded parts over all parts/i.test(item.q))return {...item,form:'namedFraction'};
  if(/as a decimal/i.test(item.q))return {...item,form:'decimal'};
  if(/lowest terms|simplified fraction/i.test(item.q)){
    return {...item,form:'reduced'};
  }
  return item;
}
function core(day) {
  const {week,weekday,title,skill}=dayInfo(day);
  if (skill && skill!=='review') {
    const w=workshops[skill];
    const offset=(day%7)*3;
    return {title,skill,method:w.method,example:w.example,activity:w.activity,
      together:w.problems(offset+23),problem:i=>w.problems(i+offset),
      supplement:w.pages ? bookPage(w.pages) : null};
  }
  if (skill==='review') {
    const days=reviews[day], topics=days.map(core);
    return {title,skill,method:'Read each question and choose the operation, model and unit before calculating. Check at least one result with a second method.',
      example:topics[0].example, activity:'Label each notebook problem with the skill you used. Rework one uncertain answer on graph paper or with a place-value model.',
      together:topics[0].problem(17),problem:i=>topics[i%topics.length].problem((i+Math.floor(i/topics.length)+day)%20)};
  }
  const l=arithmetic(week,weekday), r=mathReading(week,weekday,l);
  return {title,method:l.items[0].hint,example:l.example,together:l.together,activity:r.steps[0][1],
    supplement:r.related ? null : {book:r.book,page:r.pages,pdf:r.pdf},problem:i=>l.items[i%l.items.length]};
}
function chooseItems(day,lesson) {
  const items=[], used=new Set();
  function take(item) {
    if(used.has(item.q))return;
    used.add(item.q);items.push(requestedForm(item));
  }
  // Keep different questions when a classification task has a small, finite answer bank.
  const target=lesson.skill==='review'?19:15;
  for(let i=0;items.length<target&&i<48;i++)take(lesson.problem(i));
  const earlier=[1,5,13,28,44].map(gap=>Math.max(1,day-gap));
  for(let i=0;items.length<19&&i<100;i++) {
    const prior=core(earlier[i%earlier.length]);
    take(prior.problem((i*7+day)%20));
  }
  const first=items[0];
  const [question,model]=exitTasks[lesson.skill]||[
    'Explain your solution to problem 1. Show a calculation, drawing or check that another pupil could follow.',
    first.hint+' The result for problem 1 is '+answerText(first)+'. A valid check must agree.'];
  items.push({q:question,rubric:'Show your reasoning and include the requested labels or units. Compare your response with the example after checking.',model});
  return items;
}
function baseLesson(day) {
  if(!Number.isInteger(day)||day<1||day>180)throw new RangeError('Choose a day from 1 to 180.');
  const lesson=core(day), items=chooseItems(day,lesson), page=String(day);
  const ref=lesson.supplement;
  const steps=[['Work on paper',lesson.activity],['Check your work','Work the numbered problems in your notebook. For the last one, explain your method and check the example before handing it in.']];
  const reader={book:'Maple Grove Fifth-Grade Arithmetic',chapter:lesson.title,pages:page,
    pdf:'math-book.html?day='+day,focus:ref?'Optional Bridges practice · p. '+ref.page:null,focusUrl:ref?.pdf,
    activity:'At the arithmetic table',plan:'5 min warm-up · 10 min example · 10 min guided work · 20 min notebook · 5 min exit check',steps};
  return {title:lesson.title,intro:'Open your arithmetic book to page '+day+'. '+lesson.method,board:lesson.title,
    example:lesson.example,together:requestedForm(lesson.together),items,reader,steps,activity:reader.activity,skill:lesson.skill};
}

// Generated problems drop numbers into sentences; read them aloud for a/an
// ("an 8-part strip", "an 11 by 7 base") and keep a.m./p.m. from doubling a period.
export function tidyText(s){
 return s.replace(/\b([Aa]) (?=8|1[18](?!\d))/g,'$1n ').replace(/([ap]\.m\.)\./g,'$1');
}
function tidy(v){
 if(typeof v==='string')return tidyText(v);
 if(Array.isArray(v))return v.map(tidy);
 if(v&&Object.getPrototypeOf(v)===Object.prototype){const o={};for(const k in v)o[k]=k==='answer'?v[k]:tidy(v[k]);return o}
 return v;
}
export function mathCourse(day,earlier=false){
 return tidy(buildMathCourse(day,earlier));
}
function buildMathCourse(day,earlier){
 if(day===2&&!earlier)return placeValueCheck();
 const lesson=extendLesson(baseLesson(day),'math',day);
 const check=learningCheck(day,'math');
 if(check){
  lesson.steps=[...lesson.steps,[check.title,check.record+' Work independently before checking the example.']];
  lesson.items=[...lesson.items,{q:check.title+' · '+check.record+' '+check.task,model:check.model,rubric:'Calculate independently and explain your check.'}];
  lesson.supplementalCount=(lesson.supplementalCount||0)+1;
 }
 if(day===2){
  lesson.title='Compose whole numbers';lesson.board=lesson.title;
  lesson.reader={...lesson.reader,chapter:lesson.title,pdf:'math-book.html?day=2&edition=original'};
 }
 return lesson;
}

// A practice problem for a taught skill. Index i walks through fresh variants for workshop
// skills and through the day's problem set otherwise. Returns null for model-answer items.
export function mathPractice(day,i){
 if(!Number.isInteger(day)||day<1||day>180)return null;
 const item=tidy(requestedForm(core(day).problem(Math.abs(i|0))));
 return item&&item.answer!==undefined?item:null;
}
export function mathSkillTitle(day){return dayInfo(day).title}
