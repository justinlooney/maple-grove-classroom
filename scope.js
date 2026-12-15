import { mathPlan } from './math-plan.js';

const quarters = [
  { id: 'q1', start: 0, end: 9 },
  { id: 'q2', start: 9, end: 18 },
  { id: 'q3', start: 18, end: 27 },
  { id: 'q4', start: 27, end: 36 }
];

function render() {
  for (const q of quarters) {
    const container = document.getElementById(q.id);
    if (!container) continue;
    for (let i = q.start; i < q.end; i++) {
      const week = mathPlan[i];
      if (!week) continue;
      const div = document.createElement('div');
      div.className = 'week';
      const h = document.createElement('h3');
      h.textContent = `Week ${i + 1}`;
      const topics = document.createElement('div');
      topics.className = 'topics';
      topics.textContent = week.map(day => day[0]).join(' · ');
      div.append(h, topics);
      container.append(div);
    }
  }
}

render();
