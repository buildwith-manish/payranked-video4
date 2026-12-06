// takehome (3.1 s): "Meet Jess and Dan. Washington, DC." The family mark appears; the monthly take-home rolls in as a giant numeral.
// Real number: data/budget_bar.json takeHomeMonthly. Take-home is not "money left", so it is neutral ink: no green here (one accent per scene).
import React from 'react';
import budget from '../../../data/budget_bar.json';
import {Backdrop, FamilyMark, fitFontSize, rollingText} from '../pieces';
import {HeroNumeral} from '../HeroNumeral';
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
  const roll = rollingText(local, {from: 0, to: TAKE_HOME, start: 0.55, duration: 1.1, prefix: '$'});
  const names = spring(local, 0.3, 0.5);
  const place = spring(local, 1.25, 0.5);
  const label = spring(local, 1.7, 0.5);
  const note = spring(local, 2.0, 0.6);
  const rise = (k: number, d = 36) => `translateY(${(1 - k) * d}px)`;
  const centred: React.CSSProperties = {position: 'absolute', left: w.W / 2, transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap'};
  return (
    <Backdrop w={w}>
      <div style={{...centred, top: w.H * 0.09}}><FamilyMark w={w} t={local} at={0.1} size={w.px(84)} /></div>
      <div data-safe="names" style={{...centred, top: w.H * 0.255, ...w.ts.headline, lineHeight: 1.1, opacity: names, transform: `translateX(-50%) ${rise(names)}`}}>Jess and Dan</div>
      <div data-safe="place" style={{...centred, top: w.H * 0.345, ...w.ts.after, color: w.p.ink2, lineHeight: 1.1, opacity: place, transform: `translateX(-50%) ${rise(place)}`}}>Washington, DC</div>
      <div data-safe="take-home" style={{...centred, top: w.H * 0.54, transform: `translate(-50%, -50%) scale(${0.94 + 0.06 * Math.min(1.04, roll.k)})`}}>
        <HeroNumeral w={w} value={TAKE_HOME} at={0.55} duration={1.1} prefix="$" layout="reserve" fontSize={fs} sweep={roll.sweep} />
      </div>
      <div data-safe="take-home-label" style={{...centred, top: w.H * 0.75, ...w.ts.headline, color: w.p.ink2, lineHeight: 1.1, opacity: label, transform: `translateX(-50%) ${rise(label)}`}}>take-home a month, after tax</div>
      <div data-safe="illustrative-note" style={{...centred, top: w.H * 0.87, ...w.ts.label, opacity: note, transform: `translateX(-50%) ${rise(note, 20)}`}}>An illustrative family built from the city’s medians</div>
    </Backdrop>
  );
};
