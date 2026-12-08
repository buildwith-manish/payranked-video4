// toddler (17.3 s): two stacked columns (Washington, New York), each a month: rent, daycare, money left. Swap the infant for a toddler and the daycare
// slab gets smaller while the green sliver grows by the same amount (the column's top stays put). Numbers: data/toddler_daycare.json, toddler_money_left.json.
// Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import table from '../../../data/final_table.json';
import dayT from '../../../data/toddler_daycare.json';
import leftT from '../../../data/toddler_money_left.json';
import change from '../../../data/toddler_change.json';
import {Backdrop, HeroNumber, fitFontSize} from '../pieces';
import {Chrome, LitBar, Say, driftStyle, lerp, usd} from '../rows';
import {makeWorld, mixHex, settle, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L0 = "Everything so far assumes an infant and a four-year-old. What if it's a toddler instead of an infant?";
const L1 = 'Washington jumps from $316 left to $516. New York: $875 to $990. Every single city gets some relief.';

const col = (city: string, id: string) => {
  const r = table.find((x) => x.city === city);
  const d = dayT.rows.find((x) => x.id === id);
  const m = leftT.rows.find((x) => x.id === id);
  if (!r || !d || !m) throw new Error(`toddler: missing data for ${city}`);
  if (Math.round(r.rent_monthly + d.value + m.value) !== Math.round(r.takehome_monthly)) throw new Error(`toddler: ${city} rent + daycare + left does not add up to take-home`);
  return {city, rent: r.rent_monthly, dayA: d.infant, dayB: d.value, leftA: m.infant, leftB: m.value, total: r.takehome_monthly};
};
const cols = [col('Washington', 'washington'), col('New York', 'new-york')];
const allUp = change.moneyLeftChart.items.length === 10 && change.moneyLeftChart.items.every((i) => i.to > i.from);
if (!allUp) throw new Error('toddler: data no longer says every city gets some relief');
const TOP = Math.max(...cols.map((c) => c.total));

export const Toddler: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  const tInfant = said('toddler', 0, L0, 'assumes an infant');
  const tFour = said('toddler', 0, L0, 'four-year-old');
  const tTod = said('toddler', 0, L0, 'What if it');
  const tDc = said('toddler', 1, L1, 'Washington jumps');
  const tNy = said('toddler', 1, L1, 'New York:');
  const tAll = said('toddler', 1, L1, 'Every single city');
  const u = (H * 0.38) / TOP;
  const yb = H * 0.755;
  const cw = W * 0.15;
  const xs = [W * 0.34, W * 0.66];
  const grow = spring(local, 0.3, 0.9);
  // Washington's swap starts on "instead of an infant" and lands on "Washington jumps"; New York's starts on its own name
  const at = [said('toddler', 1, L1, '$516') - 0.2, said('toddler', 1, L1, '$990') - 0.2]; // each number changes as it is spoken
  const tBrA = at[0] + 0.7;
  const tPulse = 8.7;
  const tBrB = at[1] + 0.7;
  const push = spring(local, 6.6, 1.5) * (1 - spring(local, 8.5, 1.5));
  const fs = fitFontSize(w, '$1,000', 0.12);
  // leave before the next scene dissolves in (17.3 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (16.8 - local) / 0.15));
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '50% 60%', transform: `scale(${1 + 0.045 * push})`}}>
      <div style={driftStyle(w, local)}>
        {cols.map((c, i) => {
          const s = spring(local, at[i], 1.0);
          const day = lerp(c.dayA, c.dayB, s);
          const lf = lerp(c.leftA, c.leftB, s);
          const x = xs[i] - cw / 2;
          const bLeft = yb;
          const bDay = yb - lf * u;
          const bRent = bDay - day * u;
          return (
            <React.Fragment key={c.city}>
              <LitBar w={w} x={x} y={bLeft - Math.max(lf * u * grow, w.px(8))} width={cw} height={Math.max(lf * u * grow, w.px(8))} color={p.left} glow={s * (1 - s) * 4} />
              <LitBar w={w} x={x} y={bDay - day * u * grow} width={cw} height={day * u * grow} color={p.daycare} />
              <LitBar w={w} x={x} y={bRent - c.rent * u * grow} width={cw} height={c.rent * u * grow} color={p.rent} />
            </React.Fragment>
          );
        })}
      </div>
      {cols.map((c, i) => {
        const s = spring(local, at[i], 1.0);
        const v = lerp(c.leftA, c.leftB, s);
        const land = settle(local, at[i] + 1.0);
        const topY = yb - c.total * u;
        return (
          <React.Fragment key={c.city}>
            <div data-safe={`hero-${i}`} style={{position: 'absolute', left: xs[i], top: topY - H * 0.075, transform: `translate(-50%, -50%) scale(${0.94 + 0.06 * Math.min(1.04, land.k)})`, opacity: grow}}>
              <HeroNumber w={w} text={usd(v)} reserve="$1,000" fontSize={fs} tint="left" sweep={land.sweep} />
            </div>
            <div data-safe={`name-${i}`} style={{position: 'absolute', left: xs[i], top: yb + H * 0.03, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.label, fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.6, lineHeight: 1.1, color: p.ink, opacity: grow}}>{c.city}</div>
            <div data-safe={`tag-${i}`} style={{position: 'absolute', left: xs[i], top: yb + H * 0.085, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.label, fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.25, lineHeight: 1.1, color: p.ink2, opacity: grow}}>{local < tTod ? 'Infant + 4-year-old' : 'Toddler + 4-year-old'}</div>
          </React.Fragment>
        );
      })}
      {/* what the swap was worth, per column: a rule grows out of the green sliver and the amount rides at its end */}
      {cols.map((c, i) => {
        const atB = i === 0 ? tBrA : tBrB;
        const gain = c.leftB - c.leftA;
        const a = spring(local, atB, 0.7);
        const side = i === 0 ? -1 : 1;
        const x0 = xs[i] + side * (cw / 2 + w.px(6));
        const yR = yb - c.leftA * u - (gain * u) / 2;
        return (
          <React.Fragment key={`br-${c.city}`}>
            <div style={{position: 'absolute', left: side < 0 ? x0 - cw * 0.22 * a : x0, top: yR, width: cw * 0.22 * a, height: w.px(4), borderRadius: w.px(2), background: mixHex(p.leftText, p.ink, 0.25), opacity: a}} />
            <div data-safe={`br-lab-${i}`} style={{position: 'absolute', left: side < 0 ? x0 - cw * 0.22 * a - w.px(14) : x0 + cw * 0.22 * a + w.px(14), top: yR, transform: `translate(${side < 0 ? '-100%' : '0'}, -50%)`, whiteSpace: 'nowrap', ...w.ts.label, fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.4, lineHeight: 1.1, color: p.leftText, opacity: a}}>{`+${usd(gain)} a month`}</div>
          </React.Fragment>
        );
      })}
      </div>
      <Chrome w={w} local={local} title="Infant or toddler: money left a month" />
      <div style={{position: 'absolute', left: 0, width: W, top: H * 0.185, display: 'flex', justifyContent: 'center', gap: W * 0.03, ...w.ts.label, fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.2, lineHeight: 1}}>
        <span style={{color: p.rentText}}>■ Rent</span><span style={{color: p.daycareText}}>■ Daycare</span><span style={{color: p.leftText}}>■ Money left</span>
      </div>
      <Say w={w} top={H * 0.925} at={tAll} color={p.ink}>All 10 cities: more money left ▲</Say>
      </div>
    </Backdrop>
  );
};
