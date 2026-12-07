// Key-lit rolling figure for the countdown world: kit odometer + directional blur via MapNumber (which fixes kit gap M9's
// higher-drum carry width), wrapped in the redesign's lit body. Glyphs are ALWAYS painted in solid token hexes; key light,
// far-side shade, soft specular and the landing sweep are alpha-masked copies (`maskImage` / `WebkitMaskImage`) over the
// whole rendered MapNumber box — never `color: transparent` + nested `background-clip: text` over inline-flex odometer drums.
// Decorative copies carry `data-qa-ignore` alongside `aria-hidden` so kit layout lint sees ONE number block, not 5 overlapping
// sibling odometers (kit gap C9). Note: runs 47833073234 / 47835562625 blank heroes were traced in 47839422708 to a unitless
// numeric `lineHeight` on CityStage's hero wrapper (loss figures painted under BOTH fill approaches); pixel + box gates keep both covered.
import React from 'react';
import type {CSSProperties} from 'react';
import {MapNumber} from '../map/MapNumber';
import {mixHex, rgba, type World} from '../tokens';

export interface LitRollNumberProps {
  w: World;
  value: number;
  from?: number;
  /** Scene-local seconds the roll starts (MapNumber adds clock.t0). */
  at: number;
  duration: number;
  fontSize: number;
  /** Base hex from w.p (e.g. w.p.left, w.p.rentText, w.p.ink). */
  color: string;
  prefix?: string;
  suffix?: string;
  /** 0..1 landing sweep; 1 = done. */
  sweep?: number;
  flat?: boolean;
  style?: CSSProperties;
}

const r3 = (n: number): number => Math.round(n * 1000) / 1000;

export const LitRollNumber: React.FC<LitRollNumberProps> = ({w, value, from = 0, at, duration, fontSize, color, prefix, suffix, sweep = 1, flat = false, style}) => {
  const size: CSSProperties = {...w.ts.hero(1), fontSize, lineHeight: 1};
  const dur = Math.max(0.01, duration);
  if (flat) {
    return <MapNumber to={value} from={from} at={at} duration={dur} prefix={prefix} suffix={suffix} size={size} color={color} motionBlur style={{lineHeight: 1, ...style}} />;
  }
  const layer: CSSProperties = {position: 'absolute', left: 0, top: 0, lineHeight: 1, pointerEvents: 'none'};
  const ex = {x: w.cast.x * fontSize * 0.014, y: w.cast.y * fontSize * 0.026};
  const s = Math.min(1, Math.max(0, sweep));
  const band = -25 + s * 150;
  const masked = (mask: string): CSSProperties => ({...layer, WebkitMaskImage: mask, maskImage: mask, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat'});
  const keyMask = `linear-gradient(${w.lit}deg, ${rgba(w.p.ink, 0.4)} 0%, ${rgba(w.p.ink, 0.12)} 44%, ${rgba(w.p.ink, 0)} 72%)`;
  const shadeMask = `linear-gradient(${w.lit}deg, ${rgba(w.p.deep, 0)} 42%, ${rgba(w.p.deep, 0.38)} 100%)`;
  const specMask = `radial-gradient(ellipse 42% 34% at 26% 18%, ${rgba(w.p.ink, 0.34)} 0%, ${rgba(w.p.ink, 0.08)} 58%, ${rgba(w.p.ink, 0)} 100%)`;
  const sweepMask = `linear-gradient(100deg, ${rgba(w.p.ink, 0)} ${band - 14}%, ${rgba(w.p.ink, 0.62)} ${band}%, ${rgba(w.p.ink, 0)} ${band + 14}%)`;
  return (
    <span data-lit-number={value} style={{position: 'relative', display: 'inline-block', lineHeight: 1, whiteSpace: 'nowrap', ...style}}>
      <span style={{visibility: 'hidden', display: 'inline-block', lineHeight: 1}}>
        <MapNumber to={value} from={from} at={at} duration={dur} prefix={prefix} suffix={suffix} size={size} motionBlur={false} style={{lineHeight: 1}} />
      </span>
      <span aria-hidden data-qa-ignore="" style={{...layer, transform: `translate(${r3(ex.x * 1.9)}px, ${r3(ex.y * 1.9)}px)`}}>
        <MapNumber to={value} from={from} at={at} duration={dur} prefix={prefix} suffix={suffix} size={size} color={mixHex(color, w.p.deep, 0.62)} motionBlur={false} style={{lineHeight: 1}} />
      </span>
      <span style={layer}>
        <MapNumber to={value} from={from} at={at} duration={dur} prefix={prefix} suffix={suffix} size={size} color={mixHex(color, w.p.ink, 0.1)} motionBlur style={{lineHeight: 1}} />
      </span>
      <span aria-hidden data-qa-ignore="" style={masked(keyMask)}>
        <MapNumber to={value} from={from} at={at} duration={dur} prefix={prefix} suffix={suffix} size={size} color={w.p.ink} motionBlur={false} style={{lineHeight: 1}} />
      </span>
      <span aria-hidden data-qa-ignore="" style={masked(shadeMask)}>
        <MapNumber to={value} from={from} at={at} duration={dur} prefix={prefix} suffix={suffix} size={size} color={mixHex(color, w.p.deep, 0.55)} motionBlur={false} style={{lineHeight: 1}} />
      </span>
      <span aria-hidden data-qa-ignore="" style={masked(specMask)}>
        <MapNumber to={value} from={from} at={at} duration={dur} prefix={prefix} suffix={suffix} size={size} color={w.p.ink} motionBlur={false} style={{lineHeight: 1}} />
      </span>
      {s < 1 ? (
        <span aria-hidden data-qa-ignore="" style={masked(sweepMask)}>
          <MapNumber to={value} from={from} at={at} duration={dur} prefix={prefix} suffix={suffix} size={size} color={w.p.ink} motionBlur={false} style={{lineHeight: 1}} />
        </span>
      ) : null}
    </span>
  );
};
