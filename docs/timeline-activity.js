export function timelineActivity() {
  const section = document.createElement('section');
  section.className = 'timeline-activity';
  section.setAttribute('aria-label', 'Timeline example and drawing steps');
  section.innerHTML = `
    <figure>
      <img src="history-timeline.svg" width="512" height="320"
        alt="Timeline from 1550 to 1800 with marks every 50 years. St. Augustine, 1565. Jamestown, 1607. Declaration of Independence, 1776. The first two dots are closer together.">
      <figcaption>Find Jamestown. Its dot is just past 1600.</figcaption>
    </figure>
    <h2>Draw your own timeline</h2>
    <ol>
      <li>Draw a line. Mark every inch from 1550 to 1800. Count by 50s.</li>
      <li>Add a dot for each event. Label it with the year and what happened.</li>
      <li>Circle the two events closest together.</li>
    </ol>`;
  return section;
}
