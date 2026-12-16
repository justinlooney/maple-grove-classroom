# Maple Grove Classroom

A fictional fifth-grade classroom set in 1988–89. Walk to a desk, follow a 180-day school year, and save your work between visits. The public edition uses fictional characters and original illustrations.

## GitHub Pages

[Open the classroom](https://justinlooney.github.io/maple-grove-classroom/). GitHub Pages serves the root of the `gh-pages` branch. The source site lives in `docs/` on `main`.

To publish future changes directly from `main`, open **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/docs**, then save.

## Learning tools

Beside the daily lessons, four pages support practice, reading and progress checks:

- **Practice** (`practice.html`): a 24-problem math placement check, daily 10-problem spaced review, one-minute multiplication and division fact rounds, and 36 weekly spelling lists with a self-checking test. Missed notebook and benchmark problems come back sooner; mastered skills come back later.
- **Reading** (`reading.html`): four complete public-domain novels (*The Secret Garden*, *The Wind in the Willows*, *Black Beauty*, *Treasure Island*) with a quiz for every chapter, a short nonfiction article for each of the 36 weeks, and a reading log with a daily goal.
- **Year-end benchmark** (`benchmark.html`): math, reading, language and science sections in the style of a state test, with a printable report by strand.
- **Grown-ups** (`parent.html`): a PIN-protected dashboard showing filed work, first-try accuracy by subject, written answers waiting for review (approve, or ask for a redo with a note the student sees), skills to practice, and practice, reading and benchmark activity.

Before handing in written work, students rate their own answer on three checks. Every chapter-quiz question cites a phrase from its chapter; run `node scripts/check-quizzes.mjs` after editing `docs/books/quizzes.js` to confirm each phrase is still in the right chapter.

## Students, Show me and earlier skills

- **Students:** add each child under **Saved work → Students** (rename or remove them in **Grown-ups**). Each student has their own school day, notebooks, practice, reading and benchmark; Mrs. Ellis greets them by name. The parent PIN and helper settings are shared. A backup includes every student. Work still lives in one browser; move it with a backup.
- **Show me** (`teach.js`, `teach-lessons.js`): 50 narrated lessons that build a picture step by step while each step is read aloud and captioned. Math has 31 (place-value charts, fraction bars, number lines, arrays, area models, grids, angles, tables). Grammar has 10, with sentence pictures that label subjects, verbs and clauses and mark what was added, removed or wrong. Science has 6, and writing has 3, using flow and checklist pictures. The notebook's See it step offers the lesson that fits the day (`lessonForSubject`), and `teach-me.html` lists them all.
- **Your own videos:** add a YouTube ID or a video file for any lesson in `docs/videos.js` (instructions are in the file). “Show me” then shows a “Watch the video” section.
- **Earlier skills** (Practice): 16 fourth-grade review units, each with an explanation, a worked example, Show me and eight fresh practice problems. Units that support missed placement or practice skills are marked “Suggested for you.”

## Optional AI helper

A parent can turn on two small helpers in **Grown-ups → AI helper**. Both are off by default.

- **Writing coach** (composition only): before handing in, the student can ask up to three times per page for one strength and one next step. The parent sees the coach's suggestion and its 1–3 estimates beside the student's self-rating. The coach never grades, approves or rewrites work.
- **Question help**: up to five short questions per page about one notebook question. The helper is told to give hints only. It never sees the answer key, and a reply that names an accepted answer is replaced with the teacher's hint. Questions that look like personal information (phone numbers, addresses, links) are not sent to the model.

The model runs entirely in the browser with [WebLLM](https://github.com/mlc-ai/web-llm) 0.2.89 (Apache-2.0, bundled in `docs/vendor/web-llm-0.2.89/` with its license) over WebGPU, so nothing a student types leaves the device. A parent prepares it once on each computer; the weights download from Hugging Face and stay cached in the browser. Choices: Llama 3.2 1B (about 0.9 GB), Llama 3.2 3B (about 2.3 GB, recommended) or Phi-4 mini (about 3.4 GB). The Llama models use Meta's Llama 3.2 Community License and Phi-4 mini uses the MIT license. Every exchange is listed in the parent dashboard and included in Saved work backups. It needs a recent Chrome or Edge on a computer; other browsers show a message instead.

## Saved work

Answers are stored in the current browser. To move to a new address or another device, select **Saved work → Download backup** in the old classroom, then open **Saved work → Restore a backup** in the new classroom. The backup stays on your device.

## Run locally

From the repository root run `python -m http.server 8000 --directory docs` and visit `http://localhost:8000`. The optional curriculum builder uses Python and ReportLab.

## Recording your own voice for "Show me"

On the parent dashboard, open "Record lessons." Choose a lesson, record each step and download the zip file. Unzip it into `docs/audio/teach/`, then paste the line the page shows into `docs/teach-voices.js`. Any step you skip is read by the narrator.
## Offline use

`docs/sw.js` makes Maple Grove work without internet. Online, it always fetches the newest files first. If the connection is missing or takes longer than 4 seconds, it uses the saved copy.

On Saved work, "Save the whole school on this device" downloads every file listed in `docs/offline-files.json`. After adding or removing files, run `node scripts/build-offline-list.mjs` to refresh that list. A file missing from the list still works offline once it has been opened.

## Student pages

- **Today** (`desk.html`): the week strip, the next lesson and the day's path, including breaks.
- **Lessons**: each notebook lesson goes one step at a time: Listen, See it, Try, Check. Check marks the work and links back to the first question that needs another look.
- **Rewards** (`rewards.js`): 17 badges earned from what the student does (streaks of 3, 7 and 21 days; finishing week 1, 45, 90 and 180 school days; 10 and 50 math skills and 5 grammar topics mastered; chapter quizzes; 600 reading minutes; a benchmark; a weekly goal met; plus the editor, chapter and flight stickers). Locked badges show progress. A learning streak counts days in a row with practice, reading, labs, a benchmark or a handed-in lesson (lessons record `filedOn` from now on). Today shows the streak and a weekly goal the student picks: practice sets, reading minutes or lessons handed in. A gold star marks each day with a daily practice set; one-skill and grammar sets don't earn it.
- **My year** (`year.html`): the 36 weeks by quarter, with milestones and badges. Tap a week to open it in My week (`my-week.html?week=N`).
- **Weekly summary** (`weekly-summary.html`, Grown-ups): lessons for the school week by subject, plus practice, reading, labs and benchmark for the calendar week (Monday to Sunday). Share (on phones), copy as plain text, or print and save as a PDF. Grown-ups shows a reminder from Friday to Sunday.
- **My skills** (on My year): skills for Math (180 lessons), Grammar (36 weekly topics), Science (37 Florida benchmarks) and History (70 benchmarks), each marked Mastered, Ready to review, Practicing, Not started or Coming later. Math and grammar use Practice review boxes (box 4 or higher is mastered); tap a skill for five problems on it (`practice.html?skill=DAY`, `practice.html?grammar=WEEK`). Science and history are judged from notebook pages: two pages filed with no missed answers counts as mastered, and a missed answer on the latest page asks for a review of that day. The list comes from `docs/skill-index.js`; rebuild it with `node scripts/build-skill-index.mjs` after changing the course data.
- **Classroom** (`index.html?room=1`): the walkable 3D room. On a phone the message tray folds down, and grown-up links sit under **More**.

## Shared look and navigation

`docs/theme.css` holds the fonts, colors and buttons. The fonts are Atkinson Hyperlegible and Fraunces, stored in `docs/fonts/` under the SIL Open Font License. `docs/site-nav.js` draws the header. Mark a page with `<body data-area="student" data-tab="today|classroom|practice|reading">` or `<body data-area="grownups">`, then load `site-nav.js`.
