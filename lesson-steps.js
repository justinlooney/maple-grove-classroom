// Shows a lesson notebook one step at a time: Listen, See it, Try, Check.
// It runs after the notebook draws itself and only shows or hides what the notebook built,
// so saving, checking and handing in keep working exactly as before. The open step is kept
// in `shown.step`, which survives the notebook's redraws.
const NAMES = {listen: 'Listen', see: 'See it', try: 'Try', check: 'Check'};
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };

export function lessonSteps(book, ctx) {
  const {shown, matches, subject, showMe, closeBook, rerender} = ctx;
  const source = book.querySelector('.book-source'), work = book.querySelector('.book-work');
  if (!shown || !source || !work) return;
  const {l, p} = shown, locked = p.done || shown.archived;
  const guided = !!(l.together && !p.guidedOK && !locked);
  const hasSee = [...source.children].some(n => n.dataset.step === 'see') || !!showMe;
  const order = ['listen', ...(hasSee ? ['see'] : []), 'try', 'check'];
  // Where to start: filed work opens on Check; work in progress opens on Try.
  if (!order.includes(shown.step)) {
    shown.step = locked || p.reviewReady ? 'check'
      : guided ? (p.guided ? 'try' : 'listen')
      : Object.keys(p.answers || {}).length || p.guidedOK ? 'try' : 'listen';
  }
  const step = shown.step;
  book.classList.add('stepped');
  book.querySelector('.lesson-shortcuts')?.classList.add('step-off');

  // Step tabs
  const tabs = el('nav', null, 'step-tabs'); tabs.setAttribute('aria-label', 'Lesson steps');
  const list = el('ol');
  order.forEach((key, i) => {
    const b = el('button', null, 'step-tab'); b.type = 'button';
    b.append(el('span', String(i + 1), 'step-num'), el('span', NAMES[key]));
    if (key === step) b.setAttribute('aria-current', 'step');
    if (order.indexOf(key) < order.indexOf(step)) b.classList.add('passed');
    const blocked = key === 'check' && guided;
    if (blocked) { b.disabled = true; b.title = 'Finish “Try one with me” first'; }
    b.onclick = () => go(key);
    const li = el('li'); li.append(b); list.append(li);
  });
  tabs.append(list);
  book.querySelector('.step-tabs')?.remove();
  const top = book.querySelector('.book-top');
  (book.querySelector('.save-bar') || top).after(tabs);

  // Show only this step's part of the notebook.
  const wrap = source.parentElement;
  wrap.dataset.step = step;
  const inSee = n => n.dataset.step === 'see';
  // A class rather than `hidden`: some notebook styles set display and would override it.
  for (const child of source.children) child.classList.toggle('step-off', step === 'listen' ? inSee(child) : step === 'see' ? !inSee(child) : true);
  source.classList.toggle('step-off', step === 'try' || step === 'check');
  work.classList.toggle('step-off', step === 'listen' || step === 'see');
  book.querySelector('.see-it-first')?.remove();
  // The narrator and status line stay with Listen; Show me joins See it.
  book.querySelector('.step-showme')?.remove();
  source.querySelector('.step-heading')?.remove();
  if (step === 'see') { const h = el('h3', 'See it: watch the example', 'step-heading'); source.prepend(h); }
  if (step === 'see' && showMe) { const box = el('div', null, 'step-showme'); box.append(showMe); source.append(box); }

  // Check: a results card above the marked answers.
  work.querySelector('.step-results')?.remove();
  if (step === 'check') {
    const card = results();
    work.prepend(card);
    // Bring the results card into view just under the step tabs (the notebook scrolls to the answers).
    requestAnimationFrame(() => { book.scrollTop += card.getBoundingClientRect().top - book.getBoundingClientRect().top - tabs.offsetHeight - 12; });
  }

  // Footer: Back and Next. Next on Try and Check presses the notebook's own button.
  book.querySelector('.step-foot')?.remove();
  const foot = el('div', null, 'step-foot'), i = order.indexOf(step);
  const back = el('button', 'Back', 'plain'); back.type = 'button'; back.disabled = i === 0; back.onclick = () => go(order[i - 1]);
  const realCheck = work.querySelector('[data-role="check"]');
  let nextLabel, nextAction;
  if (step === 'listen' || step === 'see') { nextLabel = 'Next: ' + NAMES[order[i + 1]] + (order[i + 1] === 'try' ? ' it' : ''); nextAction = () => go(order[i + 1]); }
  else if (realCheck) {
    nextLabel = realCheck.textContent;
    nextAction = () => { if (!guided) shown.step = 'check'; realCheck.click(); };
  } else { nextLabel = 'Close book'; nextAction = closeBook; }
  const next = el('button', nextLabel, 'step-next'); next.type = 'button'; next.onclick = nextAction;
  foot.append(back, next);
  book.append(foot);

  function go(key) {
    shown.step = key;
    lessonSteps(book, ctx);
    const target = key === 'try' || key === 'check' ? work : source;
    target.tabIndex = -1; target.focus({preventScroll: true}); book.scrollTop = 0;
    // Land the step's first line just under the sticky step tabs, not behind them.
    const spread = book.querySelector('.book-spread') || book, bar = book.querySelector('.step-tabs');
    spread.style.scrollMarginTop = ((bar?.offsetHeight || 0) + 8) + 'px';
    spread.scrollIntoView({block: 'start'});
  }
  function results() {
    const box = el('section', null, 'step-results'); box.setAttribute('aria-label', 'Results');
    const items = l.items || [], auto = items.map((it, n) => [it, n]).filter(([it]) => it.answer !== undefined);
    const right = auto.filter(([it, n]) => String(p.answers?.[n] || '').trim() && matches(p.answers[n], it.answer, subject, it.form)).length;
    const blank = items.findIndex((it, n) => !String(p.answers?.[n] || '').trim());
    const wrong = auto.find(([it, n]) => String(p.answers?.[n] || '').trim() && !matches(p.answers[n], it.answer, subject, it.form));
    let title, note, fix = null;
    if (locked) { title = p.home?.status === 'Redo' ? 'Please redo this page' : 'Filed in your class folder'; note = p.home?.note ? 'Note from home: ' + p.home.note : auto.length ? right + ' of ' + auto.length + ' checked answers were right.' : 'Your written work is saved.'; }
    else if (blank !== -1) { title = 'Not finished yet'; note = 'Question ' + (blank + 1) + ' is still blank.'; fix = blank; }
    else if (wrong) { title = right + ' of ' + auto.length + ' right'; note = 'Question ' + (wrong[1] + 1) + ' needs another look. ' + (wrong[0].hint || ''); fix = wrong[1]; }
    else if (p.reviewReady) { title = auto.length ? 'All ' + auto.length + ' checked answers are right' : 'Ready to hand in'; note = 'Read the examples beside your written answers, revise if you like, rate your writing and tick the review box. Then hand it in.'; }
    else { title = 'Ready to check'; note = 'Press “Check my work” to see how you did.'; }
    box.append(el('h3', title), el('p', note));
    if (fix !== null) {
      const b = el('button', 'Fix question ' + (fix + 1), 'plain'); b.type = 'button';
      b.onclick = () => { shown.step = 'try'; shown.spread = Math.floor(fix / 5); rerender(); };
      box.append(b);
    }
    return box;
  }
}
