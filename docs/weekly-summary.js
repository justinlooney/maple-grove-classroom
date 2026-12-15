import { read } from './learn-store.js';

const reportEl = document.getElementById('report');
const copyBtn = document.getElementById('copy');

function weekKey() {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const mon = new Date(d.setDate(diff));
  return mon.toISOString().slice(0, 10);
}

function build() {
  const week = weekKey();
  const labs = {
    'Fraction lab': read('fractionLab', { attempts: [] }).attempts || [],
    'Decimal lab': read('decimalLab', { attempts: [] }).attempts || [],
    'Volume lab': read('volumeLab', { attempts: [] }).attempts || [],
    'Coordinate lab': read('coordinateLab', { attempts: [] }).attempts || [],
    'Measurement lab': read('measurementLab', { attempts: [] }).attempts || []
  };
  let lines = [`Maple Grove · Week of ${week}\n`];
  let any = false;
  for (const [name, attempts] of Object.entries(labs)) {
    const weekAttempts = attempts.filter(a => a.date >= week);
    if (weekAttempts.length) {
      any = true;
      const right = weekAttempts.filter(a => a.right).length;
      lines.push(`${name}: ${right}/${weekAttempts.length} correct`);
    }
  }
  if (!any) lines.push('No lab practice recorded this week yet.');
  lines.push('\nLessons and notebook work are tracked in the parent dashboard.');
  return lines.join('\n');
}

const text = build();
reportEl.textContent = text;
copyBtn.onclick = async () => {
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => copyBtn.textContent = 'Copy summary', 2000);
  } catch {
    alert('Select the text and copy it manually.');
  }
};
