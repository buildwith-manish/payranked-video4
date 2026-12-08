// income-needed (40.1 s): ten columns for the income at which rent plus daycare is half gross pay, worst to best (Washington to Houston).
// The first 14 s build the idea on Washington's column (rent slab and daycare slab slide on and stack to HALF of the column; the other half fills in),
// then every city is named in turn: a pointer slides to it, its column rises and its number rolls, a step line draws from the last column's top.
// Numbers: data/income_needed.json, checked against data/final_table.json (income_needed_50pct, rent, daycare). Beat list: docs/redesign/beats.md.
// Phrase times are measured (src/redesign/voice.ts).
// Text: shared system (src/redesign/typo.tsx): one Hero + Detail per spoken beat in a bottom band. A city's income is the Hero while spoken,
// then moves above its column. The last one (Houston) stays in the band until the shared scene exit.
import React from 'react';
import need from '../../../data/income_needed.json';
import table from '../../../data/final_table.json';
import {Backdrop} from '../pieces';
import {LitBar, usd, pushStyle} from '../rows';
import {makeWorld, mixHex, spring} from '../tokens';
import {smoothSpring} from '../countdown/choreo';
import {Detail, Hero, roleSizes, sceneExit} from '../typo';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = "Here's what you'd need to earn so rent plus daycare is half your paycheck, every city, worst to best: Washington $159,400. New York $114,400. Los Angeles $110,700. Phoenix $102,500. Chicago $95,800. Miami $94,800. Philadelphia $94,700. Atlanta $90,200. Dallas $86,800. Houston $80,000.";
const rows = need.rows;
const sorted = [...rows].sort((a, b) => b.value - a.value);
if (sorted.some((r, i) => r.id !== rows[i].id) || rows[0].label !== 'Washington' || rows[9].label !== 'Houston') throw new Error('income-needed: order is no longer worst to best, Washington to Houston');
for (const r of rows) {
  const t = table.find((x) => x.city === r.label);
  if (!t || Math.abs(t.income_needed_50pct - r.value) > 100) throw new Error(`income-needed: ${r.label} disagrees with final_table.json`);
  if (!L.includes(`${r.label} ${usd(r.value)}.`)) throw new Error(`income-needed: the spoken line no longer says ${r.label} ${usd(r.value)}`);
}
const dc = table.find((x) => x.city === 'Washington');
if (!dc) throw new Error('income-needed: no Washington row');
// rent plus daycare is HALF of the income needed (annual): the demo column is built from that
if (Math.abs(2 * 12 * (dc.rent_monthly + dc.daycare_monthly_2025) - rows[0].value) > 200) throw new Error('income-needed: Washington rent + daycare is no longer half of the income needed');
const MAX = rows[0].value;

export const IncomeNeeded: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  const pitch = W * 0.09;
  const bw = W * 0.055;
  const x0 = W / 2 - (pitch * 9 + bw) / 2;
  const base = H * 0.64;
  const u = (H * 0.34) / MAX;
  const ghostH = H * 0.03;
  const tTitle = spring(local, 0.2, 0.6);
  const tEarn = said('income-needed', 0, L, "you'd need to earn");
  const tRentDay = said('income-needed', 0, L, 'rent plus daycare');
  const tHalf = said('income-needed', 0, L, 'half your paycheck');
  const tEvery = said('income-needed', 0, L, 'every city');
  const tOrder = said('income-needed', 0, L, 'worst to best');
  const cue = rows.map((r) => said('income-needed', 0, L, `${r.label} ${usd(r.value)}`));
  const half = spring(local, tHalf, 0.6);
  const hou = spring(local, cue[9] + 0.6, 0.6);
  const xs = rows.map((_, i) => x0 + i * pitch);

  // the demo: Washington's column is rent + daycare (the lower half) plus the other half
  const H0 = MAX * u;
  const rentH = (H0 * 12 * dc.rent_monthly) / MAX;
  const dayH = (H0 * 12 * dc.daycare_monthly_2025) / MAX;
  const otherH = H0 - rentH - dayH;
  const sRent = spring(local, tRentDay, 0.9);
  const sDay = spring(local, tRentDay + 0.9, 0.9);
  const sOther = spring(local, tHalf, 1.0);
  const merge = spring(local, cue[0], 0.8); // the demo slabs become the neutral column
  const demoOut = spring(local, tOrder, 0.45);
  const exit = sceneExit(local, 40.1);
  // the band sits on the bottom safe edge
  const detailY = Math.min(H * 0.948, w.safe.top + w.safe.height - roleSizes(w).detail * 0.6);
  const heroY = detailY - H * 0.086;
  const intro = [
    {id: 'sum', at: tRentDay, end: tHalf, text: 'Rent + daycare', detail: 'Washington, monthly'},
    {id: 'half', at: tHalf, end: tEvery, text: 'Half your pay', detail: 'before tax'},
    {id: 'every', at: tEvery, end: cue[0], text: 'Every city', detail: 'worst to best'},
  ];
  const labelPx = (w.ts.label as {fontSize: number}).fontSize;

  // pointer: arrives at 'worst to best', then follows the active city
  let ptrX = xs[0] + bw / 2 - (1 - spring(local, tOrder, 0.9)) * W * 0.07;
  for (let i = 1; i < 10; i++) ptrX += spring(local, cue[i] - 0.15, 0.7) * (xs[i] - xs[i - 1]);
  const ptrA = spring(local, tOrder, 0.6);

  const tag = (key: string, name: string, value: string, x: number, y: number, col: string, a: number, side = 0) => (
    <div key={key} data-safe={`demo-${key}`} style={{position: 'absolute', left: x, top: y, transform: `translate(0, -50%) translateX(${(1 - a) * -W * 0.03 + side}px)`, opacity: a, whiteSpace: 'nowrap', ...w.ts.label, fontSize: labelPx * 1.3, lineHeight: 1.1, color: col}}>
      {name} <span style={{...w.ts.figure, fontSize: labelPx * 1.45}}>{value}</span>
    </div>
  );

  return (
    <Backdrop w={w}>
      <div style={{...pushStyle(w, local, [{at: tHalf, amount: 0.016}, {at: tOrder, amount: 0.016}]), opacity: exit}}>
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <div data-safe="title" style={{position: 'absolute', left: W / 2, top: H * 0.15, textAlign: 'center', whiteSpace: 'nowrap', transform: `translate(-50%, -50%) translateY(${(1 - tTitle) * 40 * k}px)`, ...w.ts.headline, lineHeight: 1.12, opacity: tTitle}}>Income where rent plus daycare<br />is half your gross pay</div>
      <div style={{position: 'absolute', inset: 0}}>
        <div style={{position: 'absolute', left: x0 - bw, width: pitch * 9 + bw * 3, top: base, height: w.px(3), background: mixHex(p.ink2, p.deep, 0.5)}} />
        {rows.map((r, i) => {
          const at = cue[i];
          const ghost = spring(local, 0.1 + i * 0.06, 0.5); // names and flat bars stand from the first second
          const wave = i === 0 ? 0 : (() => { const a = tEvery + i * 0.18; return spring(local, a, 0.4) * (1 - spring(local, a + 0.35, 0.5)); })();
          const grow = i === 0 ? 1 : spring(local, at, 1.0);
          const act = spring(local, at, 0.5) * (i === 9 ? 1 : 1 - spring(local, cue[i + 1] - 0.1, 0.5));
          const isH = i === 9;
          const past = i === 9 ? 0 : spring(local, cue[i + 1] - 0.1, 0.5);
          const dim = 1 - (0.3 * past + 0.15 * hou * (isH ? 0 : 1)); // bars step back, text stays fully sharp
          const h = i === 0 ? Math.max(ghostH * ghost, H0 * merge + ghostH * ghost * (1 - merge)) : Math.max(ghostH * ghost, r.value * u * grow);
          const yTop = base - h - wave * H * 0.02;
          const col = mixHex(p.neutral, p.ink, 0.55 * act);
          const nameX = Math.min(w.safe.left + w.safe.width - w.px(130), Math.max(w.safe.left + w.px(130), xs[i] + bw / 2));
          // the value arrives above its column only after it has left the band
          const showVal = i === 9 ? 0 : spring(local, cue[i + 1], 0.5);
          return (
            <React.Fragment key={r.id}>
              {i === 0 ? null : <LitBar w={w} x={xs[i]} y={yTop} width={bw} height={h} color={col} opacity={dim * (0.3 * ghost + 0.7 * Math.min(1, grow * 4))} glow={isH ? hou : act * 0.8} />}
              <div data-safe={`val-${r.id}`} style={{position: 'absolute', left: xs[i] + bw / 2, top: yTop - w.px(44) - (i % 2) * H * 0.065, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', ...w.ts.label, fontSize: labelPx * 1.15, lineHeight: 1.1, color: p.ink, opacity: showVal}}>{usd(r.value)}</div>
              <div data-safe={`city-${r.id}`} style={{position: 'absolute', left: nameX, top: base + (28 + (i % 2) * 64) * k * 2, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.label, fontSize: labelPx * 1.15, lineHeight: 1.1, color: mixHex(p.ink2, p.ink, Math.max(act, isH ? hou : 0)), opacity: ghost}}>{r.label}</div>
              {i > 0 ? (() => {
                const prevTop = base - rows[i - 1].value * u;
                const curTop = base - r.value * u;
                const hz = spring(local, at + 0.9, 0.6);
                const vt = spring(local, at + 1.3, 0.6);
                const x1 = xs[i - 1] + bw;
                const x2 = xs[i] - (pitch - bw) / 2; // drops in the gap left of the bar, clear of the value label centred above it
                return (
                  <>
                    {/* clearance of 8 px (drawing units) at both ends: the elbow used to start on the previous bar's edge
                        and finish on the current bar's centre line, so it read as a strike through both bars */}
                    <div style={{position: 'absolute', left: x1 + w.px(8), top: prevTop - w.px(1.5), width: Math.max(0, (x2 - x1) * hz - w.px(8)), height: w.px(3), background: mixHex(p.ink2, p.deep, 0.3)}} />
                    <div style={{position: 'absolute', left: x2 - w.px(1.5), top: prevTop, width: w.px(3), height: Math.max(0, (curTop - prevTop) * vt - w.px(8)), background: mixHex(p.ink2, p.deep, 0.3)}} />
                    <div style={{position: 'absolute', left: x2 - w.px(1.5), top: curTop - w.px(1.5), width: Math.max(0, (xs[i] - x2) * spring(local, at + 1.7, 0.4) - w.px(4)), height: w.px(3), background: mixHex(p.ink2, p.deep, 0.3)}} />
                  </>
                );
              })() : null}
            </React.Fragment>
          );
        })}
        {/* Washington: the demo column */}
        {(() => {
          const x = xs[0];
          const rentY = base - rentH * sRent;
          const dayTop = base - (rentH + dayH * sDay) * 1;
          const demoA = 1 - merge;
          const rentCol = mixHex(p.rent, p.neutral, merge);
          const dayCol = mixHex(p.daycare, p.neutral, merge);
          const col0 = mixHex(p.neutral, p.ink, 0.55 * spring(local, cue[0], 0.5) * (1 - spring(local, cue[1] - 0.1, 0.5)));
          return (
            <>
              <LitBar w={w} x={x} y={base - ghostH * spring(local, 0.1, 0.5) * (1 - sRent)} width={bw} height={ghostH * spring(local, 0.1, 0.5) * (1 - sRent)} color={p.neutral} opacity={0.3} />
              <LitBar w={w} x={x - (1 - sRent) * W * 0.12} y={rentY} width={bw} height={rentH * sRent} color={rentCol} opacity={1 - merge} />
              <LitBar w={w} x={x - (1 - sDay) * W * 0.12} y={dayTop} width={bw} height={dayH * sDay} color={dayCol} opacity={1 - merge} />
              <LitBar w={w} x={x} y={base - rentH - dayH - otherH * sOther} width={bw} height={otherH * sOther} color={mixHex(p.neutral, col0, merge)} opacity={1 - merge} glow={0.8 * spring(local, cue[0], 0.5) * (1 - spring(local, cue[1] - 0.1, 0.5))} />
              {/* once the three costs are one neutral column, draw it as ONE bar: stacking three rounded bars left two seams
                  at the hero column that every other city (a single LitBar) does not have */}
              <LitBar w={w} x={x} y={base - (rentH + dayH + otherH) * sOther} width={bw} height={(rentH + dayH + otherH) * sOther} color={mixHex(p.neutral, p.ink, 0.55 * spring(local, cue[0], 0.5) * (1 - spring(local, cue[1] - 0.1, 0.5)))} opacity={merge} glow={0.8 * merge * spring(local, cue[0], 0.5)} />
              <div style={{position: 'absolute', left: x - bw * 0.3, width: bw * 1.6, top: base - rentH - dayH - w.px(1.5), height: w.px(3), background: p.ink, opacity: half * demoA}} />
              {tag('rent', 'Rent', usd(dc.rent_monthly), x + bw + W * 0.015, base - rentH / 2, p.rentText, sRent * (1 - demoOut))}
              {tag('day', 'Daycare', usd(dc.daycare_monthly_2025), x + bw + W * 0.015, base - rentH - dayH / 2, p.daycareText, sDay * (1 - demoOut))}
            </>
          );
        })()}
        {/* pointer under the active city */}
        <div style={{position: 'absolute', left: ptrX - w.px(14), top: base + w.px(6), width: w.px(28), height: w.px(18), background: p.ink, clipPath: 'polygon(50% 0, 0 100%, 100% 100%)', opacity: ptrA}} />
      </div>
      {/* the disclaimer stays up for the rest of the scene */}
      <Detail w={w} local={local} at={tHalf} left={W / 2} top={H * 0.268} safe="assumption">Half is our assumption, not a rule.</Detail>
      {intro.map((b) => {
        const out = smoothSpring(local, b.end - 0.05, 0.18);
        if (local < b.at - 0.1 || out >= 0.999) return null;
        return (
          <React.Fragment key={b.id}>
            <Hero w={w} local={local} at={b.at} out={out} text={b.text} lines={[b.text]} maxWidth={w.safe.width} left={W / 2} top={heroY} safe={`hero-${b.id}`} />
            <Detail w={w} local={local} at={b.id === 'every' ? tOrder : b.at + 0.25} out={out} left={W / 2} top={detailY} safe={`detail-${b.id}`}>{b.detail}</Detail>
          </React.Fragment>
        );
      })}
      {rows.map((r, i) => {
        const out = i === 9 ? 0 : smoothSpring(local, cue[i + 1] - 0.05, 0.18);
        if (local < cue[i] - 0.1 || out >= 0.999) return null;
        return (
          <React.Fragment key={r.id}>
            <Hero w={w} local={local} at={cue[i]} out={out} value={r.value} prefix="$" step={100} dur={0.35} left={W / 2} top={heroY} safe={`hero-${r.id}`} />
            <Detail w={w} local={local} at={cue[i] + 0.25} out={out} left={W / 2} top={detailY} safe={`detail-${r.id}`}>a year, before tax</Detail>
          </React.Fragment>
        );
      })}
      </div>
    </Backdrop>
  );
};
