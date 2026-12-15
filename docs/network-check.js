// Finds which outside sites this network will not let the browser reach. Used to explain
// why the warm narrator or the AI helper could not download, instead of a generic error.
export const hosts = {
  narrator: ['https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/package.json', 'https://huggingface.co/api/models/onnx-community/Kokoro-82M-v1.0-ONNX'],
  ai: ['https://huggingface.co/api/models/mlc-ai/Llama-3.2-1B-Instruct-q4f16_1-MLC', 'https://raw.githubusercontent.com/mlc-ai/binary-mlc-llm-libs/main/README.md']
};
async function reachable(url, wait = 8000) {
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), wait);
  try { await fetch(url, {mode: 'no-cors', cache: 'no-store', signal: ctrl.signal}); return true; }
  catch { return false; }
  finally { clearTimeout(timer); }
}
// Returns the host names that could not be reached (empty when all are fine or the device is offline).
export async function blockedHosts(urls) {
  if (navigator.onLine === false) return [];
  const results = await Promise.all(urls.map(reachable));
  return [...new Set(urls.filter((u, i) => !results[i]).map(u => new URL(u).hostname))];
}
export function explain(blocked, what) {
  if (navigator.onLine === false) return 'This device is offline. The ' + what + ' needs the internet the first time.';
  if (!blocked.length) return '';
  return 'This device couldn’t reach ' + blocked.join(' or ') + ', where the ' + what + ' downloads from. School, library and church networks often block ' + (blocked.length > 1 ? 'these sites' : 'this site') + '. Try again on another network, such as at home, or ask the network’s administrator to allow ' + (blocked.length > 1 ? 'them' : 'it') + '.';
}
