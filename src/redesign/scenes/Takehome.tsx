// takehome (3.1 s): "Meet Jess and Dan. Washington, DC." The family mark appears; the monthly take-home fades in as a giant numeral.
// Real number: data/budget_bar.json takeHomeMonthly. Take-home is not "money left", so it is neutral ink: no green here (one accent per scene).
import React from 'react';
import budget from '../../../data/budget_bar.json';
import {Backdrop, FamilyMark, fitFontSize} from '../pieces';
import {makeWorld, spring} from '../tokens';
import {KLine} from '../text';
import {Detail, Label, sceneExit} from '../typo';
import type {RedesignScene} from '../scene';
import {TakehomeVertical} from '../../shorts/TakehomeVertical';

const TAKE_HOME = budget.takeHomeMonthly;
if (!Number.isFinite(TAKE_HOME) || TAKE_HOME <= 0) throw new Error('takehome: data/budget_bar.json has no takeHomeMonthly');

export const Takehome: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const local = t - start;
  const text = `$${TAKE_HOME.toLocaleString('en-US')}`;
  if (layout === 'vertical') return <TakehomeVertical w={w} local={local} amountText={text} />;
  const share = 0.5;
  const fs = fitFontSize(w, text, share);
  const amount = spring(local, 0.55, 0.4); // the real value fades in: no "$0" or half-cut digits
  // leave before the next scene dissolves in (3.1 s scene, 0.5 s transition)
  const exit = sceneExit(local, 3.1);
  const centred: React.CSSProperties = {position: 'absolute', left: w.W / 2, transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap'};
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w.W, height: w.H, opacity: exit}}>
      <div style={{...centred, top: w.H * 0.09}}><FamilyMark w={w} t={local} at={0.1} size={w.px(84)} /></div>
      <div data-safe="names" style={{position: 'absolute', inset: 0}}>
        <KLine w={w} left={w.W / 2} top={w.H * 0.285} at={0.3} text="Jess and Dan" size={w.ts.headline} color={w.p.ink} anchor="center" lines={['Jess and Dan']} role="display" />
      </div>
      <Label w={w} local={local} at={0.8} left={w.W / 2} top={w.H * 0.37} color={w.p.ink2} safe="place">Washington, DC</Label>
      <div data-safe="take-home" style={{...centred, top: w.H * 0.54, transform: `translate(-50%, -50%) scale(${0.94 + 0.06 * amount})`, opacity: amount}}>
        <div style={{...w.ts.hero(1), fontSize: fs, lineHeight: 1, color: w.p.ink, fontVariantNumeric: 'tabular-nums'}}>{text}</div>
      </div>
      <Label w={w} local={local} at={0.9} left={w.W / 2} top={w.H * 0.77} safe="take-home-label">take-home a month, after tax</Label>
      <Detail w={w} local={local} at={0.9} left={w.W / 2} top={w.H * 0.89} color={w.p.ink2} safe="illustrative-note">An illustrative family built from the city’s medians</Detail>
      </div>
    </Backdrop>
  );
};
