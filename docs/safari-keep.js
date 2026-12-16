// Safari erases a site's saved data after seven days of Safari use without a visit.
// Apps added to the Home Screen (or the Dock on a Mac) keep their own count, so work stays safe.
// On Apple devices still in the browser, show a short notice once until a grown-up dismisses it.
const key = 'maple-safari-keep-dismissed';
function apple() {
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const macSafari = /Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg|Firefox|OPR/.test(ua) && navigator.maxTouchPoints <= 1;
  return ios ? 'ios' : macSafari ? 'mac' : '';
}
function installed() {
  return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
}
export function safariNotice(host, {grownups = false} = {}) {
  const kind = apple();
  let dismissed = false;
  try { dismissed = localStorage.getItem(key) === '1'; } catch { /* storage blocked */ }
  if (!kind || installed() || dismissed || !host) return null;
  const box = document.createElement('aside');
  box.className = 'safari-keep';
  box.setAttribute('aria-labelledby', 'safariKeepTitle');
  const title = document.createElement('strong'); title.id = 'safariKeepTitle';
  title.textContent = kind === 'ios' ? 'Keep your work on this iPad or iPhone' : 'Keep your work in Safari';
  const p = document.createElement('p');
  p.textContent = (kind === 'ios'
    ? 'Safari erases saved work from a site after 7 days of using Safari without opening it. Add Maple Grove to the Home Screen (tap Share, then Add to Home Screen) and open it from there.'
    : 'Safari erases saved work from a site after 7 days of using Safari without opening it. Choose File, then Add to Dock, and open Maple Grove from the Dock.')
    + (grownups ? ' A weekly backup from Saved work also protects it.' : ' Ask a grown-up to help.');
  const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'mg-btn'; ok.textContent = 'Got it';
  ok.onclick = () => { try { localStorage.setItem(key, '1'); } catch { /* storage blocked */ } box.remove(); };
  const more = document.createElement('a'); more.href = 'progress.html#offline'; more.textContent = 'More about saving';
  const row = document.createElement('div'); row.append(ok, more);
  box.append(title, p, row);
  host.prepend(box);
  return box;
}
