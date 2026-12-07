#!/usr/bin/env node
// Countdown-world 4K look-dev stills (CI only: needs Chromium). Renders the REAL PayRanked-Video4 composition at full
// 3840x2160 with COUNTDOWN_WORLD on in each material variant (`liquid` core vs lit-`opaque` core), verifies the composition
// canvas against src/canvas.ts, and writes per-variant PNGs + report.json + times/<variant>.json + qa-times/<variant>.json.
//   node scripts/countdown_stills.mjs --plan=scripts/countdown_stills.phaseA.json [--out=out/countdown-stills]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {createRequire} from 'node:module';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const require = createRequire(path.resolve('package.json'));
const {DefinePlugin} = require('webpack');

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=').slice(1).join('=');
const OUT = path.resolve(arg('out', 'out/countdown-stills'));
const plan = JSON.parse(readFileSync(path.resolve(arg('plan', 'scripts/countdown_stills.phaseA.json')), 'utf8'));
const onlyVariant = arg('variant', '');
const project = JSON.parse(readFileSync('video.project.json', 'utf8'));
const canvasSrc = readFileSync('src/canvas.ts', 'utf8');
const expected = {
  fps: Number(/fps:\s*(\d+)/.exec(canvasSrc)?.[1] ?? 0),
  width: Number(/width:\s*(\d+)/.exec(canvasSrc)?.[1] ?? 0),
  height: Number(/height:\s*(\d+)/.exec(canvasSrc)?.[1] ?? 0),
};
const TR = 0.5;
const starts = {};
project.scenes.forEach((s, i) => { starts[s.id] = project.scenes.slice(0, i).reduce((a, x) => a + x.duration, 0) - TR * i; });

const variants = (plan.variants ?? ['liquid', 'opaque']).filter((v) => !onlyVariant || v === onlyVariant);
const stillPlan = plan.stills ?? plan;
const qaPlan = plan.qaStills ?? stillPlan;

mkdirSync(OUT, {recursive: true});
const serveUrl = await bundle({
  entryPoint: path.resolve('src/index.ts'),
  publicDir: path.resolve('public'),
  webpackOverride: (config) => ({
    ...config,
    plugins: [...(config.plugins ?? []), new DefinePlugin({'process.env.COUNTDOWN_WORLD': JSON.stringify('1'), 'process.env.MAP_COUNTDOWN': JSON.stringify('0')})],
    resolve: {...config.resolve, alias: {...(config.resolve?.alias ?? {}), 'ios-motion-kit': path.resolve('kit/src/kit')}},
  }),
});

const report = {canvasCheck: null, variants: {}};
let failed = 0;
for (const variant of variants) {
  const inputProps = {countdownWorld: true, mapCountdown: false, countdownCore: variant};
  const composition = await selectComposition({serveUrl, id: 'PayRanked-Video4', inputProps, logLevel: 'error'});
  const canvasOk = composition.fps === expected.fps && composition.width === expected.width && composition.height === expected.height;
  report.canvasCheck = {ok: canvasOk, expected, actual: {fps: composition.fps, width: composition.width, height: composition.height, durationInFrames: composition.durationInFrames}};
  console.log(`[${variant}] canvas check: ${canvasOk ? 'PASS' : 'FAIL'} ${composition.width}x${composition.height} @ ${composition.fps} fps (${composition.durationInFrames} frames)`);
  if (!canvasOk) failed++;
  const vOut = {inputProps, stills: []};
  const times = [];
  const qaTimes = [];
  for (const [id, locals] of Object.entries(stillPlan)) {
    if (!(id in starts)) { console.error(`unknown scene ${id}`); failed++; continue; }
    const qaSet = new Set((qaPlan[id] ?? []).map((x) => Number(x)));
    const dir = path.join(OUT, 'png', variant, id);
    mkdirSync(dir, {recursive: true});
    for (const local of locals) {
      const abs = Number((starts[id] + local).toFixed(4));
      const frame = Math.round(abs * composition.fps);
      const stamp = `${id}_${String(local).replace('.', 'p')}s`;
      const output = path.join(dir, `${stamp}.png`);
      const t0 = performance.now();
      try {
        await renderStill({composition, serveUrl, inputProps, output, frame, imageFormat: 'png', overwrite: true, logLevel: 'error'});
        const secs = Number(((performance.now() - t0) / 1000).toFixed(2));
        const tSec = Number((frame / composition.fps).toFixed(4));
        times.push(tSec);
        if (qaSet.has(Number(local))) qaTimes.push(tSec);
        vOut.stills.push({variant, id, local, abs, frame, seconds: secs, file: path.relative(OUT, output)});
        console.log(`[${variant}] rendered ${stamp} (abs ${abs.toFixed(3)}s, frame ${frame}) in ${secs.toFixed(1)}s`);
      } catch (e) {
        failed++;
        console.error(`[${variant}] FAILED ${stamp}: ${String(e).slice(0, 900)}`);
        vOut.stills.push({variant, id, local, abs, frame, error: String(e).slice(0, 900)});
      }
    }
  }
  report.variants[variant] = vOut;
  mkdirSync(path.join(OUT, 'times'), {recursive: true});
  mkdirSync(path.join(OUT, 'qa-times'), {recursive: true});
  writeFileSync(path.join(OUT, 'times', `${variant}.json`), JSON.stringify(times));
  writeFileSync(path.join(OUT, 'qa-times', `${variant}.json`), JSON.stringify(qaTimes));
  writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
}
console.log(`done: ${Object.values(report.variants).reduce((a, v) => a + v.stills.filter((s) => !s.error).length, 0)} stills rendered, ${failed} failed`);
process.exit(failed ? 1 : 0);
