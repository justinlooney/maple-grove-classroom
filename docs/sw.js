// Maple Grove offline support.
// Online, every request goes to the network first, so families always get the newest version
// and pages never mix old and new files. If the network is missing or too slow (4 seconds),
// the last saved copy is used instead. "Save everything" on the Saved work page stores the
// whole school ahead of time.
const CACHE = 'maple-site-v1';
const WAIT = 4000;
const offlinePage = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline · Maple Grove</title></head>' +
  '<body style="margin:0;background:#faf7ed;color:#25382e;font:18px/1.55 system-ui,sans-serif"><main style="max-width:34rem;margin:12vh auto;padding:24px">' +
  '<h1 style="font-family:Georgia,serif">You’re offline</h1><p>This page hasn’t been saved on this device yet. Your saved work is safe.</p>' +
  '<p><a href="desk.html" style="display:inline-block;background:#1f6b4a;color:#fff;padding:12px 18px;border-radius:10px;font-weight:700;text-decoration:none">Go to my desk</a></p>' +
  '<p>When you’re back online, a grown-up can open <a href="progress.html#offline">Saved work</a> and choose “Save the whole school on this device.”</p></main></body></html>';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith('maple-') && name !== CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});

const sameSite = url => url.origin === self.location.origin;
async function fromCache(request) {
  const cache = await caches.open(CACHE);
  return await cache.match(request) || await cache.match(request, {ignoreSearch: true});
}
async function networkFirst(event) {
  const {request} = event;
  const cache = await caches.open(CACHE);
  const network = fetch(request).then(response => {
    if (response.ok && response.status === 200 && response.type === 'basic') {
      const copy = response.clone();
      event.waitUntil(cache.put(request, copy).catch(() => {}));
    }
    return response;
  });
  let timer;
  const slow = new Promise(resolve => { timer = setTimeout(resolve, WAIT); });
  try {
    const winner = await Promise.race([network, slow.then(() => null)]);
    if (winner) return winner;
    const saved = await fromCache(request);
    if (saved) { event.waitUntil(network.catch(() => {})); return saved; }
    return await network;
  } catch {
    const saved = await fromCache(request);
    if (saved) return saved;
    if (request.mode === 'navigate') return new Response(offlinePage, {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8'}});
    return new Response('', {status: 503});
  } finally { clearTimeout(timer); }
}
self.addEventListener('fetch', event => {
  const {request} = event, url = new URL(request.url);
  if (request.method !== 'GET' || !sameSite(url) || request.headers.has('range')) return;
  if (url.pathname.endsWith('/sw.js')) return;
  event.respondWith(networkFirst(event));
});

// Save every listed file, reporting progress to the page that asked.
self.addEventListener('message', event => {
  if (event.data?.type !== 'save-all') return;
  const port = event.ports[0];
  event.waitUntil((async () => {
    try {
      const list = await (await fetch('offline-files.json', {cache: 'no-store'})).json();
      const cache = await caches.open(CACHE);
      let done = 0, failed = 0;
      const queue = [...list.files];
      async function worker() {
        while (queue.length) {
          const file = queue.shift();
          try {
            const response = await fetch(file, {cache: 'no-cache'});
            if (response.ok) await cache.put(file, response); else failed++;
          } catch { failed++; }
          done++;
          if (done % 5 === 0 || done === list.files.length) port.postMessage({done, total: list.files.length});
        }
      }
      await Promise.all([worker(), worker(), worker(), worker()]);
      port.postMessage({finished: true, failed, version: list.version, bytes: list.bytes});
    } catch (error) { port.postMessage({error: String(error?.message || error)}); }
  })());
});
