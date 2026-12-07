// Key-lit rolling figure for the countdown world: kit odometer + directional blur via MapNumber (which fixes kit gap M9's
// higher-drum carry width), wrapped in the redesign's lit body (key-light gradient, short extrusion along w.cast, one soft
// glyph-clipped specular, and the landing sweep). Colours come only from World tokens + mixHex/rgba; sizes from callers (w.px).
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

export const LitRollNumber: React.FC<LitRollNumberProps> = ({w, value, from = 0, at, duration, fontSize, color, prefix, suffix, sweep = 1, flat = false, style}) => {
  const size: CSSProperties = {...w.ts.hero(1), fontSize, lineHeight: 1};
  if (flat) {
    return <MapNumber to={value} from={from} at={at} duration={Math.max(0.01, duration)} prefix={prefix} suffix={suffix} size={size} color={color} motionBlur style={{lineHeight: 1, ...style}} />;
  }
  const layer: CSSProperties = {position: 'absolute', left: 0, top: 0, lineHeight: 1};
  const ex = {x: w.cast.x * fontSize * 0.012, y: w.cast.y * fontSize * 0.024};
  const band = -25 + Math.min(1, Math.max(0, sweep)) * 150;
  const litFill = `linear-gradient(${w.lit}deg, ${mixHex(color, w.p.ink, 0.36)} 0%, ${color} 44%, ${mixHex(color, w.p.deep, 0.32)} 100%)`;
  const spec = `radial-gradient(ellipse 42% 34% at 26% 18%, ${rgba(w.p.ink, 0.34)} 0%, ${rgba(w.p.ink, 0.07)} 58%, ${rgba(w.p.ink, 0)} 100%)`;
  const sweepFill = `linear-gradient(100deg, ${rgba(w.p.ink, 0)} ${band - 14}%, ${rgba(w.p.ink, 0.65)} ${band}%, ${rgba(w.p.ink, 0)} ${band + 14}%)`;
  return (
    <span style={{position: 'relative', display: 'inline-block', lineHeight: 1, whiteSpace: 'nowrap', ...style}}>
      <span style={{visibility: 'hidden', display: 'inline-block', lineHeight: 1}}>
        <MapNumber to={value} from={from} at={at} duration={Math.max(0.01, duration)} prefix={prefix} suffix={suffix} size={size} motionBlur={false} style={{lineHeight: 1}} />
      </span>
      <span aria-hidden style={{...layer, transform: `translate(${ex.x * 1.9}px, ${ex.y * 1.9}px)`}}>
        <MapNumber to={value} from={from} at={at} duration={Math.max(0.01, duration)} prefix={prefix} suffix={suffix} size={size} color={mixHex(color, w.p.deep, 0.68)} motionBlur={false} style={{lineHeight: 1}} />
      </span>
      <span style={{...layer, color: 'transparent', WebkitBackgroundClip: 'text', backgroundClip: 'text', backgroundImage: litFill}}>
        <MapNumber to={value} from={from} at={at} duration={Math.max(0.01, duration)} prefix={prefix} suffix={suffix} size={size} color="transparent" motionBlur style={{lineHeight: 1, WebkitBackgroundClip: 'text', backgroundClip: 'text', backgroundImage: litFill}} />
      </span>
      <span aria-hidden style={{...layer, color: 'transparent', WebkitBackgroundClip: 'text', backgroundClip: 'text', backgroundImage: spec}}>
        <MapNumber to={value} from={from} at={at} duration={Math.max(0.01, duration)} prefix={prefix} suffix={suffix} size={size} color="transparent" motionBlur={false} style={{lineHeight: 1, WebkitBackgroundClip: 'text', backgroundClip: 'text', backgroundImage: spec}} />
      </span>
      {sweep < 1 ? (
        <span aria-hidden style={{...layer, color: 'transparent', WebkitBackgroundClip: 'text', backgroundClip: 'text', backgroundImage: sweepFill}}>
          <MapNumber to={value} from={from} at={at} duration={Math.max(0.01, duration)} prefix={prefix} suffix={suffix} size={size} color="transparent" motionBlur={false} style={{lineHeight: 1, WebkitBackgroundClip: 'text', backgroundClip: 'text', backgroundImage: sweepFill}} />
        </span>
      ) : null}
    </span>
  );
};
