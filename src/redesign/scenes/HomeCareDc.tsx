// home-care-dc (9.5 s): ten green columns, money left with home care, shortest first. Washington's grows from $316 to $895 and is still the shortest.
// Phrase times are ESTIMATED (src/redesign/voice.ts). Numbers: data/final_table.json.
import React from 'react';
import table from '../../../data/final_table.json';
import {Backdrop, HeroNumber, fitFontSize} from '../pieces';
import {Chrome, LitBar, Say, driftStyle, lerp, usd} from '../rows';
import {buildRollSegments, rollValueAt} from 'ios-motion-kit';
import {makeWorld, mixHex, rgba, settle, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = "And it doesn't fix Washington. Still only $895 left a month — better than $316, but still dead last.";
const rows = [...table].sort((a, b) => a.money_left_home_care_after_tax - b.money_left_home_care_after_tax);
if (rows[0].city !== 'Washington' || Math.round(rows[0].money_left_home_care_after_tax) !== 895) throw new Error('home-care-dc: Washington is no longer last with $895');
const MAX = Math.max(...rows.map((r) => r.money_left_home_care_after_tax));

export const HomeCareDc: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  const tStill = said('home-care-dc', 0, L, 'Still only');
  const tBetter = said('home-care-dc', 0, L, 'better than $316');
  const tLast = said('home-care-dc', 0, L, 'still dead last');
  const dc = rows[0];
  const pitch = W * 0.085;
  const bw = W * 0.06;
  const x0 = W / 2 - (pitch * 9 + bw) / 2;
  const yb = H * 0.74;
  const u = (H * 0.3) / MAX;
  const grow = spring(local, tStill - 0.4, 0.9);
  const v = rollValueAt(local, buildRollSegments({from: dc.money_left_after_tax, to: dc.money_left_home_care_after_tax, start: tStill, duration: 0.9}));
  const land = settle(local, tStill + 0.9);
  const hero = `$${Math.round(v).toLocaleString('en-US')}`;
  const fs = fitFontSize(w, '$895', 0.17);
  const last = spring(local, tLast, 0.6);
  const was = spring(local, tBetter, 0.6);
  return (
    <Backdrop w={w}>
      <div style={driftStyle(w, local)}>
        <div style={{position: 'absolute', left: x0 - bw, width: pitch * 9 + bw * 3, top: yb, height: w.px(3), background: rgba(p.ink2, 0.5)}} />
        {rows.map((r, i) => {
          const a = spring(local, 0.3 + i * 0.07, 0.6);
          const isDc = i === 0;
          const hVal = isDc ? lerp(r.money_left_after_tax, r.money_left_home_care_after_tax, spring(local, tStill, 0.9)) : r.money_left_home_care_after_tax;
          const x = x0 + i * pitch;
          return (
            <React.Fragment key={r.city}>
              <LitBar w={w} x={x} y={yb - hVal * u * a} width={bw} height={Math.max(hVal * u * a, w.px(8))} color={isDc ? p.left : mixHex(p.left, p.neutral, 0.62)} opacity={a * (isDc ? 1 : 0.8)} glow={isDc ? land.k : 0} />
              <div data-safe={`city-${i}`} style={{position: 'absolute', left: Math.min(w.safe.left + w.safe.width - w.px(130), Math.max(w.safe.left + w.px(130), x + bw / 2)), top: yb + (18 + (i % 2) * 64) * k * 2, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: isDc ? p.ink : p.ink2, opacity: a}}>{r.city}</div>
            </React.Fragment>
          );
        })}
        <div style={{position: 'absolute', left: x0 - w.px(10), width: bw + w.px(20), top: yb - dc.money_left_after_tax * u, height: 0, borderTop: `${w.px(4)}px dashed ${rgba(p.ink, 0.8)}`, opacity: was}} />
        <div data-safe="was" style={{position: 'absolute', left: x0 + bw / 2, top: yb - dc.money_left_home_care_after_tax * u - H * 0.05, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: p.ink2, opacity: was}}>{`was ${usd(dc.money_left_after_tax)}`}</div>
      </div>
      <Chrome w={w} local={local} title="Money left with home care, least first" />
      <div data-safe="hero-left" style={{position: 'absolute', left: W / 2, top: H * 0.28, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * Math.min(1.04, land.k)})`, opacity: spring(local, tStill - 0.2, 0.6)}}>
        <HeroNumber w={w} text={hero} reserve="$895" fontSize={fs} tint="left" sweep={land.sweep} />
      </div>
      <Say w={w} top={H * 0.425} at={tLast} color={p.ink}>{`${dc.city}: still last of 10`}</Say>
    </Backdrop>
  );
};
