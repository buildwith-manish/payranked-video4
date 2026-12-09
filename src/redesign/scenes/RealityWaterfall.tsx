// reality-waterfall (23.0 s): the gross column loses a layer. Federal tax peels off, then payroll tax, leaving take-home. Then rent and daycare
// slide away from the column and only the green sliver ($316) is left on the floor. Heights share one scale (dollars a month).
// Phrase times are ESTIMATED (src/redesign/voice.ts). Numbers: data/final_table.json (Washington).
import React from 'react';
import table from '../../../data/final_table.json';
import {Backdrop, HeroNumber, fitFontSize, rollingText} from '../pieces';
import {Chrome, LitBar, usd, pushStyle} from '../rows';
import {Detail, Hero, Label, sceneExit, stepBack} from '../typo';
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

/** Every spoken-word beat this scene times its stacked slabs, side figures and Hero beats to. Pure (no frame/local
 * in) — the single source both the component below and the SFX pass (src/audio/sceneSfx.ts) read, so sound can never
 * drift from what is on screen. */
export const realityWaterfallBeats = () => ({
  tSame: said('reality-waterfall', 0, L0, 'Same family'),
  tDC: said('reality-waterfall', 0, L0, 'DC.'),
  tMarr: said('reality-waterfall', 0, L0, 'Married'),
  tKids: said('reality-waterfall', 0, L0, 'two kids'),
  tRules: said('reality-waterfall', 0, L0, 'standard 2026 rules'),
  tFed: said('reality-waterfall', 1, L1, 'Federal tax'),
  tPay: said('reality-waterfall', 1, L1, 'Payroll tax'),
  tTake: said('reality-waterfall', 1, L1, 'Take-home'),
  tAfter: said('reality-waterfall', 2, L2, 'After rent and daycare'),
  tHealth: said('reality-waterfall', 2, L2, 'Before health insurance'),
  tFood: said('reality-waterfall', 2, L2, 'Before food'),
  tTrans: said('reality-waterfall', 2, L2, 'Before transport'),
});

export const RealityWaterfall: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  const {tSame, tDC, tMarr, tKids, tRules, tFed, tPay, tTake, tAfter, tHealth, tFood, tTrans} = realityWaterfallBeats();

  const u = (H * 0.46) / GROSS; // px per dollar a month
  const yb = H * 0.74;
  const cx = W * 0.42;
  const cw = W * 0.15;
  const grow = spring(local, tSame, 1.0);
  const pf = spring(local, tFed, 0.8);
  const pp = spring(local, tPay, 0.8);
  const pr = spring(local, tAfter, 0.9);
  const fade = spring(local, tAfter - 0.1, 0.5);
  // take-home is gone before rent slides through its spot
  const takeOut = Math.min(1, Math.max(0, (local - (tAfter - 0.3)) / 0.3));
  const left = dc.money_left_after_tax;
  const dayB = yb - u * left; // bottom of daycare while stacked
  const rentB = dayB - u * dc.daycare_monthly_2025;
  const payB = rentB - u * dc.rent_monthly;
  const fedB = payB - u * PAY;
  const sx = W * 0.2;
  const fedRow = H * 0.34;
  const payRow = H * 0.58;
  const fedY = fedB + pf * (fedRow + (u * FED) / 2 - fedB);
  const payY = payB + pp * (payRow + (u * PAY) / 2 - payB);
  const blocks: Array<{key: string; x: number; bottom: number; h: number; color: string; op: number}> = [
    {key: 'left', x: cx - cw / 2, bottom: yb, h: u * left * grow, color: p.left, op: 1},
    {key: 'day', x: cx - cw / 2 + pr * sx, bottom: dayB + pr * (yb - dayB), h: u * dc.daycare_monthly_2025 * grow, color: p.daycare, op: 1},
    {key: 'rent', x: cx - cw / 2 - pr * sx, bottom: rentB + pr * (yb - rentB), h: u * dc.rent_monthly * grow, color: p.rent, op: 1},
    {key: 'pay', x: cx - cw / 2 + pp * sx, bottom: payY, h: u * PAY * grow, color: p.tax, op: 1 - fade},
    {key: 'fed', x: cx - cw / 2 + pf * sx, bottom: fedY, h: u * FED * grow, color: p.tax, op: 1 - fade},
  ];
  // a side stack: name, hero amount a year (as spoken), then the monthly figure at label size so it can be read
  const side = (key: string, name: string, amount: number, at: number, x: number, y: number, vis: number, monthly: string, dim: number) => (
    <React.Fragment key={key}>
      <Label w={w} local={local} at={at} left={x} top={y - H * 0.075} anchor="left" color={p.taxText} out={1 - vis} dim={dim} safe={`lab-${key}`}>{`${name}, a year`}</Label>
      <Hero w={w} local={local} at={at} left={x} top={y} anchor="left" value={Math.round(amount)} prefix="$" step={10} out={1 - vis} dim={dim} safe={`num-${key}`} />
      <Label w={w} local={local} at={at + 0.2} left={x} top={y + H * 0.075} anchor="left" color={p.ink2} out={1 - vis} dim={dim} safe={`month-${key}`}>{`${monthly} a month`}</Label>
    </React.Fragment>
  );
  const below = (key: string, name: string, amount: string, at: number, xc: number, color: string, vis = 1) => (
    <React.Fragment key={key}>
      <Label w={w} local={local} at={at} left={xc} top={yb + H * 0.05} color={color} out={1 - vis} safe={`lab-${key}`}>{name}</Label>
      <Label w={w} local={local} at={at} left={xc} top={yb + H * 0.095} out={1 - vis} safe={`num-${key}`}>{amount}</Label>
    </React.Fragment>
  );
  const hero = rollingText(local, {from: 0, to: left, start: tAfter + 0.6, duration: 0.7, prefix: '$'});
  const fs = fitFontSize(w, usd(left), 0.2);
  const heroIn = spring(local, tAfter + 0.4, 0.6);
  const chips = [{at: tHealth, text: 'Before health insurance'}, {at: tFood, text: 'Before food'}, {at: tTrans, text: 'Before transport'}];
  const chip = [...chips].reverse().find((c) => local >= c.at - 0.1);
  const midY = (b: number, h: number): number => b - h / 2;
  // the family facts land one at a time as a hero phrase right of the column; each replaces the last, all gone when the taxes start
  const facts = [
    {at: tDC, text: 'Washington, DC'},
    {at: tMarr, text: 'Married'},
    {at: tKids, text: 'Two kids'},
    {at: tRules, text: '2026 rules'},
  ];
  const factOut = spring(local, tFed - 0.15, 0.45);
  const fact = [...facts].reverse().find((f) => local >= f.at);
  // leave before the next scene dissolves in (23.0 s scene, 0.5 s transition)
  const exit = sceneExit(local, 23.0);
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={pushStyle(w, local, [{at: 11.0, amount: 0.022, response: 5}])}>
      <div style={{position: 'absolute', inset: 0}}>
        <div style={{position: 'absolute', left: cx - cw * 0.8, width: cw * 1.6, top: yb, height: H * 0.02, background: `radial-gradient(ellipse at 50% 0%, ${rgba(p.deep, 0.7)}, ${rgba(p.deep, 0)} 70%)`}} />
        {blocks.map((b) => <LitBar key={b.key} w={w} x={b.x} y={b.bottom - b.h} width={cw} height={Math.max(b.h, w.px(8))} color={b.color} opacity={b.op} glow={b.key === 'left' ? hero.k : 0} />)}
      </div>
      <Chrome w={w} local={local} title="Same family. Washington, DC" />
      {fact ? <Hero key={fact.text} w={w} local={local} at={fact.at} left={W * 0.57} top={H * 0.5} anchor="left" text={fact.text} lines={[fact.text]} out={factOut} safe="fact" /> : null}
      {below('gross', 'Before tax', `${usd(GROSS)} a month`, tSame + 0.3, cx, p.ink2, 1 - fade)}
      {side('fed', 'Federal tax', dc.fed_tax_annual, tFed, cx + cw / 2 + pf * sx + W * 0.02, midY(fedY, u * FED), 1 - fade, usd(FED), stepBack(1 - spring(local, tPay, 0.5)))}
      {side('pay', 'Payroll tax', dc.fica_annual, tPay + 0.85, cx + cw / 2 + pp * sx + W * 0.02, midY(payY, u * PAY), 1 - fade, usd(PAY), stepBack(1 - spring(local, tTake, 0.5)))}
      <Label w={w} local={local} at={tTake} left={cx - cw / 2 - W * 0.02} top={H * 0.52} anchor="right" out={takeOut} safe="take-name">Take-home</Label>
      {local >= tTake ? <Hero w={w} local={local} at={tTake} left={cx - cw / 2 - W * 0.02} top={H * 0.595} anchor="right" value={Math.round(dc.takehome_monthly)} prefix="$" out={takeOut} safe="take" /> : null}
      <Detail w={w} local={local} at={tTake} left={cx - cw / 2 - W * 0.02} top={H * 0.665} anchor="right" out={takeOut} safe="take-unit">a month</Detail>
      {below('rent', 'Rent', usd(dc.rent_monthly), tAfter + 0.4, cx - sx, p.rentText)}
      {below('day', 'Daycare', usd(dc.daycare_monthly_2025), tAfter + 0.5, cx + sx, p.daycareText)}
      <div data-safe="hero-left" style={{position: 'absolute', left: cx, top: H * 0.5, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, hero.k)})`, opacity: heroIn}}>
        <HeroNumber w={w} text={usd(left)} reserve={usd(left)} fontSize={fs} tint="left" />
      </div>
      <Label w={w} local={local} at={tAfter + 0.4} left={cx} top={H * 0.5 + fs * 0.74} color={p.leftText} safe="hero-label">left a month</Label>
      {chip ? <Label key={chip.text} w={w} local={local} at={chip.at} left={W * 0.5} top={H * 0.925} safe="chip">{chip.text}</Label> : null}
      </div>
      </div>
    </Backdrop>
  );
};
