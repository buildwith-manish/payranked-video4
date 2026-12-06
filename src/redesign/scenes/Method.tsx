// method (21.5 s): how the numbers were made, as a motion piece on one worked family (Washington, DC; data/final_table.json).
// Income rises as a slab (family mark on its top edge), rent and daycare slabs slide on and stack, the tax layer peels off the income slab in two
// pieces (violet-grey) and what is left is the green sliver (the accent). The closing "order, not a budget" re-sorts ten money-left bars.
// Beat list: docs/redesign/beats.md. Phrase times are ESTIMATED (src/redesign/voice.ts). Springs only; text is short captions.
import React from 'react';
import {buildRollSegments, rollValueAt} from 'ios-motion-kit';
import table from '../../../data/final_table.json';
import {Backdrop, FamilyMark, HeroNumber, fitFontSize, rollingText} from '../pieces';
import {Chrome, LitBar, RankRows, usd, type RankItem} from '../rows';
import {makeWorld, mixHex, spring} from '../tokens';
import {said} from '../voice';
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

export const Method: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tInc = said('method', 0, L7, 'Income:');
  const tKid = said('method', 0, L7, 'a kid under 6');
  const tCensus = said('method', 0, L7, 'Census data');
  const tRent = said('method', 0, L7, 'Rent:');
  const tDay = said('method', 0, L7, 'Daycare:');
  const tCenter = said('method', 0, L7, 'center care');
  const tLabor = said('method', 0, L7, 'Labor Department');
  const tInfl = said('method', 0, L7, 'adjusted for inflation');
  const tEvery = said('method', 1, L8, 'Every money-left');
  const tFed = said('method', 1, L8, 'federal income');
  const tPay = said('method', 1, L8, 'and payroll');
  const tTicks = said('method', 0, L7, 'scaled to this year');
  const tNoTax = said('method', 1, L8, 'No state tax');
  const tNoIns = said('method', 1, L8, 'no health insurance');
  const tOrder = said('method', 1, L8, 'This is an order');
  const tBudget = said('method', 1, L8, 'not a budget');

  const u = (H * 0.5) / GROSS;
  const yb = H * 0.8;
  const cw = W * 0.15;
  const x1 = W * 0.34 - cw / 2; // income column
  const x2 = W * 0.6 - cw / 2; // rent + daycare column
  const rise = spring(local, tInc + 0.05, 1.2);
  const sRent = spring(local, tRent, 0.9);
  const sDay = spring(local, tDay, 0.9);
  const bump = (at: number): number => { const k = spring(local, at, 0.45); return k * (1 - spring(local, at + 0.5, 0.5)); };
  const taxCol = spring(local, tEvery, 0.8);
  const pFed = spring(local, tFed, 1.0);
  const pPay = spring(local, tPay, 1.0);
  const gapIn = spring(local, tCenter, 0.9);
  const peeled = Math.min(pFed, pPay);
  const push = spring(local, tInfl, 1.5);
  const exit = spring(local, tOrder, 1.1);

  // geometry (px, y grows downwards)
  const takeTop = yb - TAKE * u * rise; // top of the take-home part of the income slab
  const incTop = yb - GROSS * u * rise;
  const rentH = dc.rent_monthly * u;
  const dayH = dc.daycare_monthly_2025 * u;
  const stackTop = yb - (dc.rent_monthly + dc.daycare_monthly_2025) * u;
  const taxColor = mixHex(p.neutral, p.tax, taxCol);
  const fedH = FED * u * rise;
  const payH = PAY * u * rise;
  // the payroll layer sits on top of the take-home part, the federal layer on top of that
  const payY = takeTop - payH;
  const fedY = payY - fedH;
  const flyX = (k: number, dx: number): number => k * dx;
  const gapTop = yb - GROSS * u + (FED + PAY) * u * peeled; // income top as the tax layers leave
  const gapH = Math.max(0, stackTop - gapTop) * gapIn;
  const leftV = rollingText(local, {from: BEFORE_TAX_LEFT, to: LEFT, start: tPay + 0.4, duration: 0.9, prefix: '$'});
  const leftShow = peeled > 0.5 ? leftV.text : usd(roll(local, BEFORE_TAX_LEFT, tCenter + 0.1));
  const fs = fitFontSize(w, '$316', 0.13);
  const label = (name: string, value: string, x: number, y: number, col: string, lit = 0, align: 'left' | 'right' = 'left', a = 1) => (
    <div key={name} data-safe={`lab-${name}`} style={{position: 'absolute', top: y, [align === 'left' ? 'left' : 'right']: align === 'left' ? x : W - x, transform: 'translateY(-50%)', whiteSpace: 'nowrap', textAlign: align, opacity: a, ...w.ts.label, lineHeight: 1.1, color: mixHex(col, p.ink, lit)}}>
      {name} <span style={{...w.ts.figure, fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.1}}>{value}</span>
    </div>
  );
  const chip = (text: string, at: number, y: number) => {
    const a = spring(local, at, 0.6);
    return <div key={text} data-safe={`chip-${text}`} style={{position: 'absolute', left: W * 0.7, top: y, transform: `translate(0, -50%) translateY(${(1 - a) * 50 * (H / 2160)}px)`, whiteSpace: 'nowrap', opacity: a, ...w.ts.label, lineHeight: 1.1, color: p.ink2}}>{text}</div>;
  };
  const stageStyle: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: `${W * 0.45}px ${H * 0.55}px`, transform: `translateX(${-exit * W * 1.05}px) scale(${1 + 0.07 * push})`};
  const rankA = (it: RankItem): number => spring(local, tOrder + 0.2 + (it.rankA - 1) * 0.05, 0.6);
  const sort = spring(local, tOrder + 0.45, 0.75);
  const incomeRoll = roll(local, GROSS, tInc + 0.3, 1.3);
  const capIn = spring(local, 0.3, 0.6);
  const ord = spring(local, tBudget, 0.6);
  return (
    <Backdrop w={w}>
      <Chrome w={w} local={local} />
      <div data-safe="cap-a" style={{position: 'absolute', left: W / 2, top: H * 0.125, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', ...w.ts.headline, lineHeight: 1.1, opacity: capIn * (1 - exit)}}>One month, Washington, DC</div>
      <div data-safe="cap-b" style={{position: 'absolute', left: W / 2, top: H * 0.125, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', ...w.ts.headline, lineHeight: 1.1, opacity: exit}}>Money left after tax, least first</div>
      <div style={stageStyle}>
        {/* floor shadow */}
        <div style={{position: 'absolute', left: W * 0.16, width: W * 0.5, top: yb, height: H * 0.02, background: `radial-gradient(ellipse at 50% 0%, ${w.p.deep}, transparent 70%)`, opacity: 0.6}} />
        {/* income slab: take-home part, then the two tax layers on top */}
        <LitBar w={w} x={x1} y={takeTop} width={cw} height={Math.max(w.px(8), TAKE * u * rise)} color={p.neutral} glow={bump(tCensus)} />
        <LitBar w={w} x={x1 - flyX(pPay, W * 0.19)} y={payY - pPay * H * 0.06} width={cw} height={Math.max(0, payH)} color={taxColor} opacity={1 - 0.15 * pPay} />
        <LitBar w={w} x={x1 - flyX(pFed, W * 0.19)} y={fedY - pFed * H * 0.11} width={cw} height={Math.max(0, fedH)} color={taxColor} opacity={1 - 0.15 * pFed} />
        <div data-safe="family-mark" style={{position: 'absolute', left: x1 + cw / 2, top: incTop - w.px(60), transform: `translate(-50%, ${(1 - spring(local, tKid, 0.5)) * w.px(20)}px)`}}>
          <FamilyMark w={w} t={local} at={tKid} size={w.px(34)} />
        </div>
        {/* rent and daycare stack */}
        <LitBar w={w} x={x2 + (1 - sRent) * W * 0.75} y={yb - rentH} width={cw} height={rentH} color={p.rent} />
        <LitBar w={w} x={x2 + (1 - sDay) * W * 0.75} y={stackTop} width={cw} height={dayH} color={p.daycare} glow={bump(tLabor)} />
        {/* the gap: dashed outline, then the green sliver */}
        <div style={{position: 'absolute', left: x2, width: cw, top: stackTop - gapH, height: gapH, boxSizing: 'border-box', border: `${w.px(3)}px dashed ${mixHex(p.ink2, p.deep, 0.35)}`, borderRadius: w.px(10), opacity: gapIn * (1 - peeled)}} />
        <LitBar w={w} x={x2} y={stackTop - gapH} width={cw} height={gapH} color={p.left} opacity={peeled} glow={leftV.k > 1 ? Math.min(1, leftV.k - 1) * 4 : 0} />
        {/* ruler: scale ticks, staggered in from the floor (beat at 'scaled to this year') */}
        {[2000, 4000, 6000, 8000].map((v, i) => {
          const a = spring(local, tTicks + i * 0.4, 0.6);
          const y = yb - v * u;
          return (
            <div key={v} data-safe={`tick-${v}`} style={{position: 'absolute', left: x1 + cw + W * 0.012, top: y, transform: `translate(${(a - 1) * W * 0.03}px, -50%)`, opacity: a, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: W * 0.006, ...w.ts.label, lineHeight: 1, color: p.ink2}}>
              <div style={{width: W * 0.02, height: w.px(3), background: mixHex(p.ink2, p.deep, 0.4), flex: 'none'}} />{usd(v)}
            </div>
          );
        })}
        {/* labels */}
        {label('Income', usd(incomeRoll), x1 - W * 0.015, (incTop + yb) / 2, p.ink, bump(tCensus), 'right', Math.min(1, rise * 3))}
        {label('Rent', usd(roll(local, dc.rent_monthly, tRent + 0.15)), x2 + cw + W * 0.02, yb - rentH / 2, p.rentText, 0, 'left', sRent)}
        {label('Daycare', usd(roll(local, dc.daycare_monthly_2025, tDay + 0.15)), x2 + cw + W * 0.02, stackTop + dayH / 2, p.daycareText, bump(tLabor), 'left', sDay)}
        {label('Left', peeled > 0.5 ? '' : leftShow, x2 + cw + W * 0.02, stackTop - Math.max(gapH, 1) / 2, p.leftText, 0, 'left', gapIn)}
        <div data-safe="tax-tag" style={{position: 'absolute', left: x1 - W * 0.19, top: H * 0.285, opacity: Math.min(1, pFed * 3), ...w.ts.label, lineHeight: 1.1, color: p.taxText, whiteSpace: 'nowrap', transform: 'translate(0, -50%)'}}>Tax <span style={{...w.ts.figure, fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.1}}>{usd(FED + PAY)}</span></div>
        {chip('State tax: none', tNoTax, H * 0.62)}
        {chip('Health insurance: none', tNoIns, H * 0.7)}
      </div>
      {/* the accent: the sliver's number */}
      <div data-safe="hero-left" style={{position: 'absolute', left: W * 0.835, top: H * 0.3, transform: `translate(-50%, -50%) translateX(${-exit * W * 1.05}px) scale(${0.92 + 0.08 * Math.min(1.04, leftV.k)})`, opacity: spring(local, tPay + 0.3, 0.6) * (1 - exit)}}>
        <HeroNumber w={w} text={leftV.text} reserve="$316" fontSize={fs} tint="left" sweep={leftV.sweep} />
      </div>
      {/* the closing order */}
      <RankRows w={w} items={items} colA={p.left} colB={p.left} maxA={Math.max(...items.map((i) => i.valA))} maxB={Math.max(...items.map((i) => i.valB))}
        appear={(it) => rankA(it) * exit} morph={() => sort} hi={(it) => (it.label === 'Washington' ? 1 : 0)} focus={0.0} top={H * 0.19} pitch={H * 0.061} />
      <div data-safe="order" style={{position: 'absolute', left: W / 2, top: H * 0.905, transform: `translate(-50%, -50%) translateY(${(1 - ord) * w.px(30)}px)`, whiteSpace: 'nowrap', ...w.ts.headline, lineHeight: 1.1, opacity: ord}}>An order, not a budget.</div>
    </Backdrop>
  );
};
