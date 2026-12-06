// method (21.5 s, utility scene): how the numbers were made. A glass panel with four rows, each lit as it is said, colour-coded to the video's meaning
// (rent blue, daycare coral, tax violet-grey; income neutral). No green here. Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import {Backdrop} from '../pieces';
import {makeWorld, mixHex, rgba, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L7 = "Income: renter households with a kid under 6, Census data, scaled to this year. Rent: this year's metro median. Daycare: infant plus a four-year-old, center care, Labor Department prices, adjusted for inflation.";
const L8 = "Every money-left figure is after tax: federal income and payroll, married couple, two kids, this year's rules. No state tax, no health insurance. This is an order, not a budget.";

export const Method: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const rows = [
    {id: 'income', name: 'Income', text: 'Renter households with a kid under 6. Census data, scaled to this year.', at: said('method', 0, L7, 'Income:'), end: said('method', 0, L7, 'Rent:'), col: p.ink2, tx: p.ink},
    {id: 'rent', name: 'Rent', text: 'This year’s metro median.', at: said('method', 0, L7, 'Rent:'), end: said('method', 0, L7, 'Daycare:'), col: p.rent, tx: p.rentText},
    {id: 'daycare', name: 'Daycare', text: 'Infant plus a four-year-old, center care. Labor Department prices, adjusted for inflation.', at: said('method', 0, L7, 'Daycare:'), end: 99, col: p.daycare, tx: p.daycareText},
    {id: 'tax', name: 'After tax', text: 'Federal income and payroll. Married couple, two kids, this year’s rules. No state tax, no health insurance.', at: said('method', 1, L8, 'Every money-left'), end: said('method', 1, L8, 'This is an order'), col: p.tax, tx: p.taxText},
  ];
  const tOrder = said('method', 1, L8, 'This is an order');
  const title = spring(local, 0.2, 0.6);
  const order = spring(local, tOrder, 0.6);
  const panelIn = spring(local, 0.4, 0.8);
  const rowH = w.px(165);
  const panelTop = H * 0.17;
  return (
    <Backdrop w={w}>
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <div data-safe="title" style={{position: 'absolute', left: W / 2, top: H * 0.115, transform: `translate(-50%, -50%) translateY(${(1 - title) * w.px(30)}px)`, ...w.ts.headline, lineHeight: 1.1, whiteSpace: 'nowrap', opacity: title}}>How the numbers were made</div>
      {/* the glass panel: a utility surface, not a hero */}
      <div style={{position: 'absolute', left: w.safe.left, width: w.safe.width, top: panelTop, height: rowH * 4 + w.px(40), borderRadius: w.px(40), opacity: panelIn, transform: `translateY(${(1 - panelIn) * w.px(40)}px)`, background: `linear-gradient(${w.lit}deg, ${rgba(p.lift, 0.55)}, ${rgba(p.base, 0.35)})`, border: `${w.px(1.5)}px solid ${rgba(p.ink, 0.16)}`, boxShadow: `0 ${w.px(30)}px ${w.px(70)}px ${rgba(p.deep, 0.6)}`, backdropFilter: `blur(${w.px(20)}px)`}}>
        {rows.map((r, i) => {
          const on = spring(local, r.at, 0.5) * (1 - spring(local, r.end, 0.5));
          const seen = spring(local, r.at, 0.5);
          const lit = Math.max(on, 0.35 * seen);
          return (
            <div key={r.id} data-safe={`row-${r.id}`} style={{position: 'absolute', left: w.px(40), right: w.px(40), top: w.px(20) + i * rowH, height: rowH, display: 'flex', alignItems: 'center', gap: w.px(28), opacity: 0.84 + 0.16 * lit}}>
              <div style={{width: w.px(10), height: rowH * 0.6, borderRadius: w.px(5), flex: 'none', background: `linear-gradient(${w.lit}deg, ${mixHex(r.col, p.ink, 0.3)}, ${r.col})`, opacity: 0.4 + 0.6 * seen}} />
              <div style={{width: w.px(330), flex: 'none', ...w.ts.headline, lineHeight: 1.1, whiteSpace: 'nowrap', color: r.tx}}>{r.name}</div>
              <div style={{...w.ts.label, lineHeight: 1.25, color: p.ink}}>{r.text}</div>
            </div>
          );
        })}
      </div>
      <div data-safe="order" style={{position: 'absolute', left: W / 2, top: H * 0.905, transform: `translate(-50%, -50%) translateY(${(1 - order) * w.px(30)}px)`, ...w.ts.headline, lineHeight: 1.1, whiteSpace: 'nowrap', opacity: order}}>This is an order, not a budget.</div>
    </Backdrop>
  );
};
