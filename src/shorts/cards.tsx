// Two full-frame cards for the shorts: a text hook (before the window) and an end card (after it). Both are vertical-first, built from the
// redesign's own pieces (Backdrop, Hero, Detail) so they match the film, and keep everything inside SHORT_SAFE (platform UI overlays).
import React from 'react';
import {Backdrop} from '../redesign/pieces';
import {ClockProvider} from '../redesign/clock';
import {Detail, Hero} from '../redesign/typo';
import {makeWorld, spring} from '../redesign/tokens';
import type {Theme} from 'ios-motion-kit';
import {SHORT_SAFE} from './config';

/** Horizontal centre of the area the platforms leave free (the right action rail is the widest overlay). */
const safeCx = (W: number): number => (SHORT_SAFE.left + (W - SHORT_SAFE.right)) / 2;
const safeWidth = (W: number): number => W - SHORT_SAFE.left - SHORT_SAFE.right;

/**
 * The hook card. `local` is seconds since the short started. It holds for `hold` seconds, then fades out over `fade` seconds
 * (the fade also hides the 0.5 s dissolve from the previous scene that a window starting on a scene start would show).
 */
export const TextHookCard: React.FC<{theme: Theme; local: number; hold: number; fade?: number; lines: string[]}> = ({theme, local, hold, fade = 0.5, lines}) => {
  const w = makeWorld(theme, 'vertical');
  const out = Math.min(1, Math.max(0, (local - hold) / fade));
  if (out >= 1) return null;
  const cx = safeCx(w.W);
  const n = lines.length;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
      <ClockProvider t={local} t0={0} fps={w.fps}>
        <Backdrop w={w}>
          {lines.map((line, i) => (
            <Hero key={i} w={w} local={local} at={0.1 + i * 0.35} text={line} lines={[line]} left={cx} top={w.H * 0.5 + (i - (n - 1) / 2) * w.H * 0.075} maxWidth={safeWidth(w.W)} scale={0.62} color={i === n - 1 ? w.p.leftText : undefined} safe={`hook-${i}`} />
          ))}
        </Backdrop>
      </ClockProvider>
    </div>
  );
};

/** The end card. `local` is seconds since the card started (it fades in over 0.4 s). One question, one action: the long video. */
export const CtaCard: React.FC<{theme: Theme; local: number; question: string; action: string}> = ({theme, local, question, action}) => {
  const w = makeWorld(theme, 'vertical');
  const cx = safeCx(w.W);
  const k = spring(local, 0, 0.4);
  if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: k}}>
      <ClockProvider t={local} t0={0} fps={w.fps}>
        <Backdrop w={w}>
          <Hero w={w} local={local} at={0.1} text={question} lines={[question]} left={cx} top={w.H * 0.44} maxWidth={safeWidth(w.W)} scale={0.5} safe="cta-question" />
          <Detail w={w} local={local} at={0.5} left={cx} top={w.H * 0.56} color={w.p.leftText} safe="cta-action">{action}</Detail>
        </Backdrop>
      </ClockProvider>
    </div>
  );
};
