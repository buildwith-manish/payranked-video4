#!/usr/bin/env node
// 4K glass cost on the REAL countdown-world set piece (kit_glass_perf.mjs measures 1080p / 3 hero cards and has no `pill`).
// Same composition, same three settled 4K frames (#10 chunky core, #5 mid core + 3 history bars, #1 sliver core), swapping
// ONLY the glass surfaces via `countdownPerf`:
//   none   - matte core + matte rail + matte delta tag (0 backdrop-filter)
//   card   - `card` core + `card` rail + matte delta tag
//   pill   - `card` core + `card` rail + `pill` delta tag (isolates the pill increment over card)
//   liquid - `liquid` core (<=1) + `card` rail + `pill` delta tag (the full proposed stack)
// Warm-up per tier, rotated tier order per sample, median ms/still, gross AND net-of-none ratios, and the brief's decision
// rule: if liquid > 1.5x card -> use card (or lit-opaque core) and report. Report-only like kit_glass_perf: exits non-zero
// only if bundling/rendering itself fails.
//   node scripts/countdown_glass_perf.mjs [--plan=scripts/countdown_stills.phaseA.json] [--reps=3] [--target=1.5] [--scale=1] [--out=out/countdown-perf]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {createRequire} from 'node:module';
import {appendFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const require = createRequire(path.resolve('package.json'));
const {DefinePlugin} = require('webpack');

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=').slice(1).join('=');
const OUT = path.resolve(arg('out', 'out/countdown-perf'));
const plan = JSON.parse(readFileSync(path.resolve(arg('plan', 'scripts/countdown_stills.phaseA.json')), 'utf8'));
const reps = Math.max(1, Number(arg('reps', '3')));
const target = Number(arg('target', '1.5'));
const scale = Number(arg('scale', '1'));
const project = JSON.parse(readFileSync('video.project.json', 'utf8'));
const TR = 0.5;
const starts = {};
project.scenes.forEach((s, i) => { starts[s.id] = project.scenes.slice(0, i).reduce((a, x) => a + x.duration, 0) - TR * i; });

const TIERS = ['none', 'card', 'pill', 'liquid'];
const samples = [];
for (const [id, locals] of Object.entries(plan.perfStills ?? { 'countdown-10': [10.4], 'countdown-5': [10.2], 'countdown-1': [7.4] })) {
  for (const local of locals) samples.push({id, local, abs: Number((starts[id] + local).toFixed(4))});
}

mkdirSync(OUT, {recursive: true});
const tBundle = performance.now();
const serveUrl = await bundle({
  entryPoint: path.resolve('src/index.ts'),
  publicDir: path.resolve('public'),
  webpackOverride: (config) => ({
    ...config,
    plugins: [...(config.plugins ?? []), new DefinePlugin({'process.env.COUNTDOWN_WORLD': JSON.stringify('1'), 'process.env.MAP_COUNTDOWN': JSON.stringify('0')})],
    resolve: {...config.resolve, alias: {...(config.resolve?.alias ?? {}), 'ios-motion-kit': path.resolve('kit/src/kit')}},
  }),
});
const bundleSeconds = (performance.now() - tBundle) / 1000;

const comps = {};
const fps = 60;
for (const tier of TIERS) {
  const inputProps = {countdownWorld: true, mapCountdown: false, countdownCore: 'liquid', countdownPerf: tier};
  const c = await selectComposition({serveUrl, id: 'PayRanked-Video4', inputProps, logLevel: 'error'});
  fps = c.fps;
  comps[tier] = {composition: c, inputProps};
}

const timings = Object.fromEntries(TIERS.map((t) => [t, []]));
const perSample = Object.fromEntries(samples.map((s) => [`${s.id}@${s.local}`, Object.fromEntries(TIERS.map((t) => [t, []]))]));

const one = async (tier, s, tag) => {
  const {composition, inputProps} = comps[tier];
  const frame = Math.round(s.abs * fps);
  const output = path.join(OUT, `${tier}-${s.id}_${String(s.local).replace('.', 'p')}s-${tag}.jpg`);
  const t0 = performance.now();
  await renderStill({composition, serveUrl, inputProps, output, frame, imageFormat: 'jpeg', jpegQuality: 88, scale, overwrite: true, logLevel: 'error'});
  return performance.now() - t0;
};

for (const tier of TIERS) await one(tier, samples[0], 'warmup');
for (let r = 0; r < reps; r++) {
  for (let si = 0; si < samples.length; si++) {
    const s = samples[si];
    const shift = (r * samples.length + si) % TIERS.length;
    const order = [...TIERS.slice(shift), ...TIERS.slice(0, shift)];
    for (const tier of order) {
      const ms = await one(tier, s, `r${r}`);
      timings[tier].push(ms);
      perSample[`${s.id}@${s.local}`][tier].push(ms);
      console.log(`rep ${r + 1}/${reps} ${s.id}@${s.local}s ${tier.padEnd(6)} ${ms.toFixed(0)} ms`);
    }
  }
}

const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
const ms = Object.fromEntries(TIERS.map((t) => [t, median(timings[t])]));
const net = {
  card: Math.max(1, ms.card - ms.none),
  pill: Math.max(1, ms.pill - ms.none),
  liquid: Math.max(1, ms.liquid - ms.none),
};
const ratio = {
  grossLiquidOverCard: ms.liquid / ms.card,
  netLiquidOverCard: net.liquid / net.card,
  grossPillOverCard: ms.pill / ms.card,
};
const grossOver = ratio.grossLiquidOverCard > target;
const netOver = ratio.netLiquidOverCard > target;
const exceeds = grossOver || netOver;
const perSampleMedian = Object.fromEntries(Object.entries(perSample).map(([k, v]) => [k, Object.fromEntries(TIERS.map((t) => [t, Math.round(median(v[t]))]))]));

const res = {
  canvas: {width: Math.round(comps.none.composition.width * scale), height: Math.round(comps.none.composition.height * scale), fps, scale},
  note: 'Median wall ms per renderStill at full 4K on this CI runner (software GL), rotated order after warm-up; includes PNG/JPEG encode + write, same for every tier.',
  bundleSeconds: Number(bundleSeconds.toFixed(2)),
  reps,
  samples: samples.map((s) => ({...s, frame: Math.round(s.abs * fps)})),
  medianMs: Object.fromEntries(Object.entries(ms).map(([k, v]) => [k, Number(v.toFixed(1))])),
  netMs: Object.fromEntries(Object.entries(net).map(([k, v]) => [k, Number(v.toFixed(1))])),
  ratio: Object.fromEntries(Object.entries(ratio).map(([k, v]) => [k, Number(v.toFixed(3))])),
  target,
  triggers: {grossOverTarget: grossOver, netOverTarget: netOver},
  rule: `if liquid > ${target}x card (gross or net-of-none) -> use card / lit-opaque core`,
  decision: exceeds ? 'USE_CARD_OR_OPAQUE' : 'LIQUID_WITHIN_BUDGET',
  perSampleMedianMs: perSampleMedian,
  rawMs: Object.fromEntries(Object.entries(timings).map(([k, v]) => [k, v.map((x) => Math.round(x))])),
};
writeFileSync(path.join(OUT, 'perf.json'), JSON.stringify(res, null, 2));

const f1 = (n) => n.toFixed(1);
const lines = [
  `### Countdown-world 4K glass perf (${res.canvas.width}x${res.canvas.height}, ${samples.length} frames x ${reps} reps, <=1 liquid core)`,
  '',
  '| surfaces | median ms/still | net of `none` (ms) | vs `card` |',
  '|---|---:|---:|---:|',
  `| none (matte core/rail/tag) | ${f1(ms.none)} | - | - |`,
  `| card (core + rail) | ${f1(ms.card)} | ${f1(net.card)} | 1.00x |`,
  `| pill (card core + rail + pill tag) | ${f1(ms.pill)} | ${f1(net.pill)} | ${ratio.grossPillOverCard.toFixed(2)}x gross |`,
  `| liquid (1 liquid core + card rail + pill tag) | ${f1(ms.liquid)} | ${f1(net.liquid)} | ${ratio.grossLiquidOverCard.toFixed(2)}x gross / ${ratio.netLiquidOverCard.toFixed(2)}x net |`,
  '',
  `Rule (liquid > ${target}x card): **${res.decision}**${grossOver ? ' (gross triggered)' : ''}${netOver ? ' (net triggered)' : ''}`,
  '',
  '| frame | none ms | card ms | pill ms | liquid ms |',
  '|---|---:|---:|---:|---:|',
  ...Object.entries(perSampleMedian).map(([k, v]) => `| ${k} | ${v.none} | ${v.card} | ${v.pill} | ${v.liquid} |`),
];
console.log(lines.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
console.log(`::notice title=countdown-4k-glass-perf::none=${f1(ms.none)}ms card=${f1(ms.card)}ms pill=${f1(ms.pill)}ms liquid=${f1(ms.liquid)}ms gross=${ratio.grossLiquidOverCard.toFixed(2)}x net=${ratio.netLiquidOverCard.toFixed(2)}x decision=${res.decision}`);
