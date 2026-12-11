// Writes src/shorts/lines.text.json: script line id -> the spoken text (the [tag] stripped), straight from scripts/lines.csv.
// The shorts' burned-in captions need the text of every voice line, and src/redesign/voice.words.json only holds timings.
//   node scripts/shorts_line_text.mjs           write
//   node scripts/shorts_line_text.mjs --check   exit 1 if the file is out of date
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const root = resolve('.');
const check = process.argv.includes('--check');
const csv = readFileSync(resolve(root, 'scripts/lines.csv'), 'utf8');

// Minimal CSV reader (quoted fields, doubled quotes).
const rows = [];
let row = [];
let cell = '';
let q = false;
for (let i = 0; i < csv.length; i++) {
  const ch = csv[i];
  if (q) {
    if (ch === '"' && csv[i + 1] === '"') { cell += '"'; i++; }
    else if (ch === '"') q = false;
    else cell += ch;
  } else if (ch === '"') q = true;
  else if (ch === ',') { row.push(cell); cell = ''; }
  else if (ch === '\n' || ch === '\r') {
    if (ch === '\r' && csv[i + 1] === '\n') i++;
    row.push(cell); cell = '';
    if (row.some((c) => c !== '')) rows.push(row);
    row = [];
  } else cell += ch;
}
if (cell !== '' || row.length) { row.push(cell); rows.push(row); }

const out = {};
for (const [id, text] of rows.slice(1)) out[id] = text.replace(/^\s*\[[^\]]*\]\s*/, '').trim();
const json = `${JSON.stringify(out, null, 1)}\n`;
const dest = resolve(root, 'src/shorts/lines.text.json');
if (check) {
  let cur = '';
  try { cur = readFileSync(dest, 'utf8'); } catch { /* missing */ }
  if (cur !== json) { console.error('FAIL src/shorts/lines.text.json is out of date; run node scripts/shorts_line_text.mjs'); process.exit(1); }
  console.log('ok src/shorts/lines.text.json');
} else {
  writeFileSync(dest, json);
  console.log(`wrote ${dest} (${Object.keys(out).length} lines)`);
}
