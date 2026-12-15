import { read, write, today } from './learn-store.js';

const problemEl = document.getElementById('problem');
const placeEl = document.getElementById('place');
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

function makeProblem() {
  const type = Math.random();
  if (type < 0.4) {
    // Place value
    const whole = rand(1, 99);
    const tenths = rand(0, 9);
    const hundredths = rand(0, 9);
    const num = `${whole}.${tenths}${hundredths}`;
    const place = Math.random() < 0.5 ? 'tenths' : 'hundredths';
    const digit = place === 'tenths' ? tenths : hundredths;
    return {
      prompt: `In the number ${num}, what digit is in the ${place} place?`,
      display: num,
      choices: shuffle([String(digit), String((digit + 1) % 10), String((digit + 2) % 10)]),
      answer: String(digit)
    };
  } else if (type < 0.7) {
    // Compare
    const a = (rand(10, 999) / 100).toFixed(2);
    const b = (rand(10, 999) / 100).toFixed(2);
    const ans = +a > +b ? '>' : +a < +b ? '<' : '=';
    return {
      prompt: `Compare ${a} and ${b}`,
      display: `${a} ? ${b}`,
      choices: ['>', '<', '='],
      answer: ans
    };
  } else {
    // Round to nearest tenth or whole
    const n = (rand(100, 999) / 100).toFixed(2);
    const toTenth = Math.random() < 0.5;
    const rounded = toTenth
      ? (Math.round(+n * 10) / 10).toFixed(1)
      : Math.round(+n).toString();
    const wrong1 = toTenth ? (Math.floor(+n * 10) / 10).toFixed(1) : Math.floor(+n).toString();
    const wrong2 = toTenth ? (Math.ceil(+n * 10) / 10).toFixed(1) : Math.ceil(+n).toString();
    return {
      prompt: `Round ${n} to the nearest ${toTenth ? 'tenth' : 'whole number'}`,
      display: n,
      choices: shuffle([rounded, wrong1, wrong2].filter((v, i, a) => a.indexOf(v) === i)).slice(0, 3),
      answer: rounded
    };
  }
}

function render() {
  current = makeProblem();
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  problemEl.innerHTML = `<h2>${current.prompt}</h2>`;
  placeEl.innerHTML = current.display.split('').map(ch =>
    ch === '.' ? '<span class="dot">.</span>' : `<span>${ch}</span>`
  ).join('');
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
  const log = read('decimalLab', { attempts: [] });
  log.attempts.push({ date: today(), right, type: current.prompt.slice(0, 20) });
  write('decimalLab', log);
}

nextBtn.onclick = render;
render();
