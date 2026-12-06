// The soundtrack as a WAV, built with ffmpeg from the same voiceover plan the composition uses — no browser, no Remotion render.
//   node scripts/mix_wav.mjs [--out out/mix/vo-mix.wav] [--check]
// Why: the loudness gate used to render the whole 527 s / 15 819-frame composition through Chromium just to get its audio.
// That is an hour of 4K frames for a signal that is a deterministic concatenation, so it timed out instead of failing.
// The mix here is the same signal the composition plays: one clip per script line, at the frame `planVoiceover` gives it,
// at `audio.voiceover.volume`, padded with silence to the composition's exact length.
import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {loadEpisode, loadKit} from '../kit/scripts/kit_episode_lib.mjs';

const root = resolve('.');
const argOf = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const OUT = resolve(root, argOf('--out', 'out/mix/vo-mix.wav'));
const RATE = 48000;
const fail = (m) => {
  console.error(`FAIL ${m}`);
  process.exit(1);
};

/** PCM WAV header fields, so the silence we generate has the exact format of the clips. */
const wavFormat = (file) => {
  const b = readFileSync(file);
  if (b.toString('ascii', 0, 4) !== 'RIFF') fail(`${file}: not a WAV`);
  let o = 12;
  let rate = 0;
  let ch = 0;
  let bits = 0;
  let dataBytes = 0;
  while (o + 8 <= b.length) {
    const id = b.toString('ascii', o, o + 4);
    let size = b.readUInt32LE(o + 4);
    if (id === 'fmt ') {
      ch = b.readUInt16LE(o + 10);
      rate = b.readUInt32LE(o + 12);
      bits = b.readUInt16LE(o + 22);
    }
    if (id === 'data') {
      if (size > b.length - o - 8) size = b.length - o - 8;
      dataBytes = size;
      break;
    }
    o += 8 + size + (size % 2);
  }
  if (!rate || !ch || !bits) fail(`${file}: no usable fmt chunk`);
  return {rate, ch, bits, seconds: dataBytes / (rate * ch * (bits / 8))};
};

const ep = loadEpisode(root);
const kit = await loadKit();
const compiled = kit.compileEpisode(ep.project, {file: ep.file, manifest: ep.manifest, datasets: ep.datasets, scriptLineIds: ep.scriptLineIds});
const opts = {transitionDuration: 0.5}; // keep equal to SEQUENCE_OPTIONS in src/Root.tsx
// the film's clock, not the kit preset's
const canvasSrc = readFileSync(resolve(root, 'src/canvas.ts'), 'utf8');
const fps = Number(/fps:\s*(\d+)/.exec(canvasSrc)?.[1] ?? 0);
if (!fps) fail('mix: could not read CANVAS.fps from src/canvas.ts');
const layout = kit.layoutSceneSequence(compiled.scenes, opts);
const totalFrames = Math.ceil(layout.duration * fps);
const totalSeconds = totalFrames / fps;

// The plan the composition plays, bundled from the same source it renders from.
const cache = resolve(root, 'node_modules/.cache/audio-check');
mkdirSync(cache, {recursive: true});
await build({entryPoints: [resolve(root, 'src/audio/voiceover.ts')], outfile: resolve(cache, 'voiceover.mjs'), bundle: true, format: 'esm', platform: 'node', logLevel: 'error'});
const {planVoiceover} = await import(`${pathToFileURL(resolve(cache, 'voiceover.mjs')).href}?t=${Date.now()}`);
const plan = planVoiceover(ep.project.audio, layout.placements, compiled.lineMap, fps, totalFrames);
for (const w of plan.warnings) console.log(`WARN ${w}`);
for (const e of plan.errors) fail(e);
if (!plan.clips.length) fail('the voiceover plan has no clips');

const dir = resolve(root, 'public', ep.project.audio.voiceover.dir);
const clips = [...plan.clips].sort((a, b) => a.from - b.from);
const fmt = wavFormat(resolve(dir, clips[0].file));
const volume = ep.project.audio.voiceover.volume ?? 1;

// Every clip's real length, read from its header (the concatenation must land on sample boundaries).
for (const c of clips) c.seconds = wavFormat(resolve(dir, c.file)).seconds;

// One WAV of the exact format, from a list: [silence][clip][silence][clip]...
// Every silence gets its own file: the concat demuxer may open its inputs up front, so a single reused path would give every
// gap the length of the last one written.
const outDir = resolve(OUT, '..');
mkdirSync(outDir, {recursive: true});
const silenceFiles = [];
let silIdx = 0;
const silenceOf = (samples) => {
  const file = resolve(outDir, `sil-${silIdx++}-${samples}.wav`);
  silenceFiles.push(file);
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', `anullsrc=r=${fmt.rate}:cl=${fmt.ch === 1 ? 'mono' : 'stereo'}`, '-t', (samples / fmt.rate).toFixed(6), '-c:a', 'pcm_s16le', file]);
  return file;
};
const lines = [];
let prev = 0;
for (const c of clips) {
  const gapSamples = Math.round((c.from / fps - prev) * fmt.rate);
  if (gapSamples > 0) lines.push(`file '${silenceOf(gapSamples)}'`);
  lines.push(`file '${resolve(dir, c.file)}'`);
  prev = c.from / fps + c.seconds;
}
const tail = Math.round((totalSeconds - prev) * fmt.rate);
if (tail > 0) lines.push(`file '${silenceOf(tail)}'`);
const list = resolve(outDir, 'concat.txt');
writeFileSync(list, `${lines.join('\n')}\n`);
console.log(`concat: ${lines.length} entries, ${silenceFiles.length} silences`);
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-af', `volume=${volume}`, '-ar', String(RATE), '-c:a', 'pcm_s16le', OUT]);

const got = wavFormat(OUT);
const drift = got.seconds - totalSeconds;
console.log(`mix: ${clips.length} clips, ${got.seconds.toFixed(3)} s (composition ${totalSeconds.toFixed(3)} s, drift ${(drift * 1000).toFixed(0)} ms), ${fmt.rate} Hz ${fmt.ch}ch ${fmt.bits}-bit -> ${OUT.replace(root + '/', '')}`);
if (Math.abs(drift) > 0.05) fail(`mix length is off by ${(drift * 1000).toFixed(0)} ms`);
