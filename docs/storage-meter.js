// How full this browser's classroom storage is. Browsers allow about 5 MB per site, shared by
// every student on the device; records are counted the way browsers count them (characters).
const limit = 5 * 1024 * 1024;
export function usage(storage = localStorage) {
  let used = 0;
  for (let i = 0; i < storage.length; i++) { const k = storage.key(i); used += k.length + (storage.getItem(k) || '').length; }
  return {used, limit, share: Math.min(1, used / limit)};
}
const mb = n => (n / 1024 / 1024).toFixed(n < 1024 * 1024 ? 2 : 1) + ' MB';
export function meter(target) {
  let u;
  try { u = usage(); } catch { target.replaceChildren(); return; }
  const pct = Math.round(u.share * 100);
  const p = document.createElement('p'), bar = document.createElement('progress');
  p.className = 'storage-meter';
  bar.max = 100; bar.value = pct; bar.setAttribute('aria-label', 'Browser storage used');
  const note = pct >= 85 ? ' Storage is nearly full. Download a backup now, then remove a student who has finished, or start a fresh browser profile for next year.'
    : pct >= 70 ? ' Storage is filling up. Download a backup soon.' : '';
  p.append('Storage on this device: ' + mb(u.used) + ' of about ' + mb(u.limit) + ' (' + pct + '%). ', bar, note);
  if (pct >= 70) p.style.cssText = 'background:#fff4d6;color:#3d2c00;border:1px solid #b8860b;border-radius:8px;padding:8px 12px';
  target.replaceChildren(p);
}
// Ask the browser not to clear classroom records when the device runs low on space.
export function keep() { try { navigator.storage?.persist?.().catch(() => {}); } catch { /* not supported */ } }
