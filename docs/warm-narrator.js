// Keep one model and at most two short audio segments in memory for the active lesson.
// If the voice cannot load (often a network that blocks its download), remember that for this
// browser session so every lesson goes straight to the device's own voice instead of waiting again.
const unavailableKey = 'maple-narrator-unavailable';
export function narratorUnavailable() { try { return sessionStorage.getItem(unavailableKey) === '1'; } catch { return false; } }
export function retryNarrator() { try { sessionStorage.removeItem(unavailableKey); } catch { /* ignore */ } }
function markUnavailable() { try { sessionStorage.setItem(unavailableKey, '1'); } catch { /* ignore */ } }
let worker, pending, sequence = 0, activeStop;
function segment(text, speed, progress) {
  if (!worker) {
    worker = new Worker(new URL('./narrator-worker.js', import.meta.url), {type: 'module'});
    worker.onmessage = ({data}) => {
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
      }, 180000);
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

export function warmSpeech(text, {status, end, failed, speed = 0.98, interrupted = () => {}}) {
  activeStop?.();
  if (narratorUnavailable()) { setTimeout(failed, 0); return {stop() {}, pause() {}, resume() {}}; }
  let stopped = false, context;
  function stop() {
    if (stopped) return;
    stopped = true;
    if (pending) {
      clearTimeout(pending.timer);
      pending.reject(Error('Stopped')); pending = null;
      worker.terminate(); worker = null;
    }
    if (context && context.state !== 'closed') context.close().catch(() => {});
    if (activeStop === interrupt) activeStop = null;
  }
  const interrupt = () => { stop(); interrupted(); };
  activeStop = interrupt;
  async function play() {
    context = new AudioContext();
    await context.resume();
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
      finishPrevious = new Promise(resolve => { source.onended = resolve; });
      status('Reading aloud · ' + (i + 1) + ' of ' + parts.length);
      source.start(); started = true;
    }
    await finishPrevious;
    if (!stopped) { stop(); end(); }
  }
  let started = false;
  play().catch(error => {
    if (stopped) return;
    console.warn('Lesson narrator:', error);
    // A failure before any audio played means the voice never loaded.
    if (!started) markUnavailable();
    stop(); failed();
  });
  return {stop, pause: () => context?.suspend(), resume: () => context?.resume()};
}
