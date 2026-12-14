// Confirms that every chapter-quiz question's evidence phrase appears in its chapter.
// Usage: node scripts/check-quizzes.mjs
import fs from 'fs';
import path from 'path';
import {fileURLToPath, pathToFileURL} from 'url';
const books = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'books');
const quizzes = (await import(pathToFileURL(path.join(books, 'quizzes.js')).href)).default;
const norm = s => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ');
let count = 0, problems = 0;
for (const [id, chapters] of Object.entries(quizzes)) {
  const book = JSON.parse(fs.readFileSync(path.join(books, id + '.json'), 'utf8'));
  if (chapters.length !== book.chapters.length) { problems++; console.log(`${id}: ${chapters.length} quiz chapters for ${book.chapters.length} book chapters`); }
  chapters.forEach((questions, i) => {
    const text = norm(book.chapters[i].title + ' ' + book.chapters[i].paragraphs.join(' '));
    for (const q of questions) {
      count++;
      if (q.length !== 6 || new Set(q.slice(1, 5)).size !== 4) { problems++; console.log(`${id} ch${i + 1}: malformed question “${q[0]}”`); }
      else if (!text.includes(norm(q[5]))) { problems++; console.log(`${id} ch${i + 1}: evidence not found: “${q[5]}”`); }
    }
  });
}
console.log(`${count} questions checked, ${problems} problems`);
process.exit(problems ? 1 : 0);
