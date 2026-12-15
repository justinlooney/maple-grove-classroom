// Keeps classroom work in a file inside a cloud-synced folder (Google Drive, Dropbox, OneDrive
// or iCloud on a computer), so two computers can share one student's work without accounts.
// Uses the browser's File System Access API (Chrome and Edge on computers). Phones and tablets
// use "Send backup" instead.
import {makeBackup, checkBackup, restoreBackup} from './progress-files.js';
import {asOwner, isStale} from './student-guard.js';

export const supported = typeof window !== 'undefined' && 'showSaveFilePicker' in window && 'indexedDB' in window;
const metaKey = 'maple-sync-v1';   // {name, lastSync, hash, deviceId} — device-only, never backed up

// ---- Remember the chosen file between visits (file handles can be stored in IndexedDB).
function db() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open('maple-sync', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('handles');
    r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error);
  });
}
async function idb(mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction('handles', mode), s = t.objectStore('handles'), r = fn(s);
    t.oncomplete = () => resolve(r?.result); t.onerror = () => reject(t.error);
  });
}
export const savedHandle = () => idb('readonly', s => s.get('file')).catch(() => null);
const keepHandle = h => idb('readwrite', s => s.put(h, 'file'));
const forgetHandle = () => idb('readwrite', s => s.delete('file'));

export function meta() { try { return JSON.parse(localStorage.getItem(metaKey) || 'null'); } catch { return null; } }
function setMeta(m) { try { localStorage.setItem(metaKey, JSON.stringify(m)); } catch { /* storage full */ } }
function deviceId() {
  const m = meta();
  return m?.deviceId || Math.random().toString(36).slice(2, 10);
}
// A short fingerprint of the saved work, to tell whether anything changed since the last sync.
export function fingerprint(entries) {
  let h = 2166136261;
  for (const k of Object.keys(entries).sort()) { const s = k + '\u0000' + entries[k]; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); }
  return (h >>> 0).toString(36);
}
const localEntries = () => makeBackup(localStorage).entries;

export async function permitted(handle, ask = false) {
  const opts = {mode: 'readwrite'};
  if ((await handle.queryPermission?.(opts)) === 'granted') return true;
  return ask ? (await handle.requestPermission?.(opts)) === 'granted' : false;
}
async function readFile(handle) {
  const file = await handle.getFile();
  if (!file.size) return null;
  return checkBackup(JSON.parse(await file.text()));
}
async function writeFile(handle) {
  const backup = makeBackup(localStorage);
  backup.syncedBy = deviceId();
  const w = await handle.createWritable();
  await w.write(JSON.stringify(backup)); await w.close();
  setMeta({...meta(), name: handle.name, deviceId: backup.syncedBy, lastSync: backup.savedAt, hash: fingerprint(backup.entries)});
  return backup.savedAt;
}

// Start syncing to a new file. If the chosen file already holds Maple Grove work, the caller decides.
export async function chooseFile() {
  const handle = await window.showSaveFilePicker({suggestedName: 'Maple-Grove-sync.json', types: [{description: 'Maple Grove work', accept: {'application/json': ['.json']}}]});
  await keepHandle(handle);
  let existing = null;
  try { existing = await readFile(handle); } catch { existing = null; }
  return {handle, existing};
}
export async function stop() { await forgetHandle(); try { localStorage.removeItem(metaKey); } catch { /* ignore */ } }

// Compare this device with the file. Returns one of:
//   {state:'none'} no file chosen · {state:'locked', handle} needs a click to allow access
//   {state:'same'} · {state:'push'} only this device changed · {state:'pull', remote} only the file changed
//   {state:'conflict', remote} both changed since the last sync
export async function compare(ask = false) {
  const handle = await savedHandle();
  if (!handle) return {state: 'none'};
  if (!(await permitted(handle, ask))) return {state: 'locked', handle};
  let remote = null;
  try { remote = await readFile(handle); } catch { remote = null; }
  const m = meta() || {}, local = localEntries(), localHash = fingerprint(local);
  if (!remote) return {state: 'push', handle};
  const remoteHash = fingerprint(remote.entries);
  if (remoteHash === localHash) { setMeta({...m, name: handle.name, lastSync: remote.savedAt, hash: localHash}); return {state: 'same', handle}; }
  const localChanged = localHash !== m.hash, remoteChanged = remote.savedAt !== m.lastSync;
  if (remoteChanged && localChanged && m.lastSync) return {state: 'conflict', handle, remote};
  if (remoteChanged && (!localChanged || !m.lastSync)) return {state: m.lastSync ? 'pull' : 'conflict', handle, remote};
  return {state: 'push', handle};
}
export async function push(handle) { if (isStale()) return null; return writeFile(handle); }
export async function pull(handle, remote) {
  asOwner(() => restoreBackup(localStorage, remote));
  setMeta({...meta(), name: handle.name, lastSync: remote.savedAt, hash: fingerprint(localEntries())});
}

// Background saving on student pages: write when work changed, every two minutes and when the
// page is hidden. Never overwrites newer work from another device; that waits for a grown-up.
export function autoSync(onNews) {
  if (!supported) return;
  let busy = false;
  async function tick(reason) {
    if (busy || isStale()) return;
    busy = true;
    try {
      const r = await compare(false);
      if (r.state === 'push' && fingerprint(localEntries()) !== meta()?.hash) await push(r.handle);
      else if (r.state === 'pull' || r.state === 'conflict') onNews?.(r);
    } catch { /* the file is unavailable right now; try again later */ }
    busy = false;
  }
  tick('load');
  setInterval(() => document.visibilityState === 'visible' && tick('timer'), 120000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') tick('hide'); });
}

// Phones and tablets: hand the backup to the share sheet (Drive, Files, email…).
export const canShare = typeof navigator !== 'undefined' && !!navigator.canShare;
export async function shareBackup() {
  const backup = makeBackup(localStorage);
  const file = new File([JSON.stringify(backup)], 'Maple-Grove-progress-' + backup.savedAt.slice(0, 10) + '.json', {type: 'application/json'});
  if (!navigator.canShare?.({files: [file]})) throw Error('This device cannot share files from the browser. Use Download backup instead.');
  await navigator.share({files: [file], title: 'Maple Grove backup'});
}
