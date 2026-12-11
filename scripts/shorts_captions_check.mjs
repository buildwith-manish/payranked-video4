// Prints the caption pages of every short (film seconds -> short seconds) and checks them against the voice:
//   * every page is at most two lines (estimated from the measured Satoshi advance) and no page is a lone word;
//   * every caption word starts within TOL seconds of the same word in the raw word timer (scripts/vo-words.json) when it can be matched.
//   node scripts/shorts_captions_check.mjs            exit 1 on a failed check
import {build} from 'esbuild';
import {mkdirSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const TOL = 0.45; // the film's anchors put a few words after a spoken figure up to ~0.4 s early (see docs/shorts/plan.md)
const EM = 0.5; // measured Satoshi 800 advance per character, in em
const LINE_PX = 840 - 64;
const FONT = 60;

mkdirSync('out', {recursive: true});
const out = path.resolve('out/shorts-captions-check.bundle.mjs'); // inside the repo so react/remotion resolve
await build({
  stdin: {contents: "export * from './src/shorts/captions.ts'; export {SHORTS, shortTiming} from './src/shorts/config.ts'; export {pagesOf} from './src/shorts/pages.ts';", resolveDir: process.cwd(), sourcefile: 'entry.ts', loader: 'ts'},
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', external: ['react', 'remotion', 'react-dom'],
  loader: {'.json': 'json', '.tsx': 'tsx'},
  jsx: 'automatic',
});
const m = await import(pathToFileURL(out).href);
const raw = JSON.parse(readFileSync('scripts/vo-words.json', 'utf8'));
const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
let bad = 0;
const fail = (msg) => { bad++; console.log(`  FAIL ${msg}`); };
const lines2 = (words) => {
  let lines = 1; let w = 0;
  for (const t of words) {
    const px = (t.length + 1) * EM * FONT;
    if (w && w + px - EM * FONT > LINE_PX) { lines++; w = px; } else w += px;
  }
  return lines;
};
for (const spec of m.SHORTS) {
  const T = m.shortTiming(spec);
  const shift = (T.preFrames - T.startFrame) / 60; // film s -> short s
  console.log(`\n${spec.comp}: ${T.totalFrames} frames (${(T.totalFrames / 60).toFixed(2)} s), voice ends film ${spec.voiceEnd.toFixed(2)} -> short ${(spec.voiceEnd + shift).toFixed(2)}, picture held from short ${(spec.freezeAt + shift).toFixed(2)}, window ends short ${((T.startFrame + T.windowFrames) / 60 + shift).toFixed(2)}`);
  const pages = m.pagesOf(spec);
  for (const p of pages) {
    const txt = p.words.map((w) => w.text).join(' ');
    const n = lines2(p.words.map((w) => w.text));
    console.log(`  ${(p.from + shift).toFixed(2).padStart(6)}-${(p.to + shift).toFixed(2).padStart(6)}  [${n} line${n > 1 ? 's' : ''}] ${txt}`);
    if (n > 2) fail(`page has ${n} lines: ${txt}`);
    if (p.words.length < 2) fail(`lone word page: ${txt}`);
    if (p.to + 1e-6 < p.words[p.words.length - 1].start) fail(`page ends before its last word starts: ${txt}`);
  }
  // compare with the raw word timer, line by line (clip-local seconds)
  let compared = 0; let worst = 0;
  for (const scene of spec.scenes) {
    m.sceneLineIds(scene).forEach((id, idx) => {
      const rw = Object.entries(raw).find(([k]) => k.endsWith(`_${id}`))?.[1] ?? [];
      const t0 = m.lineStart(scene, idx);
      let r = 0;
      for (const w of m.lineWords(scene, idx)) {
        const k = norm(w.text);
        if (!k) continue;
        const j = rw.findIndex((x, n) => n >= r && norm(x[0]) === k);
        if (j < 0) continue; // numbers ("$93,000") and words the recogniser heard differently are not matched
        r = j + 1;
        const d = w.start - t0 - rw[j][1];
        compared++; worst = Math.max(worst, Math.abs(d));
        if (Math.abs(d) > TOL) fail(`${id} "${w.text}" starts ${d > 0 ? '+' : ''}${d.toFixed(2)} s from the raw word timer`);
      }
    });
  }
  console.log(`  compared ${compared} words with the raw word timer, worst difference ${worst.toFixed(2)} s`);
}
if (bad) { console.log(`\n${bad} problem(s)`); process.exit(1); }
console.log('\ncaptions ok');
