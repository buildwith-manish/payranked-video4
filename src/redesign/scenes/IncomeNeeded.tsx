// income-needed (40.1 s): ten columns rise to the income at which rent plus daycare is half gross pay, as each city is named, worst to best (Washington to Houston).
// Numbers: data/income_needed.json, checked against data/final_table.json income_needed_50pct. The 50% line is an assumption and is said on screen. Phrase times are ESTIMATED.
import React from 'react';
import need from '../../../data/income_needed.json';
import table from '../../../data/final_table.json';
import {Backdrop} from '../pieces';
import {LitBar, driftStyle, usd} from '../rows';
import {buildRollSegments, rollValueAt} from 'ios-motion-kit';
import {makeWorld, mixHex, settle, spring} from '../tokens';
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
const MAX = rows[0].value;

export const IncomeNeeded: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  const pitch = W * 0.09;
  const bw = W * 0.055;
  const x0 = W / 2 - (pitch * 9 + bw) / 2;
  const base = H * 0.72;
  const u = (H * 0.4) / MAX;
  const ghostH = H * 0.03;
  const tTitle = spring(local, 0.2, 0.6);
  const tHalf = said('income-needed', 0, L, 'half your paycheck');
  const half = spring(local, tHalf, 0.6);
  const tHou = said('income-needed', 0, L, 'Houston $80,000');
  const hou = spring(local, tHou, 0.6);
  return (
    <Backdrop w={w}>
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <div data-safe="title" style={{position: 'absolute', left: W / 2, top: H * 0.15, textAlign: 'center', whiteSpace: 'nowrap', transform: `translate(-50%, -50%) translateY(${(1 - tTitle) * 40 * k}px)`, ...w.ts.headline, lineHeight: 1.12, opacity: tTitle}}>Income where rent plus daycare<br />is half your gross pay</div>
      <div style={driftStyle(w, local)}>
        <div style={{position: 'absolute', left: x0 - bw, width: pitch * 9 + bw * 3, top: base, height: w.px(3), background: mixHex(p.ink2, p.deep, 0.5)}} />
        {rows.map((r, i) => {
          const at = said('income-needed', 0, L, `${r.label} ${usd(r.value)}`);
          const grow = spring(local, at, 1.0);
          const isH = r.label === 'Houston';
          const dim = 1 - 0.55 * hou * (isH ? 0 : 1);
          const ghost = spring(local, 0.8 + i * 0.12, 0.6);
          const txDim = 1 - 0.2 * hou * (isH ? 0 : 1);
          const v = rollValueAt(local, buildRollSegments({from: 0, to: r.value, start: at, duration: 0.65}));
          const land = settle(local, at + 0.65);
          const x = x0 + i * pitch;
          const h = Math.max(ghostH * ghost, r.value * u * grow);
          const col = isH ? p.ink : p.neutral;
          const nameX = Math.min(w.safe.left + w.safe.width - w.px(130), Math.max(w.safe.left + w.px(130), x + bw / 2));
          return (
            <React.Fragment key={r.id}>
              <LitBar w={w} x={x} y={base - h} width={bw} height={h} color={col} opacity={dim * (0.3 * ghost + 0.7 * Math.min(1, grow * 4))} glow={isH ? hou : 0} />
              <div data-safe={`val-${r.id}`} style={{position: 'absolute', left: x + bw / 2, top: base - h - w.px(44) * (1 + 0.04 * Math.max(0, land.k - 1)) - (i % 2) * H * 0.045, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.ink, opacity: Math.min(1, grow * 3) * txDim}}>{usd(v)}</div>
              <div data-safe={`city-${r.id}`} style={{position: 'absolute', left: nameX, top: base + (28 + (i % 2) * 64) * k * 2, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: isH ? p.ink : p.ink2, opacity: ghost}}>{r.label}</div>
            </React.Fragment>
          );
        })}
      </div>
      <div data-safe="assumption" style={{position: 'absolute', left: W / 2, top: H * 0.91, transform: `translate(-50%, -50%) translateY(${(1 - half) * w.px(24)}px)`, whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.ink2, opacity: half}}>Half is our assumption, not a rule.</div>
    </Backdrop>
  );
};
