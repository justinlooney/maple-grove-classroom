// Keeps each open page tied to the student it was opened for.
// Student records live in shared browser storage, so if another tab switches students, a page
// that is still open would otherwise save its work into the new student's records. Every page
// that can save work imports this module. Once installed, a write to a student record from a page
// whose student is no longer active is refused, and the page shows a banner asking for a reload.
import {profileRegistry, isStudentKey} from './progress-files.js';

const activeId = () => {
  try { return JSON.parse(localStorage.getItem(profileRegistry))?.active || 's1'; } catch { return 's1'; }
};
const state = globalThis.__mapleGuard ||= {owner: null, bypass: 0, installed: false, stale: false};

function banner() {
  if (typeof document === 'undefined' || document.getElementById('studentChanged')) return;
  const box = document.createElement('div');
  box.id = 'studentChanged'; box.setAttribute('role', 'alert');
  box.style.cssText = 'position:fixed;inset:auto 12px 12px 12px;z-index:2147483647;background:#7a2f12;color:#fff;padding:14px 16px;border-radius:10px;font:16px/1.45 system-ui,sans-serif;box-shadow:0 8px 30px #0006;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between';
  const msg = document.createElement('span');
  let name = 'another student';
  try { const r = JSON.parse(localStorage.getItem(profileRegistry)); name = r.students.find(s => s.id === r.active)?.name || name; } catch { /* keep default */ }
  msg.textContent = 'Someone switched to ' + name + ' in another tab or window. Nothing more is saved on this page until you reload it.';
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Reload as ' + name;
  b.style.cssText = 'min-height:44px;padding:8px 16px;border-radius:6px;border:0;background:#fff;color:#7a2f12;font:600 16px system-ui;cursor:pointer';
  b.onclick = () => location.reload();
  box.append(msg, b);
  (document.body || document.documentElement).append(box);
  b.focus();
}
export function isStale() { return state.installed && activeId() !== state.owner; }

export function install() {
  if (state.installed || typeof localStorage === 'undefined' || typeof Storage === 'undefined') return;
  state.installed = true; state.owner = activeId();
  const set = Storage.prototype.setItem, remove = Storage.prototype.removeItem;
  const check = (store, key) => {
    if (store !== localStorage || state.bypass || !isStudentKey(key) || activeId() === state.owner) return;
    state.stale = true; banner();
    throw new DOMException('The active student changed in another tab.', 'InvalidStateError');
  };
  Storage.prototype.setItem = function (key, value) { check(this, String(key)); return set.call(this, key, value); };
  Storage.prototype.removeItem = function (key) { check(this, String(key)); return remove.call(this, key); };
  addEventListener('storage', e => { if (e.key === profileRegistry && activeId() !== state.owner) { state.stale = true; banner(); } });
}
// Switching students and restoring a backup change the active student on purpose.
// They run inside asOwner, and the page then belongs to the new active student.
export function asOwner(fn) {
  state.bypass++;
  try { return fn(); } finally { state.bypass--; state.owner = activeId(); }
}
install();
