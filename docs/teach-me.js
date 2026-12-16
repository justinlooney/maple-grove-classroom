// Lists every narrated Show me lesson by subject. Opening one plays it in the Show me player.
import {teach, lessons} from './teach.js?v=year-1';
import {lessonGroups} from './teach-lessons.js';
const math = Object.keys(lessons).filter(k => /^L\d+$/.test(k)).sort();
const host = document.getElementById('narratedGroups');
for (const [name, ids] of [['Math', math], ...lessonGroups]) {
  const box = document.createElement('details'); box.className = 'narrated-group';
  if (name !== 'Math') box.open = false;
  const sum = document.createElement('summary');
  sum.append(Object.assign(document.createElement('strong'), {textContent: name}), Object.assign(document.createElement('span'), {textContent: ids.length + ' lessons'}));
  const list = document.createElement('ul');
  for (const id of ids) {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.textContent = lessons[id].title; b.onclick = () => teach(id);
    li.append(b); list.append(li);
  }
  box.append(sum, list); host.append(box);
}
