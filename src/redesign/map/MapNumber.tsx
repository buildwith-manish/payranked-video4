// Map-scoped money/percent figure adapter (kit gap M9) — identical motion to kit `NumberText`, built from the kit's own
// public primitives (`rollValueAt` / `buildRollSegments` / `digitPresence` / `MotionBlur` / `textStyle` / `metricsForTheme`),
// with ONE correction to `columnPosition` (which the kit root barrel does not export):
//   kit `columnPosition` hardcodes a 0.1 carry window (`(frac - 0.9) / 0.1`) for EVERY higher drum. That is right for the
//   tens drum (rolls over 49 -> 50) but 10x too wide for hundreds (rolls over 490 -> 500) and 100x too wide for thousands
//   (rolls over 1900 -> 2000), so settled integers like $1,965, $1,393, $1,194 and $1,932 sit permanently mid-carry,
//   split between two glyphs. Here each drum at 10^e carries over 1 display unit (`step = 10^(lowestE - e)`), so every
//   settled integer lands squarely on its glyph while rolling drums still slide and directionally blur via kit `MotionBlur`.
// Default `layout="collapse"` (spring width via kit `digitPresence`) so `$1,148 -> $875` leaves no blank thousands/comma hole.
import React from 'react';
import type {CSSProperties} from 'react';
import {
  MotionBlur, buildRollSegments, digitPresence, metricsForTheme, rollValueAt, textStyle, useTheme, weightOf,
  type ExtraWeightRole, type WeightRole,
} from 'ios-motion-kit';
import {nowFrame, useClock} from '../clock';
import type {World} from '../tokens';

const LINE_BOX = 1.12;
const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

/** Carry into place 10^e happens only while the lowest displayed place rolls from its last unit into 0 (e.g. 1999 -> 2000). */
export const mapColumnPosition = (v: number, e: number, lowestE: number): number => {
  const x = v / 10 ** e;
  if (e === lowestE) return x;
  const base = Math.floor(x + 1e-9);
  const frac = x - base;
  const step = 10 ** (lowestE - e);
  return base + clamp01((frac - (1 - step)) / step);
};

const DigitColumn: React.FC<{
  cont: number;
  prevCont: number;
  width: number;
  cellWidth: number;
  lineBoxPx: number;
  blur: boolean;
  cap: number;
  visible: number;
  leading?: boolean;
}> = ({cont, prevCont, width, cellWidth, lineBoxPx, blur, cap, visible, leading}) => {
  const base = Math.floor(cont);
  const frac = cont - base;
  const d0 = ((base % 10) + 10) % 10;
  const d1 = (d0 + 1) % 10;
  const cell: CSSProperties = {
    position: 'absolute', right: 0, width: cellWidth, height: lineBoxPx, lineHeight: `${lineBoxPx}px`, textAlign: 'center',
  };
  return (
    <MotionBlur
      dy={blur ? (cont - prevCont) * lineBoxPx : 0}
      cap={cap}
      style={{display: 'inline-block', position: 'relative', width, height: lineBoxPx, overflow: 'hidden', opacity: visible}}
    >
      <span style={{...cell, top: 0, transform: `translateY(${-frac * lineBoxPx}px)`}}>{leading && base === 0 ? '' : d0}</span>
      <span style={{...cell, top: lineBoxPx, transform: `translateY(${-frac * lineBoxPx}px)`}}>{d1}</span>
    </MotionBlur>
  );
};

export interface MapNumberProps {
  /** Optional drop-in parity with KNumber; theme + canvas come from kit useTheme(). */
  w?: World;
  to: number;
  at: number;
  duration: number;
  from?: number;
  prefix?: string;
  suffix?: string;
  size: CSSProperties;
  color?: string;
  layout?: 'collapse' | 'reserve';
  motionBlur?: boolean;
  style?: CSSProperties;
}

export const MapNumber: React.FC<MapNumberProps> = ({
  to, at, duration, from = 0, prefix = '', suffix = '', size, color, layout = 'collapse', motionBlur = true, style,
}) => {
  const clock = useClock();
  const theme = useTheme();
  const frame = nowFrame(clock);
  const start = clock.t0 + at;
  const fps = clock.fps;
  const fontPx = Number(size.fontSize);
  const fw = size.fontWeight;
  // csstype FontWeight includes `(string & {})`, which defeats narrowing on `fw` itself — return matched literals.
  const weight: WeightRole | ExtraWeightRole =
    fw === 'bold' ? 'bold'
    : fw === 'regular' ? 'regular'
    : fw === 'medium' ? 'medium'
    : fw === 'light' ? 'light'
    : typeof fw === 'number' ? (fw >= 650 ? 'bold' : fw >= 500 ? 'medium' : fw <= 350 ? 'light' : 'regular')
    : 'bold';
  const base = textStyle(theme, 'number', {color: color ?? 'primary', weight, tabular: true, moneyCase: true});
  const metrics = metricsForTheme(theme, weightOf(theme, weight), theme.type.number.family === 'body' ? 'body' : 'display');
  const colW = metrics.digit * fontPx;
  const lineBoxPx = fontPx * LINE_BOX;

  const segs = buildRollSegments({from, to, start, duration});
  const cur = rollValueAt(frame / fps, segs);
  const prev = rollValueAt((frame - 1) / fps, segs);
  const atRest = cur === prev;
  const absCur = Math.abs(atRest ? Math.round(cur) : cur);
  const absPrev = Math.abs(prev);
  const maxAbs = segs.reduce((m, s) => Math.max(m, Math.abs(s.from), Math.abs(s.to)), 0);
  const intDigits = Math.max(1, Math.round(maxAbs).toString().length);

  const staticCell = (key: string, ch: string, cellStyle?: CSSProperties) => (
    <span key={key} style={{display: 'inline-block', height: lineBoxPx, lineHeight: `${lineBoxPx}px`, ...cellStyle}}>{ch}</span>
  );
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < intDigits; i++) {
    const e = intDigits - 1 - i;
    const cont = mapColumnPosition(absCur, e, 0);
    const prevCont = mapColumnPosition(absPrev, e, 0);
    const visible = e === 0 ? 1 : clamp01((absCur / 10 ** e - 0.9) / 0.03);
    const share = e === 0 || layout === 'reserve' ? 1 : digitPresence(frame, fps, segs, e);
    nodes.push(
      <DigitColumn
        key={`i${i}`} cont={cont} prevCont={prevCont} width={colW * share} cellWidth={colW} lineBoxPx={lineBoxPx}
        blur={motionBlur} cap={14} visible={visible} leading={e > 0}
      />,
    );
    if (e > 0 && e % 3 === 0) {
      nodes.push(staticCell(`g${i}`, ',', layout === 'reserve' || share > 0.995 ? {opacity: visible} : {opacity: visible, maxWidth: `${share * 0.5}em`, overflow: 'hidden'}));
    }
  }

  return (
    <span
      data-kit-role="number"
      style={{
        ...base,
        fontFamily: size.fontFamily ?? base.fontFamily,
        fontWeight: size.fontWeight ?? base.fontWeight,
        letterSpacing: size.letterSpacing ?? base.letterSpacing,
        fontSize: fontPx,
        lineHeight: `${lineBoxPx}px`,
        display: 'inline-flex',
        alignItems: 'center',
        direction: 'ltr',
        unicodeBidi: 'isolate',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {prefix ? staticCell('pre', prefix, {marginRight: '0.04em'}) : null}
      {nodes}
      {suffix ? staticCell('suf', suffix, {marginLeft: suffix === '%' ? '0.01em' : '0.06em'}) : null}
    </span>
  );
};
