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
  // Break only at the end of a sentence. The first part is short so reading starts quickly;
  // later parts hold a few sentences each, so there are fewer joins between clips.
  const words = spoken.trim().split(/\s+/), parts = [];
  let part = '';
  for (const word of words) {
    const min = parts.length ? 160 : 40, end = /[.!?][”’"')]?$/.test(part);
    if (part && ((part.length >= min && end) || part.length + word.length > 320)) { parts.push(part); part = ''; }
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
// Each generated clip has silence at both ends. Keep a breath at the start and a short
// sentence pause at the end, and drop the rest.
export function trimSilence(samples, rate, lead = 0.03, tail = 0.12) {
  const floor = 0.008;
  let a = 0, b = samples.length - 1;
  while (a < b && Math.abs(samples[a]) < floor) a++;
  while (b > a && Math.abs(samples[b]) < floor) b--;
  if (b <= a) return samples;
  return samples.subarray(Math.max(0, a - Math.round(lead * rate)), Math.min(samples.length, b + 1 + Math.round(tail * rate)));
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
    let finishPrevious = Promise.resolve(), nextAt = 0;
    for (let i = 0; i < parts.length; i++) {
      if (stopped) return;
      const {samples: raw, rate} = await segment(parts[i], speed, pct => status('Loading the narrator · ' + pct + '%'));
      if (stopped) return;
      const samples = trimSilence(raw, rate);
      const buffer = context.createBuffer(1, samples.length, rate);
      buffer.copyToChannel(samples, 0);
      const source = context.createBufferSource();
      source.buffer = buffer; source.connect(context.destination);
      sources.add(source);
      // Start right where the previous clip ends; if this one arrived late, start now.
      const at = Math.max(context.currentTime + 0.02, nextAt);
      nextAt = at + buffer.duration;
      const ended = new Promise(resolve => { source.onended = () => { sources.delete(source); resolve(); }; });
      source.start(at); began = true;
      status('Reading aloud · ' + (i + 1) + ' of ' + parts.length);
      // Keep at most two clips: wait for the one before this to finish before making the next.
      await finishPrevious;
      finishPrevious = ended;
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
