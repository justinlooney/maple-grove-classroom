// Background folder sync for student pages. Shows a gentle note when another device saved newer work.
import {autoSync} from './sync.js';
autoSync(() => {
  if (document.getElementById('syncNews')) return;
  const p = document.createElement('p');
  p.id = 'syncNews'; p.setAttribute('role', 'status');
  p.style.cssText = 'margin:0;padding:10px 16px;background:#e8f1fb;color:#173a5e;border-bottom:1px solid #b7cde6;font:16px/1.45 system-ui,sans-serif';
  const a = document.createElement('a'); a.href = 'progress.html#sync'; a.textContent = 'Open Saved work';
  p.append('Newer work from another device is waiting in the sync file. A grown-up can load it: ', a, '.');
  document.body.prepend(p);
});
