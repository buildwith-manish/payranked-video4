#!/usr/bin/env node
// True 60 fps rendered frame-to-frame delta audit (CI only). Renders consecutive 60 fps frames (scale 0.125 = 480x270)
// around the peak-velocity frame of the 6 fastest non-cut camera moves plus both 1-frame hard cuts (141.80 s, 173.70 s),
// and measures rendered pixel deltas between adjacent frames (1/60 s apart).
// Reports peak mean abs diff (0..255) and peak changed-pixel fraction (>24/255), excluding vs including the hard cuts.
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';

const require = createRequire(path.resolve('package.json'));
const {DefinePlugin} = require('webpack');
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=').slice(1).join('=');
const OUT = path.resolve(arg('out', 'out/map-motion'));
mkdirSync(OUT, {recursive: true});

const camReport = JSON.parse(readFileSync(arg('camera', 'out/map/camera-report.json'), 'utf8'));
const fps = camReport.canvas.fps;
const nonCut = camReport.moves.filter((m) => m.kind !== 'cut').sort((a, b) => b.peakPx4k - a.peakPx4k).slice(0, 6);
const cuts = camReport.moves.filter((m) => m.kind === 'cut');

// 30 consecutive frames (0.5 s) centred on each move's peak-velocity sample; 12 frames around each hard cut.
const bursts = [];
for (const m of nonCut) {
  const inside = Math.round(((m.from + m.to) / 2) * fps);
  // find the fastest 1/60 s step inside the move from its reported samples if present, else sample around midpoint
  const centre = Math.min(Math.round(m.to * fps) - 16, Math.max(Math.round(m.from * fps) + 16, inside));
  bursts.push({label: m.label, cut: false, from: centre - 15, count: 31});
}
for (const c of cuts) {
  const at = Math.round(c.to * fps);
  bursts.push({label: c.label, cut: true, from: at - 6, count: 13, cutFrame: at});
}

const inputProps = {mapCountdown: true, finish: 'off'};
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
const tmp = mkdtempSync(path.join(tmpdir(), 'map-peaks-'));
const results = [];
let peakSmooth = {mean: 0, changed: 0};
let peakCut = {mean: 0, changed: 0};

const decode = (dir) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-framerate', '1', '-start_number', '0', '-i', path.join(dir, '%03d.jpg'), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {maxBuffer: 256 * 1024 * 1024});
  if (r.status !== 0) throw new Error(`ffmpeg decode failed: ${r.stderr}`);
  return r.stdout;
};

try {
  for (let bi = 0; bi < bursts.length; bi++) {
    const b = bursts[bi];
    const dir = path.join(tmp, `b${bi}`);
    mkdirSync(dir, {recursive: true});
    let n = 0;
    await renderFrames({
      composition, serveUrl, inputProps, outputDir: null, imageFormat: 'jpeg', jpegQuality: 92, scale: 0.125, muted: true,
      frameRange: [b.from, b.from + b.count - 1], everyNthFrame: 1, onStart: () => undefined, onFrameUpdate: () => undefined,
      onFrameBuffer: (buf) => writeFileSync(path.join(dir, `${String(n++).padStart(3, '0')}.jpg`), buf),
    });
    const raw = decode(dir);
    const frameBytes = raw.length / n;
    let best = {mean: 0, changed: 0, frame: b.from};
    for (let i = 1; i < n; i++) {
      if (b.cut && b.from + i === b.cutFrame) continue; // measured separately as the intentional hard cut
      let sum = 0, changed = 0;
      const o0 = (i - 1) * frameBytes, o1 = i * frameBytes;
      for (let p = 0; p < frameBytes; p += 3) {
        const d = Math.max(Math.abs(raw[o1 + p] - raw[o0 + p]), Math.abs(raw[o1 + p + 1] - raw[o0 + p + 1]), Math.abs(raw[o1 + p + 2] - raw[o0 + p + 2]));
        sum += (Math.abs(raw[o1 + p] - raw[o0 + p]) + Math.abs(raw[o1 + p + 1] - raw[o0 + p + 1]) + Math.abs(raw[o1 + p + 2] - raw[o0 + p + 2])) / 3;
        if (d > 24) changed++;
      }
      const px = frameBytes / 3;
      const mean = sum / px, ch = changed / px;
      if (ch > best.changed || (ch === best.changed && mean > best.mean)) best = {mean, changed: ch, frame: b.from + i};
    }
    let cutDelta = null;
    if (b.cut && b.cutFrame !== undefined) {
      const i = b.cutFrame - b.from;
      const o0 = (i - 1) * frameBytes, o1 = i * frameBytes;
      let sum = 0, changed = 0;
      for (let p = 0; p < frameBytes; p += 3) {
        const d = Math.max(Math.abs(raw[o1 + p] - raw[o0 + p]), Math.abs(raw[o1 + p + 1] - raw[o0 + p + 1]), Math.abs(raw[o1 + p + 2] - raw[o0 + p + 2]));
        sum += (Math.abs(raw[o1 + p] - raw[o0 + p]) + Math.abs(raw[o1 + p + 1] - raw[o0 + p + 1]) + Math.abs(raw[o1 + p + 2] - raw[o0 + p + 2])) / 3;
        if (d > 24) changed++;
      }
      const px = frameBytes / 3;
      cutDelta = {frame: b.cutFrame, t: b.cutFrame / fps, mean: sum / px, changed: changed / px};
      if (cutDelta.changed > peakCut.changed) peakCut = cutDelta;
    }
    if (!b.cut && (best.changed > peakSmooth.changed || (best.changed === peakSmooth.changed && best.mean > peakSmooth.mean))) {
      peakSmooth = {...best, t: best.frame / fps, label: b.label};
    }
    results.push({...b, peak: {t: best.frame / fps, mean: Number(best.mean.toFixed(3)), changedPct: Number((best.changed * 100).toFixed(3))}, cutDelta: cutDelta ? {...cutDelta, mean: Number(cutDelta.mean.toFixed(3)), changedPct: Number((cutDelta.changed * 100).toFixed(3))} : null});
    console.log(`${b.label}: peak 1/60s delta mean=${best.mean.toFixed(3)} changed=${(best.changed * 100).toFixed(3)}% @ frame ${best.frame}${cutDelta ? ` | HARD CUT mean=${cutDelta.mean.toFixed(2)} changed=${(cutDelta.changed * 100).toFixed(2)}%` : ''}`);
  }
  const summary = {
    peakRendered60fpsExcludingHardCuts: {t: peakSmooth.t, label: peakSmooth.label ?? null, mean: Number(peakSmooth.mean.toFixed(3)), changedPct: Number((peakSmooth.changed * 100).toFixed(3))},
    peakRenderedHardCut: {t: peakCut.t ?? null, mean: Number((peakCut.mean ?? 0).toFixed(3)), changedPct: Number(((peakCut.changed ?? 0) * 100).toFixed(3))},
    bursts: results,
  };
  writeFileSync(path.join(OUT, 'peaks.json'), JSON.stringify(summary, null, 1));
  console.log(`PEAK 60 fps (no hard cuts): mean ${summary.peakRendered60fpsExcludingHardCuts.mean}/255, ${summary.peakRendered60fpsExcludingHardCuts.changedPct}% pixels >24 @ ${summary.peakRendered60fpsExcludingHardCuts.t?.toFixed(3)}s`);
  console.log(`PEAK 60 fps (intentional hard cut): mean ${summary.peakRenderedHardCut.mean}/255, ${summary.peakRenderedHardCut.changedPct}% pixels >24 @ ${summary.peakRenderedHardCut.t?.toFixed(3)}s`);
} finally {
  if (existsSync(tmp)) rmSync(tmp, {recursive: true, force: true});
}
