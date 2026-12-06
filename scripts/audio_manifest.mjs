// Voiceover manifest for video.project.json (`audio.voiceover`): one entry per script line with the clip's exact length.
//   node scripts/audio_manifest.mjs            write/refresh the `audio` field (keeps onset, gap, volume if already set)
//   node scripts/audio_manifest.mjs --check    verify; exit 1 on any problem, writes nothing
// --check: every script line has a clip, stored lengths match the WAV files, and the clips fit the scene timeline
// (the same planVoiceover() that src/Root.tsx runs, so a failure here is a failure at render time).
import {build} from 'esbuild';
import {mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {loadEpisode, loadKit} from '../kit/scripts/kit_episode_lib.mjs';

const root = resolve('.');
const check = process.argv.includes('--check');
const DIR = 'voiceover/clips_wav';
const PROJECT = resolve(root, 'video.project.json');
const fail = (m) => { console.error(`FAIL ${m}`); process.exit(1); };

/** Exact seconds of a PCM WAV: data bytes / (rate * channels * bytes per sample). No dependencies. */
const wavSeconds = (file) => {
  const b = readFileSync(file);
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') throw new Error(`${file}: not a WAV`);
  let o = 12; let rate = 0; let ch = 0; let bits = 0;
  while (o + 8 <= b.length) {
    const id = b.toString('ascii', o, o + 4); let size = b.readUInt32LE(o + 4);
    if (id === 'fmt ') { ch = b.readUInt16LE(o + 10); rate = b.readUInt32LE(o + 12); bits = b.readUInt16LE(o + 22); }
    if (id === 'data') { if (size > b.length - o - 8) size = b.length - o - 8; return size / (rate * ch * (bits / 8)); }
    o += 8 + size + (size % 2);
  }
  throw new Error(`${file}: no data chunk`);
};

const ep = loadEpisode(root);
const ids = ep.scriptLineIds ?? fail('could not read script line ids');
const files = readdirSync(resolve(root, 'public', DIR)).filter((f) => f.endsWith('.wav'));
const fileOf = new Map(files.map((f) => [f.replace(/^\d+_/, '').replace(/\.wav$/, ''), f]));
const prev = ep.project.audio?.voiceover ?? {};
const clips = [];
for (const line of ids) {
  const file = fileOf.get(line);
  if (!file) fail(`no clip for script line "${line}" in public/${DIR}`);
  clips.push({line, file, seconds: Math.round(wavSeconds(resolve(root, 'public', DIR, file)) * 1e5) / 1e5});
}
const extra = [...fileOf.keys()].filter((l) => !ids.includes(l));
if (extra.length) fail(`clips with no script line: ${extra.join(', ')}`);
const voiceover = {dir: DIR, onset: prev.onset ?? 0.1, gap: prev.gap ?? 0, volume: prev.volume ?? 1, clips};

if (check) {
  const stored = ep.project.audio?.voiceover;
  if (!stored) fail('video.project.json has no audio.voiceover (run: npm run audio:manifest)');
  for (const c of clips) {
    const s = stored.clips.find((x) => x.line === c.line);
    if (!s) fail(`audio.voiceover.clips has no entry for "${c.line}"`);
    if (s.file !== c.file || Math.abs(s.seconds - c.seconds) > 1e-4) fail(`"${c.line}" is stale (stored ${s.file} ${s.seconds} s, file ${c.file} ${c.seconds} s): run npm run audio:manifest`);
  }
  if (stored.clips.length !== clips.length) fail('audio.voiceover.clips has entries for lines that are not in the script');
  const kit = await loadKit();
  const compiled = kit.compileEpisode(ep.project, {file: ep.file, manifest: ep.manifest, datasets: ep.datasets, scriptLineIds: ep.scriptLineIds});
  const opts = {transitionDuration: 0.5}; // keep equal to SEQUENCE_OPTIONS in src/Root.tsx
  const out = resolve(root, 'node_modules/.cache/audio-check'); mkdirSync(out, {recursive: true});
  await build({entryPoints: [resolve(root, 'src/audio/voiceover.ts')], outfile: resolve(out, 'voiceover.mjs'), bundle: true, format: 'esm', platform: 'node', logLevel: 'error'});
  const {planVoiceover} = await import(`${pathToFileURL(resolve(out, 'voiceover.mjs')).href}?t=${Date.now()}`);
  // the film's clock (src/canvas.ts); the kit's `long` preset is 30 fps and would bound every clip at 16.7 ms instead of 8.3
  const canvasSrc = readFileSync(PROJECT.replace('video.project.json', 'src/canvas.ts'), 'utf8');
  const fps = Number(/fps:\s*(\d+)/.exec(canvasSrc)?.[1] ?? 0) || compiled.canvas.fps;
  const layout = kit.layoutSceneSequence(compiled.scenes, opts);
  const plan = planVoiceover(ep.project.audio, layout.placements, compiled.lineMap, fps, Math.ceil(layout.duration * fps));
  for (const w of plan.warnings) console.log(`WARN ${w}`);
  for (const e of plan.errors) console.log(`FAIL ${e}`);
  const maxErr = Math.max(0, ...plan.clips.map((c) => Math.abs(c.from / fps - c.startSeconds)));
  console.log(`${plan.errors.length ? 'FAILED' : 'OK'}: ${plan.clips.length} clips on ${compiled.scenes.length} scenes, ${layout.duration.toFixed(2)} s, max start rounding ${(maxErr * 1000).toFixed(1)} ms (limit ${(500 / fps).toFixed(1)} ms)`);
  process.exit(plan.errors.length ? 1 : 0);
}

// Write: replace the existing "audio" block, or add one after the "script" line, without reformatting the rest of the file.
const block = `  "audio": {\n    "voiceover": {\n      "dir": "${voiceover.dir}",\n      "onset": ${voiceover.onset},\n      "gap": ${voiceover.gap},\n      "volume": ${voiceover.volume},\n      "clips": [\n${clips.map((c) => `        {"line": "${c.line}", "file": "${c.file}", "seconds": ${c.seconds}}`).join(',\n')}\n      ]\n    }\n  },\n`;
let text = readFileSync(PROJECT, 'utf8');
const start = text.search(/^  "audio": \{/m);
if (start >= 0) { const end = text.indexOf('\n  },\n', start); text = text.slice(0, start) + block + text.slice(end + '\n  },\n'.length); }
else { const m = text.match(/^  "script": .*,\n/m); if (!m) fail('no "script" line to insert after'); const at = m.index + m[0].length; text = text.slice(0, at) + block + text.slice(at); }
JSON.parse(text);
writeFileSync(PROJECT, text);
console.log(`wrote audio.voiceover: ${clips.length} clips, ${clips.reduce((a, c) => a + c.seconds, 0).toFixed(1)} s of speech`);
