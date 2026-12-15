import { read, write, today } from './learn-store.js';

const problemEl = document.getElementById('problem');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const choicesEl = document.getElementById('choices');
const feedbackEl = document.getElementById('feedback');
const statsEl = document.getElementById('stats');
const nextBtn = document.getElementById('next');

let correct = 0, total = 0, current = null;

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function drawPrism(l, w, h) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const size = 22;
  const ox = 40, oy = 130;
  // Simple isometric-ish layers
  for (let z = 0; z < h; z++) {
    for (let y = 0; y < w; y++) {
      for (let x = 0; x < l; x++) {
        const px = ox + x * size + z * 8;
        const py = oy - y * size - z * 8;
        ctx.fillStyle = z % 2 === 0 ? '#6aa8c4' : '#4a90a4';
        ctx.strokeStyle = '#1d302b';
        ctx.lineWidth = 1;
        ctx.fillRect(px, py, size - 1, size - 1);
        ctx.strokeRect(px, py, size - 1, size - 1);
      }
    }
  }
  ctx.fillStyle = '#1d302b';
  ctx.font = '14px system-ui';
  ctx.fillText(`${l} × ${w} × ${h}`, 10, 20);
}

function makeProblem() {
  const l = rand(2, 6), w = rand(2, 5), h = rand(2, 4);
  const vol = l * w * h;
  const wrong1 = vol + rand(1, 8);
  const wrong2 = vol - rand(1, Math.min(6, vol - 1));
  const wrong3 = (l + 1) * w * h;
  return {
    l, w, h, vol,
    prompt: `What is the volume of this rectangular prism?`,
    choices: shuffle([vol, wrong1, wrong2, wrong3].filter((v, i, a) => a.indexOf(v) === i && v > 0)).slice(0, 4)
  };
}

function render() {
  current = makeProblem();
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  problemEl.innerHTML = `<h2>${current.prompt}</h2>`;
  drawPrism(current.l, current.w, current.h);
  choicesEl.innerHTML = '';
  current.choices.forEach(ch => {
    const btn = document.createElement('button');
    btn.textContent = ch;
    btn.onclick = () => check(ch);
    choicesEl.append(btn);
  });
}

function check(choice) {
  total++;
  const right = Number(choice) === current.vol;
  if (right) correct++;
  feedbackEl.textContent = right ? 'Correct!' : `Not quite. Volume is ${current.vol} cubic units.`;
  feedbackEl.className = 'feedback ' + (right ? 'correct' : 'wrong');
  choicesEl.querySelectorAll('button').forEach(b => b.disabled = true);
  statsEl.textContent = `${correct} correct out of ${total}`;
  const log = read('volumeLab', { attempts: [] });
  log.attempts.push({ date: today(), right, dims: `${current.l}x${current.w}x${current.h}` });
  write('volumeLab', log);
}

nextBtn.onclick = render;
render();
