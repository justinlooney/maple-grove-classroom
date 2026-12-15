// Lets a teacher record their own voice for each step of a "Teach me" lesson, then
// downloads the recordings as one zip file plus the line to add to teach-voices.js.
import {lessons, picture} from './teach.js';
import {voices} from './teach-voices.js';
const app = document.getElementById('app');
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
const button = (text, run, cls) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = run; return b; };

// Prefer MP4/AAC: it plays in every browser. Fall back to WebM/Opus (Chrome, Firefox, Edge).
const formats = [['audio/mp4', 'm4a'], ['audio/webm;codecs=opus', 'webm'], ['audio/webm', 'webm'], ['audio/ogg;codecs=opus', 'ogg']];
const format = typeof MediaRecorder !== 'undefined' ? formats.find(([t]) => MediaRecorder.isTypeSupported?.(t)) : null;

// ---- A minimal zip writer (files stored without compression; audio is already compressed).
const crcTable = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = bytes => { let c = 0xffffffff; for (const b of bytes) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export async function zip(files) {
  const parts = [], central = []; let offset = 0;
  for (const {name, blob} of files) {
    const data = new Uint8Array(await blob.arrayBuffer()), nameBytes = new TextEncoder().encode(name), crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [6, 0, 2], [8, 0, 2], [10, 0, 2], [12, 0x21, 2], [14, crc, 4], [18, data.length, 4], [22, data.length, 4], [26, nameBytes.length, 2], [28, 0, 2]]
      .forEach(([at, v, size]) => size === 4 ? local.setUint32(at, v, true) : local.setUint16(at, v, true));
    const dir = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0, 2], [10, 0, 2], [12, 0, 2], [14, 0x21, 2], [16, crc, 4], [20, data.length, 4], [24, data.length, 4], [28, nameBytes.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, offset, 4]]
      .forEach(([at, v, size]) => size === 4 ? dir.setUint32(at, v, true) : dir.setUint16(at, v, true));
    parts.push(local, nameBytes, data); central.push(dir, nameBytes);
    offset += 30 + nameBytes.length + data.length;
  }
  const size = central.reduce((n, p) => n + p.byteLength, 0), end = new DataView(new ArrayBuffer(22));
  [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, files.length, 2], [10, files.length, 2], [12, size, 4], [16, offset, 4], [20, 0, 2]]
    .forEach(([at, v, s]) => s === 4 ? end.setUint32(at, v, true) : end.setUint16(at, v, true));
  return new Blob([...parts, ...central, end], {type: 'application/zip'});
}

let stream = null;
async function microphone() {
  if (stream) return stream;
  stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}});
  return stream;
}
function render() {
  app.replaceChildren();
  if (!format || !navigator.mediaDevices?.getUserMedia) {
    app.append(el('p', 'This browser cannot record audio. Use a recent Chrome, Edge, Firefox or Safari.', 'card')); return;
  }
  const pick = el('section', null, 'card');
  const label = el('label', 'Lesson '), select = el('select'); select.id = 'lesson'; label.htmlFor = 'lesson';
  for (const [id, l] of Object.entries(lessons)) select.add(new Option(id + ' · ' + l.title + (voices[id] ? ' (recorded)' : ''), id));
  pick.append(el('h2', 'Choose a lesson'), label, select);
  const host = el('div');
  app.append(pick, host);
  select.onchange = () => open(select.value, host);
  open(select.value, host);
}
function open(id, host) {
  const lesson = lessons[id], takes = new Map();
  host.replaceChildren();
  const status = el('p', '', 'muted'); status.setAttribute('role', 'status');
  lesson.steps.forEach((st, i) => {
    const card = el('section', null, 'card record-step');
    card.append(el('h3', 'Step ' + (i + 1) + ' of ' + lesson.steps.length));
    const stage = el('div', null, 'teach-stage'); stage.append(picture(st.show));
    const script = el('p', st.say, 'teach-caption');
    const player = el('audio'); player.controls = true; player.hidden = true; player.setAttribute('aria-label', 'Your recording of step ' + (i + 1));
    const note = el('p', '', 'muted'); note.setAttribute('role', 'status');
    let recorder = null, chunks = [], started = 0;
    const rec = button('Record step ' + (i + 1), async () => {
      if (recorder) { recorder.stop(); return; }
      try { await microphone(); } catch { note.textContent = 'The microphone is blocked. Allow it in the browser’s site settings, then try again.'; return; }
      recorder = new MediaRecorder(stream, {mimeType: format[0]}); chunks = [];
      recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, {type: format[0].split(';')[0]});
        recorder = null; rec.textContent = 'Record again'; rec.setAttribute('aria-pressed', 'false');
        if (blob.size < 2000 || Date.now() - started < 800) { note.textContent = 'That was too short. Try again.'; return; }
        takes.set(i + 1, blob);
        player.src = URL.createObjectURL(blob); player.hidden = false;
        note.textContent = 'Recorded ' + ((Date.now() - started) / 1000).toFixed(1) + ' seconds.';
        summary();
      };
      started = Date.now(); recorder.start();
      rec.textContent = 'Stop recording'; rec.setAttribute('aria-pressed', 'true'); note.textContent = 'Recording… read the step aloud, then press Stop recording.';
    }, 'record-btn');
    card.append(stage, script, rec, player, note);
    host.append(card);
  });
  const done = el('section', null, 'card');
  const line = el('pre', null, 'record-line'), download = button('Download recordings', async () => {
    const files = [...takes].sort((a, b) => a[0] - b[0]).map(([n, blob]) => ({name: id + '-' + n + '.' + format[1], blob}));
    const blob = await zip(files), a = el('a');
    a.href = URL.createObjectURL(blob); a.download = id + '-teach-voice.zip'; document.body.append(a); a.click(); a.remove();
    status.textContent = 'Downloaded ' + a.download + '. Unzip it into docs/audio/teach/ and paste the line above into docs/teach-voices.js.';
  });
  download.disabled = true;
  done.append(el('h2', 'Save this lesson'), el('p', 'Line to paste into docs/teach-voices.js:'), line, download, status);
  host.append(done);
  function summary() {
    const steps = [...takes.keys()].sort((a, b) => a - b);
    line.textContent = steps.length ? '  ' + id + ': {steps: [' + steps.join(', ') + "], ext: '" + format[1] + "'}," : '(record at least one step)';
    download.disabled = !steps.length;
  }
  summary();
}
render();
