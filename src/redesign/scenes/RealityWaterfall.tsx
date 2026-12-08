// reality-waterfall (23.0 s): the gross column loses a layer. Federal tax peels off, then payroll tax, leaving take-home. Then rent and daycare
// slide away from the column and only the green sliver ($316) is left on the floor. Heights share one scale (dollars a month).
// Phrase times are ESTIMATED (src/redesign/voice.ts). Numbers: data/final_table.json (Washington).
import React from 'react';
import table from '../../../data/final_table.json';
import {Backdrop, HeroNumber, fitFontSize, rollingText} from '../pieces';
import {Chrome, LitBar, Say, usd, pushStyle} from '../rows';
import {makeWorld, mixHex, rgba, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L0 = 'Same family. DC. Married, two kids, standard 2026 rules.';
const L1 = 'Federal tax: about $2,400. Payroll tax: $7,100. Take-home: just under $7,000 a month.';
const L2 = 'After rent and daycare: $316 left. Before health insurance. Before food. Before transport.';
const dc = table.find((r) => r.city === 'Washington');
if (!dc) throw new Error('reality-waterfall: no Washington row');
if (Math.round(dc.fed_tax_annual / 100) * 100 !== 2400 || Math.round(dc.fica_annual / 100) * 100 !== 7100 || Math.round(dc.money_left_after_tax) !== 316) throw new Error('reality-waterfall: data no longer matches the script');
const FED = dc.fed_tax_annual / 12;
const PAY = dc.fica_annual / 12;
const GROSS = dc.takehome_monthly + FED + PAY;

export const RealityWaterfall: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  const lp = (w.ts.label as {fontSize: number}).fontSize;
  // a big figure with a small unit after it: the number is the thing to read, "a month" steps back
  const money = (amount: string, big = 2.0) => {
    const [num, unit] = amount.split(' a month');
    return (
      <div style={{...w.ts.figure, fontSize: lp * big}}>{num}{unit === undefined ? null : <span style={{...w.ts.label, fontSize: lp * 0.95, color: p.ink2}}> a month</span>}</div>
    );
  };
  const tSame = said('reality-waterfall', 0, L0, 'Same family');
  const tDC = said('reality-waterfall', 0, L0, 'DC.');
  const tMarr = said('reality-waterfall', 0, L0, 'Married');
  const tKids = said('reality-waterfall', 0, L0, 'two kids');
  const tRules = said('reality-waterfall', 0, L0, 'standard 2026 rules');
  const tFed = said('reality-waterfall', 1, L1, 'Federal tax');
  const tPay = said('reality-waterfall', 1, L1, 'Payroll tax');
  const tTake = said('reality-waterfall', 1, L1, 'Take-home');
  const tAfter = said('reality-waterfall', 2, L2, 'After rent and daycare');
  const tHealth = said('reality-waterfall', 2, L2, 'Before health insurance');
  const tFood = said('reality-waterfall', 2, L2, 'Before food');
  const tTrans = said('reality-waterfall', 2, L2, 'Before transport');

  const u = (H * 0.46) / GROSS; // px per dollar a month
  const yb = H * 0.74;
  const cx = W * 0.42;
  const cw = W * 0.15;
  const grow = spring(local, tSame, 1.0);
  const pf = spring(local, tFed, 0.8);
  const pp = spring(local, tPay, 0.8);
  const pr = spring(local, tAfter, 0.9);
  const fade = spring(local, tAfter - 0.1, 0.5);
  const bracket = spring(local, tTake, 0.6) * (1 - pr);
  const left = dc.money_left_after_tax;
  const dayB = yb - u * left; // bottom of daycare while stacked
  const rentB = dayB - u * dc.daycare_monthly_2025;
  const payB = rentB - u * dc.rent_monthly;
  const fedB = payB - u * PAY;
  const sx = W * 0.2;
  const fedRow = H * 0.36;
  const payRow = H * 0.54;
  const fedY = fedB + pf * (fedRow + (u * FED) / 2 - fedB);
  const payY = payB + pp * (payRow + (u * PAY) / 2 - payB);
  const blocks: Array<{key: string; x: number; bottom: number; h: number; color: string; op: number}> = [
    {key: 'left', x: cx - cw / 2, bottom: yb, h: u * left * grow, color: p.left, op: 1},
    {key: 'day', x: cx - cw / 2 + pr * sx, bottom: dayB + pr * (yb - dayB), h: u * dc.daycare_monthly_2025 * grow, color: p.daycare, op: 1},
    {key: 'rent', x: cx - cw / 2 - pr * sx, bottom: rentB + pr * (yb - rentB), h: u * dc.rent_monthly * grow, color: p.rent, op: 1},
    {key: 'pay', x: cx - cw / 2 + pp * sx, bottom: payY, h: u * PAY * grow, color: p.tax, op: 1 - fade},
    {key: 'fed', x: cx - cw / 2 + pf * sx, bottom: fedY, h: u * FED * grow, color: p.tax, op: 1 - fade},
  ];
  const side = (key: string, name: string, amount: string, at: number, x: number, y: number, color: string, vis: number, yearly: string) => {
    const a = spring(local, at, 0.6) * vis;
    return (
      <div key={key} data-safe={`lab-${key}`} style={{position: 'absolute', left: x, top: y, transform: `translate(0, -50%) translateX(${(1 - a) * 30 * k}px)`, opacity: a, whiteSpace: 'nowrap', lineHeight: 1.05}}>
        <div style={{...w.ts.label, fontSize: lp * 1.35, color}}>{name}</div>{money(amount)}
        <div style={{...w.ts.label, color: p.ink2}}>{yearly}</div>
      </div>
    );
  };
  const below = (key: string, name: string, amount: string, at: number, xc: number, color: string, vis = 1) => {
    const a = spring(local, at, 0.6) * vis;
    return (
      <div key={key} data-safe={`lab-${key}`} style={{position: 'absolute', left: xc, top: yb + H * 0.03, transform: `translate(-50%, 0) translateY(${(1 - a) * 24 * k}px)`, opacity: a, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.05}}>
        <div style={{...w.ts.label, fontSize: lp * 1.35, color}}>{name}</div>{money(amount)}
      </div>
    );
  };
  const take = rollingText(local, {from: 0, to: dc.takehome_monthly, start: tTake, duration: 0.9, prefix: '$'});
  const hero = rollingText(local, {from: 0, to: left, start: tAfter + 0.6, duration: 0.7, prefix: '$'});
  const fs = fitFontSize(w, usd(left), 0.2);
  const heroIn = spring(local, tAfter + 0.4, 0.6);
  const chips = [{at: tHealth, text: 'Before health insurance'}, {at: tFood, text: 'Before food'}, {at: tTrans, text: 'Before transport'}];
  const chip = [...chips].reverse().find((c) => local >= c.at - 0.1);
  const midY = (b: number, h: number): number => b - h / 2;
  // the opening sentence has no object in it, so the family facts land one at a time as plates; they leave when the taxes start
  const facts = [
    {at: tDC, text: 'Washington, DC'},
    {at: tMarr, text: 'married'},
    {at: tKids, text: 'two kids'},
    {at: tRules, text: '2026 tax rules'},
  ];
  const factOut = spring(local, tFed - 0.15, 0.45);
  const colTop = fedB - u * FED;
  // leave before the next scene dissolves in (23.0 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (22.5 - local) / 0.15));
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={pushStyle(w, local, [{at: 11.0, amount: 0.022, response: 5}])}>
      <div style={{position: 'absolute', inset: 0}}>
        <div style={{position: 'absolute', left: cx - cw * 0.8, width: cw * 1.6, top: yb, height: H * 0.02, background: `radial-gradient(ellipse at 50% 0%, ${rgba(p.deep, 0.7)}, ${rgba(p.deep, 0)} 70%)`}} />
        {blocks.map((b) => <LitBar key={b.key} w={w} x={b.x} y={b.bottom - b.h} width={cw} height={Math.max(b.h, w.px(8))} color={b.color} opacity={b.op} glow={b.key === 'left' ? hero.k : 0} />)}
      </div>
      <Chrome w={w} local={local} title="Same family. Washington, DC" />
      {/* the facts stack down the empty left field (the take-home bracket only arrives after they have gone) */}
      {facts.map((f, i) => {
        const a = spring(local, f.at, 0.5);
        return (
          <div key={f.text} data-safe={`fact-${i}`} style={{position: 'absolute', left: w.safe.left - (1 - a) * W * 0.04, top: H * (0.34 + i * 0.105), whiteSpace: 'nowrap',
            borderRadius: w.px(999), border: `${w.px(1.5)}px solid ${rgba(p.ink, 0.16)}`, background: `linear-gradient(${w.lit}deg, ${rgba(p.lift, 0.5)}, ${rgba(p.base, 0.32)})`,
            boxShadow: `0 ${w.px(12)}px ${w.px(30)}px ${rgba(p.deep, 0.35)}`, padding: `${w.px(14)}px ${w.px(34)}px`,
            opacity: a * (1 - factOut), transform: `translateY(${(1 - a) * H * 0.012}px)`, ...w.ts.label, fontSize: lp * 1.6, lineHeight: 1.1, color: p.ink}}>{f.text}</div>
        );
      })}
      {below('gross', 'Before tax', `${usd(GROSS)} a month`, tSame + 0.3, cx, p.ink2, 1 - fade)}
      {side('fed', 'Federal tax', `${usd(FED)} a month`, tFed, cx + cw / 2 + pf * sx + W * 0.02, midY(fedY, u * FED), p.taxText, 1 - fade, `${usd(dc.fed_tax_annual)} a year`)}
      {side('pay', 'Payroll tax', `${usd(PAY)} a month`, tPay + 0.85, cx + cw / 2 + pp * sx + W * 0.02, midY(payY, u * PAY), p.taxText, 1 - fade, `${usd(dc.fica_annual)} a year`)}
      <div data-safe="take" style={{position: 'absolute', left: cx - cw / 2 - W * 0.02, top: (colTop + u * (FED + PAY) + yb) / 2 + H * 0.02, transform: 'translate(-100%, -50%)', textAlign: 'right', whiteSpace: 'nowrap', opacity: bracket, ...w.ts.label, lineHeight: 1.1, color: p.ink2}}>
        <span style={{fontSize: lp * 1.35}}>Take-home</span>{money(`${take.text} a month`)}
      </div>
      {below('rent', 'Rent', usd(dc.rent_monthly), tAfter + 0.4, cx - sx, p.rentText)}
      {below('day', 'Daycare', usd(dc.daycare_monthly_2025), tAfter + 0.5, cx + sx, p.daycareText)}
      <div data-safe="hero-left" style={{position: 'absolute', left: cx, top: H * 0.5, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, hero.k)})`, opacity: heroIn}}>
        <HeroNumber w={w} text={usd(left)} reserve={usd(left)} fontSize={fs} tint="left" />
      </div>
      <div data-safe="hero-label" style={{position: 'absolute', left: cx, top: H * 0.5 + fs * 0.62, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.leftText, opacity: heroIn}}>left a month</div>
      {chip ? <Say w={w} top={H * 0.925} at={chip.at} color={p.ink}>{chip.text}</Say> : null}
      </div>
      </div>
    </Backdrop>
  );
};
