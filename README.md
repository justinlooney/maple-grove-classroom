# Maple Grove Classroom

A fictional fifth-grade classroom set in 1988–89. Walk to a desk, follow a 180-day school year, and save your work between visits. The public edition uses fictional characters and original illustrations.

## GitHub Pages

[Open the classroom](https://justinlooney.github.io/maple-grove-classroom/). GitHub Pages serves the root of the `gh-pages` branch. The source site lives in `docs/` on `main`.

To publish future changes directly from `main`, open **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/docs**, then save.

## Learning tools

Beside the daily lessons, four pages support practice, reading and progress checks:

- **Practice room** (`practice.html`): a 24-problem math placement check, daily 10-problem spaced review, one-minute multiplication and division fact rounds, and 36 weekly spelling lists with a self-checking test. Missed notebook and benchmark problems come back sooner; mastered skills come back later.
- **Reading corner** (`reading.html`): four complete public-domain novels (*The Secret Garden*, *The Wind in the Willows*, *Black Beauty*, *Treasure Island*) with a quiz for every chapter, a short nonfiction article for each of the 36 weeks, and a reading log with a daily goal.
- **Year-end benchmark** (`benchmark.html`): math, reading, language and science sections in the style of a state test, with a printable report by strand.
- **For parents** (`parent.html`): a PIN-protected dashboard showing filed work, first-try accuracy by subject, written answers waiting for review (approve, or ask for a redo with a note the student sees), skills to practice, and practice, reading and benchmark activity.

Before handing in written work, students rate their own answer on three checks. Every chapter-quiz question cites a phrase from its chapter; run `node scripts/check-quizzes.mjs` after editing `docs/books/quizzes.js` to confirm each phrase is still in the right chapter.

## Saved work

Answers are stored in the current browser. To move to a new address or another device, select **Saved work → Download backup** in the old classroom, then open **Saved work → Restore a backup** in the new classroom. The backup stays on your device.

## Run locally

From the repository root run `python -m http.server 8000 --directory docs` and visit `http://localhost:8000`. The optional curriculum builder uses Python and ReportLab.
