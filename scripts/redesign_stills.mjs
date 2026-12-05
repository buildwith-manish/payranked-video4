#!/usr/bin/env node
// Redesign only. Renders review stills of scenes from the real composition PayRanked-Video4 (CI only: needs Chromium).
//   node scripts/redesign_stills.mjs [--plan=scripts/redesign_stills.plan.json] [--out=out/redesign]
// The plan maps a scene id to LOCAL times (seconds from the scene's start). A scene starts at the sum of the earlier durations
// minus 0.5 s per earlier scene (the kit's transition overlap), the same layout the voiceover uses.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=').slice(1).join('=');
const OUT = path.resolve(arg('out', 'out/redesign'));
const plan = JSON.parse(readFileSync(path.resolve(arg('plan', 'scripts/redesign_stills.plan.json')), 'utf8'));
const project = JSON.parse(readFileSync('video.project.json', 'utf8'));
const TR = 0.5;
const starts = {};
project.scenes.forEach((s, i) => { starts[s.id] = project.scenes.slice(0, i).reduce((a, x) => a + x.duration, 0) - TR * i; });

const serveUrl = await bundle({
  entryPoint: path.resolve('src/index.ts'),
  publicDir: path.resolve('public'),
  webpackOverride: (config) => ({...config, resolve: {...config.resolve, alias: {...(config.resolve?.alias ?? {}), 'ios-motion-kit': path.resolve('kit/src/kit')}}}),
});
const composition = await selectComposition({serveUrl, id: 'PayRanked-Video4'});
const fps = composition.fps;
const report = {fps, width: composition.width, height: composition.height, stills: []};
const times = [];
let failed = 0;
for (const [id, locals] of Object.entries(plan)) {
  if (!(id in starts)) { console.error(`unknown scene ${id}`); failed++; continue; }
  mkdirSync(path.join(OUT, 'png', id), {recursive: true});
  for (const local of locals) {
    const abs = starts[id] + local;
    const frame = Math.round(abs * fps);
    const output = path.join(OUT, 'png', id, `${id}_${String(local).replace('.', 'p')}s.png`);
    const t0 = performance.now();
    try {
      await renderStill({composition, serveUrl, output, frame, imageFormat: 'png', overwrite: true});
      times.push(Number(abs.toFixed(3)));
      report.stills.push({id, local, abs: Number(abs.toFixed(3)), frame, seconds: Number(((performance.now() - t0) / 1000).toFixed(1))});
      console.log(`rendered ${id} local ${local}s (abs ${abs.toFixed(2)}s, frame ${frame})`);
    } catch (e) {
      failed++;
      console.error(`FAILED ${id} ${local}: ${String(e).slice(0, 600)}`);
      report.stills.push({id, local, error: String(e).slice(0, 600)});
    }
  }
}
writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
writeFileSync(path.join(OUT, 'times.json'), JSON.stringify(times));
console.log(`done: ${report.stills.length - failed} rendered, ${failed} failed`);
process.exit(failed ? 1 : 0);
