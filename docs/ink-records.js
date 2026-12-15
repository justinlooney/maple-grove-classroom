import {packJSON, unpackJSON} from './compact.js';
// One key per stroke keeps two open notebooks from overwriting each other's handwriting.
export const inkPrefix = 'maple-school-v1:ink:';
const strokeKey = /^maple-school-v1:ink:([1-9]\d{0,2}):(opening|math|reading|grammar|composition|history|science|special):[1-9]\d{0,2}:[a-z0-9]+-[a-z0-9]+$/;
export function isInkKey(key) {
  const match = strokeKey.exec(key);
  return !!match && Number(match[1]) <= 180;
}
export function validInk(points) {
  return typeof points === 'string' && points.length > 0 && points.split(' ').every(pair => {
    if (!/^\d{1,3},\d{1,3}$/.test(pair)) return false;
    const [x, y] = pair.split(',').map(Number);
    return x <= 560 && y <= 480;
  });
}

// Handwriting from finished days is packed into one compressed record per day. A pad that
// opens a packed day unpacks it first, so editing always works on single strokes.
const packPattern = /^maple-school-v1:inkpack:([1-9]\d{0,2})$/;
export const inkPackKey = day => 'maple-school-v1:inkpack:' + day;
export function isInkPackKey(key) {
  const match = packPattern.exec(key);
  return !!match && Number(match[1]) <= 180;
}
const dayOf = key => Number(key.split(':')[2]);
export function packedStrokes(packed, day) {
  const strokes = unpackJSON(packed);
  if (!strokes || typeof strokes !== 'object' || Array.isArray(strokes)) return null;
  for (const [key, points] of Object.entries(strokes))
    if (!isInkKey(key) || dayOf(key) !== day || !validInk(points)) return null;
  return strokes;
}
export function validInkPack(key, value) {
  return isInkPackKey(key) && typeof value === 'string' && !!packedStrokes(value, Number(key.split(':')[2]));
}
function readPack(storage, day) {
  try { const raw = storage.getItem(inkPackKey(day)); return raw ? packedStrokes(JSON.parse(raw), day) || {} : {}; }
  catch { return {}; }
}
function strokesOn(storage, day) {
  const out = {}, start = inkPrefix + day + ':';
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(start) && isInkKey(key)) {
      try { const points = JSON.parse(storage.getItem(key)); if (validInk(points)) out[key] = points; } catch { /* skip unreadable stroke */ }
    }
  }
  return out;
}
export function packDay(storage, day) {
  const loose = strokesOn(storage, day), keys = Object.keys(loose);
  if (!keys.length) return false;
  const value = JSON.stringify(packJSON({...readPack(storage, day), ...loose}));
  try { storage.setItem(inkPackKey(day), value); }
  catch (error) {
    // Nearly full: free the loose strokes first, then write the pack, and put them back if it still fails.
    if (error?.name !== 'QuotaExceededError') return false;
    for (const key of keys) storage.removeItem(key);
    try { storage.setItem(inkPackKey(day), value); }
    catch { for (const key of keys) storage.setItem(key, JSON.stringify(loose[key])); return false; }
  }
  for (const key of keys) storage.removeItem(key);
  return true;
}
// Keep the last three school days loose; pack everything older.
export function packOldInk(storage, keepFrom) {
  const days = new Set();
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (isInkKey(key) && dayOf(key) < keepFrom) days.add(dayOf(key));
  }
  let packed = 0;
  for (const day of days) if (packDay(storage, day)) packed++;
  return packed;
}
// Returns the strokes still packed for a day: {} when the day was unpacked or never packed.
export function unpackDay(storage, day) {
  const strokes = readPack(storage, day), keys = Object.keys(strokes);
  if (!keys.length) return {};
  const written = [];
  try {
    for (const key of keys) { storage.setItem(key, JSON.stringify(strokes[key])); written.push(key); }
    storage.removeItem(inkPackKey(day));
    return {};
  } catch {
    for (const key of written) { try { storage.removeItem(key); } catch { /* leave it */ } }
    return strokes;
  }
}
export function allInkKeys(storage) {
  const keys = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (isInkKey(key)) keys.push(key);
    else if (isInkPackKey(key)) keys.push(...Object.keys(readPack(storage, Number(key.split(':')[2]))));
  }
  return keys;
}
