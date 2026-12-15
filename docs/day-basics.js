// The light parts of the school day: the period list, labels and the answer checker.
// Pages that do not build lessons import this instead of day-schedule.js, which loads the whole year.
export const periods=[
 ['opening','Bible and morning meeting',15,'Morning notebook'],
 ['math','Arithmetic',50,'Arithmetic'],
 ['reading','Reading',45,'Fifth Grade Reader'],
 ['recess','Morning recess',15,''],
 ['grammar','Grammar',25,'English Grammar'],
 ['composition','Composition',35,'Composition Notebook'],
 ['history','History',40,'History & Geography'],
 ['lunch','Lunch and recess',35,''],
 ['science','Science',40,'Elementary Science'],
 ['special','Specials',30,'Activity Book'],
 ['closing','Pack up',15,'']
].map(([key,label,length,book],i,all)=>({key,label,length,book,start:495+all.slice(0,i).reduce((n,p)=>n+p[2],0)}));
export function clock(min){
 const m=Math.floor(min);return ((Math.floor(m/60)+11)%12+1)+':'+String(m%60).padStart(2,'0');
}
export function dayLabel(d){
 return ['Monday','Tuesday','Wednesday','Thursday','Friday'][(d-1)%5]+' · Week '+Math.ceil(d/5);
}
const clean=value=>String(value).trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[−–]/g,'-').replace(/(?<=\d),(?=\d{3}\b)/g,'').replace(/\s+/g,' ');
function numeric(s){
 const m=/^(-?)(?:(\d+) )?(\d+)\s*\/\s*(\d+)$/.exec(s);
 if(m&&+m[4])return (m[1]?-1:1)*(Number(m[2]||0)+Number(m[3])/Number(m[4]));
 if(/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))return Number(s);
 return NaN;
}
// Forgive how a child writes a math answer without changing its value:
// a closing period, a.m./p.m. spelled any way, or a unit after a number.
const UNIT=/\s*(?:(?:square|sq\.?|cubic|cu\.?)\s+)?(?:feet|foot|ft|inches|inch|in|yards?|yds?|miles?|mi|meters?|metres?|m|centimeters?|cm|millimeters?|mm|kilometers?|km|liters?|litres?|l|milliliters?|ml|grams?|g|kilograms?|kg|pounds?|lbs?|ounces?|oz|cups?|pints?|pts?|quarts?|qts?|gallons?|gal|minutes?|mins?|seconds?|secs?|hours?|hrs?|degrees?|dollars?|units?)\.?$/i;
export function tidyMath(s){
 let t=String(s).trim().replace(/,$/,'').trim();
 t=t.replace(/\s*([ap])\.?\s*m\.?$/i,(_,x)=>' '+x.toLowerCase()+'.m.');
 if(/[a-z]\.$/i.test(t)&&!/[ap]\.m\.$/i.test(t))t=t.slice(0,-1);
 const unitless=t.replace(UNIT,'').replace(/\s*[°%]$/,'');
 if(unitless!==t&&/\d$/.test(unitless))t=unitless;
 return t;
}
export function matches(input,expected,subject='math',form){
 if(subject==='math'){
  const raw=tidyMath(input);
  input=raw;
  expected=[].concat(expected).map(tidyMath);
  const coordinate=s=>{
   let pair=s.trim();
   if(pair.startsWith('(')&&pair.endsWith(')'))pair=pair.slice(1,-1);
   return /^\s*(\d+)\s*,\s*(\d+)\s*$/.exec(pair);
  };
  if(form==='pair'||[].concat(expected).some(a=>String(a).startsWith('(')&&coordinate(String(a)))){
   const a=coordinate(raw);
   return !!a&&[].concat(expected).some(k=>{const b=coordinate(String(k));return b&&+a[1]===+b[1]&&+a[2]===+b[2]});
  }
  if(form==='decimal'&&!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw))return false;
  if(form==='namedFraction')return raw.replace(/\s/g,'')===String(expected).replace(/\s/g,'');
  if(form==='mixed'&&!/^\d+\s+\d+\s*\/\s*[1-9]\d*$/.test(raw))return false;
  if(form==='reduced'&&!/^(?:\d+\s+)?\d+(?:\s*\/\s*[1-9]\d*)?$/.test(raw))return false;
  if(form==='fraction'&&!/^\d+\s*\/\s*[1-9]\d*$/.test(raw))return false;
  if(form==='rule'){
   const rule=s=>String(s).toLowerCase().replace(/\s/g,'').replace(/[×*·]/g,'');
   return rule(raw)===rule(expected);
  }
  if(/^\$\s*\d/.test(raw))input=raw.slice(1).trim();
  if((form==='reduced'||form==='mixed')&&raw.includes('/')){
   const f=/(\d+)\s*\/\s*(\d+)$/.exec(raw);
   if(!f||+f[2]===0||(form==='mixed'&&+f[1]>=+f[2]))return false;
   let a=+f[1],b=+f[2];while(b){[a,b]=[b,a%b]}
   if(a!==1)return false;
  }
 }
 // A final comma is incidental punctuation on a math answer.
 const v=clean(subject==='math'?String(input).trimEnd().replace(/,$/,''):input);
 if(!v)return false;
 return [].concat(expected).some(a=>{
  const k=clean(a);
  if(subject==='grammar')return String(input).trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ')===String(a).trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
  if(v===k)return true;
  if(subject!=='math')return false;
  const compact=x=>x.replace(/(?<=\d),(?=\d)/g,'').replace(/\s*([+=×÷/:;°%-])\s*/g,'$1');
  if(compact(v)===compact(k))return true;
  return Math.abs(numeric(v)-numeric(k))<1e-8;
 });
}
