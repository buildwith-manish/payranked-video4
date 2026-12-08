// One premium text-motion system for every redesign scene. Three roles only, same sizes in every scene:
//   Hero   - ONE big number or phrase per beat. Heavy weight, optical tracking from the kit, >= 2.5x the label size.
//            Phrase: words rise and unblur (kit RevealText through KLine, springs only). Number: plain count-up, tabular, soft glow.
//   Label  - a name or a caption. Regular weight, one size. The whole line slides ~20 px and fades in.
//   Detail - small, dimmed (60-70 % white). Fades in 0.2 s after the thing it belongs to ("a month", "$2,402 a year").
// Entrances are springs of scene-local seconds (`at` = the spoken word from said()). Every role takes `out` (0..1): a short fade
// plus a ~10 px drop. `sceneExit` is the scene-end fade every scene keeps. `stepBack` is how rows not being talked about
// recede: 55-60 % opacity, never blurred, still readable. Tracking and tabular figures come from the world's type system
// (src/redesign/tokens.ts), so nothing here hand-sets letter-spacing.
import React from 'react';
import type {CSSProperties} from 'react';
import {KLine} from './text';
import {rgba, spring, type World} from './tokens';

export type Anchor = 'left' | 'center' | 'right';
export interface Place {
  /** Canvas px. The anchor says which edge of the text this x is. */
  left: number;
  /** Canvas px: the vertical centre of the text. */
  top: number;
  anchor?: Anchor;
}

/** Sizes of the three roles, in canvas px. Hero is 3x the label (the rule is at least 2.5x). */
export const roleSizes = (w: World): {hero: number; label: number; detail: number} => {
  const label = Number((w.ts.label as {fontSize: number}).fontSize);
  return {hero: label * 3, label: label * 1.3, detail: label * 0.85};
};

export const TYPO = {
  /** Label slide distance and hero rise, in 4K canvas px (scaled by H / 2160). */
  labelSlide: 20,
  heroRise: 30,
  exitDrop: 10,
  /** Detail follows its number by this many seconds. */
  detailLag: 0.2,
  /** Text not being talked about recedes to this opacity (never blurred). */
  stepBackTo: 0.58,
  /** Detail is white at this opacity. */
  detailAlpha: 0.65,
} as const;

/** Scene-end fade: gone before the next scene dissolves in (transition 0.5 s). Multiply the scene root's opacity by this. */
export const sceneExit = (local: number, duration: number): number => Math.min(1, Math.max(0, (duration - 0.5 - local) / 0.15));

/** Opacity of text that is not being talked about right now: `active` 1 = being spoken, 0 = receded. Stays readable. */
export const stepBack = (active: number): number => TYPO.stepBackTo + (1 - TYPO.stepBackTo) * Math.min(1, Math.max(0, active));

/**
 * A plain counting number: eases out over `dur` seconds and lands exactly on `to`. Counts in whole `step`s (default 100) so no
 * half-cut rolling digits and no odd in-between values; use step 1 for small figures. Never shows less than `from`.
 */
export const count = (local: number, to: number, at: number, dur = 0.5, step = 100, from = 0): number => {
  const c = Math.min(1, Math.max(0, (local - at) / dur));
  if (c >= 1) return to;
  const v = from + (to - from) * (1 - (1 - c) * (1 - c) * (1 - c));
  return Math.min(to, Math.max(from, Math.round(v / step) * step));
};

const place = (pl: Place, dy: number): CSSProperties => ({
  position: 'absolute',
  left: pl.left,
  top: pl.top,
  transform: `translate(${pl.anchor === 'right' ? '-100%' : pl.anchor === 'left' ? '0' : '-50%'}, -50%) translateY(${dy}px)`,
  whiteSpace: 'nowrap',
});

interface RoleProps extends Place {
  w: World;
  /** Scene-local seconds of the spoken word. */
  local: number;
  at: number;
  /** 0..1 exit: fade + small drop. */
  out?: number;
  /** Multiplies opacity (use stepBack(...) for rows not being talked about). */
  dim?: number;
  color?: string;
  /** data-safe name for the safe-area check. */
  safe?: string;
}

/** Label: one line, regular weight, slides in ~20 px and fades. */
export const Label: React.FC<RoleProps & {children: React.ReactNode}> = ({w, local, at, out = 0, dim = 1, color, safe, children, ...pl}) => {
  const k = w.H / 2160;
  const a = spring(local, at, 0.55);
  const dy = (1 - a) * TYPO.labelSlide * k + out * TYPO.exitDrop * k;
  return (
    <div data-safe={safe} style={{...place(pl, dy), ...w.ts.label, fontSize: roleSizes(w).label, lineHeight: 1.1, color: color ?? w.p.ink, opacity: a * (1 - out) * dim}}>
      {children}
    </div>
  );
};

/** Detail: small, dimmed white, fades in 0.2 s after `at` (pass the same `at` as the number it belongs to). */
export const Detail: React.FC<RoleProps & {children: React.ReactNode}> = ({w, local, at, out = 0, dim = 1, color, safe, children, ...pl}) => {
  const k = w.H / 2160;
  const a = spring(local, at + TYPO.detailLag, 0.5);
  return (
    <div data-safe={safe} style={{...place(pl, out * TYPO.exitDrop * k), ...w.ts.label, fontSize: roleSizes(w).detail, lineHeight: 1.1, color: color ?? rgba(w.p.ink, TYPO.detailAlpha), opacity: a * (1 - out) * dim}}>
      {children}
    </div>
  );
};

/** Hero: a phrase (words rise and unblur, kit RevealText) or a plain counting number with a soft glow. */
export const Hero: React.FC<
  RoleProps & {/** Payoff-number exception: multiplies the hero size (1 = the shared size). */ scale?: number} &
    (
      | {text: string; /** forced line breaks, one entry per line (never re-flowed): use for any phrase wider than the panel */ lines?: string[]; value?: undefined; maxWidth?: number}
      | {value: number; /** count up from this value instead of 0 */ from?: number; prefix?: string; suffix?: string; step?: number; dur?: number; text?: undefined; lines?: undefined; maxWidth?: undefined}
    )
> = (props) => {
  const {w, local, at, out = 0, dim = 1, color, safe} = props;
  const k = w.H / 2160;
  const drop = out * TYPO.exitDrop * k;
  const size = roleSizes(w).hero * (props.scale ?? 1);
  const accent = color ?? w.p.ink;
  if (props.text !== undefined) {
    // KLine centres on `left`/`top` (or left-anchors); a right-anchored phrase is not supported, use Label for those.
    const anchor = props.anchor === 'left' ? 'left' : 'center';
    return (
      <div data-safe={safe} style={{position: 'absolute', inset: 0, transform: `translateY(${drop}px)`, opacity: (1 - out) * dim, pointerEvents: 'none'}}>
        <KLine
          w={w}
          top={props.top}
          left={props.left}
          at={at}
          text={props.text}
          size={{...w.ts.headline, fontSize: size}}
          color={accent}
          anchor={anchor}
          maxWidth={props.maxWidth}
          lines={props.lines}
          role="display"
          gap={size * 0.28}
        />
      </div>
    );
  }
  const a = spring(local, at, 0.5);
  const v = count(local, props.value, at, props.dur ?? 0.5, props.step ?? 100, props.from ?? 0);
  const text = `${props.prefix ?? ''}${v.toLocaleString('en-US')}${props.suffix ?? ''}`;
  return (
    <div
      data-safe={safe}
      style={{
        ...place(props, (1 - a) * TYPO.heroRise * k * 0.5 + drop),
        ...w.ts.hero(1),
        fontSize: size,
        lineHeight: 1.05,
        color: accent,
        // faint glow, never a hard outline
        textShadow: `0 0 ${w.px(26)}px ${rgba(accent, 0.32)}, 0 ${w.px(6)}px ${w.px(18)}px ${rgba(w.p.deep, 0.35)}`,
        opacity: a * (1 - out) * dim,
      }}
    >
      {text}
    </div>
  );
};
