// method (21.5 s): how the numbers were made, as a motion piece on one worked family (Washington, DC; data/final_table.json).
// No panel: one income slab with the family mark on its top edge, rent and daycare slabs sliding on and stacking in order, the tax
// layer peeling off the income slab in two violet-grey pieces onto a tax shelf, and the closing "order, not a budget" as a ranking
// motion (ten bars re-sort). One accent: the money-left sliver and its number (green). Text is short captions only.
// Beat list with measured times: docs/redesign/beats.md. Springs only.
import React from 'react';
import {buildRollSegments, rollValueAt} from 'ios-motion-kit';
import table from '../../../data/final_table.json';
import {Backdrop, FamilyMark, HeroNumber, fitFontSize, rollingText} from '../pieces';
import {Chrome, LitBar, usd, type RankItem} from '../rows';
import {makeWorld, mixHex, spring} from '../tokens';
import {said} from '../voice';
import {KLine} from '../text';
import {Detail, Label, sceneExit} from '../typo';
import type {RedesignScene} from '../scene';

const L7 = "Income: renter households with a kid under 6, Census data, scaled to this year. Rent: this year's metro median. Daycare: infant plus a four-year-old, center care, Labor Department prices, adjusted for inflation.";
const L8 = "Every money-left figure is after tax: federal income and payroll, married couple, two kids, this year's rules. No state tax, no health insurance. This is an order, not a budget.";

const dc = table.find((r) => r.city === 'Washington');
if (!dc) throw new Error('method: no Washington row');
const FED = dc.fed_tax_annual / 12;
const PAY = dc.fica_annual / 12;
const TAKE = dc.takehome_monthly;
const GROSS = TAKE + FED + PAY;
const LEFT = dc.money_left_after_tax;
if (Math.round(dc.rent_monthly + dc.daycare_monthly_2025 + LEFT) !== Math.round(TAKE)) throw new Error('method: rent + daycare + left is not take-home');
if (Math.abs(GROSS - dc.rent_monthly - dc.daycare_monthly_2025 - dc.money_left_2025) > 2) throw new Error('method: gap before tax does not match money_left_2025'); // data rounds to whole dollars
const BEFORE_TAX_LEFT = dc.money_left_2025; // 1,110
const items: RankItem[] = table.map((r, i) => ({id: r.city.toLowerCase().replace(/ /g, '-'), label: r.city, rankA: i + 1, rankB: r.rank_left_after_tax, valA: r.money_left_after_tax, valB: r.money_left_after_tax}));

const roll = (local: number, to: number, at: number, dur = 0.8): number => rollValueAt(local, buildRollSegments({from: 0, to, start: at, duration: dur}));
const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

export const Method: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tInc = said('method', 0, L7, 'Income:');
  const tKid = said('method', 0, L7, 'a kid under 6');
  const tCensus = said('method', 0, L7, 'Census data');
  const tTicks = said('method', 0, L7, 'scaled to this year');
  const tRent = said('method', 0, L7, 'Rent:');
  const tDay = said('method', 0, L7, 'Daycare:');
  const tCenter = said('method', 0, L7, 'center care');
  const tLabor = said('method', 0, L7, 'Labor Department');
  const tInfl = said('method', 0, L7, 'adjusted for inflation');
  const tEvery = said('method', 1, L8, 'Every money-left');
  const tFed = said('method', 1, L8, 'federal income');
  const tPay = said('method', 1, L8, 'and payroll');
  const tMarried = said('method', 1, L8, 'married couple');
  const tRules = said('method', 1, L8, "this year's rules");
  const tNoTax = said('method', 1, L8, 'No state tax');
  const tNoIns = said('method', 1, L8, 'no health insurance');
  const tOrder = said('method', 1, L8, 'This is an order');
  const tBudget = said('method', 1, L8, 'not a budget');

  const u = (H * 0.5) / GROSS;
  const yb = H * 0.8;
  const cw = W * 0.15;
  const x1 = W * (0.5 - 0.19 * spring(local, said('method', 0, L7, 'Rent:'), 0.9)) - cw / 2; // income column: centred until rent arrives
  const x2 = W * 0.635 - cw / 2; // rent + daycare column
  const setScale = 1 + 0.02 * (spring(local, tCensus, 0.5) * (1 - spring(local, tCensus + 0.6, 0.5))); // the scale is set: the slab lifts 2% and settles
  const rise = spring(local, tInc + 0.05, 1.2) * setScale;
  const sRent = spring(local, tRent, 0.9);
  const sDay = spring(local, tDay, 0.9);
  /** A light band that travels down a slab once (visible new thing, not an opacity change). */
  const sweep = (at: number, dur = 0.7): number => clamp01((local - at) / dur);
  const bump = (at: number): number => { const k = spring(local, at, 0.45); return k * (1 - spring(local, at + 0.5, 0.5)); };
  const taxCol = spring(local, tEvery, 0.8);
  const pFed = spring(local, tFed, 1.0);
  const pPay = spring(local, tPay, 1.0);
  const gapIn = spring(local, tCenter, 0.9);
  const peeled = Math.min(pFed, pPay);
  const push = spring(local, tInfl, 1.5);
  const exit = spring(local, tOrder, 1.1);
  const exitFast = spring(local, tOrder - 0.15, 0.5);

  // geometry (px, y grows downwards)
  const takeTop = yb - TAKE * u * rise;
  const incTop = yb - GROSS * u * rise;
  const rentH = dc.rent_monthly * u;
  const dayH = dc.daycare_monthly_2025 * u;
  const stackTop = yb - (dc.rent_monthly + dc.daycare_monthly_2025) * u;
  const slabTop = incTop + (FED * pFed + PAY * pPay) * u * rise;
  const taxColor = mixHex(p.neutral, p.tax, taxCol);
  const fedH = FED * u * rise;
  const payH = PAY * u * rise;
  const payY = takeTop - payH;
  const fedY = payY - fedH;
  // the two tax pieces land on a shelf at the left of the stage, clear of the title and of the income slab
  const shelfX = W * 0.06;
  const shelfW = W * 0.15;
  const fedLand = H * 0.295;
  const payLand = H * 0.35;
  const tagY = H * 0.405;
  const slotY = [H * 0.465, H * 0.565];
  const barH = (h: number): number => Math.max(H * 0.026, h);
  const taxLanded = Math.min(pFed, pPay);
  const fedX = x1 + (shelfX - x1) * pFed;
  const fedTop = fedY + (fedLand - fedY) * pFed;
  const payX = x1 + (shelfX - x1) * pPay;
  const payTop = payY + (payLand - payY) * pPay;
  const gapTop = yb - GROSS * u + (FED + PAY) * u * peeled;
  const gapH = Math.max(0, stackTop - gapTop) * gapIn;
  const leftV = rollingText(local, {from: BEFORE_TAX_LEFT, to: LEFT, start: tPay + 0.5, duration: 0.9, prefix: '$'});
  const leftShow = peeled > 0.5 ? leftV.text : usd(roll(local, BEFORE_TAX_LEFT, tCenter + 0.1));
  const fs = fitFontSize(w, '$316', 0.13);
  const label = (name: string, value: string, x: number, y: number, col: string, lit = 0, align: 'left' | 'right' = 'left', a = 1) => (
    <div key={name} data-safe={`lab-${name}`} style={{position: 'absolute', top: y, [align === 'left' ? 'left' : 'right']: align === 'left' ? x : W - x, transform: 'translateY(-50%)', whiteSpace: 'nowrap', textAlign: align, opacity: a, ...w.ts.label, fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.3, lineHeight: 1.1, color: mixHex(col, p.ink, lit)}}>
      {name} <span style={{...w.ts.figure, fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.45}}>{value}</span>
    </div>
  );
  const stageStyle: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: `${W * 0.45}px ${H * 0.55}px`, transform: `translateX(${-exit * W * 1.05}px) scale(${1 + 0.07 * push})`};
  const rankA = (it: RankItem): number => spring(local, tOrder + 0.2 + (it.rankA - 1) * 0.05, 0.6);
  const incomeRoll = roll(local, GROSS, tInc + 0.3, 1.3);
  const capOut = spring(local, tOrder - 0.75, 0.45);
  // family mark: four dots that land on the slab's top edge, then a roll call on "married couple"
  const markK = spring(local, tKid, 0.5);
  const call = (i: number): number => { const k = spring(local, tMarried + i * 0.09, 0.4); return k * (1 - spring(local, tMarried + 0.5 + i * 0.09, 0.4)); };
  const tickIn = (i: number): number => spring(local, tTicks + i * 0.28, 0.5) * (1 - 0.55 * (spring(local, tRules + i * 0.1, 0.4) * (1 - spring(local, tRules + 0.55 + i * 0.1, 0.45))));
  /** The state tax and health insurance layers that are not there: a dashed slot that slides in and collapses. */
  const ghost = (at: number, y: number, text: string) => {
    const k = spring(local, at, 0.7);
    const out = spring(local, at + 1.15, 0.7);
    const wdt = shelfW * (1 - out * 0.82);
    return (
      <div key={text} data-safe={`ghost-${text}`}>
        <div style={{position: 'absolute', left: shelfX, top: y, width: Math.max(w.px(2), wdt), height: Math.max(w.px(2), H * 0.024), boxSizing: 'border-box', border: `${w.px(3)}px dashed ${mixHex(taxColor, p.deep, 0.15)}`, borderRadius: w.px(8), opacity: k * (1 - 0.4 * out)}} />
        <div style={{position: 'absolute', left: shelfX, top: y + H * 0.036, transform: `translateX(${(1 - k) * -W * 0.02}px)`, whiteSpace: 'pre', ...w.ts.label, lineHeight: 1.15, color: mixHex(p.ink2, p.deep, 0.05), opacity: k * (1 - 0.3 * out)}}>{text}</div>
      </div>
    );
  };
  // leave before the next scene dissolves in (21.5 s scene, 0.5 s transition)
  const leave = sceneExit(local, 21.5);
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: leave}}>
      <Chrome w={w} local={local} />
      <Label w={w} local={local} at={0.3} left={W / 2} top={H * 0.125} color={p.ink2} out={capOut} safe="cap-a">One month, Washington, DC</Label>
      <Label w={w} local={local} at={tOrder - 0.1} left={W / 2} top={H * 0.125} safe="cap-b">Money left after tax, least first</Label>
      {/* source lines, one at a time under the stage; the last leaves before the closing line */}
      {[
        {at: tCensus, end: tRent, text: 'Income: Census data'},
        {at: tRent, end: tLabor, text: 'Rent: metro median'},
        {at: tLabor, end: tOrder - 0.5, text: 'Daycare: Labor Department prices'},
      ].map((s, i) => <Detail key={s.text} w={w} local={local} at={s.at} left={W / 2} top={H * 0.925} out={spring(local, s.end - 0.2, 0.18)} safe={`source-${i}`}>{s.text}</Detail>)}
      <div style={stageStyle}>
        {/* floor shadow */}
        <div style={{position: 'absolute', left: W * 0.16, width: W * 0.5, top: yb, height: H * 0.02, background: `radial-gradient(ellipse at 50% 0%, ${w.p.deep}, transparent 70%)`, opacity: 0.6}} />
        {/* income slab: take-home part, then the two tax layers on top; a light band runs down it on "Census data" */}
        <div style={{position: 'absolute', left: x1, top: slabTop, width: cw, height: yb - slabTop, overflow: 'hidden', borderRadius: w.px(14)}}>
          <LitBar w={w} x={0} y={0} width={cw} height={yb - slabTop} color={p.neutral} glow={bump(tCensus) * 0.8} />
          <div style={{position: 'absolute', left: 0, top: (sweep(tCensus) * 1.4 - 0.2) * (yb - incTop), width: cw, height: H * 0.16, background: `linear-gradient(180deg, transparent, ${mixHex(p.ink, '#ffffff', 0.5)}, transparent)`, opacity: 0.3 * (sweep(tCensus) > 0 && sweep(tCensus) < 1 ? 1 : 0)}} />
        </div>
        <LitBar w={w} x={payX} y={payTop} width={cw * (1 - 0.15 * peeled)} height={barH(payH * peeled)} color={taxColor} opacity={clamp01(pPay * 6)} />
        <LitBar w={w} x={fedX} y={fedTop} width={cw * (1 - 0.15 * peeled)} height={barH(fedH * peeled)} color={mixHex(taxColor, p.deep, 0.12)} opacity={clamp01(pFed * 6)} />
        {/* family mark on the slab's top edge; roll call of the four dots on "married couple" */}
        <div data-safe="family-mark" style={{position: 'absolute', left: x1 + cw / 2, top: slabTop - w.px(14), transform: `translate(-50%, -100%) translateY(${(1 - markK) * -w.px(30)}px)`}}>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: w.px(10)}}>
            {[1, 1, 0.62, 0.62].map((d, i) => {
              const s = w.px(62) * d;
              const lift = -call(i) * w.px(26);
              return <div key={i} style={{width: s, height: s, borderRadius: '50%', transform: `translateY(${lift}px)`, background: `radial-gradient(circle at 32% 26%, ${mixHex(p.ink, '#ffffff', 0.45)} 0%, ${p.ink} 46%, ${mixHex(p.ink, p.deep, 0.55)} 100%)`, boxShadow: `0 ${w.px(6)}px ${w.px(14)}px ${mixHex(p.deep, 'transparent', 0.5)}`}} />;
            })}
          </div>
        </div>
        {/* rent and daycare stack */}
        <LitBar w={w} x={x2 + (1 - sRent) * W * 0.75} y={yb - rentH} width={cw} height={rentH} color={p.rent} />
        <div style={{position: 'absolute', left: x2 + (1 - sDay) * W * 0.75, top: stackTop, width: cw, height: dayH, overflow: 'hidden', borderRadius: w.px(14)}}>
          <LitBar w={w} x={0} y={0} width={cw} height={dayH} color={p.daycare} glow={bump(tLabor) * 0.8} />
          <div style={{position: 'absolute', left: 0, top: (sweep(tLabor) * 1.4 - 0.2) * dayH, width: cw, height: H * 0.1, background: `linear-gradient(180deg, transparent, ${mixHex(p.ink, '#ffffff', 0.5)}, transparent)`, opacity: 0.3 * (sweep(tLabor) > 0 && sweep(tLabor) < 1 ? 1 : 0)}} />
        </div>
        {/* the gap: dashed outline, then the green sliver */}
        <div style={{position: 'absolute', left: x2, width: cw, top: stackTop - gapH, height: gapH, boxSizing: 'border-box', border: `${w.px(3)}px dashed ${mixHex(p.ink2, p.deep, 0.35)}`, borderRadius: w.px(10), opacity: gapIn * (1 - peeled)}} />
        <LitBar w={w} x={x2} y={stackTop - gapH} width={cw} height={gapH} color={p.left} opacity={peeled} glow={leftV.k > 1 ? Math.min(1, leftV.k - 1) * 4 : 0} />
        {/* ruler: scale ticks, staggered up from the floor on "scaled to this year", re-set on "this year's rules" */}
        {[2000, 4000, 6000, 8000].map((v, i) => {
          const a = clamp01(tickIn(i));
          const y = yb - v * u;
          return (
            <div key={v} data-safe={`tick-${v}`} style={{position: 'absolute', left: x1 + cw + W * 0.012, top: y, transform: `translate(${(a - 1) * W * 0.03}px, calc(-50% + ${(1 - a) * H * 0.06}px))`, opacity: a, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: W * 0.006, ...w.ts.label, lineHeight: 1, color: p.ink2}}>
              <div style={{width: W * 0.02, height: w.px(3), background: mixHex(p.ink2, p.deep, 0.4), flex: 'none'}} />{usd(v)}
            </div>
          );
        })}
        {/* labels */}
        {label(peeled > 0.5 ? 'Take-home' : 'Income', usd(peeled > 0.5 ? TAKE : incomeRoll), x1, yb + H * 0.052, p.ink, bump(tCensus), 'left', Math.min(1, rise * 3) * (1 - exit))}
        {label('Rent', usd(roll(local, dc.rent_monthly, tRent + 0.15)), x2 + cw + W * 0.02, yb - rentH / 2, p.rentText, 0, 'left', clamp01((sRent - 0.975) / 0.02))}
        {label('Daycare', usd(roll(local, dc.daycare_monthly_2025, tDay + 0.15)), x2 + cw + W * 0.02, stackTop + dayH / 2, p.daycareText, bump(tLabor), 'left', clamp01((sDay - 0.975) / 0.02))}
        {label('Left', peeled > 0.5 ? '' : leftShow, x2 + cw + W * 0.02, stackTop - Math.max(gapH, 1) / 2, p.leftText, 0, 'left', gapIn * (1 - peeled * 0.25))}
        <div data-safe="tax-tag" style={{position: 'absolute', left: shelfX, top: tagY, opacity: Math.min(1, taxLanded * 3), ...w.ts.label, lineHeight: 1.1, color: p.taxText, whiteSpace: 'nowrap', transform: 'translateY(-50%)'}}>Tax <span style={{...w.ts.figure, fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.1}}>{usd(FED + PAY)}</span></div>
        {ghost(tNoTax, slotY[0], 'State tax: none')}
        {ghost(tNoIns, slotY[1], 'Health insurance:\nnone')}
      </div>
      {/* the accent: the sliver's number */}
      <div data-safe="hero-left" style={{position: 'absolute', left: W * 0.835, top: H * 0.245, transform: `translate(-50%, -50%) translateX(${-exit * W * 1.05}px) scale(${0.92 + 0.08 * Math.min(1.04, leftV.k)})`, opacity: spring(local, tPay + 0.35, 0.6) * (1 - exit)}}>
        <HeroNumber w={w} text={leftV.text} reserve="$316" fontSize={fs} tint="left" sweep={leftV.sweep} />
      </div>
      {/* the closing order */}
      {items.map((it, i) => (
        <div key={i} style={{position: 'absolute', left: W * 0.3, top: H * (0.19 + i * 0.061), width: W * 0.4, display: 'flex', alignItems: 'center', gap: W * 0.02, opacity: rankA(items[i]) * exit, ...w.ts.label, lineHeight: 1}}>
          <div style={{width: W * 0.04}}>{`#${i + 1}`}</div>
          <div style={{flex: 1, height: H * 0.032, borderRadius: w.px(10), background: mixHex(p.neutral, p.deep, 0.75)}} />
          <div style={{width: W * 0.02}}>?</div>
        </div>
      ))}
      <div data-safe="order" style={{position: 'absolute', inset: 0}}>
        <KLine w={w} left={W / 2} top={H * 0.925} at={tBudget - 0.4} text="An order, not a budget." size={w.ts.headline} color={p.ink} anchor="center" lines={['An order, not a budget.']} role="display" />
      </div>
      </div>
    </Backdrop>
  );
};
