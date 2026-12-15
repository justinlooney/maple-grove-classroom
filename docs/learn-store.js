// Shared storage helpers for the practice room, reading corner, benchmark and parent dashboard.
// Every record lives under the classroom namespace so Saved work backs it up and restores it.
import {periods} from './day-schedule.js';
import './student-guard.js';

export const ns = 'maple-school-v1:';
// Records added for the learning tools. progress-files.js validates each one in backups.
export const toolKeys = ['practice', 'facts', 'spelling', 'reading', 'benchmark', 'home', 'ai'];

export function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(ns + key)) ?? fallback; } catch { return fallback; }
}
export function write(key, value) {
  try { localStorage.setItem(ns + key, JSON.stringify(value)); return true; } catch { return false; }
}

// Lesson periods in the school day (breaks and pack-up have no notebook).
export const lessonSlots = periods.map((p, i) => ({...p, slot: i})).filter(p => p.book);
export const subjectNames = {
  opening: 'Bible and morning', math: 'Arithmetic', reading: 'Reading', grammar: 'Grammar',
  composition: 'Composition', history: 'History', science: 'Science', special: 'Specials'
};

// The classroom saves most notebooks under a ":reader" key; day 1–2 morning pages and
// day 1 history/science were saved before that edition, so check both.
export function paperKey(day, slot) {
  const key = periods[slot].key;
  const revised = (day === 1 && ['history', 'science'].includes(key)) ||
    ['math', 'reading', 'grammar', 'composition', 'history', 'science', 'special'].includes(key) ||
    (day > 2 && key === 'opening');
  return 'paper:' + day + ':' + slot + (revised ? ':reader' : '');
}
export function readPaper(day, slot) {
  const current = read(paperKey(day, slot), null);
  if (current) return {paper: current, key: paperKey(day, slot)};
  const legacy = 'paper:' + day + ':' + slot;
  const old = read(legacy, null);
  return old ? {paper: old, key: legacy} : {paper: null, key: paperKey(day, slot)};
}

export function today() { return new Date().toISOString().slice(0, 10); }
export function daysBetween(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
export function addDays(date, n) { const d = new Date(Date.parse(date)); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }

// Small DOM helpers shared by the tool pages.
export function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text !== undefined && text !== null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
export function button(label, fn, cls) {
  const b = el('button', label, cls); b.type = 'button'; b.onclick = fn; return b;
}
export function shuffle(list, seed = Math.random()) {
  const a = [...list]; let s = Math.floor(seed * 2147483646) + 1;
  for (let i = a.length - 1; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function speak(text) {
  try {
    if (!('speechSynthesis' in window)) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.rate = .85; speechSynthesis.speak(u); return true;
  } catch { return false; }
}

// Accessible tabs: arrow keys move between tabs; the hash remembers the open tab.
export function tabs(onShow) {
  const list = [...document.querySelectorAll('[role=tab]')];
  const show = (tab, focus) => {
    for (const t of list) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    }
    if (focus) tab.focus();
    const id = tab.getAttribute('aria-controls');
    history.replaceState(null, '', '#' + id);
    onShow?.(id);
  };
  list.forEach((t, i) => {
    t.onclick = () => show(t);
    t.onkeydown = e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); show(list[(i + d + list.length) % list.length], true); }
    };
  });
  const start = list.find(t => '#' + t.getAttribute('aria-controls') === location.hash) || list[0];
  show(start);
  // Links such as "practice.html#spelling" from the same page switch tabs too.
  addEventListener('hashchange', () => { const t = list.find(x => '#' + x.getAttribute('aria-controls') === location.hash); if (t && t.getAttribute('aria-selected') !== 'true') show(t); });
  return id => show(list.find(t => t.getAttribute('aria-controls') === id));
}
