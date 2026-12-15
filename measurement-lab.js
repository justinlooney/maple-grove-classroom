import { read, write, today } from './learn-store.js';

const problemEl = document.getElementById('problem');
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

const conversions = [
  { from: 'feet', to: 'inches', factor: 12, unit: 'in' },
  { from: 'yards', to: 'feet', factor: 3, unit: 'ft' },
  { from: 'meters', to: 'centimeters', factor: 100, unit: 'cm' },
  { from: 'kilometers', to: 'meters', factor: 1000, unit: 'm' },
  { from: 'pounds', to: 'ounces', factor: 16, unit: 'oz' },
  { from: 'kilograms', to: 'grams', factor: 1000, unit: 'g' },
  { from: 'gallons', to: 'quarts', factor: 4, unit: 'qt' },
  { from: 'liters', to: 'milliliters', factor: 1000, unit: 'mL' },
  { from: 'hours', to: 'minutes', factor: 60, unit: 'min' },
  { from: 'minutes', to: 'seconds', factor: 60, unit: 's' }
];

function makeProblem() {
  const c = conversions[rand(0, conversions.length - 1)];
  const n = rand(1, 12);
  const answer = n * c.factor;
  const wrongs = [answer + c.factor, answer - c.factor, answer + rand(1, 5)].filter(w => w > 0 && w !== answer);
  return {
    prompt: `How many ${c.to} are in ${n} ${c.from}?`,
    answer: String(answer),
    choices: shuffle([String(answer), ...wrongs.map(String)]).slice(0, 4)
  };
}

function render() {
  current = makeProblem();
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  problemEl.innerHTML = `<h2>${current.prompt}</h2>`;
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
  const log = read('measurementLab', { attempts: [] });
  log.attempts.push({ date: today(), right });
  write('measurementLab', log);
}

nextBtn.onclick = render;
render();
