// subsidy (11.6 s): a hundred dots, one per eligible child in the sample; the 16 who got a subsidy light up (data/dot_counts.json, data/childcare_help.json).
// "1.8 million of 11.8 million" is read from the locked script, not from data/. Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import dots from '../../../data/dot_counts.json';
import help from '../../../data/childcare_help.json';
import {Backdrop, HeroNumber, fitFontSize} from '../pieces';
import {Chrome, driftStyle, Say} from '../rows';
import {buildRollSegments, rollValueAt} from 'ios-motion-kit';
import {makeWorld, mixHex, rgba, settle, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'Help exists. It barely reaches anyone. Only 16% of eligible kids actually get a subsidy — about 1.8 million out of 11.8 million.';
if (dots.subsidy.lit !== 16 || dots.subsidy.total !== 100 || help.subsidyPercent !== 16) throw new Error('subsidy: data no longer says 16 of 100');

export const Subsidy: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tHelp = said('subsidy', 0, L, 'Help exists');
  const tBarely = said('subsidy', 0, L, 'It barely');
  const tOnly = said('subsidy', 0, L, 'Only 16%');
  const tMil = said('subsidy', 0, L, 'about 1.8 million');
  const pitch = H * 0.058;
  const d = pitch * 0.62;
  // the grid starts centred (no empty half-screen), then slides right as "Only 16%" is spoken to make room for the number
  const slide = spring(local, tOnly - 0.35, 0.9);
  const gx = W * 0.5 - pitch * 4.5 + W * 0.12 * slide;
  // leave before the next scene dissolves in (11.6 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (11.1 - local) / 0.15));
  const fsL = (w.ts.label as {fontSize: number}).fontSize;
  const gy = H * 0.24;
  const rollV = rollValueAt(local, buildRollSegments({from: 0, to: help.subsidyPercent, start: tOnly, duration: 0.9}));
  const land = settle(local, tOnly + 0.9);
  const fs = fitFontSize(w, '16%', 0.2);
  const mil = spring(local, tMil, 0.6);
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        {Array.from({length: 100}, (_, i) => {
          const r = Math.floor(i / 10);
          const c = i % 10;
          const appear = spring(local, tHelp - 0.2 + (r + c) * 0.03, 0.6);
          const isLit = i < dots.subsidy.lit;
          const on = isLit ? spring(local, tOnly + 0.1 + i * 0.04, 0.45) : 0;
          const dim = spring(local, tBarely, 0.6);
          const col = mixHex(p.ink3, p.ink, on);
          return <div key={i} style={{position: 'absolute', left: gx + c * pitch, top: gy + r * pitch, width: d, height: d, borderRadius: '50%', opacity: appear * (0.55 - 0.15 * dim * (1 - on) + 0.45 * on), background: `radial-gradient(circle at 30% 25%, ${mixHex(col, '#ffffff', 0.3)} 0%, ${col} 50%, ${mixHex(col, p.deep, 0.5)} 100%)`, boxShadow: on > 0 ? `0 0 ${d * 0.9}px ${rgba(p.ink, 0.5 * on)}` : `${w.cast.x * d * 0.2}px ${w.cast.y * d * 0.25}px ${d * 0.3}px ${rgba(p.deep, 0.5)}`}} />;
        })}
      </div>
      <Chrome w={w} local={local} title="Eligible kids who get a subsidy" />
      <div data-safe="hero-pct" style={{position: 'absolute', left: W * 0.27, top: H * 0.42, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, land.k)})`, opacity: spring(local, tOnly - 0.1, 0.5)}}>
        <HeroNumber w={w} text={`${Math.round(rollV)}%`} reserve="16%" fontSize={fs} sweep={land.sweep} />
      </div>
      <div data-safe="mil" style={{position: 'absolute', left: W * 0.27, top: H * 0.62, transform: `translate(-50%, -50%) translateY(${(1 - mil) * w.px(30)}px)`, textAlign: 'center', whiteSpace: 'nowrap', ...w.ts.label, fontSize: fsL * 1.5, lineHeight: 1.25, color: p.ink, opacity: mil}}>about 1.8 million<br />of 11.8 million kids</div>
      <Say w={w} top={H * 0.9} at={tBarely} color={p.ink}>Help exists. It barely reaches anyone.</Say>
      </div>
    </Backdrop>
  );
};
