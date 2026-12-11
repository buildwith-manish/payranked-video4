/**
 * Sound for a native Short, on the Short's own timeline: the cut voice (one <Audio> per piece of an existing clip, short fades on the
 * joins), the film's pad bed ducked under the voice, and the kit SFX (public/kit/sfx) on the picture's beats, ducked under the voice.
 * The end card brings its own sound (src/shorts/endcard).
 */
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {FPS, JOIN_FADE, VO_DIR, clipOf, type Placed} from './cut';

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/** 0..1, 1 while the voice is on (0.12 s attack before each piece, 0.4 s release after). */
export const voiceEnv = (placed: readonly Placed[]) => (t: number): number => {
  let v = 0;
  for (const p of placed) v = Math.max(v, Math.min(clamp01((t - (p.start - 0.12)) / 0.12), 1 - clamp01((t - p.end) / 0.4)));
  return v;
};

export const Voice: React.FC<{placed: readonly Placed[]}> = ({placed}) => (
  <>
    {placed.map((p, i) => {
      const from = Math.round(p.start * FPS);
      const dur = Math.round((p.to - p.from) * FPS);
      const fade = JOIN_FADE * FPS;
      return (
        <Sequence key={`${p.line}-${i}`} from={from} durationInFrames={dur} layout="none" name={`voice ${p.line} ${p.from.toFixed(2)}-${p.to.toFixed(2)}`}>
          <Audio src={staticFile(`${VO_DIR}/${clipOf(p.line).file}`)} startFrom={Math.round(p.from * FPS)} volume={(f) => clamp01(Math.min(i === 0 && p.from < 0.05 ? 1 : f / fade, (dur - f) / fade))} />
        </Sequence>
      );
    })}
  </>
);

/** The film's pad bed: in over 0.6 s, ducked under the voice, out over the last 1 s before `until` (the end card plays its own sound). */
export const Music: React.FC<{env: (t: number) => number; until: number; level?: number}> = ({env, until, level = 0.7}) => (
  <Sequence durationInFrames={Math.round(until * FPS)} layout="none" name="music bed">
    <Audio
      src={staticFile('kit/music/pad-loop.wav')}
      volume={(f) => {
        const t = f / FPS;
        return level * clamp01(t / 0.6) * clamp01((until - t) / 1) * (1 - 0.45 * env(t));
      }}
    />
  </Sequence>
);

export type SfxName =
  | 'whoosh-soft-1' | 'whoosh-soft-2' | 'whoosh-soft-3' | 'whoosh-fast-1' | 'whoosh-fast-2'
  | 'impact-soft-1' | 'impact-soft-2' | 'impact-soft-3' | 'pop-1' | 'pop-2' | 'pop-3' | 'tick-1' | 'tick-2' | 'tick-3'
  | 'tap-1' | 'tap-2' | 'number-tick-1' | 'number-tick-2' | 'rise-1' | 'rise-2' | 'fall-1' | 'fall-2' | 'soft-warn-1' | 'soft-warn-2'
  | 'chime-success-1' | 'chime-success-2' | 'brand-chime-1' | 'slide-1' | 'slide-2' | 'swipe-1' | 'swipe-2';
export interface SfxCue {at: number; sfx: SfxName; gain?: number}

/** One kit SFX per cue, starting `at` (Short seconds), ducked under the voice by 40 %. Files are 3 s or less. */
export const Sfx: React.FC<{cues: readonly SfxCue[]; env: (t: number) => number}> = ({cues, env}) => (
  <>
    {cues.map((c, i) => {
      const from = Math.max(0, Math.round(c.at * FPS));
      return (
        <Sequence key={`${i}-${c.sfx}`} from={from} durationInFrames={FPS * 3} layout="none" name={`sfx ${c.sfx}`}>
          <Audio src={staticFile(`kit/sfx/${c.sfx}.wav`)} volume={(f) => Math.min(1, (c.gain ?? 0.32) * (1 - 0.4 * env((from + f) / FPS)))} />
        </Sequence>
      );
    })}
  </>
);
