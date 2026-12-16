// The device's own reading voice (speechSynthesis), without gaps between sentences.
// Text is split only at sentence ends, into chunks short enough for every browser
// (some stop a single utterance after about 15 seconds). All chunks are queued at once,
// so the voice moves straight on instead of waiting for each one to finish first.
export function speechChunks(text, max = 200) {
  const sentences = String(text).replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+[”’"')]*\s*|[^.!?]+$/g) || [];
  const chunks = [];
  let cur = '';
  for (let s of sentences) {
    s = s.trim();
    // A very long sentence is split at a comma or space.
    while (s.length > max) {
      const comma = s.lastIndexOf(', ', max), cut = comma > max / 2 ? comma + 1 : s.lastIndexOf(' ', max);
      const at = cut > 40 ? cut + 1 : max;
      if (cur) { chunks.push(cur); cur = ''; }
      chunks.push(s.slice(0, at).trim()); s = s.slice(at).trim();
    }
    if (cur && cur.length + 1 + s.length > max) { chunks.push(cur); cur = ''; }
    cur += (cur ? ' ' : '') + s;
  }
  if (cur) chunks.push(cur);
  return chunks;
}
// Queues every chunk. Returns the utterances; the last one's onend means the whole text is done.
export function queueSpeech(text, {rate = 0.94, voice = null, lang = 'en-US', onstart, onend, onerror} = {}) {
  const synth = window.speechSynthesis, chunks = speechChunks(text);
  if (!synth || !window.SpeechSynthesisUtterance || !chunks.length) return [];
  const list = chunks.map((t, i) => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = lang; u.rate = rate; if (voice) u.voice = voice;
    u.onstart = () => onstart?.(i, chunks.length);
    u.onerror = e => onerror?.(e, i);
    if (i === chunks.length - 1) u.onend = () => onend?.();
    return u;
  });
  for (const u of list) synth.speak(u);
  return list;
}
