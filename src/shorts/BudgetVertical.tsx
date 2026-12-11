// budget at 1080x1920: the month is one vertical stack that reads top to bottom (rent, daycare, left), segment height proportional to value,
// each name and amount beside its segment. Above it the "2x the rent" beat and then the $316 hero; below it the three "Before ..." lines.
// Everything sits inside y 220..1250 (the captions own 1250..1500). Beat times come from the scene, so voice and picture stay in step.
import React from 'react';
import {Backdrop, HeroNumber, fitFontSize} from '../redesign/pieces';
import {mixHex, rgba, spring, type World} from '../redesign/tokens';
import {sceneExit} from '../redesign/typo';
import {VLine} from './VLine';

export interface BudgetVerticalProps {
  w: World;
  local: number;
  rent: number;
  daycare: number;
  left: number;
  at: {rent: number; day: number; twice: number; left: number; num: number; food: number; gas: number; ins: number};
}

const STACK = {x: 130, w: 500, top: 664, height: 350, gap: 8, labelX: 680};
const usd = (n: number): string => `$${Math.round(n).toLocaleString('en-US')}`;

export const BudgetVertical: React.FC<BudgetVerticalProps> = ({w, local, rent, daycare, left, at}) => {
  const {p, W, H} = w;
  const vs = W / 1080;
  const total = rent + daycare + left;
  const items = [
    {id: 'rent', name: 'Rent', value: rent, color: p.rent, ink: p.ink2, k: spring(local, at.rent, 0.7)},
    {id: 'daycare', name: 'Daycare', value: daycare, color: p.daycare, ink: p.ink2, k: spring(local, at.day, 0.7)},
    {id: 'left', name: 'Left', value: left, color: p.left, ink: p.leftText, k: spring(local, at.left + 0.2, 0.7)},
  ];
  let y = STACK.top;
  const segs = items.map((it) => {
    const h = (it.value / total) * STACK.height;
    const seg = {...it, y, h};
    y += h + STACK.gap;
    return seg;
  });
  const twice = spring(local, at.twice, 0.6) * (1 - spring(local, at.num - 0.5, 0.5));
  const heroIn = spring(local, at.num - 0.1, 0.6);
  const before = [{at: at.food, s: 'Before food.'}, {at: at.gas, s: 'Before gas.'}, {at: at.ins, s: 'Before health insurance.'}];
  const centred: React.CSSProperties = {position: 'absolute', left: W / 2, top: 505 * vs, whiteSpace: 'nowrap'};

  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: sceneExit(local, 17.1)}}>
        <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, fontSize: 40 * vs, lineHeight: 1}}>PayRanked</div>
        <VLine w={w} local={local} at={0.25} x={540} y={302} size={60} safe="title">Washington, DC</VLine>
        <VLine w={w} local={local} at={0.35} x={540} y={370} size={48} color={p.ink2} safe="title-2">where the month goes</VLine>

        <div data-safe="twice" style={{...centred, display: 'flex', alignItems: 'baseline', gap: 28 * vs, transform: `translate(-50%, -50%) scale(${0.94 + 0.06 * twice})`, opacity: twice}}>
          <span style={{...w.ts.hero(1), fontSize: 190 * vs, lineHeight: 1, color: p.daycareText}}>2×</span>
          <span style={{...w.ts.headline, fontSize: 72 * vs, color: p.ink2}}>the rent</span>
        </div>
        <div data-safe="hero-316" style={{...centred, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * heroIn})`, opacity: heroIn}}>
          <HeroNumber w={w} text={usd(left)} reserve={usd(left)} fontSize={fitFontSize(w, usd(left), 0.4)} tint="left" />
        </div>
        <VLine w={w} local={local} at={at.num + 0.1} x={540} y={614} size={48} color={p.leftText} safe="left-name">left a month, after tax</VLine>

        {segs.map((s) => (
          <div key={s.id} data-safe={`bar-${s.id}`} style={{position: 'absolute', left: STACK.x * vs, top: s.y * vs, width: STACK.w * vs, height: s.h * vs, borderRadius: Math.min(18, s.h / 2) * vs, opacity: 0.3 + 0.7 * Math.min(1, s.k), background: `linear-gradient(${w.lit}deg, ${mixHex(mixHex(p.neutral, s.color, Math.min(1, s.k)), p.ink, 0.3)}, ${mixHex(p.neutral, s.color, Math.min(1, s.k))} 45%, ${mixHex(mixHex(p.neutral, s.color, Math.min(1, s.k)), p.deep, 0.35)})`, boxShadow: `${w.cast.x * 14 * vs}px ${w.cast.y * 18 * vs}px ${30 * vs}px ${rgba(p.deep, 0.55)}`}} />
        ))}
        {segs.map((s) => {
          const mid = s.y + s.h / 2;
          const small = s.id === 'left';
          return (
            <div key={s.id} data-safe={`label-${s.id}`} style={{position: 'absolute', left: STACK.labelX * vs, top: mid * vs, transform: `translateY(-50%) translateX(${(1 - s.k) * 28 * vs}px)`, opacity: s.k, whiteSpace: 'nowrap', display: 'flex', flexDirection: small ? 'row' : 'column', alignItems: small ? 'baseline' : 'flex-start', gap: small ? 20 * vs : 0}}>
              <span style={{...w.ts.label, fontSize: 48 * vs, lineHeight: 1.05, color: s.ink}}>{s.name}</span>
              <span style={{...w.ts.figure, fontSize: (small ? 56 : 72) * vs, lineHeight: 1.05, ...(small ? {color: p.leftText} : {})}}>{usd(s.value)}</span>
            </div>
          );
        })}

        {before.map((b, i) => (
          <VLine key={b.s} w={w} local={local} at={b.at} x={540} y={1108 + i * 58} size={48} safe={`before-${i}`}>{b.s}</VLine>
        ))}
      </div>
    </Backdrop>
  );
};
