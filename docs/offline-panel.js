import {supported, ready, saveAll, savedInfo, latestList} from './offline.js';
const $ = id => document.getElementById(id);
const mb = n => (n / 1048576).toFixed(1) + ' MB';
async function show() {
  if (!supported) { $('offlineStatus').textContent = 'This browser cannot save Maple Grove for offline use. Pages still work whenever you are online.'; return; }
  const registration = await ready;
  if (!registration) { $('offlineStatus').textContent = 'Offline support could not start in this browser (private browsing can block it).'; return; }
  const info = savedInfo(), list = await latestList(), latest = list?.version;
  const when = info ? new Date(info.at).toLocaleDateString() : null;
  $('offlineStatus').textContent = !info ? 'Pages you open are kept for offline use. To use every lesson without internet, save the whole school (about ' + (list ? mb(list.bytes) : 'a few MB') + ').'
    : latest && latest !== info.version ? 'Saved for offline use on ' + when + '. Maple Grove has been updated since, so save again to get the newest lessons.'
    : 'Saved for offline use on ' + when + ' (' + mb(info.bytes) + '). The whole school works without internet on this device.';
  $('saveOffline').hidden = false;
  $('saveOffline').textContent = info ? 'Save again' : 'Save the whole school on this device';
}
$('saveOffline').onclick = async () => {
  const button = $('saveOffline'), bar = $('offlineProgress');
  button.disabled = true; bar.hidden = false; bar.value = 0; $('offlineMessage').textContent = 'Saving…';
  try {
    const info = await saveAll(({done, total}) => { bar.value = Math.round(done / total * 100); });
    $('offlineMessage').textContent = info.failed ? 'Saved, except ' + info.failed + ' files that could not be downloaded. Try again with a steadier connection.' : 'Done. Maple Grove now works on this device without internet.';
  } catch (error) { $('offlineMessage').textContent = 'Could not save for offline use: ' + error.message; }
  button.disabled = false; bar.hidden = true; show();
};
show();
