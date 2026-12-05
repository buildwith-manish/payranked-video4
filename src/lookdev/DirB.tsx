// B. Typographic film: a giant lit "$316" is the hero, lit like a product object, almost nothing else on screen.
import React from 'react';
import {Eyebrow, Stage, useLookDev, type LookDevCtx} from './shared';
import {DATA, usd} from './data';
import {from, land} from './motion';
import {mixHex, rgba} from './palette';
import {T} from './timing';

const EXTRUDE = 22;

const Hero: React.FC<{c: LookDevCtx; k: number}> = ({c, k}) => {
  const {p, lit, cast, ts} = c;
  const text = usd(DATA.left);
  const size = ts.hero(2.9);
  // depth grows with the spring; steps run along the shared light direction (away from the key light)
  const depth = k;
  const layers = Array.from({length: EXTRUDE}, (_, i) => EXTRUDE - i); // far layers first
  const base: React.CSSProperties = {...size, lineHeight: 1, whiteSpace: 'nowrap', position: 'absolute', left: 0, top: 0};
  return (
    <div style={{position: 'relative', ...size, lineHeight: 1, whiteSpace: 'nowrap', color: 'transparent'}}>
      <span style={{visibility: 'hidden'}}>{text}</span>
      {/* extrusion: stacked copies, darker with depth */}
      {layers.map((n) => (
        <div key={n} style={{...base, color: mixHex(p.left, p.deep, 0.38 + 0.5 * (n / EXTRUDE)), transform: `translate(${cast.x * n * 3.2 * depth}px, ${cast.y * n * 3.2 * depth}px)`}}>{text}</div>
      ))}
      {/* face: lit from the top-left, gradient follows the same angle as the other directions */}
      <div style={{...base, color: 'transparent', backgroundImage: `linear-gradient(${lit}deg, ${mixHex(p.left, p.ink, 0.62)} 0%, ${p.left} 34%, ${mixHex(p.left, p.deep, 0.34)} 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text'}}>{text}</div>
      {/* rim: a thin highlight on the lit edge */}
      <div style={{...base, color: 'transparent', WebkitTextStroke: `3px ${rgba(p.ink, 0.5)}`, clipPath: 'inset(0 55% 55% 0)'}}>{text}</div>
    </div>
  );
};

export const DirB: React.FC = () => {
  const c = useLookDev();
  const {p, t, theme, safe, ts} = c;
  const W = theme.canvas.width;
  const H = theme.canvas.height;
  const hero = land(t, T.hit316, 0.9, 0.9);
  const outK = from(t, 3.7, 0.5); // "$93,000" steps aside as the next number begins
  const in93 = land(t, T.hit93, 0.7, 0.45);
  const k93 = in93 * (1 - outK);
  const tail = land(t, T.hit316 + 0.05, 0.6, 0.3);
  const rows = [
    {id: 'rent', word: 'rent', band: p.rent, text: p.rentText, at: T.rent.start},
    {id: 'daycare', word: 'daycare', band: p.daycare, text: p.daycareText, at: T.daycare.start},
    {id: 'tax', word: 'tax', band: p.tax, text: p.taxText, at: T.tax.start},
  ];
  const colW = safe.width / 3;
  return (
    <Stage c={c}>
      <Eyebrow c={c} />
      {/* line 1 */}
      <div data-safe="title-line1" style={{position: 'absolute', left: 0, width: W, top: safe.top + 190, textAlign: 'center', ...ts.headline, lineHeight: 1.1, color: p.ink2}}>This family has</div>

      {/* $93,000, flat and unlit, then it steps aside */}
      <div data-safe="num-93000" style={{position: 'absolute', left: W / 2, top: H * 0.43, transform: `translate(-50%, calc(-50% + ${(1 - in93) * 50 - outK * 60}px)) scale(${0.96 + 0.04 * in93 - 0.04 * outK})`, opacity: k93, textAlign: 'center', whiteSpace: 'nowrap'}}>
        <span style={{...ts.hero(1.7), color: p.ink}}>{usd(DATA.annualStated)}</span>
        <span style={{...ts.label, marginLeft: 36}}>a year</span>
      </div>

      {/* hero */}
      <div data-safe="hero-316" style={{position: 'absolute', left: W / 2, top: H * 0.44, transform: `translate(-50%, -50%) translateY(${(1 - hero) * 90}px) scale(${0.9 + 0.1 * hero})`, opacity: Math.min(1, hero * 3)}}>
        <Hero c={c} k={hero} />
      </div>

      {/* tail of line 1 */}
      <div data-safe="title-line2" style={{position: 'absolute', left: 0, width: W, top: H * 0.665, textAlign: 'center', ...ts.headline, lineHeight: 1.1, color: p.ink2, opacity: tail, transform: `translateY(${(1 - tail) * 40}px)`}}>left a month.</div>

      {/* the three "After ..." lines, each as the narrator says it */}
      {rows.map((r, i) => {
        const k = from(t, r.at, 0.5);
        return (
          <div key={r.id} data-safe={`after-${r.id}`} style={{position: 'absolute', left: safe.left + i * colW, top: safe.top + safe.height - 150, width: colW, ...ts.after, display: 'flex', alignItems: 'center', gap: '0.42em', lineHeight: 1.1, opacity: k, transform: `translateY(${(1 - k) * 48}px)`}}>
            <span style={{width: '0.5em', height: '0.5em', flex: 'none', borderRadius: '0.15em', background: `linear-gradient(${c.lit}deg, ${mixHex(r.band, p.ink, 0.35)}, ${r.band} 45%, ${mixHex(r.band, p.deep, 0.4)})`}} />
            <span>After <span style={{color: r.text}}>{r.word}</span>.</span>
          </div>
        );
      })}
    </Stage>
  );
};
