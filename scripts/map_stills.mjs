#!/usr/bin/env node
// Map countdown stills (CI only: needs Chromium). Same pattern as scripts/redesign_stills.mjs, with the map flag ON via
// BOTH webpack DefinePlugin (MAP_COUNTDOWN=1) and Remotion inputProps ({mapCountdown: true}).
//   node scripts/map_stills.mjs --plan=scripts/map_stills.pins.json [--out=out/map-stills]
// Also verifies the real composition canvas against src/canvas.ts (the canvas check).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {createRequire} from 'node:module';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const require = createRequire(path.resolve('package.json'));
const {DefinePlugin} = require('webpack');

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=').slice(1).join('=');
const OUT = path.resolve(arg('out', 'out/map-stills'));
const plan = JSON.parse(readFileSync(path.resolve(arg('plan', 'scripts/map_stills.pins.json')), 'utf8'));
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

mkdirSync(OUT, {recursive: true});
const inputProps = {mapCountdown: true};
const serveUrl = await bundle({
  entryPoint: path.resolve('src/index.ts'),
  publicDir: path.resolve('public'),
  webpackOverride: (config) => ({
    ...config,
    plugins: [...(config.plugins ?? []), new DefinePlugin({'process.env.MAP_COUNTDOWN': JSON.stringify('1')})],
    resolve: {...config.resolve, alias: {...(config.resolve?.alias ?? {}), 'ios-motion-kit': path.resolve('kit/src/kit')}},
  }),
});
const composition = await selectComposition({serveUrl, id: 'PayRanked-Video4', inputProps});
const canvasOk = composition.fps === expected.fps && composition.width === expected.width && composition.height === expected.height;
const report = {
  canvasCheck: {ok: canvasOk, expected, actual: {fps: composition.fps, width: composition.width, height: composition.height, durationInFrames: composition.durationInFrames}},
  inputProps,
  stills: [],
};
console.log(`canvas check: ${canvasOk ? 'PASS' : 'FAIL'} ${composition.width}x${composition.height} @ ${composition.fps} fps (${composition.durationInFrames} frames)`);
const times = [];
let failed = canvasOk ? 0 : 1;
for (const [id, locals] of Object.entries(plan)) {
  if (!(id in starts)) { console.error(`unknown scene ${id}`); failed++; continue; }
  mkdirSync(path.join(OUT, 'png', id), {recursive: true});
  for (const local of locals) {
    const abs = Number((starts[id] + local).toFixed(4));
    const frame = Math.round(abs * composition.fps);
    const output = path.join(OUT, 'png', id, `${id}_${String(local).replace('.', 'p')}s.png`);
    const t0 = performance.now();
    try {
      await renderStill({composition, serveUrl, inputProps, output, frame, imageFormat: 'png', overwrite: true});
      times.push(Number((frame / composition.fps).toFixed(4)));
      report.stills.push({id, local, abs, frame, seconds: Number(((performance.now() - t0) / 1000).toFixed(2))});
      console.log(`rendered ${id} local ${local}s (abs ${abs.toFixed(3)}s, frame ${frame}) in ${((performance.now() - t0) / 1000).toFixed(1)}s`);
    } catch (e) {
      failed++;
      console.error(`FAILED ${id} ${local}: ${String(e).slice(0, 900)}`);
      report.stills.push({id, local, abs, frame, error: String(e).slice(0, 900)});
    }
  }
}
writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
writeFileSync(path.join(OUT, 'times.json'), JSON.stringify(times));
console.log(`done: ${report.stills.length - (failed - (canvasOk ? 0 : 1))} rendered, ${failed} failed`);
process.exit(failed ? 1 : 0);
