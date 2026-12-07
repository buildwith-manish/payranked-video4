// Camera budget: at most ONE camera move per scene (design-decisions.md #7).
// Static analysis of the scene source — a heuristic, and it says so: it looks for the ways a scene can move the viewer, and
// flags a file that uses more than one of them. A "breathing accent" (a scale on one element) is not a camera move and is
// reported separately.
//   node scripts/camera_budget.mjs
import {readFileSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';

const dir = resolve('src/redesign');
const files = [...readdirSync(resolve(dir, 'scenes')).filter((f) => f.endsWith('.tsx')).map((f) => `scenes/${f}`), 'act3.tsx', 'pieces3d.tsx'];

/** Manifest of a scene: which of these appear inside its render function. */
// Ways of moving the viewer. The 3D camera is ONE family however it is expressed (a stage component, the shared act view, or
// a camera built from springs); a 2D push is another. A scene may use one family, not both.
const SOURCES = [
  {name: '3d-camera', family: '3d', re: /SlabStage|CountdownStage|CountdownWorld|actView\(|data-camera-move|const cam\b[^=\n]*=/g, move: true},
  {name: 'drift', family: 'push', re: /driftStyle\(/g, move: true},
  {name: 'breathe', family: 'push', re: /\bbreathe\(/g, move: true},
  {name: 'push', family: 'push', re: /pushStyle\(/g, move: true},
  {name: 'accent-breathe', re: /breatheK|pop\b/g, move: false},
];
/** Files that are not scenes but supply the one shared camera path. */
const SHARED = new Set(['act3.tsx', 'pieces3d.tsx']);

const rows = [];
for (const file of files) {
  const src = readFileSync(resolve(dir, file), 'utf8');
  const found = SOURCES.map((s) => ({...s, n: (src.match(s.re) ?? []).length})).filter((s) => s.n > 0);
  const moves = found.filter((s) => s.move).map((s) => s.name);
  const accents = found.filter((s) => !s.move).map((s) => s.name);
  // Distinct families, not distinct spellings: SlabStage + a spring camera is still one 3D move.
  const families = [...new Set(found.filter((s) => s.move).map((s) => s.family))];
  // two pushes are two moves even though they share a family
  const pushInstances = found.filter((s) => s.family === 'push').reduce((a, s) => a + s.n, 0);
  rows.push({file, scene: !SHARED.has(file), moves, accents, families, pushInstances});
}

const w = 26;
console.log(`${'file'.padEnd(w)} ${'camera move(s)'.padEnd(34)} accents`);
for (const r of rows) {
  if (!r.moves.length && !r.accents.length) continue;
  console.log(`${r.file.padEnd(w)} ${(r.moves.join(', ') || '-').padEnd(34)} ${r.accents.join(', ') || '-'}`);
}
const over = rows.filter((r) => r.scene && (r.families.length > 1 || r.pushInstances > 1));
console.log(`\n${rows.filter((r) => r.scene).length} scene file(s) scanned; ${over.length} with more than one camera move (families: 3d-camera / push)`);
for (const r of over) console.log(`OVER BUDGET ${r.file}: ${r.moves.join(', ')}`);
process.exit(over.length ? 1 : 0);
