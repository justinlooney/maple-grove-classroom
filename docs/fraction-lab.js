import { read, write, today } from './learn-store.js';

const problemEl = document.getElementById('problem');
const barsEl = document.getElementById('bars');
const choicesEl = document.getElementById('choices');
const feedbackEl = document.getElementById('feedback');
const statsEl = document.getElementById('stats');
const nextBtn = document.getElementById('next');

let correct = 0;
let total = 0;
let current = null;

function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function simplify(n, d) { const g = gcd(n, d); return [n / g, d / g]; }
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function makeProblem() {
  const type = Math.random() < 0.5 ? 'compare' : 'equivalent';
  if (type === 'compare') {
    const d1 = rand(2, 12), n1 = rand(1, d1 - 1);
    const d2 = rand(2, 12), n2 = rand(1, d2 - 1);
    const v1 = n1 / d1, v2 = n2 / d2;
    const answer = v1 > v2 ? '>' : v1 < v2 ? '<' : '=';
    return {
      type: 'compare',
      prompt: `Which is larger?`,
      left: [n1, d1],
      right: [n2, d2],
      choices: ['>', '<', '='],
      answer
    };
  } else {
    const d = rand(2, 10), n = rand(1, d - 1);
    const mult = rand(2, 4);
    const eq = [n * mult, d * mult];
    const wrong1 = [n + 1, d * mult];
    const wrong2 = [n * mult, d + 1];
    const choices = shuffle([eq, wrong1, wrong2].map(([a, b]) => `${a}/${b}`));
    return {
      type: 'equivalent',
      prompt: `Which fraction is equivalent to ${n}/${d}?`,
      left: [n, d],
      choices,
      answer: `${eq[0]}/${eq[1]}`
    };
  }
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function bar(n, d) {
  const pct = Math.round((n / d) * 100);
  return `<div class="bar"><span style="width:${pct}%"></span></div><div>${n}/${d}</div>`;
}

function render() {
  current = makeProblem();
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  problemEl.innerHTML = `<h2>${current.prompt}</h2>`;
  if (current.type === 'compare') {
    barsEl.innerHTML = `<div class="bar-group">${bar(...current.left)}</div><div class="bar-group">${bar(...current.right)}</div>`;
  } else {
    barsEl.innerHTML = `<div class="bar-group">${bar(...current.left)}</div>`;
  }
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
  const right = choice === current.answer;
  if (right) correct++;
  feedbackEl.textContent = right ? 'Correct!' : `Not quite. The answer is ${current.answer}.`;
  feedbackEl.className = 'feedback ' + (right ? 'correct' : 'wrong');
  choicesEl.querySelectorAll('button').forEach(b => b.disabled = true);
  statsEl.textContent = `${correct} correct out of ${total}`;
  const log = read('fractionLab', { attempts: [] });
  log.attempts.push({ date: today(), right, type: current.type });
  write('fractionLab', log);
}

nextBtn.onclick = render;
render();
