// takehome (3.1 s): "Meet Jess and Dan. Washington, DC." The family mark appears; the monthly take-home fades in as a giant numeral.
// Real number: data/budget_bar.json takeHomeMonthly. Take-home is not "money left", so it is neutral ink: no green here (one accent per scene).
import React from 'react';
import budget from '../../../data/budget_bar.json';
import {Backdrop, FamilyMark, fitFontSize} from '../pieces';
import {makeWorld, spring} from '../tokens';
import type {RedesignScene} from '../scene';

const TAKE_HOME = budget.takeHomeMonthly;
if (!Number.isFinite(TAKE_HOME) || TAKE_HOME <= 0) throw new Error('takehome: data/budget_bar.json has no takeHomeMonthly');

export const Takehome: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const local = t - start;
  const share = layout === 'vertical' ? 0.8 : 0.5;
  const text = `$${TAKE_HOME.toLocaleString('en-US')}`;
  const fs = fitFontSize(w, text, share);
  const amount = spring(local, 0.55, 0.4); // the real value fades in: no "$0" or half-cut digits
  // leave before the next scene dissolves in (3.1 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (2.6 - local) / 0.15));
  const names = spring(local, 0.3, 0.5);
  const place = spring(local, 0.8, 0.4);
  const label = spring(local, 0.9, 0.4);
  const note = spring(local, 1.1, 0.4);
  const rise = (k: number, d = 36) => `translateY(${(1 - k) * d}px)`;
  const centred: React.CSSProperties = {position: 'absolute', left: w.W / 2, transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap'};
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w.W, height: w.H, opacity: exit}}>
      <div style={{...centred, top: w.H * 0.09}}><FamilyMark w={w} t={local} at={0.1} size={w.px(84)} /></div>
      <div data-safe="names" style={{...centred, top: w.H * 0.255, ...w.ts.headline, lineHeight: 1.1, opacity: names, transform: `translateX(-50%) ${rise(names)}`}}>Jess and Dan</div>
      <div data-safe="place" style={{...centred, top: w.H * 0.345, ...w.ts.after, color: w.p.ink2, lineHeight: 1.1, opacity: place, transform: `translateX(-50%) ${rise(place)}`}}>Washington, DC</div>
      <div data-safe="take-home" style={{...centred, top: w.H * 0.54, transform: `translate(-50%, -50%) scale(${0.94 + 0.06 * amount})`, opacity: amount}}>
        <div style={{...w.ts.hero(1), fontSize: fs, lineHeight: 1, color: w.p.ink, fontVariantNumeric: 'tabular-nums'}}>{text}</div>
      </div>
      <div data-safe="take-home-label" style={{...centred, top: w.H * 0.75, ...w.ts.headline, color: w.p.ink2, lineHeight: 1.1, opacity: label, transform: `translateX(-50%) ${rise(label)}`}}>take-home a month, after tax</div>
      <div data-safe="illustrative-note" style={{...centred, top: w.H * 0.87, ...w.ts.label, opacity: note, transform: `translateX(-50%) ${rise(note, 20)}`}}>An illustrative family built from the city’s medians</div>
      </div>
    </Backdrop>
  );
};
