// Optional AI helper: a writing coach for composition and short hints on notebook questions.
// The model runs entirely in this browser (WebLLM over WebGPU). Nothing a student types is
// sent to a server. A parent turns each feature on in For parents, and every exchange is logged.
import {read, write, today} from './learn-store.js';

const LIB = './vendor/web-llm-0.2.89/web-llm.js';
export const models = [
  {id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC', label: 'Lighter', size: 'about 0.9 GB', note: 'For older laptops and tablets. Feedback is simpler and more often off target.'},
  {id: 'Llama-3.2-3B-Instruct-q4f16_1-MLC', label: 'Standard (recommended)', size: 'about 2.3 GB', note: 'A good balance of quality and speed on most recent computers.'},
  {id: 'Phi-4-mini-instruct-q4f16_1-MLC', label: 'Stronger', size: 'about 3.4 GB', note: 'Best feedback, but needs a computer with plenty of graphics memory.'}
];
// Attribution shown wherever the helper appears (the Llama 3.2 license asks for “Built with Llama”).
export function credit(model = settings().model) { return model.startsWith('Llama') ? 'Built with Llama.' : 'Model: Phi-4 mini (MIT license).'; }
export const limits = {coachPerPage: 3, helpPerPage: 5, askLength: 200};

export function settings() {
  const ai = read('home', {}).ai || {};
  return {coach: !!ai.coach, help: !!ai.help, model: models.some(m => m.id === ai.model) ? ai.model : models[1].id};
}
export function saveSettings(next) {
  const home = read('home', {}); home.ai = {...settings(), ...next}; return write('home', home);
}
export function supported() { return typeof navigator !== 'undefined' && !!navigator.gpu; }

// Tests can install window.__mapleAiMock to stand in for the model.
const mock = () => (typeof window !== 'undefined' && window.__mapleAiMock) || null;
let lib = null, engine = null, engineModel = null, loading = null;
async function library() { return lib ||= await import(LIB); }

export async function isReady(model = settings().model) {
  if (mock()) return true;
  if (!supported()) return false;
  try { return await (await library()).hasModelInCache(model); } catch { return false; }
}
// Downloads (first time) and starts the model. onProgress receives {progress: 0–1, text}.
export async function start(onProgress, model = settings().model) {
  if (mock()) return mock();
  if (!supported()) throw Error('This browser cannot run the helper. Try a recent version of Chrome or Edge on a computer.');
  if (engine && engineModel === model) return engine;
  if (loading) return loading;
  loading = (async () => {
    const {CreateWebWorkerMLCEngine} = await library();
    const worker = new Worker(new URL('./ai-worker.js', import.meta.url), {type: 'module'});
    engine = await CreateWebWorkerMLCEngine(worker, model, {initProgressCallback: p => onProgress?.(p)});
    engineModel = model;
    return engine;
  })();
  try { return await loading; } finally { loading = null; }
}
export async function remove(model) {
  if (!supported()) return;
  try { await (await library()).deleteModelAllInfoInCache(model); } catch { /* nothing cached */ }
  if (engineModel === model) { engine = null; engineModel = null; }
}

function log(entry) {
  const A = read('ai', {}); A.log ||= [];
  A.log.push({date: today(), ...entry}); A.log = A.log.slice(-300);
  write('ai', A);
}
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
const words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;

// ---------------------------------------------------------------------------
// Writing coach (composition)
// ---------------------------------------------------------------------------
const coachSystem = `You are a kind, careful writing coach for a 10-year-old in fifth grade.
You read one piece of the student's writing and the assignment it answers.
Rules:
- Never rewrite the student's writing and never give a letter grade.
- "strength": one specific thing the student did well. Quote two to six of the student's own words.
- "next_step": one concrete change the student can make right now, in one sentence. Point to where in the writing.
- Use simple, friendly words. Each field must be under 35 words.
- "scores": rate each from 1 to 3 (3 = clearly, 2 = partly, 1 = not yet):
  "answer" = answers every part of the assignment; "evidence" = uses a detail, example or reason; "writing" = complete sentences with capitals and end marks.
Reply with JSON only.`;
const coachSchema = JSON.stringify({
  type: 'object', additionalProperties: false, required: ['strength', 'next_step', 'scores'],
  properties: {
    strength: {type: 'string'}, next_step: {type: 'string'},
    scores: {type: 'object', additionalProperties: false, required: ['answer', 'evidence', 'writing'],
      properties: {answer: {type: 'integer', minimum: 1, maximum: 3}, evidence: {type: 'integer', minimum: 1, maximum: 3}, writing: {type: 'integer', minimum: 1, maximum: 3}}}
  }
});
export async function coach({day, subject, item, answer}, onProgress) {
  if (words(answer) < 15) return {error: 'Write at least two or three sentences first, then ask the coach.'};
  const eng = await start(onProgress);
  const user = `Assignment: ${clip(item.q, 600)}\nWhat the teacher looks for: ${clip(item.rubric, 300)}\nExample of a strong answer: ${clip(item.model, 600)}\nStudent's writing:\n"""${clip(answer, 2500)}"""`;
  const res = await eng.chat.completions.create({
    messages: [{role: 'system', content: coachSystem}, {role: 'user', content: user}],
    temperature: 0.3, max_tokens: 300, response_format: {type: 'json_object', schema: coachSchema}
  });
  const text = res.choices?.[0]?.message?.content || '';
  let out;
  try { out = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); } catch { out = null; }
  const score = v => Math.min(3, Math.max(1, Math.round(+v) || 2));
  if (!out || !String(out.strength || '').trim() || !String(out.next_step || '').trim()) {
    log({kind: 'coach', day, subject, ask: clip(answer, 200), reply: clip(text, 300), note: 'unreadable reply'});
    return {error: 'The coach could not read this one. Try again in a moment.'};
  }
  const result = {strength: clip(out.strength, 260), next: clip(out.next_step, 260),
    scores: {answer: score(out.scores?.answer), evidence: score(out.scores?.evidence), writing: score(out.scores?.writing)}};
  log({kind: 'coach', day, subject, ask: clip(answer, 200), reply: 'Strength: ' + result.strength + ' Next step: ' + result.next});
  return result;
}

// ---------------------------------------------------------------------------
// Lesson help: a hint for one notebook question, never the answer
// ---------------------------------------------------------------------------
export const offTopic = 'Let’s stick to this question. Read the example on the opposite page again, then tell me what you tried.';
const helpSystem = `You are a teaching helper in Mrs. Ellis's fifth-grade classroom, talking with a 10-year-old.
You help with ONE notebook question from today's lesson.
Rules:
- Give a hint or ask one guiding question. At most three short sentences.
- Never give the final answer, never solve the whole problem and never write the student's answer for them.
- Only talk about this lesson and this question.
- If the student asks for the answer, asks about anything else, or shares personal information, reply exactly: "${offTopic}"
- Use kind, simple words.`;
const personal = /(https?:\/\/|www\.|@[a-z0-9-]+\.[a-z]|\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b|\b\d{1,5}\s+\w+\s+(street|st|avenue|ave|road|rd|lane|ln|drive|dr)\b)/i;
const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/,(?=\d{3}\b)/g, '').replace(/\s+/g, ' ').trim();
// True when a reply contains one of the accepted answers as a whole word or number.
export function revealsAnswer(reply, answer) {
  if (answer === undefined) return false;
  const r = ' ' + norm(reply).replace(/[^a-z0-9./:()\s-]/g, ' ') + ' ';
  return [].concat(answer).map(norm).filter(a => a.length).some(a => {
    const esc = a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // One-letter choices ("A", "B") and true/false only count when stated as the answer.
    if (/^[a-z]$|^(true|false)$/.test(a)) return new RegExp('(answer|choose|pick|it is|it\'s|is)\\s+(choice\\s+)?' + esc + '\\b').test(r);
    return new RegExp('(^|[^a-z0-9.])' + esc + '($|[^a-z0-9.]|\\.(?!\\d))').test(r);
  });
}
export async function help({day, subject, lesson, index, ask}, onProgress) {
  ask = String(ask || '').trim();
  if (!ask) return {error: 'Type your question first.'};
  if (ask.length > limits.askLength) return {error: 'Keep your question under ' + limits.askLength + ' characters.'};
  if (personal.test(ask)) { log({kind: 'help', day, subject, q: index + 1, ask: '[withheld: looked like personal information]', reply: offTopic}); return {reply: offTopic}; }
  const item = lesson.items[index];
  const eng = await start(onProgress);
  const context = [lesson.title, lesson.intro, lesson.board, lesson.example].filter(Boolean).map(s => clip(s, 500)).join('\n');
  const user = `Lesson: ${clip(context, 1400)}\nQuestion ${index + 1}: ${clip(item.q, 500)}\nTeacher's hint: ${clip(item.hint || item.rubric || '', 300)}\nStudent asks: ${ask}`;
  const res = await eng.chat.completions.create({
    messages: [{role: 'system', content: helpSystem}, {role: 'user', content: user}], temperature: 0.4, max_tokens: 120
  });
  let reply = clip(res.choices?.[0]?.message?.content || '', 360);
  let note;
  // A hint must not contain the answer key. Fall back to the teacher's own hint.
  if (revealsAnswer(reply, item.answer)) { note = 'reply named the answer, replaced with the teacher’s hint'; reply = item.hint || offTopic; }
  if (!reply) reply = item.hint || offTopic;
  log({kind: 'help', day, subject, q: index + 1, ask, reply, note});
  return {reply};
}
