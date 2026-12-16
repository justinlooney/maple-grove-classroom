import {el, button} from './learn-store.js';
import {badge} from './students-ui.js';
import {collection, pinSticker, stickers} from './rewards.js';

badge();
function render() {
  const {stars, earned, progress, pinned} = collection();
  document.querySelector('#stars').textContent = '⭐ ' + stars + (stars === 1 ? ' gold star' : ' gold stars') + ' · Earn one each day you finish a practice set.';
  const practice = el('a', 'Go to practice');
  practice.href = 'practice.html';
  document.querySelector('#stars').append(' ', practice);
  const shelf = document.querySelector('#stickers');
  shelf.replaceChildren();
  for (const [id, sticker] of Object.entries(stickers)) {
    const card = el('section', null, 'card');
    const icon = el('span', sticker.icon, 'icon');
    icon.setAttribute('aria-hidden', 'true');
    card.append(icon, el('h3', sticker.name), el('p', sticker.goal));
    if (earned[id]) {
      card.classList.add('earned');
      const onDesk = pinned === id;
      const pin = button(onDesk ? 'Remove from desk' : 'Pin to my desk', () => {
        if (!pinSticker(onDesk ? null : id)) return;
        render();
        document.querySelector('#pin-' + id).focus();
        document.querySelector('#status').textContent = sticker.name + (onDesk ? ' is back in your book.' : ' is on your desk.');
      });
      pin.id = 'pin-' + id;
      card.append(el('p', onDesk ? 'Earned · On your desk' : 'Earned'), pin);
    } else {
      card.append(el('p', progress[id] || 'Still to earn', 'muted'));
      const destinations = {editor: ['Find my writing', 'progress.html#conferences'], chapter: ['Open my bookshelf', 'reading.html'], flight: ['Visit the classroom', './']};
      const [label, url] = destinations[id] || sticker.go || ['Open Today', 'desk.html'];
      const link = el('a', label); link.href = url; card.append(link);
    }
    shelf.append(card);
  }
}
render();
window.addEventListener('pageshow', render);
