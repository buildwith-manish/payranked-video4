// One hero numeral for every scene that has one (kit gap #1). The kit's NumberText supplies the odometer, the tabular figures
// and the vertical motion blur; this wraps it with the video's material: a body lit by the world's key light, an extrusion
// thrown along the same light direction, a soft specular and the landing sweep. No glow, no outline.
// `flat` renders the same number as one plain tabular numeral — the fallback for a scene that must ship before the lit body is
// approved, so swapping later is a single prop.
import React from 'react';
import type {CSSProperties} from 'react';
import {NumberText} from 'ios-motion-kit';
import {nowFrame, useClock} from './clock';
import {mixHex, rgba, type World} from './tokens';

export interface HeroNumeralProps {
  w: World;
  /** The number at rest. Always a real value from the bindings. */
  value: number;
  /** Where the roll starts; equal to `value` for a numeral that is simply there. */
  from?: number;
  /** Scene-local seconds the roll starts. */
  at: number;
  /** Roll length in seconds; 0 or less means it is already at rest. */
  duration?: number;
  fontSize: number;
  tint?: 'ink' | 'left';
  prefix?: string;
  suffix?: string;
  /** 0..1 landing sweep from `settle`; 1 = finished. */
  sweep?: number;
  flat?: boolean;
  layout?: 'collapse' | 'reserve';
  style?: CSSProperties;
}

export const HeroNumeral: React.FC<HeroNumeralProps> = ({w, value, from, at, duration = 0, fontSize, tint = 'ink', prefix, suffix, sweep = 1, flat = false, layout = 'collapse', style}) => {
  const clock = useClock();
  const base = tint === 'left' ? w.p.left : w.p.ink;
  const d = Math.max(0.05, duration);
  const common = {
    to: value,
    from: from ?? (duration > 0 ? 0 : value),
    frame: nowFrame(clock),
    start: clock.t0 + at,
    duration: d,
    prefix,
    suffix,
    fontSize,
    role: 'number' as const,
    layout,
  };
  const font: CSSProperties = {whiteSpace: 'nowrap', lineHeight: 1};
  const layer: CSSProperties = {...font, position: 'absolute', left: 0, top: 0};
  const clip: CSSProperties = {color: 'transparent', WebkitBackgroundClip: 'text', backgroundClip: 'text'};
  const band = -25 + sweep * 150; // percent across the numeral
  const ex = {x: w.cast.x * fontSize * 0.014, y: w.cast.y * fontSize * 0.028};

  if (flat) {
    return (
      <div style={{position: 'relative', display: 'inline-block', ...font, ...style}}>
        <NumberText {...common} color={base} motionBlur style={font} />
      </div>
    );
  }

  return (
    <div style={{position: 'relative', display: 'inline-block', ...font, ...style}}>
      {/* the sizing copy: the box is the numeral's own width, so the layers stack on it exactly */}
      <div style={{position: 'relative', visibility: 'hidden', ...font}}>
        <NumberText {...common} color="transparent" motionBlur={false} style={font} />
      </div>
      {/* extrusion: the same numeral thrown back along the key light, one hard step plus a shorter, darker one */}
      <div style={{...layer, transform: `translate(${ex.x * 2.1}px, ${ex.y * 2.1}px)`}}>
        <NumberText {...common} color={mixHex(base, w.p.deep, 0.72)} motionBlur={false} style={font} />
      </div>
      <div style={{...layer, transform: `translate(${ex.x}px, ${ex.y}px)`, opacity: 0.9}}>
        <NumberText {...common} color={mixHex(base, w.p.deep, 0.5)} motionBlur={false} style={font} />
      </div>
      {/* the lit body */}
      <div style={{...layer, ...clip}}>
        <NumberText
          {...common}
          color="transparent"
          style={{...font, WebkitBackgroundClip: 'text', backgroundClip: 'text', backgroundImage: `linear-gradient(${w.lit}deg, ${mixHex(base, w.p.ink, tint === 'left' ? 0.34 : 0.1)} 0%, ${base} 42%, ${mixHex(base, w.p.deep, 0.34)} 100%)`}}
        />
      </div>
      {/* one soft specular, clipped to the glyphs */}
      <div style={{...layer, ...clip}}>
        <NumberText
          {...common}
          color="transparent"
          motionBlur={false}
          style={{...font, WebkitBackgroundClip: 'text', backgroundClip: 'text', backgroundImage: `radial-gradient(ellipse 42% 34% at 26% 18%, ${rgba('#ffffff', 0.38)} 0%, ${rgba('#ffffff', 0.08)} 58%, ${rgba('#ffffff', 0)} 100%)`}}
        />
      </div>
      {/* the landing sweep, only while it is landing */}
      {sweep < 1 ? (
        <div style={{...layer, ...clip}}>
          <NumberText
            {...common}
            color="transparent"
            motionBlur={false}
            style={{...font, WebkitBackgroundClip: 'text', backgroundClip: 'text', backgroundImage: `linear-gradient(100deg, ${rgba('#ffffff', 0)} ${band - 14}%, ${rgba('#ffffff', 0.7)} ${band}%, ${rgba('#ffffff', 0)} ${band + 14}%)`}}
          />
        </div>
      ) : null}
    </div>
  );
};
