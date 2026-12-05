#!/usr/bin/env node
// Look-dev only. Renders the review stills of LookDev-Hook at 3840x2160 (CI only: needs Chromium).
//   node scripts/lookdev_hook_render.mjs [--out=out/hook/png]
// Frames at 60 fps. Tilt: starts 5.75 s, spring response 1.5 s -> progress 0.07 at 5.85 s, 0.56 at 6.2 s, 0.99 at 7.3 s.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=').slice(1).join('=');
const OUT = path.resolve(arg('out', 'out/hook/png'));
mkdirSync(OUT, {recursive: true});
const STILLS = [['t0.1s', 6], ['hit-93000', 144], ['hit-316', 297], ['tilt-start', 351], ['tilt-mid', 372], ['tilt-end', 438], ['end-after-tax', 542], ['final', 581]];

const serveUrl = await bundle({
  entryPoint: path.resolve('src/index.ts'),
  publicDir: path.resolve('public'),
  webpackOverride: (config) => ({...config, resolve: {...config.resolve, alias: {...(config.resolve?.alias ?? {}), 'ios-motion-kit': path.resolve('kit/src/kit')}}}),
});
const logs = [];
const report = {stills: [], safe: []};
let failed = 0;
const composition = await selectComposition({serveUrl, id: 'LookDev-Hook'});
for (const [name, frame] of STILLS) {
  const output = path.join(OUT, `hook_${name}.png`);
  const t0 = performance.now();
  try {
    await renderStill({composition, serveUrl, output, frame, imageFormat: 'png', overwrite: true, onBrowserLog: (l) => { if (/SAFE-/.test(l.text)) logs.push(`${name}: ${l.text}`); }});
    const s = ((performance.now() - t0) / 1000).toFixed(1);
    report.stills.push({name, frame, seconds: Number(s)});
    console.log(`rendered ${name} (frame ${frame}) in ${s}s`);
  } catch (e) {
    failed++;
    console.error(`FAILED ${name}: ${String(e).slice(0, 600)}`);
    report.stills.push({name, frame, error: String(e).slice(0, 600)});
  }
}
report.safe = logs;
writeFileSync(path.join(OUT, '..', 'report.json'), JSON.stringify(report, null, 1));
for (const l of logs) console.log(l);
console.log(`done: ${report.stills.length - failed} rendered, ${failed} failed, ${logs.filter((l) => /SAFE-VIOLATION/.test(l)).length} safe-area violation logs`);
process.exit(failed ? 1 : 0);
