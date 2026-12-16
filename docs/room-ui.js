// Phone helpers for the 3D classroom: a tray that can fold down so the room shows,
// and a More menu that closes when you tap elsewhere.
const tray = document.getElementById('tray'), heading = document.getElementById('heading');
const toggle = document.createElement('button');
toggle.type = 'button'; toggle.className = 'tray-toggle'; toggle.setAttribute('aria-controls', 'tray');
function fold(min) {
  tray.classList.toggle('tray-min', min);
  toggle.setAttribute('aria-expanded', String(!min));
  toggle.textContent = min ? 'Show' : 'Hide';
}
toggle.onclick = () => fold(!tray.classList.contains('tray-min'));
tray.prepend(toggle);
fold(false);
// A new message from the room always opens the tray again.
new MutationObserver(() => fold(false)).observe(heading, {childList: true, characterData: true, subtree: true});

const more = document.querySelector('.room-more');
document.addEventListener('pointerdown', e => { if (more?.open && !more.contains(e.target)) more.open = false; });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && more?.open) { more.open = false; more.querySelector('summary').focus(); } });
