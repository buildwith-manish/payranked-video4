// Guardrails for the redesign: the registry, the project timeline and the voice must agree. Run in CI with `tsc`.
//   node scripts/redesign_check.mjs            check, exit 1 on any failure
//   node scripts/redesign_check.mjs --json f   also write the findings as JSON
// Checks
//   1. every scene id in video.project.json is in src/redesign/registry.ts (OWNED) or on PLACEHOLDER, and no OWNED key is unknown
//   2. scene ids are unique, every duration > 0, and the timeline has not drifted from the recorded total
//   3. every scene's line ids exist in scripts/lines.csv, every csv line is used exactly once, and the voice clips fit the scene
//   4. countdown-world CSS: lineHeight must be a unitless multiplier literal (<=4) or an explicit px/em string — never a bare
//      px-valued number/expression (React serialises lineHeight unitless; run 47839422708 pushed hero glyphs to y=52,653 px)
// The timeline numbers are a regression guard, not a target: the point is that a later edit cannot move them silently.
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const root = resolve('.');
// The film's canvas (src/canvas.ts). Never the kit's `long` preset: fps decides every frame number in the plan.
const canvasSrc = readFileSync(resolve(root, 'src/canvas.ts'), 'utf8');
const CANVAS = {
  fps: Number(/fps:\s*(\d+)/.exec(canvasSrc)?.[1] ?? 0),
  width: Number(/width:\s*(\d+)/.exec(canvasSrc)?.[1] ?? 0),
  height: Number(/height:\s*(\d+)/.exec(canvasSrc)?.[1] ?? 0),
};
if (!CANVAS.fps || !CANVAS.width || !CANVAS.height) throw new Error('redesign_check: could not read CANVAS from src/canvas.ts');
const FPS = CANVAS.fps;
const TRANSITION = 0.5; // SEQUENCE_OPTIONS in src/Root.tsx
const EXPECTED_SUM = 527.3; // SCENE SUM: the durations added up, before the 40 transition overlaps (not a playable length)
const EXPECTED_TIMELINE = 507.3; // the merged timeline: what plays, and what the soundtrack is built to
const TOLERANCE = 1 / FPS;
/** Scene ids that are deliberately still the kit placeholder. Empty: all 41 are drawn by the redesign. */
const PLACEHOLDER = [];

const problems = [];
const notes = [];
const fail = (msg) => problems.push(msg);

// 1. Registry
const registrySrc = readFileSync(resolve(root, 'src/redesign/registry.ts'), 'utf8');
const body = registrySrc.slice(registrySrc.indexOf('export const OWNED'));
const owned = [...body.matchAll(/^\s{2}'?([a-z0-9][a-z0-9-]*)'?:\s*([A-Za-z0-9_]+|makeCity\(\d+\))/gm)].map((m) => m[1]);
if (!owned.length) fail('registry: could not parse any scene id out of OWNED');
const dupOwned = owned.filter((id, i) => owned.indexOf(id) !== i);
if (dupOwned.length) fail(`registry: duplicated key(s) ${dupOwned.join(', ')}`);
for (const id of PLACEHOLDER) if (owned.includes(id)) fail(`registry: "${id}" is on PLACEHOLDER but also in OWNED`);

// 2. Project
const project = JSON.parse(readFileSync(resolve(root, 'video.project.json'), 'utf8'));
const scenes = project.scenes ?? [];
if (!scenes.length) fail('project: no scenes');
const ids = scenes.map((s) => s.id);
const dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);
if (dupIds.length) fail(`project: duplicated scene id(s) ${dupIds.join(', ')}`);

const unowned = ids.filter((id) => !owned.includes(id) && !PLACEHOLDER.includes(id));
if (unowned.length) fail(`project: scene(s) with neither a redesign scene nor a placeholder entry: ${unowned.join(', ')}`);
const orphans = owned.filter((id) => !ids.includes(id));
if (orphans.length) fail(`registry: OWNED key(s) that are not scenes in the project: ${orphans.join(', ')}`);

const badDuration = scenes.filter((s) => !(typeof s.duration === 'number' && s.duration > 0));
if (badDuration.length) fail(`project: scene(s) without a positive duration: ${badDuration.map((s) => s.id).join(', ')}`);
const sum = scenes.reduce((a, s) => a + (s.duration ?? 0), 0);
const timeline = sum - TRANSITION * (scenes.length - 1);
if (Math.abs(sum - EXPECTED_SUM) > TOLERANCE) fail(`timeline: scene durations sum to ${sum.toFixed(3)} s, expected ${EXPECTED_SUM} s (+/- 1 frame)`);
if (Math.abs(timeline - EXPECTED_TIMELINE) > TOLERANCE) fail(`timeline: ${timeline.toFixed(3)} s with transitions, expected ${EXPECTED_TIMELINE} s (+/- 1 frame)`);

// 3. Lines and voice
const csv = readFileSync(resolve(root, project.script ?? 'scripts/lines.csv'), 'utf8').trim().split('\n').slice(1);
const csvIds = csv.map((row) => row.slice(0, row.indexOf(',')));
const csvText = new Map(csv.map((row) => [row.slice(0, row.indexOf(',')), row.slice(row.indexOf(',') + 1).replace(/^"?(?:\[[a-z]+\]\s*)?/, '').replace(/"$/, '')]));
const used = new Map();
for (const s of scenes) {
  const lines = s.lines ?? [];
  // Silent by design (end card, sources): no lines, and therefore no clip either.
  if (!lines.length) {
    notes.push(`voice: scene "${s.id}" is silent (no line ids)`);
    continue;
  }
  for (const id of lines) {
    if (!csvText.has(id)) fail(`lines: scene "${s.id}" uses "${id}", which is not in ${project.script}`);
    if (used.has(id)) fail(`lines: "${id}" is used by "${used.get(id)}" and "${s.id}"`);
    used.set(id, s.id);
  }
}
const unused = csvIds.filter((id) => !used.has(id));
if (unused.length) fail(`lines: script line(s) that no scene speaks: ${unused.join(', ')}`);

const voice = project.audio?.voiceover;
const clipSeconds = new Map((voice?.clips ?? []).map((c) => [c.line, c.seconds]));
if (!clipSeconds.size) notes.push('voice: no audio.voiceover.clips, voice fit not checked');
for (const s of scenes) {
  const need = (s.lines ?? []).reduce((a, id) => a + (clipSeconds.get(id) ?? 0), 0) + (voice?.onset ?? 0.1);
  if (!clipSeconds.size) break;
  if (need > s.duration + TOLERANCE) fail(`voice: scene "${s.id}" is ${s.duration.toFixed(2)} s but its lines need ${need.toFixed(2)} s`);
}

// 4. Countdown-world lineHeight units (dependency-free source guard; runs locally and in CI)
const cwDir = resolve(root, 'src/redesign/countdown');
const cwFiles = [...readdirSync(cwDir).filter((f) => /\.(ts|tsx)$/.test(f)).map((f) => join('src/redesign/countdown', f)), 'src/redesign/scenes/CountdownWorldScene.tsx'];
for (const rel of cwFiles) {
  const linesSrc = readFileSync(resolve(root, rel), 'utf8').split('\n');
  linesSrc.forEach((raw, idx) => {
    const code = raw.replace(/\/\/.*$/, '');
    const m = /\blineHeight:\s*(`[^`]*`|'[^']*'|"[^"]*"|[^,}\n]+)/.exec(code);
    if (!m) return;
    const expr = m[1].trim();
    if (/^\d+(\.\d+)?$/.test(expr)) {
      if (Number(expr) > 4) fail(`${rel}:${idx + 1}: lineHeight: ${expr} is unitless in React (=${expr} x fontSize); use a px template string`);
    } else if (!/^(`[^`]*(?:px|em|rem|%)`|'[^']*(?:px|em|rem|%)'|"[^"]*(?:px|em|rem|%)")$/.test(expr)) {
      fail(`${rel}:${idx + 1}: lineHeight: ${expr} has no CSS unit; React emits numbers unitless — use a <=4 multiplier literal or \`\${...}px\``);
    }
  });
}

// Report
const rows = scenes.map((s) => [s.id, owned.includes(s.id) ? 'redesign' : PLACEHOLDER.includes(s.id) ? 'placeholder' : 'MISSING', s.duration.toFixed(2), (s.lines ?? []).join(' ')]);
const w = [14, 12, 7];
const line = (c) => c.map((v, i) => String(v).padEnd(w[i] ?? 0)).join(' ');
console.log(line(['scene', 'drawn by', 'dur']));
for (const r of rows) console.log(line(r.slice(0, 3)) + '  ' + r[3]);
console.log(`\ncanvas ${CANVAS.width}x${CANVAS.height} @ ${CANVAS.fps} fps, timeline ${Math.round(timeline * CANVAS.fps)} frames`);
console.log(`${scenes.length} scenes, ${owned.length} in the redesign, ${PLACEHOLDER.length} on PLACEHOLDER`);
console.log(`scene sum ${sum.toFixed(3)} s, merged timeline ${timeline.toFixed(3)} s (expected ${EXPECTED_SUM} / ${EXPECTED_TIMELINE} +/- ${TOLERANCE.toFixed(4)} s; the timeline is authoritative)`);
for (const n of notes) console.log(`NOTE ${n}`);
for (const p of problems)	console.log(`FAIL ${p}`);
console.log(problems.length ? `\nFAILED: ${problems.length} problem(s)` : '\nOK: registry, timeline and lines agree');

const jsonArg = process.argv.indexOf('--json');
if (jsonArg > 0) {
  writeFileSync(process.argv[jsonArg + 1], JSON.stringify({ok: !problems.length, scenes: rows.map(([id, by, dur, lines]) => ({id, drawnBy: by, duration: Number(dur), lines: lines.split(' ')})), sum, timeline, expected: {sum: EXPECTED_SUM, timeline: EXPECTED_TIMELINE, tolerance: TOLERANCE}, problems, notes}, null, 2));
}
process.exit(problems.length ? 1 : 0);
