// end (5 s, no narration, shared text system: the final line is the Hero, shared scene exit): pull back from the month's slabs to the family mark and the green sliver. Final line: "Check what's left, not just the price."
// Numbers: data/final_table.json, Washington (rent, daycare, money left after tax); the slabs are in the proportion of the month.
import React from 'react';
import table from '../../../data/final_table.json';
import {Backdrop, FamilyMark} from '../pieces';
import {LitBar, breathe} from '../rows';
import {lerp} from '../rows';
import {makeWorld, rgba, settle, spring} from '../tokens';
import {Detail, Hero, sceneExit} from '../typo';
import type {RedesignScene} from '../scene';

const dc = table.find((r) => r.city === 'Washington');
if (!dc) throw new Error('end: Washington is missing from final_table.json');

export const End: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const pull = spring(local, 0.1, 1.6);
  const total = dc.rent_monthly + dc.daycare_monthly_2025 + dc.money_left_after_tax;
  const scale = lerp(1.28, 1, pull);
  const rowW = W * 0.6 * scale;
  const cx = W / 2;
  const y = H * 0.5;
  const barH = H * 0.13 * scale;
  const wr = (dc.rent_monthly / total) * rowW;
  const wd = (dc.daycare_monthly_2025 / total) * rowW;
  const ws = Math.max(w.px(14), (dc.money_left_after_tax / total) * rowW);
  const x0 = cx - (wr + wd + ws + w.px(20) * 2) / 2;
  const land = settle(local, 1.4);
  const exit = sceneExit(local, 5);
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={{position: 'absolute', left: cx, top: H * 0.2, transform: 'translateX(-50%)'}}><FamilyMark w={w} t={local} at={0.2} size={w.px(90)} /></div>
      <div style={breathe(w, local, 1.55, 0.022, 3.2)}>
        <LitBar w={w} x={x0} y={y} width={wr} height={barH} color={p.rent} opacity={spring(local, 0.3, 0.7)} />
        <LitBar w={w} x={x0 + wr + w.px(20)} y={y} width={wd} height={barH} color={p.daycare} opacity={spring(local, 0.45, 0.7)} />
        <LitBar w={w} x={x0 + wr + wd + w.px(40)} y={y} width={ws} height={barH} color={p.left} glow={Math.max(0, Math.min(1, land.k))} opacity={spring(local, 0.9, 0.7)} />
      </div>
      <Hero w={w} local={local} at={1.6} text="Check what’s left" left={cx} top={H * 0.74} maxWidth={w.safe.width} lines={['Check what’s left']} color={p.leftText} safe="end-line" />
      <Detail w={w} local={local} at={1.9} left={cx} top={H * 0.74 + H * 0.075} safe="end-detail">not just the price</Detail>
      </div>
    </Backdrop>
  );
};
