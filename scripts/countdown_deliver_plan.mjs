#!/usr/bin/env node
// Plan grouped chunks for PayRanked-Video4 (native 3840x2160@60). Wraps kit_ci_plan.mjs with the EXACT same --props JSON
// that render + audio later receive from plan.json / $GITHUB_OUTPUT, adds wave `group` numbers, and checks even dimensions.
//   node scripts/countdown_deliver_plan.mjs --comp PayRanked-Video4 --entry src/index.ts --kit kit \
//     --core card --scale 0.25 --pieces 32 --parallel 16 --crf 23 --preset veryfast \
//     --output-name cw-preview-540p --out out/plan/plan.json [--frames a-b] [--github-output "$GITHUB_OUTPUT"]
import {appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const arg = (k, d = '') => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const die = (m) => { console.error(`countdown_deliver_plan: ${m}`); process.exit(1); };

const comp = arg('comp', 'PayRanked-Video4');
const entry = arg('entry', 'src/index.ts');
const kit = arg('kit', 'kit');
const core = arg('core', 'card');
const scale = Number(arg('scale', '0.25'));
const pieces = Math.max(1, Math.min(256, Number(arg('pieces', '32')) || 32));
const parallel = Math.max(1, Math.min(64, Number(arg('parallel', '16')) || 16));
const frames = arg('frames', '');
const crf = String(arg('crf', '23'));
const preset = arg('preset', 'veryfast');
const outputName = arg('output-name', 'cw-preview');
const outPath = path.resolve(arg('out', 'out/plan/plan.json'));
const ghOut = arg('github-output', process.env.GITHUB_OUTPUT ?? '');

if (!['card', 'opaque', 'liquid'].includes(core)) die(`bad core ${core}`);
if (!(scale > 0 && scale <= 1)) die(`scale must be in (0, 1] on native 3840x2160; got ${scale}`);
if (!/^[a-zA-Z0-9._-]+$/.test(outputName)) die(`bad output name ${outputName}`);
if (!/^\d+$/.test(crf) || Number(crf) < 0 || Number(crf) > 40) die(`bad crf ${crf}`);
if (!/^(ultrafast|superfast|veryfast|faster|fast|medium|slow)$/.test(preset)) die(`bad x264 preset ${preset}`);
if (frames && !/^\d+-\d+$/.test(frames)) die(`--frames must look like 0-599`);
const width = Math.round((3840 * scale) / 2) * 2;
const height = Math.round((2160 * scale) / 2) * 2;
if (Math.abs(3840 * scale - width) > 0.01 || Math.abs(2160 * scale - height) > 0.01) die(`scale ${scale} does not give exact even dimensions`);

const propsObj = {countdownWorld: true, mapCountdown: false, countdownCore: core};
const propsJson = JSON.stringify(propsObj);
const tmp = mkdtempSync(path.join(os.tmpdir(), 'cw-plan-'));
try {
  const kitOut = path.join(tmp, 'kit-output.txt');
  writeFileSync(kitOut, '');
  const args = [path.join(kit, 'scripts/kit_ci_plan.mjs'), '--comp', comp, '--entry', entry, '--pieces', String(pieces), '--props', propsJson];
  if (frames) args.push(`--frames=${frames}`);
  const r = spawnSync(process.execPath, args, {stdio: 'inherit', env: {...process.env, GITHUB_OUTPUT: kitOut}});
  if (r.status !== 0) die(`kit_ci_plan exited ${r.status}`);
  const txt = readFileSync(kitOut, 'utf8');
  const get = (k) => (txt.match(new RegExp(`^${k}=(.*)$`, 'm')) ?? [])[1];
  const raw = JSON.parse(get('chunks') ?? 'null');
  const total = Number(get('total'));
  const fps = Number(get('fps'));
  if (!Array.isArray(raw) || !raw.length || !Number.isFinite(total) || total <= 0 || fps !== 60) die(`bad kit plan: total=${total} fps=${fps}`);
  if (raw.reduce((a, c) => a + c.end - c.start + 1, 0) !== total) die('chunk plan does not cover total frames exactly');
  for (let i = 1; i < raw.length; i++) if (raw[i].start !== raw[i - 1].end + 1) die(`gap/overlap between chunk ${i} and ${i + 1}`);
  if (raw.some((c, i) => c.id !== i + 1)) die('kit chunk ids are not contiguous 1..N');
  const groups = Math.ceil(raw.length / parallel);
  const chunks = raw.map((c, i) => ({...c, group: Math.floor(i / parallel) + 1, groups}));
  const plan = {
    comp,
    entry,
    sha: process.env.GITHUB_SHA ?? 'local',
    runId: process.env.GITHUB_RUN_ID ?? '0',
    output: outputName,
    props: propsObj,
    propsJson,
    scale,
    width,
    height,
    crf,
    preset,
    total,
    fps,
    first: chunks[0].start,
    last: chunks[chunks.length - 1].end,
    expectedSeconds: +(total / fps).toFixed(3),
    parallel,
    groups,
    chunks,
  };
  mkdirSync(path.dirname(outPath), {recursive: true});
  writeFileSync(outPath, `${JSON.stringify(plan, null, 2)}\n`);
  if (ghOut) {
    appendFileSync(ghOut, [
      `total=${total}`, `fps=${fps}`, `first=${plan.first}`, `last=${plan.last}`,
      `width=${width}`, `height=${height}`, `groups=${groups}`, `props=${propsJson}`, `chunks=${JSON.stringify(chunks)}`, '',
    ].join('\n'));
  }
  console.log(`PLAN ${width}x${height}@${fps} scale=${scale}: ${total} fr (${plan.expectedSeconds.toFixed(3)} s) -> ${chunks.length} chunks in ${groups} group(s) of <=${parallel}; props=${propsJson}`);
} finally {
  rmSync(tmp, {recursive: true, force: true});
}
