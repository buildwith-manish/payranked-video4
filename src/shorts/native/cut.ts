/**
 * Voice cut for a native vertical Short. A Short plays PIECES of the existing voiceover clips (public/voiceover/clips_wav, no new
 * recording) back to back. Every cut sits in a pause between words (checked against the recogniser's word times in
 * scripts/vo-words.json and ffmpeg silencedetect on the clip); each join gets a JOIN_FADE fade in Voice (audio.tsx).
 *
 * Units: `from` / `to` are seconds INSIDE the clip file; `start` / `end` and everything a scene reads are seconds on the Short's own
 * timeline. This file is pure (no React, no kit) so scripts/shorts_native_check.mjs can bundle it with esbuild and print every beat.
 */
import project from '../../../video.project.json';
import heardWords from '../../../scripts/vo-words.json';

export const FPS = 60;
export const JOIN_FADE = 0.06;

type ClipRow = {line: string; file: string; seconds: number};
const CLIPS = (project as unknown as {audio: {voiceover: {dir: string; clips: ClipRow[]}}}).audio.voiceover;
export const VO_DIR = CLIPS.dir;
const HEARD = heardWords as unknown as Record<string, Array<[string, number]>>;

export const norm = (w: string): string => w.toLowerCase().replace(/[^a-z0-9']/g, '');

export interface Clip {line: string; file: string; seconds: number; words: Array<[string, number]>}
export const clipOf = (line: string): Clip => {
  const c = CLIPS.clips.find((x) => x.line === line);
  if (!c) throw new Error(`cut: no clip for line ${line}`);
  const words = HEARD[c.file.replace(/\.wav$/, '')];
  if (!words) throw new Error(`cut: no heard words for ${c.file}`);
  return {line, file: c.file, seconds: c.seconds, words};
};

export interface Seg {
  line: string;
  from: number;
  to: number;
  /** silence (s) before this piece on the Short's timeline (ignored for the first piece) */
  gap: number;
  /** what is said (documentation) */
  says: string;
}
export interface Placed extends Seg {start: number; end: number}

export const makeCut = (segs: readonly Seg[]) => {
  let t = 0;
  const placed: Placed[] = segs.map((s, i) => {
    const clip = clipOf(s.line);
    if (s.from < 0 || s.to > clip.seconds + 1e-6 || s.to <= s.from) throw new Error(`cut: bad piece ${s.line} ${s.from}-${s.to} (clip ${clip.seconds}s)`);
    const start = i === 0 ? 0 : t + s.gap;
    const end = start + (s.to - s.from);
    t = end;
    return {...s, start, end};
  });
  const total = t;
  /** clip-local seconds -> Short seconds (throws if that moment was cut away) */
  const toS = (line: string, local: number): number => {
    const p = placed.find((x) => x.line === line && local >= x.from - 1e-6 && local <= x.to + 1e-6);
    if (!p) throw new Error(`cut: ${line} @ ${local.toFixed(2)}s is not inside a kept piece`);
    return p.start + (local - p.from);
  };
  /** clip-local time of the nth time the recogniser heard `word` in the clip (counted over the whole clip) */
  const heard = (line: string, word: string, nth = 1): number => {
    let k = 0;
    for (const [w, tt] of clipOf(line).words) if (norm(w) === norm(word) && ++k === nth) return tt;
    throw new Error(`cut: heard word "${word}" #${nth} not in ${line}`);
  };
  /** Short seconds at which `word` (nth hearing in the clip) is spoken */
  const at = (line: string, word: string, nth = 1): number => toS(line, heard(line, word, nth));
  /** Short seconds where piece i starts / ends */
  const startOf = (i: number): number => placed[i].start;
  const endOf = (i: number): number => placed[i].end;
  return {placed, total, toS, heard, at, startOf, endOf};
};
export type Cut = ReturnType<typeof makeCut>;

// ---------------------------------------------------------------------------------------------------------------------------
// captions: the script's words (figures as digits), timed by the word the recogniser heard there
// ---------------------------------------------------------------------------------------------------------------------------
export interface CapToken {
  text: string;
  /** Short seconds the word starts */
  at: number;
  /** the caption page breaks after this word */
  brk?: boolean;
}

/**
 * One piece's caption, written as the script reads. Each word is `Text` (timed by the next heard word equal to it) or `Text|heard`
 * (timed by the next heard word `heard`, for figures and misheard words) or `Text|12.3` (clip-local seconds). A trailing `/` ends a
 * caption page. Searches move forward inside the piece only, so a repeated word never picks one that was cut away.
 */
export const captionTokens = (cut: Cut, pieces: ReadonlyArray<readonly [number, string]>): CapToken[] => {
  const out: CapToken[] = [];
  let prev = -1;
  for (const [i, text] of pieces) {
    const p = cut.placed[i];
    const words = clipOf(p.line).words.filter(([, tt]) => tt >= p.from - 0.02 && tt <= p.to + 0.02);
    let cursor = 0;
    for (const raw of text.trim().split(/\s+/)) {
      const brk = raw.endsWith('/');
      const item = brk ? raw.slice(0, -1) : raw;
      const [shown, key] = item.includes('|') ? item.split('|') : [item, item.split('_')[0]];
      let local: number;
      if (/^\d+(\.\d+)?$/.test(key) && item.includes('|')) local = Number(key);
      else {
        const k = words.findIndex(([w], n) => n >= cursor && norm(w) === norm(key));
        if (k < 0) throw new Error(`captions: "${key}" (for "${shown}") not heard in piece ${i} (${p.line} ${p.from}-${p.to}) after word #${cursor}`);
        local = words[k][1];
        cursor = k + 1;
      }
      let s = p.start + (Math.min(Math.max(local, p.from), p.to) - p.from);
      if (s < prev + 0.05) s = prev + 0.05;
      prev = s;
      out.push({text: shown.replace(/_/g, ' '), at: s, brk});
    }
    if (out.length) out[out.length - 1].brk = true;
  }
  return out;
};
