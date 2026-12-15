// Compact storage for records that are kept but rarely opened: older handwriting and the
// saved work of students who are not active. Packed text stays synchronous so every page
// can keep reading storage the way it does today.
import LZString from './vendor/lz-string-1.5.0/lz-string.js';

export function pack(text) { return LZString.compressToUTF16(text); }
export function unpack(packed) {
  if (typeof packed !== 'string' || !packed) return null;
  const text = LZString.decompressFromUTF16(packed);
  return typeof text === 'string' && text ? text : null;
}
export function packJSON(value) { return pack(JSON.stringify(value)); }
export function unpackJSON(packed) {
  const text = unpack(packed);
  if (text === null) return null;
  try { return JSON.parse(text); } catch { return null; }
}
