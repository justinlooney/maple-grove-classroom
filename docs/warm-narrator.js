// Keep one model and at most two short audio segments in memory for the active lesson.
// If the voice cannot load (often a network that blocks its download), remember that for this
// browser session so every lesson goes straight to the device's own voice instead of waiting again.
const unavailableKey = 'maple-narrator-unavailable';
export function narratorUnavailable() { try { return sessionStorage.getItem(unavailableKey) === '1'; } catch { return false; } }
export function retryNarrator() { try { sessionStorage.removeItem(unavailableKey); } catch { /* ignore */ } }
function markUnavailable() { try { sessionStorage.setItem(unavailableKey, '1'); } catch { /* ignore */ } }
let worker, pending, sequence = 0, activeStop, heard = false;
function segment(text, speed, progress) {
  if (!worker) {
    worker = new Worker(new URL('./narrator-worker.js', import.meta.url), {type: 'module'});
    heard = false;
    worker.onmessage = ({data}) => {
      heard = true;
      if (data.id !== pending?.id) return;
      if ('progress' in data) { pending.progress(data.progress); pending.watch(); return; }
      const current = pending;
      pending = null;
      clearTimeout(current.timer);
      if (data.error) current.reject(Error(data.error));
      else current.resolve(data);
    };
    worker.onerror = () => {
      clearTimeout(pending?.timer);
      pending?.reject(Error('Voice could not load.'));
      pending = null; worker.terminate(); worker = null;
    };
  }
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    const request = {id, resolve, reject, progress, watch() {
      clearTimeout(request.timer);
      request.timer = setTimeout(() => {
        if (pending !== request) return;
        pending = null; worker.terminate(); worker = null;
        reject(Error('Voice download or synthesis timed out.'));
        // Some browsers never report a blocked download, so a silent worker counts as a failure sooner.
      }, heard ? 180000 : 45000);
    }};
    pending = request;
    request.watch();
    worker.postMessage({id, text, speed});
  });
}

export function narrationParts(text) {
  const spoken = text.replace(/×/g, ' times ').replace(/÷/g, ' divided by ')
    .replace(/−/g, ' minus ').replace(/=/g, ' equals ').replace(/□/g, ' the box ').replace(/°/g, ' degrees ');
  // Keep decimals and abbreviations intact. Bound synthesis time on long reading passages.
  const words = spoken.trim().split(/\s+/), parts = [];
  let part = '';
  for (const word of words) {
    if (part && (part.length + word.length > 220 || (part.length >= 55 && /[.!?][”’"']?$/.test(part)))) {
      parts.push(part); part = '';
    }
    part += (part ? ' ' : '') + word;
  }
  if (part) parts.push(part);
  return parts;
}

// One audio player for the whole visit. Phones limit how many can exist, and Safari may only
// start one during a tap, so later steps reuse the player the first tap started.
let shared;
function player() {
  if (!shared || shared.state === 'closed') shared = new AudioContext();
  return shared;
}
function started(context) {
  if (context.state === 'running') return Promise.resolve();
  return Promise.race([context.resume(), new Promise((_, no) => setTimeout(() => no(Object.assign(Error('Audio did not start.'), {audio: true})), 4000))]);
}
export function warmSpeech(text, {status, end, failed, speed = 0.98, interrupted = () => {}}) {
  activeStop?.();
  if (narratorUnavailable()) { setTimeout(failed, 0); return {stop() {}, pause() {}, resume() {}}; }
  let stopped = false, context;
  const sources = new Set();
  function stop() {
    if (stopped) return;
    stopped = true;
    if (pending) {
      clearTimeout(pending.timer);
      pending.reject(Error('Stopped')); pending = null;
      worker.terminate(); worker = null;
    }
    for (const s of sources) { try { s.stop(); } catch { /* not started */ } }
    sources.clear();
    if (activeStop === interrupt) activeStop = null;
  }
  const interrupt = () => { stop(); interrupted(); };
  activeStop = interrupt;
  async function play() {
    context = player();
    await started(context);
    const parts = narrationParts(text);
    status('Preparing the narrator…');
    let finishPrevious = Promise.resolve();
    for (let i = 0; i < parts.length; i++) {
      if (stopped) return;
      const {samples, rate} = await segment(parts[i], speed, pct => status('Loading the narrator · ' + pct + '%'));
      await finishPrevious;
      if (stopped) return;
      const buffer = context.createBuffer(1, samples.length, rate);
      buffer.copyToChannel(samples, 0);
      const source = context.createBufferSource();
      source.buffer = buffer; source.connect(context.destination);
      sources.add(source);
      finishPrevious = new Promise(resolve => { source.onended = () => { sources.delete(source); resolve(); }; });
      status('Reading aloud · ' + (i + 1) + ' of ' + parts.length);
      source.start(); began = true;
    }
    await finishPrevious;
    if (!stopped) { stop(); end(); }
  }
  let began = false;
  play().catch(error => {
    if (stopped) return;
    console.warn('Lesson narrator:', error);
    // A failure before any audio played means the voice never loaded.
    if (!began && !error.audio) markUnavailable();
    stop(); failed();
  });
  return {stop, pause: () => context?.suspend(), resume: () => context?.resume()};
}
