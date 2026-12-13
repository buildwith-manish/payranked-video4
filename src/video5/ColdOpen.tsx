import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-800.css';

// Figures come from docs/script-v5.md (Washington and Houston). The couples stay unnamed on screen.
type Couple = {yearly: number; rent: number; daycare: number; left: number};
const A: Couple = {yearly: 142120, rent: 2168, daycare: 4474, left: 2420};
const B: Couple = {yearly: 98820, rent: 1550, daycare: 1784, left: 3643};
const monthly = (c: Couple) => c.yearly / 12;
/** Whatever is not rent, daycare or kept: income and payroll tax, health share and the local price adjustment. */
const other = (c: Couple) => monthly(c) - c.rent - c.daycare - c.left;

const C = {ink: '#F3F6FF', mute: '#93A4C3', gold: '#FFC65C', goldDeep: '#C9831C', red: '#FF4D62'};
const BASE = 912;
const W = 340;
const X = {a: 250, b: 1274};
const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

const ramp = (t: number, from: number, to: number, ease = Easing.bezier(0.22, 1, 0.36, 1)) =>
  interpolate(t, [from, to], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

const CUTS = [
  {at: 5.3, name: 'Rent', of: (c: Couple) => c.rent},
  {at: 6.6, name: 'Daycare', of: (c: Couple) => c.daycare},
  {at: 7.9, name: 'Taxes, health and prices', of: other},
];
const FREEZE = 9.3;

/** A strapped stack of banknotes: front edges, a side face and the top note. Height is the money. */
const DX = 56;
const DY = 34;
type Tone = {top: string; front: string; side: string; edge: string};
const CASH: Tone = {top: '#FFE7B0', front: '#F2B84B', side: '#A86C17', edge: '#7A4A06'};
const GONE: Tone = {top: '#FF9AA6', front: '#F0405A', side: '#9C1F38', edge: '#6E0F24'};

const Stack: React.FC<{h: number; tone: Tone; strap?: boolean}> = ({h, tone, strap}) => {
  const notes = Math.floor(h / 11);
  // Fixed per-note offsets so the edges look hand-stacked and never flicker between frames.
  const jit = (i: number) => ((i * 37) % 11) - 5;
  return (
    <svg width={W + DX} height={h + DY} style={{display: 'block', overflow: 'visible'}}>
      <path d={`M${W} ${DY} L${W + DX} 0 L${W + DX} ${h} L${W} ${h + DY} Z`} fill={tone.side} />
      <rect x={0} y={DY} width={W} height={h} fill={tone.front} />
      {Array.from({length: notes}, (_, i) => {
        const y = DY + h - (i + 1) * 11;
        return <path key={i} d={`M${jit(i)} ${y} H${W + jit(i)} l${DX} ${-DY}`} fill="none" stroke={tone.edge} strokeWidth={2} opacity={0.55} />;
      })}
      <path d={`M0 ${DY} L${DX} 0 H${W + DX} L${W} ${DY} Z`} fill={tone.top} />
      <path d={`M30 ${DY - 6} L${DX + 14} 6 H${W + DX - 30} L${W - 14} ${DY - 6} Z`} fill="none" stroke={tone.edge} strokeWidth={2} opacity={0.6} />
      <ellipse cx={(W + DX) / 2} cy={DY / 2} rx={34} ry={9} fill="none" stroke={tone.edge} strokeWidth={3} opacity={0.6} />
      {strap && h > 40 ? (
        <>
          <path d={`M${W * 0.4} ${DY} l${DX} ${-DY} h${W * 0.2} l${-DX} ${DY} Z`} fill="#F7F9FF" />
          <rect x={W * 0.4} y={DY} width={W * 0.2} height={h} fill="#DCE4F5" />
          <rect x={W * 0.4 + 10} y={DY} width={5} height={h} fill="#7C8FB8" opacity={0.6} />
        </>
      ) : null}
      <rect x={0} y={DY} width={W} height={h} fill="url(#shade)" />
      <defs>
        <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" /><stop offset="0.35" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#3A1D00" stopOpacity="0.22" />
        </linearGradient>
      </defs>
    </svg>
  );
};

const Column: React.FC<{c: Couple; x: number; t: number; side: -1 | 1; delay: number; ppd: number}> = ({c, x, t, side, delay, ppd}) => {
  const rise = ramp(t, 0.25 + delay, 1.5 + delay);
  const gone = CUTS.reduce((s, k) => s + k.of(c) * ramp(t, k.at, k.at + 0.55), 0);
  const amount = (monthly(c) - gone) * rise;
  const h = amount * ppd;
  const settled = ramp(t, 8.45, 9.1);
  return (
    <>
      {/* where the paycheck used to reach */}
      <div style={{position: 'absolute', left: x, width: W, top: BASE - monthly(c) * ppd, height: monthly(c) * ppd, borderRadius: 18,
        border: '2px dashed rgba(147,164,195,0.35)', opacity: ramp(t, 5.3, 5.8) * (1 - ramp(t, FREEZE, FREEZE + 0.5))}} />
      {/* pool of light the stack stands in */}
      <div style={{position: 'absolute', left: x - 90, width: W + DX + 180, top: BASE - 40, height: 90, borderRadius: '50%',
        background: `radial-gradient(closest-side, rgba(255,198,92,${0.22 + 0.25 * settled}), transparent)`, opacity: rise}} />
      <div style={{position: 'absolute', left: x, top: BASE - h - DY, opacity: rise}}>
        <Stack h={Math.max(h, 4)} tone={CASH} strap />
      </div>
      {/* each bill tears its block off the top and carries it away */}
      {CUTS.map((k) => {
        const p = ramp(t, k.at, k.at + 1.1, Easing.out(Easing.cubic));
        if (p <= 0 || p >= 1) return null;
        const before = monthly(c) - CUTS.filter((j) => j.at < k.at).reduce((s, j) => s + j.of(c), 0);
        const bh = k.of(c) * ppd;
        return (
          <div key={k.name} style={{position: 'absolute', left: x, top: BASE - before * ppd - DY, opacity: 1 - ramp(t, k.at + 0.45, k.at + 1.1),
            transform: `translate(${side * 170 * p}px, ${-60 * p}px) rotate(${side * 8 * p}deg)`}}>
            <Stack h={bh} tone={GONE} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: x - 60, width: W + 120, top: BASE + 26, textAlign: 'center', opacity: rise * (1 - settled)}}>
        <span style={{fontSize: 44, fontWeight: 800}}>{money(c.yearly)}</span>
        <span style={{fontSize: 30, fontWeight: 500, color: C.mute}}> a year</span>
      </div>
      <div style={{position: 'absolute', left: x - 140, width: W + DX + 280, whiteSpace: 'nowrap', top: BASE + 20, textAlign: 'center', opacity: settled}}>
        <span style={{fontSize: 64, fontWeight: 800, color: C.gold, letterSpacing: -2}}>{money(c.left)}</span>
        <span style={{fontSize: 30, fontWeight: 500, color: C.mute}}> buying power/month</span>
      </div>
    </>
  );
};

const Line: React.FC<{t: number; from: number; to: number; size?: number; top: number; color?: string; children: React.ReactNode}> = ({t, from, to, size = 76, top, color = C.ink, children}) => {
  const i = ramp(t, from, from + 0.55);
  const o = ramp(t, to - 0.3, to);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontSize: size, fontWeight: 800, letterSpacing: -size * 0.03,
      color, opacity: i * (1 - o), transform: `translateY(${(1 - i) * 26}px)`}}>{children}</div>
  );
};

export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame / fps;
  const [font] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([500, 700, 800].map((w) => document.fonts.load(`${w} 40px Inter`))).then(() => continueRender(font));
  }, [font]);

  // After the last cut the money scale doubles, so what survives fills the frame.
  const zoom = ramp(t, 8.45, 9.3, Easing.inOut(Easing.cubic));
  const ppd = (640 / monthly(A)) * (1 + zoom * 1.25);
  const gap = ramp(t, FREEZE, FREEZE + 0.8);
  const topA = BASE - A.left * ppd;
  const topB = BASE - B.left * ppd;
  const raise = ramp(t, 2.9, 3.6) * (1 - ramp(t, 5.0, 5.3));

  return (
    <AbsoluteFill style={{background: 'radial-gradient(120% 90% at 50% 100%, #172A52 0%, #0A1229 48%, #04060F 100%)'}}>
      <div style={{position: 'absolute', width: 1920, height: 1080, transform: `scale(${width / 1920})`, transformOrigin: '0 0',
        fontFamily: 'Inter, sans-serif', color: C.ink, fontVariantNumeric: 'tabular-nums', opacity: ramp(t, 0.1, 0.6)}}>
        <div style={{position: 'absolute', left: 150, right: 150, top: BASE, height: 2,
          background: 'linear-gradient(90deg, transparent, rgba(163,184,230,0.55), transparent)'}} />

        {/* the shortfall, frozen */}
        <div style={{position: 'absolute', left: X.a, width: W, top: topB, height: (topA - topB) * gap, borderRadius: 6, border: `3px solid ${C.red}`,
          background: `repeating-linear-gradient(45deg, rgba(255,77,98,0.42) 0 10px, rgba(255,77,98,0.08) 10px 22px)`, opacity: gap}} />
        <Column c={A} x={X.a} t={t} side={-1} delay={0} ppd={ppd} />
        <Column c={B} x={X.b} t={t} side={1} delay={0.15} ppd={ppd} />

        {/* the raise: the slice of the left paycheck that the right one does not have */}
        <div style={{position: 'absolute', left: X.a, width: X.b + W - X.a, top: BASE - monthly(B) * ppd, borderTop: `3px dashed ${C.ink}`, opacity: raise * 0.55}} />
        <div style={{position: 'absolute', left: X.a + W + DX + 24, top: BASE - monthly(A) * ppd - 4, height: (monthly(A) - monthly(B)) * ppd, width: 22,
          border: `4px solid ${C.gold}`, borderLeft: 'none', opacity: raise}} />
        <div style={{position: 'absolute', left: X.a + W + DX + 70, top: BASE - monthly(A) * ppd + 24, opacity: raise}}>
          <div style={{fontSize: 84, fontWeight: 800, color: C.gold, letterSpacing: -3}}>+$43,300</div>
          <div style={{fontSize: 32, fontWeight: 500, color: C.mute}}>more every year</div>
        </div>

        {/* bill names, shared by both couples */}
        {CUTS.map((k) => (
          <Line key={k.name} t={t} from={k.at - 0.1} to={k.at + 1.3} top={600} size={k.name.length > 10 ? 46 : 72} color={C.red}>
            {k.name.length > 10 ? <>Taxes, health<br />and prices</> : k.name}
          </Line>
        ))}

        <div style={{position: 'absolute', left: X.a, width: (X.b - X.a) * gap, top: topB - 1, borderTop: `3px dashed ${C.ink}`, opacity: 0.7 * gap}} />
        <Line t={t} from={FREEZE + 0.3} to={99} top={topB + (topA - topB) / 2 - 62} size={104} color={C.red}>−$1,223</Line>

        <Line t={t} from={0.5} to={2.9} top={90}>Two couples. Same two kids.</Line>
        <Line t={t} from={1.5} to={2.9} top={188} size={44} color={C.mute}>Same bills to pay.</Line>
        <Line t={t} from={3.0} to={5.1} top={90}>The first couple earns more.</Line>
        <Line t={t} from={5.3} to={9.0} top={90}>Now pay the same bills.</Line>
        <Line t={t} from={FREEZE + 0.2} to={99} top={90} size={92}>Bigger paycheck. Less to spend.</Line>
        <Line t={t} from={FREEZE + 0.7} to={99} top={206} size={52} color={C.mute}>The higher earners can buy $1,223 less every month.</Line>
      </div>
    </AbsoluteFill>
  );
};
