// Text and number animation, from the kit. The redesign talks in scene-local seconds and its own tokens; these adapters turn
// that into the kit's frame-based components so no scene hand-writes opacity, translate or a counter any more.
//   KLine   - one line of narrative text / a title   -> RevealText (per word, blur at the kit default, springs only)
//   KNumber - a money figure or counter              -> NumberText (tabular, odometer, motion blur on)
// Blur is zero at rest by construction: RevealText and NumberText both end their enter on a settle with blur 0.
import React from 'react';
import type {CSSProperties} from 'react';
import {NumberText, RevealText} from 'ios-motion-kit';
import {nowFrame, useClock} from './clock';
import type {World} from './tokens';

type Role = 'title' | 'display';

/** Children flattened to the string the kit's text components take. Call sites pass text, not markup. */
export const toText = (node: React.ReactNode): string =>
  React.Children.toArray(node)
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : ''))
    .join('');

/**
 * A single line of text, centred (or left-anchored) at a height, revealed by the kit: words rise and unblur on a spring.
 * `at` is scene-local seconds, so the line still starts where the old spring started. `out` is the wrapper's opacity, for the
 * handful of lines that fade out later in the scene.
 */
export const KLine: React.FC<{
  w: World;
  top: number;
  at: number;
  text: string;
  size: CSSProperties;
  color: string;
  /** Width box, default the title safe width. */
  maxWidth?: number;
  anchor?: 'center' | 'left';
  /** Explicit left edge in canvas px (for map-zone / map-anchored labels). Default: canvas centre or safe left. */
  left?: number;
  /** Extra attributes for the positioning wrapper (e.g. data-qa-role="label", data-safe). */
  boxProps?: React.HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, string | undefined>;
  out?: number;
  mode?: 'words' | 'lines';
  role?: Role;
  gap?: number;
  /**
   * Forced line breaks (kit gap #3): each entry is one line, revealed in order, never re-flowed by the width table. Use it when
   * the text sits on something of a known width (a plate, a slab top edge) and a wrap would break the composition.
   */
  lines?: string[];
}> = ({w, top, at, text, size, color, maxWidth, anchor = 'center', left, boxProps, out = 1, mode = 'words', role = 'title', gap, lines}) => {
  const clock = useClock();
  const width = maxWidth ?? w.safe.width;
  const box: CSSProperties =
    anchor === 'center'
      ? {position: 'absolute', left: left ?? w.W / 2, top, transform: 'translate(-50%, -50%)', width}
      : {position: 'absolute', left: left ?? w.safe.left, top, transform: 'translateY(-50%)', width};
  const at0 = clock.t0 + at;
  return (
    <div {...boxProps} style={{...box, ...boxProps?.style, opacity: out}}>
      {lines ? (
        lines.map((line, i) => (
          <div key={i}>
            <RevealText text={line} frame={nowFrame(clock)} start={at0} mode="lines" align={anchor === 'center' ? 'center' : 'start'} role={role} color={color} fontSize={Number(size.fontSize)} maxWidth={width} />
          </div>
        ))
      ) : (
      <RevealText
        text={text}
        frame={nowFrame(clock)}
        start={clock.t0 + at}
        mode={mode}
        align={anchor === 'center' ? 'center' : 'start'}
        role={role}
        color={color}
        fontSize={Number(size.fontSize)}
        maxWidth={width}
        {...(gap === undefined ? {} : {gap})}
      />
      )}
    </div>
  );
};

/**
 * A rolled number: the odometer and its vertical motion blur come from the kit, the size and colour from the world's tokens.
 * `at` is scene-local seconds for the start of the roll; `duration` keeps the roll landing on the frame it used to.
 */
export const KNumber: React.FC<{
  w: World;
  to: number;
  at: number;
  duration: number;
  from?: number;
  prefix?: string;
  suffix?: string;
  size: CSSProperties;
  color?: string;
  layout?: 'collapse' | 'reserve';
  style?: CSSProperties;
}> = ({w, to, at, duration, from = 0, prefix, suffix, size, color, layout = 'collapse', style}) => {
  const clock = useClock();
  return (
    <NumberText
      to={to}
      from={from}
      frame={nowFrame(clock)}
      start={clock.t0 + at}
      duration={duration}
      prefix={prefix}
      suffix={suffix}
      fontSize={Number(size.fontSize)}
      color={color ?? w.p.ink}
      role="number"
      layout={layout}
      motionBlur
      style={style}
    />
  );
};
