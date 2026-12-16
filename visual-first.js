// Makes classroom lessons shorter and more visual for 5th graders.
// Puts a clear visual path first and hides long reading by default.

function enhanceLesson() {
  const dialog = document.getElementById('classBook');
  if (!dialog || !dialog.open) return;
  // The step-by-step notebook (lesson-steps.js) already puts the reading, the example and
  // Show me in their own steps, so leave those lessons alone.
  if (dialog.classList.contains('stepped')) return;
  if (dialog.querySelector('.see-it-first')) return;

  const source = dialog.querySelector('.book-source');
  if (!source) return;

  // Guess subject from URL or heading
  const url = location.search || '';
  const heading = (document.getElementById('heading')?.textContent || '').toLowerCase();
  let visualLink = 'teach-me.html';
  let visualLabel = 'Open visual lessons';
  if (url.includes('science') || heading.includes('science') || heading.includes('mystery')) {
    visualLink = 'science-visual.html';
    visualLabel = 'Science pictures';
  } else if (url.includes('history') || heading.includes('history') || heading.includes('clove')) {
    visualLink = 'history-visual.html';
    visualLabel = 'History pictures';
  }

  // Visual-first banner
  const banner = document.createElement('div');
  banner.className = 'see-it-first';
  banner.style.cssText = 'background:#e8f5ee;border:2px solid #1f6b4a;border-radius:14px;padding:16px;margin:0 0 16px;text-align:center';
  banner.innerHTML = `
    <strong style="display:block;font-size:1.25em;margin-bottom:6px;color:#1a4d38">Show me</strong>
    <p style="margin:0 0 12px;font-size:1em">Look at a short picture lesson, then try the work.</p>
    <a href="${visualLink}" style="display:inline-block;background:#1f6b4a;color:#fff;padding:12px 22px;border-radius:12px;text-decoration:none;font-weight:700;font-size:1.05em;min-height:48px">${visualLabel}</a>
    <div style="margin-top:10px;font-size:0.9em"><a href="teach-me.html" style="color:#1f6b4a">All picture lessons</a></div>
  `;
  source.prepend(banner);

  // Hide long text behind a details toggle
  const longBits = [...source.querySelectorAll('p, .example, details, ul, ol')].filter(el => {
    if (el.closest('.see-it-first')) return false;
    return el.textContent.trim().length > 100;
  });
  if (longBits.length) {
    const details = document.createElement('details');
    details.style.marginTop = '8px';
    const sum = document.createElement('summary');
    sum.textContent = 'Show the full reading (optional)';
    sum.style.cssText = 'cursor:pointer;font-weight:700;color:#1f6b4a;padding:8px 0';
    details.append(sum);
    longBits.forEach(el => details.append(el));
    source.append(details);
  }
}

const observer = new MutationObserver(() => enhanceLesson());
const dialog = document.getElementById('classBook');
if (dialog) {
  observer.observe(dialog, { attributes: true, attributeFilter: ['open'], childList: true, subtree: true });
  setTimeout(enhanceLesson, 400);
}
setInterval(enhanceLesson, 600);
