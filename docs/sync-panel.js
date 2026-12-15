// "Use on more than one device" panel on the Saved work page.
import * as sync from './sync.js';
import {summary} from './progress-files.js';
import {makeBackup} from './progress-files.js';
const $ = id => document.getElementById(id);
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
const btn = (text, run, cls) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = run; return b; };
const when = iso => iso ? new Date(iso).toLocaleString([], {dateStyle: 'medium', timeStyle: 'short'}) : 'never';
const host = $('syncPanel'), msg = $('syncMessage');

function choice(title, remote, onLoad, onSave) {
  const box = el('div', null, 'sync-choice'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', title);
  box.append(el('p', title));
  const list = el('ul');
  list.append(el('li', 'In the sync file (saved ' + when(remote.savedAt) + '): ' + summary(remote.entries) + '.'));
  list.append(el('li', 'On this device: ' + summary(makeBackup(localStorage).entries) + '.'));
  box.append(list);
  const dl = el('a', 'Download this device’s work first', 'btn secondary'); dl.href = '#'; dl.onclick = e => { e.preventDefault(); $('download').click(); };
  box.append(btn('Load the file’s work onto this device', onLoad), btn('Keep this device’s work and save it to the file', onSave, 'secondary'), dl);
  return box;
}
async function show() {
  host.replaceChildren(); msg.textContent = '';
  if (sync.supported) {
    const r = await sync.compare(false), m = sync.meta();
    if (r.state === 'none') {
      host.append(el('p', 'Keep this student’s work in a file inside a folder that your cloud service syncs, such as Google Drive, Dropbox, OneDrive or iCloud Drive on this computer. Choose the same file on your other computer, and Maple Grove keeps them in step. Saving happens automatically while students work.'),
        btn('Choose a sync file…', start));
    } else if (r.state === 'locked') {
      host.append(el('p', 'Syncing with “' + r.handle.name + '”. This browser needs your permission again to use the file.'), btn('Allow access to the sync file', async () => { await sync.permitted(r.handle, true); show(); }), btn('Stop syncing', stopIt, 'secondary'));
    } else {
      host.append(el('p', 'Syncing with “' + r.handle.name + '”. Last synced ' + when(m?.lastSync) + '.'));
      if (r.state === 'pull') host.append(choice('Newer work from another device is in the sync file, and this device has no new work.', r.remote, () => load(r), () => save(r)));
      else if (r.state === 'conflict') host.append(choice('Both this device and the sync file have changed. Choose which work to keep.', r.remote, () => load(r), () => save(r)));
      else host.append(btn('Sync now', async () => { if (r.state === 'push') await sync.push(r.handle); await show(); msg.textContent = 'Synced.'; }));
      host.append(btn('Use a different file…', start, 'secondary'), btn('Stop syncing', stopIt, 'secondary'));
    }
  } else {
    host.append(el('p', 'Automatic syncing works in Chrome or Edge on a computer. On this device, send a backup to your cloud storage or email, then use “Restore this backup” on the other device.'));
  }
  if (sync.canShare) host.append(btn('Send a backup to…', async () => {
    try { await sync.shareBackup(); msg.textContent = 'Backup shared.'; } catch (e) { if (e?.name !== 'AbortError') msg.textContent = e.message; }
  }, 'secondary'));
}
async function start() {
  try {
    const {handle, existing} = await sync.chooseFile();
    if (existing) {
      host.replaceChildren(choice('This file already holds Maple Grove work. Choose which work to keep.', existing, () => load({handle, remote: existing}), () => save({handle})));
      return;
    }
    await sync.push(handle); await show(); msg.textContent = 'Syncing started. This device’s work is saved to “' + handle.name + '”.';
  } catch (e) { if (e?.name !== 'AbortError') msg.textContent = 'Could not use that file: ' + (e?.message || e); }
}
async function load(r) {
  try { await sync.pull(r.handle, r.remote); location.reload(); }
  catch { msg.textContent = 'Could not load the file’s work. Nothing was changed.'; }
}
async function save(r) {
  try { await sync.push(r.handle); await show(); msg.textContent = 'This device’s work is saved to the sync file.'; }
  catch { msg.textContent = 'Could not save to the sync file.'; }
}
async function stopIt() { await sync.stop(); show(); msg.textContent = 'Syncing stopped. The file stays where it is.'; }
show();
