#!/usr/bin/env node
// Soundtrack helper for countdown-deliver.yml (no inline YAML heredocs):
//   adopt:    node scripts/countdown_deliver_audio.mjs --plan out/plan/plan.json --resume-plan out/resume-plan/plan.json \
//               --resume-audio out/resume-audio --dir out/audio
//   finalize: ELAPSED=4 node scripts/countdown_deliver_audio.mjs --finalize --plan out/plan/plan.json \
//               --full out/audio/full.wav --dir out/audio --root-src src/Root.tsx
//
// Why mix_wav.mjs instead of Chromium `--codec=wav`: Root.tsx mounts ONE audio source (<VoiceOver> — `finish` is visual-only),
// a deterministic planVoiceover concat at spec.volume. Stepping all 30,438 4K DOM frames in Chromium hit the 35-min job cap
// (run 47872686476). mix_wav.mjs bundles the SAME planVoiceover + SEQUENCE_OPTIONS + CANVAS.fps and pads to total/fps in ~5 s.
import {copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';

const setOutput = (k, v) => {
  if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`, {flag: 'a'});
};
const arg = (k, d = '') => {
  const eq = process.argv.find((a) => a.startsWith(`--${k}=`));
  if (eq !== undefined) return eq.slice(k.length + 3);
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d;
};
const hasFlag = (k) => process.argv.includes(`--${k}`);
const die = (m) => {
  console.error(`countdown_deliver_audio: ${m}`);
  process.exit(1);
};

export const audioSignature = (p) => ({
  comp: p.comp,
  sha: p.sha,
  propsJson: p.propsJson ?? JSON.stringify(p.props ?? {}),
  fps: p.fps,
  first: p.first,
  last: p.last,
  total: p.total,
});

export const wavSeconds = (file) => {
  const b = readFileSync(file);
  if (b.length < 44 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') die(`${file}: not a RIFF/WAVE file`);
  let o = 12;
  let rate = 0;
  let ch = 0;
  let bits = 0;
  while (o + 8 <= b.length) {
    const id = b.toString('ascii', o, o + 4);
    let size = b.readUInt32LE(o + 4);
    if (id === 'fmt ') {
      ch = b.readUInt16LE(o + 10);
      rate = b.readUInt32LE(o + 12);
      bits = b.readUInt16LE(o + 22);
    }
    if (id === 'data') {
      if (size > b.length - o - 8) size = b.length - o - 8;
      if (!rate || !ch || !bits) die(`${file}: missing fmt chunk`);
      return {seconds: size / (rate * ch * (bits / 8)), rate, channels: ch, bits, dataBytes: size};
    }
    o += 8 + size + (size % 2);
  }
  die(`${file}: no data chunk`);
};

export const finalizeMixedWav = ({planPath, fullWav, outDir, rootSrc, elapsed = 0}) => {
  const plan = JSON.parse(readFileSync(planPath, 'utf8'));
  if (rootSrc) {
    const src = readFileSync(rootSrc, 'utf8');
    if (!src.includes('VOICEOVER_ONLY_AUDIO')) {
      die('src/Root.tsx lost VOICEOVER_ONLY_AUDIO marker — composition may have non-voiceover audio; mix_wav is not valid');
    }
  }
  if (!existsSync(fullWav) || statSync(fullWav).size < 1000) die(`mix_wav output missing: ${fullWav}`);
  const full = wavSeconds(fullWav);
  const expected = Number((plan.total / plan.fps).toFixed(6));
  mkdirSync(outDir, {recursive: true});
  const target = path.join(outDir, 'audio.wav');
  const drift = full.seconds - expected;
  let trimmed = false;
  if (Math.abs(drift) <= 0.05) {
    if (path.resolve(fullWav) !== path.resolve(target)) {
      try {
        renameSync(fullWav, target);
      } catch {
        copyFileSync(fullWav, target);
      }
    }
  } else {
    // Sub-range preview (--frames=a-b): cut the exact [first/fps, total/fps] window out of the full mix at 48 kHz PCM.
    const ss = (plan.first / plan.fps).toFixed(6);
    if (plan.first < 0 || plan.last < plan.first || plan.first / plan.fps >= full.seconds) die(`invalid frame window ${plan.first}-${plan.last} for ${full.seconds}s mix`);
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', ss, '-t', expected.toFixed(6), '-i', fullWav, '-ar', String(full.rate), '-c:a', 'pcm_s16le', target]);
    trimmed = true;
  }
  const got = wavSeconds(target);
  if (Math.abs(got.seconds - expected) >= 0.05) die(`final WAV ${got.seconds.toFixed(6)}s != plan ${expected.toFixed(6)}s`);
  const rep = {
    audioSeconds: Number(got.seconds.toFixed(6)),
    expectedSeconds: Number(expected.toFixed(6)),
    sampleRate: got.rate,
    channels: got.channels,
    bits: got.bits,
    trimmed,
    source: 'mix_wav(planVoiceover)',
    renderSeconds: Number.isFinite(elapsed) ? elapsed : 0,
    reused: false,
  };
  writeFileSync(path.join(outDir, 'audio-report.json'), `${JSON.stringify(rep, null, 2)}\n`);
  console.log(`audio finalize: ${rep.audioSeconds}s @ ${got.rate}Hz (${trimmed ? 'trimmed window' : 'full film'}, drift ${((got.seconds - expected) * 1000).toFixed(1)} ms) -> ${target}`);
  return rep;
};

export const tryAdoptAudio = ({planPath, resumePlanPath, resumeAudioDir, outDir}) => {
  const plan = JSON.parse(readFileSync(planPath, 'utf8'));
  const fail = (reason) => {
    console.log(`audio adopt: no (${reason})`);
    setOutput('have', 'false');
    return {reused: false, reason};
  };
  if (!resumePlanPath || !existsSync(resumePlanPath)) return fail('no resume plan.json');
  if (!resumeAudioDir || !existsSync(resumeAudioDir)) return fail('no resume cw-audio dir');
  const prev = JSON.parse(readFileSync(resumePlanPath, 'utf8'));
  const a = audioSignature(plan);
  const b = audioSignature(prev);
  const equivShas = Array.isArray(plan.equivShas) ? plan.equivShas : [];
  const mismatches = Object.keys(a).filter((k) => (k === 'sha' ? !(a.sha === b.sha || equivShas.includes(b.sha)) : a[k] !== b[k]));
  if (mismatches.length) return fail(`plan mismatch: ${mismatches.join(', ')}`);
  const wav = path.join(resumeAudioDir, 'audio.wav');
  if (!existsSync(wav) || statSync(wav).size < 1000) return fail('audio.wav missing or empty');
  const repPath = path.join(resumeAudioDir, 'audio-report.json');
  if (!existsSync(repPath)) return fail('audio-report.json missing (unverified prior WAV)');
  const rep = JSON.parse(readFileSync(repPath, 'utf8'));
  const expected = Number((plan.total / plan.fps).toFixed(3));
  if (!Number.isFinite(rep.audioSeconds) || Math.abs(rep.audioSeconds - expected) >= 0.5) {
    return fail(`prior audioSeconds ${rep.audioSeconds} vs expected ${expected}`);
  }
  mkdirSync(outDir, {recursive: true});
  copyFileSync(wav, path.join(outDir, 'audio.wav'));
  const outRep = {...rep, expectedSeconds: expected, reused: true, resumedFromRun: prev.runId ?? null, sourceSha: b.sha, adoptedTreeEquiv: b.sha !== a.sha || undefined};
  writeFileSync(path.join(outDir, 'audio-report.json'), `${JSON.stringify(outRep, null, 2)}\n`);
  console.log(`audio adopt: reused ${path.basename(wav)} (${statSync(wav).size} bytes, ${rep.audioSeconds}s)`);
  setOutput('have', 'true');
  return {reused: true, ...outRep};
};

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  if (hasFlag('finalize')) {
    finalizeMixedWav({
      planPath: arg('plan', 'out/plan/plan.json'),
      fullWav: arg('full', 'out/audio/full.wav'),
      outDir: arg('dir', 'out/audio'),
      rootSrc: arg('root-src', 'src/Root.tsx'),
      elapsed: Number(process.env.ELAPSED ?? 0),
    });
  } else {
    tryAdoptAudio({
      planPath: arg('plan', 'out/plan/plan.json'),
      resumePlanPath: arg('resume-plan', 'out/resume-plan/plan.json'),
      resumeAudioDir: arg('resume-audio', 'out/resume-audio'),
      outDir: arg('dir', 'out/audio'),
    });
  }
}
