#!/usr/bin/env node
// Look-dev only. Motion test of LookDev-Hook: 9.7 s at 1080p, 60 fps, with the narration clips p1-01 and p1-02 (CI only).
//   node scripts/lookdev_hook_video.mjs [--out=out/hook/video]
// Clip placement: audio.voiceover onset 0.1 s, gap 0 -> p1-01 at 0.1 s, p1-02 at 0.1 + 5.84 = 5.94 s.
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {mkdirSync, statSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import path from 'node:path';

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=').slice(1).join('=');
const OUT = path.resolve(arg('out', 'out/hook/video'));
mkdirSync(OUT, {recursive: true});
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, {stdio: 'inherit'});
  if (r.status !== 0) throw new Error(`${cmd} failed (${r.status})`);
};

const serveUrl = await bundle({
  entryPoint: path.resolve('src/index.ts'),
  publicDir: path.resolve('public'),
  webpackOverride: (config) => ({...config, resolve: {...config.resolve, alias: {...(config.resolve?.alias ?? {}), 'ios-motion-kit': path.resolve('kit/src/kit')}}}),
});
const composition = await selectComposition({serveUrl, id: 'LookDev-Hook'});
const silent = path.join(OUT, 'hook_silent_1080p.mp4');
let last = -1;
await renderMedia({
  composition, serveUrl, codec: 'h264', outputLocation: silent, scale: 0.5, crf: 16, pixelFormat: 'yuv420p', muted: true, overwrite: true,
  onProgress: ({progress}) => { const pct = Math.floor(progress * 10); if (pct !== last) { last = pct; console.log(`render ${pct * 10}%`); } },
});

const clips = path.resolve('public/voiceover/clips_wav');
const full = path.join(OUT, 'hook_motion_test_1080p60.mp4');
run('ffmpeg', ['-y', '-i', silent, '-i', path.join(clips, '001_p1-01.wav'), '-i', path.join(clips, '002_p1-02.wav'),
  '-filter_complex', '[1:a]adelay=100:all=1[a1];[2:a]adelay=5940:all=1[a2];[a1][a2]amix=inputs=2:normalize=0:duration=longest,apad[a]',
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', '9.7', full]);
console.log(`1080p60: ${(statSync(full).size / 1e6).toFixed(1)} MB`);

const small = path.join(OUT, 'hook_motion_test_720p60.mp4');
for (const crf of [24, 28, 32]) {
  run('ffmpeg', ['-y', '-i', full, '-vf', 'scale=1280:720', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-maxrate', '5M', '-bufsize', '8M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', small]);
  const mb = statSync(small).size / 1e6;
  console.log(`720p60 crf ${crf}: ${mb.toFixed(2)} MB`);
  if (mb <= 7.5) break;
}
