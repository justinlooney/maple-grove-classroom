import {refreshName} from './site-nav.js';
// Student list and switcher, shared by Saved work and For parents, plus the header badge.
import {students, active, add, rename, remove, switchTo} from './profiles.js';

const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
const btn = (label, fn, cls) => { const b = el('button', label, cls); b.type = 'button'; b.onclick = fn; return b; };

// Shows whose work is open, in the page header.
export function badge(refresh = false) {
  // Pages with the shared header show the student in its chip; keep that name current.
  if (document.querySelector('.mg-student')) { refreshName(); return; }
  const nav = document.querySelector('header nav');
  if (!nav) return;
  const old = nav.querySelector('.student-badge');
  if (old && !refresh) return;
  old?.remove();
  const a = el('a', 'Student: ' + active().name, 'student-badge');
  a.href = 'progress.html#students';
  a.title = 'Switch or add a student';
  nav.append(a);
}

// manage = true adds rename and remove (used behind the parent PIN).
export function studentPanel(host, {manage = false, onChange, note = ''} = {}) {
  host.replaceChildren();
  const msg = el('p', note, 'feedback'); msg.setAttribute('role', 'status');
  const done = text => { onChange?.(); studentPanel(host, {manage, onChange, note: text}); badge(true); };
  const cur = active();
  const list = el('ul', null, 'student-list');
  for (const s of students()) {
    const li = el('li');
    li.append(el('strong', s.name), document.createTextNode(s.id === cur.id ? ' · open now' : ''));
    const row = el('span', null, 'student-actions');
    if (s.id !== cur.id) row.append(btn('Switch to ' + s.name, () => {
      try { switchTo(s.id); done('Switched to ' + s.name + '. Their work is open now.'); }
      catch (e) { msg.textContent = e.message; }
    }, 'small'));
    if (manage) {
      row.append(btn('Rename', () => {
        const name = prompt('New name for ' + s.name, s.name);
        if (name == null) return;
        try { rename(s.id, name); done('Renamed.'); } catch (e) { msg.textContent = e.message; }
      }, 'small secondary'));
      if (s.id !== cur.id) row.append(btn('Remove', () => {
        if (!confirm('Remove ' + s.name + ' and all of their saved work from this browser? Download a backup first if you might need it. This cannot be undone.')) return;
        try { remove(s.id); done(s.name + ' removed.'); } catch (e) { msg.textContent = e.message; }
      }, 'small secondary'));
    }
    li.append(row); list.append(li);
  }
  host.append(list);
  const form = el('form', null, 'row');
  const label = el('label', 'New student’s first name '); const input = el('input'); input.id = 'newStudent' + (manage ? 'M' : ''); input.maxLength = 30; input.autocomplete = 'off';
  label.htmlFor = input.id; form.append(label, input, el('button', 'Add student'));
  form.onsubmit = e => {
    e.preventDefault();
    try { const st = add(input.value); done(st.name + ' added. Choose “Switch to ' + st.name + '” to start their work.'); }
    catch (err) { msg.textContent = err.message; }
  };
  host.append(form, msg, el('p', 'Each student has their own school day, notebooks, practice and reading. Everyone shares this browser’s parent PIN and helper settings. A backup includes every student.', 'muted'));
}
