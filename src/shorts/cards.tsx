// The text hook card for the shorts (before the window); the end card is the kit's (src/shorts/endcard). Built from the film's backdrop and
// palette, set in the kit's Clash Display. Lines are written balanced (no orphaned word) and tightly spaced, one size for all lines, and the
// whole block sits inside SHORT_SAFE (platform UI overlays).
import React from 'react';
import {Backdrop} from '../redesign/pieces';
import {makeWorld, spring} from '../redesign/tokens';
import type {Theme} from 'ios-motion-kit';
import {F} from './endcard/theme';
import {fitSize} from './stack';
import {SHORT_SAFE} from './config';

/** Horizontal centre of the area the platforms leave free (the right action rail is the widest overlay). */
const safeCx = (W: number): number => (SHORT_SAFE.left + (W - SHORT_SAFE.right)) / 2;
const safeWidth = (W: number): number => W - SHORT_SAFE.left - SHORT_SAFE.right;

/**
 * The hook card. `local` is seconds since the short started. It holds for `hold` seconds, then fades out over `fade` seconds
 * (the fade also hides the 0.5 s dissolve from the previous scene that a window starting on a scene start would show).
 */
export const TextHookCard: React.FC<{theme: Theme; local: number; hold: number; fade?: number; lines: readonly string[]}> = ({theme, local, hold, fade = 0.5, lines}) => {
  const w = makeWorld(theme, 'vertical');
  const out = Math.min(1, Math.max(0, (local - hold) / fade));
  if (out >= 1) return null;
  const width = safeWidth(w.W);
  const size = fitSize(lines, width, 124, 64);
  const top = SHORT_SAFE.top;
  const height = w.H - SHORT_SAFE.top - SHORT_SAFE.bottom;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
      <Backdrop w={w}>
        <div data-safe="hook" style={{position: 'absolute', left: safeCx(w.W) - width / 2, width, top, height, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
          {lines.map((line, i) => {
            // First line is already on screen at frame 0 (thumbnail and loop seam); the rest build in.
            const k = i === 0 ? 1 : spring(local, i * 0.3, 0.5);
            return (
              <div key={i} style={{fontFamily: F.display, fontWeight: 700, fontSize: size, lineHeight: 1.06, letterSpacing: '-0.005em', wordSpacing: '0.12em', whiteSpace: 'nowrap', color: i === lines.length - 1 ? w.p.leftText : w.p.ink, opacity: k, transform: `translateY(${(1 - k) * 22}px)`}}>{line}</div>
            );
          })}
        </div>
      </Backdrop>
    </div>
  );
};
