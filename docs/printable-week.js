import { mathPlan } from './math-plan.js';

const weekSelect = document.getElementById('weekSelect');
const output = document.getElementById('output');

for (let i = 0; i < mathPlan.length; i++) {
  const opt = document.createElement('option');
  opt.value = i;
  opt.textContent = `Week ${i + 1}`;
  weekSelect.append(opt);
}

function render(weekIndex) {
  const week = mathPlan[weekIndex] || [];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  let html = `<div class="week-header"><h1>Maple Grove · Week ${weekIndex + 1}</h1><p>Printable checklist for parents and students. Check off as you go. Full lessons are in the Lesson book.</p></div>`;

  days.forEach((dayName, i) => {
    const topics = week[i] || [];
    const mainTopic = topics[0] || 'Lesson';
    html += `<div class="day"><h3>${dayName} · ${mainTopic}</h3><ul class="checklist">`;
    html += `<li>Arithmetic: ${mainTopic}</li>`;
    html += `<li>Literature / Reader</li>`;
    html += `<li>Grammar or Composition</li>`;
    html += `<li>History & Geography or Science</li>`;
    html += `<li>Specials (art, music, PE, etc.)</li>`;
    html += `<li>Friday check or weekly project (if applicable)</li>`;
    html += `</ul></div>`;
  });

  html += `<div class="notes"><h3>Notes &amp; observations</h3><p style="min-height:4rem;border-bottom:1px solid #ccc"></p><p style="min-height:4rem;border-bottom:1px solid #ccc"></p></div>`;
  output.innerHTML = html;
}

weekSelect.addEventListener('change', () => render(Number(weekSelect.value)));
render(0);
