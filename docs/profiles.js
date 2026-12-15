// Student profiles. The active student's work lives in the usual classroom records, so every
// page keeps working unchanged. Switching students sets the current work aside under a
// per-student record and brings the other student's work back.
import {profileRegistry, stashKey, isStudentKey, stashEntries} from './progress-files.js';
import {packJSON} from './compact.js';
import {asOwner} from './student-guard.js';

const fallback = {active: 's1', students: [{id: 's1', name: 'Alex'}]};
export function registry() {
  try {
    const r = JSON.parse(localStorage.getItem(profileRegistry));
    if (r && Array.isArray(r.students) && r.students.some(s => s.id === r.active)) return r;
  } catch { /* use the default */ }
  return structuredClone(fallback);
}
function save(r) { localStorage.setItem(profileRegistry, JSON.stringify(r)); }
export function students() { return registry().students; }
export function active() { const r = registry(); return r.students.find(s => s.id === r.active); }
// The name Mrs. Ellis uses. Story passages keep their own character, Alex.
export function studentName() { try { return active().name; } catch { return 'Alex'; } }
export function firstName() { return studentName().split(/\s+/)[0]; }

const cleanName = n => String(n || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
export function add(name) {
  name = cleanName(name);
  if (!name) throw Error('Type a name.');
  const r = registry();
  if (r.students.length >= 12) throw Error('This browser can hold up to 12 students.');
  if (r.students.some(s => s.name.toLowerCase() === name.toLowerCase())) throw Error('There is already a student with that name.');
  let n = 1; while (r.students.some(s => s.id === 's' + n)) n++;
  const st = {id: 's' + n, name};
  r.students.push(st); save(r);
  localStorage.setItem(stashKey(st.id), JSON.stringify({entries: {}}));
  return st;
}
export function rename(id, name) {
  name = cleanName(name);
  if (!name) throw Error('Type a name.');
  const r = registry(); const st = r.students.find(s => s.id === id);
  if (!st) throw Error('Student not found.');
  if (r.students.some(s => s.id !== id && s.name.toLowerCase() === name.toLowerCase())) throw Error('There is already a student with that name.');
  st.name = name; save(r);
}
function studentEntries() {
  const out = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (isStudentKey(k)) out[k] = localStorage.getItem(k); }
  return out;
}
export function switchTo(id) { return asOwner(() => switchNow(id)); }
function switchNow(id) {
  const r = registry();
  if (id === r.active) return;
  const target = r.students.find(s => s.id === id);
  if (!target) throw Error('Student not found.');
  const current = studentEntries();
  let incoming = {};
  try { incoming = stashEntries(JSON.parse(localStorage.getItem(stashKey(id)))) || {}; } catch { incoming = {}; }
  // Set the current student's work aside first, compressed; if storage is full, undo and stop.
  try { localStorage.setItem(stashKey(r.active), JSON.stringify({packed: packJSON(current)})); }
  catch { throw Error('This browser is out of storage space. Download a backup and remove an old student first.'); }
  try {
    for (const k of Object.keys(current)) localStorage.removeItem(k);
    for (const [k, v] of Object.entries(incoming)) if (isStudentKey(k)) localStorage.setItem(k, v);
    localStorage.removeItem(stashKey(id));
    r.active = id; save(r);
  } catch {
    for (const k of Object.keys(incoming)) localStorage.removeItem(k);
    for (const [k, v] of Object.entries(current)) localStorage.setItem(k, v);
    localStorage.removeItem(stashKey(r.active));
    throw Error('Could not switch students. Nothing was changed.');
  }
}
export function remove(id) {
  const r = registry();
  if (r.students.length < 2) throw Error('Keep at least one student.');
  if (id === r.active) throw Error('Switch to another student before removing this one.');
  r.students = r.students.filter(s => s.id !== id); save(r);
  localStorage.removeItem(stashKey(id));
}
