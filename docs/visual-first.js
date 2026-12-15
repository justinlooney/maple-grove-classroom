// Makes classroom lessons shorter and more visual for 5th graders.
// Collapses long reading and puts a clear visual path first.

function enhanceLesson() {
  const dialog = document.getElementById('classBook');
  if (!dialog || !dialog.open) return;

  // Already enhanced?
  if (dialog.querySelector('.see-it-first')) return;

  const source = dialog.querySelector('.book-source');
  const shortcuts = dialog.querySelector('.lesson-shortcuts');
  if (!source) return;

  // Add a visual-first banner at the top of the source
  const banner = document.createElement('div');
  banner.className = 'see-it-first';
  banner.style.cssText = 'background:#e8f5ee;border:2px solid #1f6b4a;border-radius:12px;padding:12px 14px;margin:0 0 14px;text-align:center';
  const title = document.createElement('strong');
  title.textContent = 'See it first';
  title.style.display = 'block';
  title.style.fontSize = '1.15em';
  title.style.marginBottom = '6px';
  title.style.color = '#1a4d38';
  const note = document.createElement('p');
  note.textContent = 'Watch a short visual explanation, then try the work.';
  note.style.margin = '0 0 8px';
  note.style.fontSize = '0.95em';
  const link = document.createElement('a');
  link.href = 'teach-me.html';
  link.textContent = 'Open visual lessons';
  link.style.cssText = 'display:inline-block;background:#1f6b4a;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:700;min-height:44px';
  banner.append(title, note, link);
  source.prepend(banner);

  // Collapse long paragraphs into a details element
  const longBits = [...source.querySelectorAll('p, .example, details')].filter(el => el.textContent.length > 180);
  if (longBits.length > 1) {
    const details = document.createElement('details');
    details.style.marginTop = '10px';
    const sum = document.createElement('summary');
    sum.textContent = 'Show the full reading';
    sum.style.cursor = 'pointer';
    sum.style.fontWeight = '700';
    sum.style.color = '#1f6b4a';
    details.append(sum);
    longBits.forEach(el => details.append(el));
    source.append(details);
  }
}

// Watch for the dialog opening
const observer = new MutationObserver(() => enhanceLesson());
const dialog = document.getElementById('classBook');
if (dialog) {
  observer.observe(dialog, { attributes: true, attributeFilter: ['open'], childList: true, subtree: true });
  // Also run on first open
  setTimeout(enhanceLesson, 500);
}

// Run again when dialog content changes
setInterval(enhanceLesson, 800);
