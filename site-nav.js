// Draws the same header on every page. <body data-area="student" data-tab="today|classroom|practice|reading">
// gets the four student tabs; data-area="grownups" gets the Grown-ups bar. Pages without data-area get nothing.
import {firstName} from './profiles.js';

const icon = {
  today: '<path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/>',
  classroom: '<rect x="3" y="5" width="18" height="11" rx="1"/><path d="M8 20h8"/><path d="M12 16v4"/>',
  practice: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
  reading: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'
};
const svg = (name, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon[name]}</svg>`;
export const tabs = [
  ['today', 'Today', 'desk.html'],
  ['classroom', 'Classroom', 'index.html?room=1'],
  ['practice', 'Practice', 'practice.html'],
  ['reading', 'Reading', 'reading.html']
];
export const grownupLinks = [
  ['parent', 'Overview', 'parent.html'],
  ['growth', 'Growth', 'growth.html'],
  ['benchmark', 'Benchmark', 'benchmark.html'],
  ['outcomes', 'Outcomes', 'outcomes.html'],
  ['lesson-book', 'Lesson book', 'lesson-book.html'],
  ['progress', 'Saved work', 'progress.html'],
  ['teach-record', 'Record lessons', 'teach-record.html'],
  ['getting-started', 'Getting started', 'getting-started.html']
];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
function name() { try { return firstName(); } catch { return 'Student'; } }

export function studentChip() {
  const n = name();
  return `<a class="mg-student" href="progress.html#students" aria-label="Student: ${esc(n)}. Switch student"><i aria-hidden="true">${esc(n.slice(0, 1).toUpperCase())}</i><span data-mg-name>${esc(n)}</span></a>`;
}
// Refresh the name after switching or restoring.
export function refreshName() {
  const n = name();
  for (const s of document.querySelectorAll('[data-mg-name]')) s.textContent = n;
  for (const a of document.querySelectorAll('.mg-student')) { a.setAttribute('aria-label', 'Student: ' + n + '. Switch student'); a.querySelector('i').textContent = n.slice(0, 1).toUpperCase(); }
}
export function draw(body = document.body) {
  const area = body.dataset.area;
  if (!area || body.querySelector('.mg-bar')) return;
  const header = document.createElement('header');
  if (area === 'grownups') {
    const here = body.dataset.page || location.pathname.split('/').pop().replace('.html', '');
    header.className = 'mg-bar grownups';
    header.innerHTML = `<div class="mg-bar-in"><a class="mg-brand" href="parent.html"><b>${svg('lock', 22)}</b>Grown-ups</a><span class="mg-spacer"></span>${studentChip()}<a class="mg-door" href="desk.html">Student view</a></div>` +
      `<nav class="mg-links" aria-label="Grown-ups">${grownupLinks.map(([k, label, href]) => `<a href="${href}"${k === here ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`;
  } else {
    const tab = body.dataset.tab;
    header.className = 'mg-bar';
    header.innerHTML = `<div class="mg-bar-in"><a class="mg-brand" href="desk.html"><b aria-hidden="true">M</b>Maple Grove</a>` +
      `<nav class="mg-tabs" aria-label="Student">${tabs.map(([k, label, href]) => `<a href="${href}"${k === tab ? ' aria-current="page"' : ''}>${svg(k)}<span>${label}</span></a>`).join('')}</nav>` +
      `<span class="mg-spacer"></span>${studentChip()}<a class="mg-door" href="parent.html">${svg('lock', 20)}<span>Grown-ups</span></a></div>`;
    body.classList.add('mg-has-tabs');
  }
  const skip = body.querySelector('.skip');
  if (skip) skip.after(header); else body.prepend(header);
}
draw();
