#!/usr/bin/env node
// Look-dev only. Renders the five review stills of LookDev-A/B/C at 3840x2160 (CI only: needs Chromium).
//   node scripts/lookdev_render.mjs [--out=out/lookdev/png]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=').slice(1).join('=');
const OUT = path.resolve(arg('out', 'out/lookdev/png'));
mkdirSync(OUT, {recursive: true});
const STILLS = [['t0.1s', 6], ['hit-93000', 144], ['hit-316', 297], ['end-after-tax', 542], ['final', 581]];
const COMPS = [['A', 'LookDev-A'], ['B', 'LookDev-B'], ['C', 'LookDev-C']];

const serveUrl = await bundle({
  entryPoint: path.resolve('src/index.ts'),
  publicDir: path.resolve('public'),
  webpackOverride: (config) => ({...config, resolve: {...config.resolve, alias: {...(config.resolve?.alias ?? {}), 'ios-motion-kit': path.resolve('kit/src/kit')}}}),
});
const logs = [];
const report = {stills: [], safe: []};
let failed = 0;
for (const [letter, id] of COMPS) {
  const composition = await selectComposition({serveUrl, id});
  for (const [name, frame] of STILLS) {
    const output = path.join(OUT, `${letter}_${name}.png`);
    const t0 = performance.now();
    try {
      await renderStill({
        composition, serveUrl, output, frame, imageFormat: 'png', overwrite: true,
        onBrowserLog: (l) => { if (/SAFE-/.test(l.text)) logs.push(`${letter} ${name}: ${l.text}`); },
      });
      const s = ((performance.now() - t0) / 1000).toFixed(1);
      report.stills.push({letter, name, frame, seconds: Number(s)});
      console.log(`rendered ${letter} ${name} (frame ${frame}) in ${s}s`);
    } catch (e) {
      failed++;
      console.error(`FAILED ${letter} ${name}: ${String(e).slice(0, 600)}`);
      report.stills.push({letter, name, frame, error: String(e).slice(0, 600)});
    }
  }
}
report.safe = logs;
writeFileSync(path.join(OUT, '..', 'report.json'), JSON.stringify(report, null, 1));
for (const l of logs) console.log(l);
const violations = logs.filter((l) => /SAFE-VIOLATION/.test(l));
console.log(`done: ${report.stills.length - failed} rendered, ${failed} failed, ${violations.length} safe-area violation logs`);
process.exit(failed ? 1 : 0);
