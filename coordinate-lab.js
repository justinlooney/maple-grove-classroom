import { read, write, today } from './learn-store.js';

const problemEl = document.getElementById('problem');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const choicesEl = document.getElementById('choices');
const feedbackEl = document.getElementById('feedback');
const statsEl = document.getElementById('stats');
const nextBtn = document.getElementById('next');

let correct = 0, total = 0, current = null;
const size = 10; // 0–10 grid
const cell = 28;
const offset = 30;

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function drawGrid(points = []) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 1;
  for (let i = 0; i <= size; i++) {
    const p = offset + i * cell;
    ctx.beginPath();
    ctx.moveTo(p, offset);
    ctx.lineTo(p, offset + size * cell);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(offset, p);
    ctx.lineTo(offset + size * cell, p);
    ctx.stroke();
  }
  ctx.strokeStyle = '#1d302b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(offset, offset);
  ctx.lineTo(offset, offset + size * cell);
  ctx.lineTo(offset + size * cell, offset + size * cell);
  ctx.stroke();
  ctx.fillStyle = '#1d302b';
  ctx.font = '12px system-ui';
  for (let i = 0; i <= size; i += 2) {
    ctx.fillText(i, offset + i * cell - 4, offset + size * cell + 16);
    ctx.fillText(i, offset - 16, offset + size * cell - i * cell + 4);
  }
  points.forEach(([x, y], i) => {
    const px = offset + x * cell;
    const py = offset + size * cell - y * cell;
    ctx.fillStyle = i === 0 ? '#c0392b' : '#2980b9';
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
  });
}

function makeProblem() {
  const type = Math.random() < 0.5 ? 'identify' : 'distance';
  if (type === 'identify') {
    const x = rand(1, 9), y = rand(1, 9);
    const wrongs = [
      [x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]
    ].filter(([a, b]) => a >= 0 && a <= 10 && b >= 0 && b <= 10);
    const choices = shuffle([[x, y], ...wrongs.slice(0, 3)]).map(([a, b]) => `(${a}, ${b})`);
    return {
      type, prompt: 'What are the coordinates of the red point?',
      points: [[x, y]],
      answer: `(${x}, ${y})`,
      choices
    };
  } else {
    const x1 = rand(1, 8), y1 = rand(1, 8);
    const horizontal = Math.random() < 0.5;
    const x2 = horizontal ? x1 + rand(1, 3) : x1;
    const y2 = horizontal ? y1 : y1 + rand(1, 3);
    const dist = Math.abs(x2 - x1) + Math.abs(y2 - y1);
    const wrongs = [dist + 1, dist - 1, dist + 2].filter(d => d > 0);
    return {
      type, prompt: 'What is the distance between the two points (along the grid lines)?',
      points: [[x1, y1], [x2, y2]],
      answer: String(dist),
      choices: shuffle([String(dist), ...wrongs.map(String)]).slice(0, 4)
    };
  }
}

function render() {
  current = makeProblem();
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  problemEl.innerHTML = `<h2>${current.prompt}</h2>`;
  drawGrid(current.points);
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
  const right = String(choice) === String(current.answer);
  if (right) correct++;
  feedbackEl.textContent = right ? 'Correct!' : `Not quite. The answer is ${current.answer}.`;
  feedbackEl.className = 'feedback ' + (right ? 'correct' : 'wrong');
  choicesEl.querySelectorAll('button').forEach(b => b.disabled = true);
  statsEl.textContent = `${correct} correct out of ${total}`;
  const log = read('coordinateLab', { attempts: [] });
  log.attempts.push({ date: today(), right, type: current.type });
  write('coordinateLab', log);
}

nextBtn.onclick = render;
render();
