// Lists the files a family can save for offline use (Saved work → Use without internet).
// Run after adding or removing files:  node scripts/build-offline-list.mjs
// A missing file still works offline once it has been opened; this list only lets the
// "Save everything" button fetch the whole school in one go.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
const root = new URL('../docs/', import.meta.url).pathname;
const skip = [/^vendor\/web-llm/, /\.md$/, /^offline-files\.json$/, /(^|\/)\./];
const files = [];
(function walk(dir) {
  for (const name of fs.readdirSync(path.join(root, dir)).sort()) {
    const rel = dir ? dir + '/' + name : name;
    if (skip.some(r => r.test(rel))) continue;
    if (fs.statSync(path.join(root, rel)).isDirectory()) walk(rel); else files.push(rel);
  }
})('');
const hash = crypto.createHash('sha256');
let bytes = 0;
for (const f of files) { const b = fs.readFileSync(path.join(root, f)); bytes += b.length; hash.update(f).update(b); }
fs.writeFileSync(path.join(root, 'offline-files.json'), JSON.stringify({version: hash.digest('hex').slice(0, 12), bytes, files}, null, 0) + '\n');
console.log(files.length + ' files, ' + (bytes / 1048576).toFixed(1) + ' MB');
