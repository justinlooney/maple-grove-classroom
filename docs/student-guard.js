// Keeps each open page tied to the student it was opened for.
// Student records live in shared browser storage, so if another tab switches students, a page
// that is still open would otherwise save its work into the new student's records. Every page
// that can save work imports this module. Once installed, a write to a student record from a page
// whose student is no longer active is refused, and the page shows a banner asking for a reload.
import {profileRegistry, isStudentKey} from './progress-files.js';

// Every switch or restore writes a new token here, so a page can tell that the records changed
// under it even when the new active student has the same id (a restored backup reuses s1).
const tokenKey = 'maple-profile-change';
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const activeId = () => {
  try { return JSON.parse(read(profileRegistry))?.active || 's1'; } catch { return 's1'; }
};
const stamp = () => activeId() + '|' + (read(tokenKey) || '');
const state = globalThis.__mapleGuard ||= {owner: null, bypass: 0, installed: false, stale: false};

function banner() {
  if (typeof document === 'undefined' || document.getElementById('studentChanged')) return;
  const box = document.createElement('div');
  box.id = 'studentChanged'; box.setAttribute('role', 'alert');
  box.style.cssText = 'position:fixed;inset:auto 12px 12px 12px;z-index:2147483647;background:#7a2f12;color:#fff;padding:14px 16px;border-radius:10px;font:16px/1.45 system-ui,sans-serif;box-shadow:0 8px 30px #0006;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between';
  const msg = document.createElement('span');
  let name = 'another student';
  try { const r = JSON.parse(read(profileRegistry)); name = r.students.find(s => s.id === r.active)?.name || name; } catch { /* keep default */ }
  msg.textContent = 'The student records changed in another tab or window (' + name + ' is now active). Nothing more is saved on this page until you reload it.';
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Reload as ' + name;
  b.style.cssText = 'min-height:44px;padding:8px 16px;border-radius:6px;border:0;background:#fff;color:#7a2f12;font:600 16px system-ui;cursor:pointer';
  b.onclick = () => location.reload();
  box.append(msg, b);
  (document.body || document.documentElement).append(box);
  b.focus();
}
export function isStale() { return state.installed && stamp() !== state.owner; }

export function install() {
  if (state.installed) return;
  // When the browser blocks storage, even looking at localStorage throws. Nothing can be saved
  // then, so there is nothing to guard; leave the page to show its own saving-unavailable notice.
  let store;
  try { store = globalThis.localStorage; if (!store || typeof Storage === 'undefined') return; } catch { return; }
  state.installed = true; state.owner = stamp();
  const set = Storage.prototype.setItem, remove = Storage.prototype.removeItem;
  const check = (target, key) => {
    if (target !== store || state.bypass || !isStudentKey(key) || stamp() === state.owner) return;
    state.stale = true; banner();
    throw new DOMException('The student records changed in another tab.', 'InvalidStateError');
  };
  Storage.prototype.setItem = function (key, value) { check(this, String(key)); return set.call(this, key, value); };
  Storage.prototype.removeItem = function (key) { check(this, String(key)); return remove.call(this, key); };
  addEventListener('storage', e => { if ((e.key === profileRegistry || e.key === tokenKey || e.key === null) && stamp() !== state.owner) { state.stale = true; banner(); } });
}
// Switching students and restoring a backup change the active student on purpose.
// They run inside asOwner, and the page then belongs to the new active student.
export function asOwner(fn) {
  // Invalidate existing tabs before changing any records. A failed token write
  // aborts the operation while the current student's work is still intact.
  localStorage.setItem(tokenKey, Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
  state.bypass++;
  try { return fn(); } finally {
    state.bypass--; state.owner = stamp();
  }
}
install();
