import {outcomeDays} from './outcome-periods.js';
export function linkOutcomes(parent,period,day) {
 if (!outcomeDays[period]?.includes(day)) return;
 const a=document.createElement('a');
 a.href='outcomes.html?period='+encodeURIComponent(period)+'&day='+day;
 a.textContent='Learning outcomes and activities';
 parent.append(a);
}
