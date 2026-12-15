import { read, readPaper, lessonSlots, subjectNames, today, daysBetween } from './learn-store.js';
import { mathPlan } from './math-plan.js';
import { dayLabel } from './day-schedule.js';

const content = document.getElementById('content');

function gather() {
  const place = read('place', null);
  const current = place?.day || 1;
  const papers = [];
  for (let day = 1; day <= 180; day++) {
    for (const p of lessonSlots) {
      const { paper } = readPaper(day, p.slot);
      if (paper?.done) papers.push({ day, subject: p.key, paper });
    }
  }
  return { current, papers };
}

function render() {
  const { current, papers } = gather();
  const filed = papers.length;
  let auto = 0, first = 0;
  for (const e of papers) {
    const items = e.paper.answers ? Object.keys(e.paper.answers).length : 0;
    // Rough first-try estimate from missed flags if present
    const missed = Object.values(e.paper.missed || {}).reduce((a, b) => a + b, 0);
    auto += items;
    first += Math.max(0, items - missed);
  }
  const pct = auto ? Math.round(100 * first / auto) : null;

  const practice = read('practice', {});
  const plog = practice.log || [];
  const weekPr = plog.filter(r => daysBetween(r.date, today()) < 7);
  const prRight = weekPr.reduce((a, r) => a + (r.right || 0), 0);
  const prTotal = weekPr.reduce((a, r) => a + (r.total || 0), 0);

  const facts = (read('facts', {}).rounds || []).at(-1);
  const reading = read('reading', {});
  const mins = (reading.log || []).filter(r => daysBetween(r.date, today()) < 7).reduce((a, r) => a + (+r.minutes || 0), 0);

  let html = `
    <div class="grid">
      <div class="stat"><strong>${current}</strong>School day<br><small>${dayLabel(current)}</small></div>
      <div class="stat"><strong>${filed}</strong>Assignments filed</div>
      <div class="stat"><strong>${pct !== null ? pct + '%' : '—'}</strong>Right on first try</div>
      <div class="stat"><strong>${prTotal ? prRight + '/' + prTotal : '—'}</strong>Practice this week</div>
      <div class="stat"><strong>${mins}</strong>Reading minutes this week</div>
      <div class="stat"><strong>${facts ? facts.correct : '—'}</strong>Last math facts round</div>
    </div>
    <h2>By subject</h2>
    <div class="table-wrap"><table><thead><tr><th>Subject</th><th>Filed</th><th>Latest day</th></tr></thead><tbody>
  `;

  for (const s of lessonSlots) {
    const mine = papers.filter(e => e.subject === s.key);
    const latest = mine.length ? Math.max(...mine.map(e => e.day)) : null;
    html += `<tr><td>${subjectNames[s.key] || s.key}</td><td>${mine.length}</td><td>${latest ? 'Day ' + latest : '—'}</td></tr>`;
  }
  html += `</tbody></table></div>`;

  const missed = {};
  for (const e of papers.filter(e => e.subject === 'math')) {
    const n = Object.values(e.paper.missed || {}).reduce((a, b) => a + b, 0);
    if (n) missed[e.day] = (missed[e.day] || 0) + n;
  }
  const top = Object.entries(missed).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (top.length) {
    html += `<h2>Math skills to review</h2><ul>`;
    for (const [day, n] of top) {
      const title = mathPlan[Math.ceil(+day / 5) - 1]?.[(+day - 1) % 5]?.[0] || 'Day ' + day;
      html += `<li>Day ${day}: ${title} · ${n} missed</li>`;
    }
    html += `</ul>`;
  }

  html += `<p style="margin-top:2rem;color:#555"><small>Generated on this device · Maple Grove fifth-grade classroom</small></p>`;
  content.innerHTML = html;
}

render();
