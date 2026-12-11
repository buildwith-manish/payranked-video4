// Burned-in captions for the shorts, built from the long film's own measured word anchors (src/redesign/voice.words.json) and the line
// text (src/shorts/lines.text.json, written from scripts/lines.csv by scripts/shorts_line_text.mjs). Pure and deterministic.
//
// Everything is in FILM seconds, the same clock as the voice plan: a word's time = scene start + the line's start inside the scene + the
// measured anchor time inside the clip. The short places film second `spec.startAt` at composition frame `preFrames` (the same shift the
// audio gets), so a caption always lands where the voice says it.
import project from '../../video.project.json';
import measured from '../redesign/voice.words.json';
import {SCENE_START} from '../redesign/timeline';
import {lineWindow} from '../redesign/voice';
import LINE_TEXT from './lines.text.json';

type Anchors = Array<[number, number]>;
const words = measured as unknown as Record<string, {dur: number; anchors: Anchors}>;
const scenes = project.scenes as unknown as Array<{id: string; lines: string[]}>;
const text = LINE_TEXT as Record<string, string>;

export const sceneLineIds = (sceneId: string): readonly string[] => {
  const sc = scenes.find((s) => s.id === sceneId);
  if (!sc) throw new Error(`captions: unknown scene ${sceneId}`);
  return sc.lines;
};

/** The spoken text of line `idx` of a scene. */
export const lineText = (sceneId: string, idx: number): string => {
  const id = sceneLineIds(sceneId)[idx];
  const t = text[id];
  if (t === undefined) throw new Error(`captions: no text for ${id}; run node scripts/shorts_line_text.mjs`);
  return t;
};

/** Absolute film second the clip of line `idx` starts. */
export const lineStart = (sceneId: string, idx: number): number => SCENE_START[sceneId] + lineWindow(sceneId, idx).start;

/** Absolute film second at which `phrase` is spoken in line `idx` of the scene (start of its first word). */
export const sayAt = (sceneId: string, idx: number, phrase: string): number => {
  const t = lineText(sceneId, idx);
  const i = t.indexOf(phrase);
  if (i < 0) throw new Error(`captions: "${phrase}" not found in "${t}"`);
  const id = sceneLineIds(sceneId)[idx];
  return SCENE_START[sceneId] + lineWindow(sceneId, idx).start + timeAt(words[id].anchors, i, t.length);
};

/**
 * Seconds inside a clip at which character `at` of its text is spoken: linear between the measured anchors. Several anchors can share
 * one character offset (a figure like "$93,000" is spoken as several words); the FIRST match wins, so a word starts when it is first heard.
 */
const timeAt = (anchors: Anchors, at: number, textLength: number): number => {
  const spoken = anchors[anchors.length - 1][0];
  const k = spoken > 0 ? textLength / spoken : 1;
  for (let i = 0; i < anchors.length - 1; i++) {
    const [o0, t0] = anchors[i];
    const [o1, t1] = anchors[i + 1];
    const a = o0 * k;
    const b = o1 * k;
    if (at >= a && at <= b) return b > a ? t0 + ((t1 - t0) * (at - a)) / (b - a) : t0;
  }
  return anchors[anchors.length - 1][1];
};

export interface CaptionWord {
  text: string;
  /** Film seconds. */
  start: number;
  end: number;
}

/** Every spoken word of one line, with film-second start/end (end = the next word's start; the last word ends with the clip). */
export const lineWords = (sceneId: string, idx: number): CaptionWord[] => {
  const id = sceneLineIds(sceneId)[idx];
  const t = lineText(sceneId, idx);
  const win = lineWindow(sceneId, idx);
  const base = SCENE_START[sceneId] + win.start;
  const anchors = words[id].anchors;
  const out: CaptionWord[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  let prev = 0;
  while ((m = re.exec(t))) {
    const start = Math.max(prev, base + timeAt(anchors, m.index, t.length));
    prev = start;
    out.push({text: m[0], start, end: start});
  }
  out.forEach((w, i) => { w.end = i + 1 < out.length ? out[i + 1].start : base + win.dur; });
  return out;
};

/** Every spoken word of the scenes, in order. */
export const sceneWords = (sceneIds: readonly string[]): CaptionWord[] =>
  sceneIds.flatMap((s) => sceneLineIds(s).flatMap((_, i) => lineWords(s, i)));

export interface CaptionPage {
  words: CaptionWord[];
  /** Film seconds the page is on screen. */
  from: number;
  to: number;
}

/**
 * Characters per page. The caption is 60 px Satoshi in a box at most 840 px wide (about 26 characters a line, measured), so a page of up to
 * PAGE_MAX characters is two lines at most; pages are shorter than that when a sentence or clause ends sooner (see the costs below).
 */
export const PAGE_MAX = 44;
const PAGE_TARGET = 32;
/** Words a page should not end on (the next page would start in the middle of a phrase). */
const STOP = new Set(['a', 'an', 'the', 'of', 'in', 'on', 'to', 'and', 'or', 'for', 'with', 'at', 'by', 'is', 'are', 'as', 'than', 'that', 'but', 'your', 'from', 'into', 'every', 'more']);

const chars = (ws: readonly CaptionWord[]): number => ws.reduce((n, w) => n + w.text.length, 0) + Math.max(0, ws.length - 1);
const bare = (w: CaptionWord): string => w.text.toLowerCase().replace(/[^a-z0-9$']/g, '');

/** Cost of showing words i..j-1 as one page (Infinity when it does not fit in two lines). */
const pageCost = (all: readonly CaptionWord[], i: number, j: number): number => {
  const ws = all.slice(i, j);
  const n = chars(ws);
  if (n > PAGE_MAX) return Infinity;
  const last = ws[ws.length - 1];
  const end = j === all.length;
  let c = ((PAGE_TARGET - n) * (PAGE_TARGET - n)) / 40;
  if (/[.?!]$/.test(last.text)) c -= 9; // a page that ends a sentence
  else if (/[,;:—–]$/.test(last.text)) c -= 4;
  else if (!end) c += 6; // a break in the middle of a phrase
  if (!end && STOP.has(bare(last))) c += 14;
  if (ws.length === 1) c += 16; // never a lone word
  if (ws.length === 2 && n < 12) c += 6;
  // a page must not open with the tail of the previous sentence ("year. They have ...")
  if (ws.length > 1 && /[.?!]$/.test(ws[0].text) && ws[0].text.length < 8) c += 12;
  return c;
};

/**
 * Splits the words into pages of at most two lines by dynamic programming over the break points: pages end at sentence ends and clause
 * breaks, are about PAGE_TARGET characters long, never end on a stop word, never hold a lone word and never open with the tail of the
 * previous sentence.
 */
export const buildPages = (all: readonly CaptionWord[]): CaptionPage[] => {
  const n = all.length;
  const best: number[] = Array(n + 1).fill(Infinity);
  const from: number[] = Array(n + 1).fill(0);
  best[0] = 0;
  for (let j = 1; j <= n; j++) {
    for (let i = j - 1; i >= 0; i--) {
      if (chars(all.slice(i, j)) > PAGE_MAX) break;
      const c = best[i] + pageCost(all, i, j);
      if (c < best[j]) { best[j] = c; from[j] = i; }
    }
  }
  const groups: CaptionWord[][] = [];
  for (let j = n; j > 0; j = from[j]) groups.unshift(all.slice(from[j], j) as CaptionWord[]);
  return groups.map((g, i) => {
    const next = groups[i + 1];
    const end = g[g.length - 1].end;
    const start = g[0].start - 0.04;
    // stay up until the next page starts when it follows closely; otherwise leave shortly after the last word
    const to = next && next[0].start - end < 0.5 ? next[0].start - 0.04 : end + 0.3;
    return {words: g, from: start, to};
  });
};

/** Index of the word being spoken at film second `t` (the last word that has started), or -1 before the first. */
export const activeWord = (page: CaptionPage, t: number): number => {
  let k = -1;
  page.words.forEach((w, i) => { if (t >= w.start) k = i; });
  return k;
};
