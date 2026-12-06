#!/usr/bin/env node
// Redesign motion audit, step 1 (CI only: needs Chromium). Renders every scene (or --scenes=a,b) at STEP-second steps of scene-LOCAL time as
// small JPGs (scale 0.25 of 1920x1080 = 480x270) into out/motion/frames/<scene>/NNN.jpg, from the real composition. Skips the 0.5 s overlap at each end
// of a scene (that is the dissolve with the neighbour, not the scene's own motion). Step 2 is scripts/redesign_motion_diff.py.
//   node scripts/redesign_motion_render.mjs [--scenes=method,twist] [--step=0.5] [--out=out/motion]
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=').slice(1).join('=');
const OUT = path.resolve(arg('out', 'out/motion'));
const STEP = Number(arg('step', '0.5'));
const only = arg('scenes', '').split(',').map((s) => s.trim()).filter(Boolean);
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
const everyNthFrame = Math.max(1, Math.round(STEP * fps));
const meta = {fps, step: everyNthFrame / fps, scenes: {}};
let failed = 0;
for (const sc of project.scenes) {
  if (only.length && !only.includes(sc.id)) continue;
  const first = Math.round((starts[sc.id] + TR) * fps);
  const last = Math.round((starts[sc.id] + sc.duration - TR) * fps) - 1;
  if (last - first < everyNthFrame) { console.log(`skip ${sc.id}: too short`); continue; }
  const dir = path.join(OUT, 'frames', sc.id);
  mkdirSync(dir, {recursive: true});
  const frames = [];
  for (let f = first; f <= last; f += everyNthFrame) frames.push(f);
  const index = new Map(frames.map((f, i) => [f, i]));
  const t0 = performance.now();
  try {
    await renderFrames({
      composition, serveUrl, outputDir: null, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.25, muted: true,
      frameRange: [first, last], everyNthFrame, onStart: () => undefined, onFrameUpdate: () => undefined,
      onFrameBuffer: (buf, frame) => writeFileSync(path.join(dir, `${String(index.get(frame)).padStart(3, '0')}.jpg`), buf),
    });
    // local time of sample i = (frames[i] / fps) - starts[id]
    meta.scenes[sc.id] = {duration: sc.duration, localTimes: frames.map((f) => Number((f / fps - starts[sc.id]).toFixed(3)))};
    console.log(`${sc.id}: ${frames.length} frames in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  } catch (e) {
    failed++;
    console.error(`FAILED ${sc.id}: ${String(e).slice(0, 500)}`);
  }
}
writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta, null, 1));
process.exit(failed ? 1 : 0);
