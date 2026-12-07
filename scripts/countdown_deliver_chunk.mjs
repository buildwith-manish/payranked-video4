#!/usr/bin/env node
// Per-chunk helper for countdown-deliver.yml (no inline YAML heredocs):
//   adopt:  node scripts/countdown_deliver_chunk.mjs --plan out/plan/plan.json --id 3 --adopt out/resume --dir out/clips
//   verify: ELAPSED=123 node scripts/countdown_deliver_chunk.mjs --plan out/plan/plan.json --id 3 --dir out/clips
// Verifies decoded frame count == end-start+1 and exact width/height via ffprobe -count_frames, then writes chunk-<id>.json.
import {copyFileSync, existsSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const arg = (k, d = '') => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const die = (m) => { console.error(`countdown_deliver_chunk: ${m}`); process.exit(1); };
const plan = JSON.parse(readFileSync(path.resolve(arg('plan', 'out/plan/plan.json')), 'utf8'));
const id = Number(arg('id', '0'));
const c = plan.chunks.find((x) => x.id === id);
if (!c) die(`chunk id ${id} not in plan`);
const dir = path.resolve(arg('dir', 'out/clips'));
const sig = {
  id: c.id,
  group: c.group,
  start: c.start,
  end: c.end,
  sha: plan.sha,
  width: plan.width,
  height: plan.height,
  scale: plan.scale,
  crf: plan.crf,
  preset: plan.preset,
  props: plan.props,
};
const equivShas = Array.isArray(plan.equivShas) ? plan.equivShas : [];
const sameSha = (s) => s === plan.sha || equivShas.includes(s);
const same = (m) => m && ['id', 'start', 'end', 'width', 'height', 'scale', 'crf', 'preset'].every((k) => m[k] === sig[k])
  && sameSha(m.sha) && JSON.stringify(m.props) === JSON.stringify(sig.props);

const adopt = arg('adopt', '');
if (adopt) {
  const rj = path.join(path.resolve(adopt), `chunk-${id}.json`);
  const rm = path.join(path.resolve(adopt), `chunk-${id}.mp4`);
  let ok = false;
  try {
    if (existsSync(rj) && existsSync(rm) && statSync(rm).size > 20000) {
      const prev = JSON.parse(readFileSync(rj, 'utf8'));
      if (same(prev) && prev.frames === c.end - c.start + 1) {
        // Stamp current plan.sha so merge.py pre stays strict, while preserving exact provenance of the verified source chunk.
        writeFileSync(path.join(dir, `chunk-${id}.json`), `${JSON.stringify({
          ...prev, sha: plan.sha, sourceSha: prev.sha, adoptedTreeEquiv: prev.sha !== plan.sha || undefined, reused: true,
        })}\n`);
        copyFileSync(rm, path.join(dir, `chunk-${id}.mp4`));
        ok = true;
      }
    }
  } catch {
    ok = false;
  }
  if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `have=${ok}\n`, {flag: 'a'});
  console.log(`chunk ${id}: ${ok ? 'reused matching chunk from resume run' : 'no matching cached chunk — will render'}`);
  process.exit(0);
}

const mp4 = path.join(dir, `chunk-${id}.mp4`);
if (!existsSync(mp4) || statSync(mp4).size <= 20000) die(`chunk ${id} mp4 missing or too small`);
const pr = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=width,height,nb_read_frames,r_frame_rate', '-of', 'json', mp4], {encoding: 'utf8'});
if (pr.status !== 0) die(`ffprobe failed for chunk ${id}: ${pr.stderr.slice(-300)}`);
const st = JSON.parse(pr.stdout).streams?.[0];
const want = c.end - c.start + 1;
const got = Number(st?.nb_read_frames);
if (got !== want || st.width !== plan.width || st.height !== plan.height) {
  die(`chunk ${id}: decoded ${got}/${want} frames at ${st?.width}x${st?.height} (${st?.r_frame_rate})`);
}
const el = Number(process.env.ELAPSED ?? 0);
const bytes = statSync(mp4).size;
writeFileSync(path.join(dir, `chunk-${id}.json`), `${JSON.stringify({...sig, frames: got, renderSeconds: Number.isFinite(el) ? el : 0, bytes, reused: false})}\n`);
console.log(`chunk ${id} (g${c.group}/${c.groups}) OK: ${got} frames ${st.width}x${st.height} in ${el}s (${(bytes / 1e6).toFixed(2)} MB)`);
