// Turns on offline support. Every page loads this; the Saved work page also uses saveAll().
export const supported = 'serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname));
export const ready = supported
  ? navigator.serviceWorker.register(new URL('./sw.js', import.meta.url), {scope: new URL('./', import.meta.url).pathname}).then(() => navigator.serviceWorker.ready).catch(() => null)
  : Promise.resolve(null);
const savedKey = 'maple-offline-saved';
export function savedInfo() { try { return JSON.parse(localStorage.getItem(savedKey) || 'null'); } catch { return null; } }
// Saves every file listed in offline-files.json. onProgress gets {done, total}.
export async function saveAll(onProgress) {
  const registration = await ready;
  if (!registration?.active) throw Error('Offline saving is not available in this browser.');
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = ({data}) => {
      if (data.error) reject(Error(data.error));
      else if (data.finished) {
        const info = {version: data.version, bytes: data.bytes, failed: data.failed, at: new Date().toISOString()};
        try { localStorage.setItem(savedKey, JSON.stringify(info)); } catch { /* storage full; the files are still saved */ }
        resolve(info);
      } else onProgress?.(data);
    };
    registration.active.postMessage({type: 'save-all'}, [channel.port2]);
  });
}
export async function latestList() {
  try { const {version, bytes} = await (await fetch('offline-files.json', {cache: 'no-store'})).json(); return {version, bytes}; } catch { return null; }
}
