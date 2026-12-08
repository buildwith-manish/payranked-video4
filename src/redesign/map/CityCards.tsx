// One large glass card per number, stacked on the right. Plain settled text: no rolling digits.
import React from 'react';
import {rgba, spring, type World} from '../tokens';
import {CITIES, usd} from './cities';
import type {GroundView} from './projection';

export const CityCards: React.FC<{w: World; t: number; gv: GroundView; activeIndex: number}> = ({w, t, gv, activeIndex}) => {
  const {p, W, H} = w;
  if (activeIndex < 0 || gv.zoom < 0.9) return null;
  const c = CITIES[activeIndex];
  const gone = activeIndex < CITIES.length - 1 ? spring(t, CITIES[activeIndex + 1].cue.left - 0.3, 0.45) : 0;
  const cards = [
    {label: 'Rent', value: usd(c.rent), color: p.rentText, at: c.cue.rent, big: false},
    {label: 'Daycare', value: usd(c.daycare), color: p.daycareText, at: c.id === 'philadelphia' ? c.cue.driver : c.cue.daycare, big: false},
    ...(['los-angeles', 'houston', 'chicago'].includes(c.id)
      ? [{label: 'Take-home', value: usd(c.takeHome), color: p.taxText, at: c.cue.driver, big: false}] : []),
    {label: 'Left after tax', value: usd(c.left), color: p.leftText, at: c.cue.left, big: true},
    ...(['houston', 'chicago', 'washington'].includes(c.id)
      ? [{label: c.id === 'houston' ? 'Above typical income' : 'Above median income', value: `${c.neededPct}%`, color: p.ink, at: c.cue.needed, big: false}] : []),
  ];
  return (
    <div style={{fontFamily: (w.ts.headline as {fontFamily?: string}).fontFamily, position: 'absolute', left: W * 0.65, top: H * 0.2, width: W * 0.3, display: 'flex', flexDirection: 'column', gap: H * 0.018}}>
      {cards.map((card) => {
        const k = spring(t, card.at - 0.05, 0.45);
        return (
          <div key={card.label} data-qa-safe={`card-${card.label}`} style={{
            opacity: k * (1 - gone), transform: `translateX(${(1 - k) * w.px(40)}px)`,
            padding: `${w.px(14)}px ${w.px(28)}px`, borderRadius: w.px(22),
            background: `linear-gradient(135deg, ${rgba(p.ink, 0.14)}, ${rgba(p.ink, 0.05)})`,
            border: `${w.px(1.5)}px solid ${rgba(p.ink, 0.22)}`, backdropFilter: `blur(${w.px(14)}px)`,
            boxShadow: `0 ${w.px(12)}px ${w.px(32)}px ${rgba(p.deep, 0.55)}`,
          }}>
            <div style={{fontSize: w.px(34), fontWeight: 700, lineHeight: 1.2, color: card.color}}>{card.label}</div>
            <div style={{fontSize: w.px(card.big ? 92 : 62), fontWeight: 800, lineHeight: 1.1, color: card.big ? p.leftText : p.ink, fontVariantNumeric: 'tabular-nums'}}>{card.value}</div>
          </div>
        );
      })}
    </div>
  );
};
