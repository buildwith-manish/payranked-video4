// countdown-intro (13.3 s): the ten rows rise as a stack and the camera looks down it; the questions are typographic. The family mark opens Act 3.
// Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import table from '../../../data/final_table.json';
import {Backdrop, FamilyMark, rollingText} from '../pieces';
import {CountdownStage, ROWS} from '../act3';
import {makeWorld, mixHex, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L1 = 'Which city leaves the least? You already know. Which leaves the most?';
const L2 = "Miami is the one city where daycare costs less than rent. Two cities on this list are about to flip everything you'd expect. Keep watching.";

export const CountdownIntro: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  const beats: Array<{at: number; node: React.ReactNode}> = [
    {at: said('countdown-intro', 0, L1, 'Which city leaves the least'), node: 'Which city leaves the least?'},
    {at: said('countdown-intro', 0, L1, 'Which leaves the most'), node: 'Which leaves the most?'},
    {at: said('countdown-intro', 1, L2, 'Miami is the one city'), node: <><span style={{color: p.ink}}>Miami</span> breaks the rule</>},
    {at: said('countdown-intro', 1, L2, 'Two cities on this list'), node: 'Two more flip everything you’d expect'},
    {at: said('countdown-intro', 1, L2, 'Keep watching'), node: 'Keep watching'},
  ];
  const idx = beats.reduce((a, b, j) => (local >= b.at - 0.1 ? j : a), -1);
  const cur = idx >= 0 ? beats[idx] : null;
  const kk = cur ? spring(local, cur.at, 0.6) : 0;
  // the Miami sentence is four seconds long, so the row it names lifts twice inside it: an object moving, not a held frame
  const mi = Math.max(0, ROWS.findIndex((r) => r.city === 'Miami'));
  // the Miami sentence names a number the video already has, so it rolls in under the caption, with a rule under it
  const mt = [...table].find((r) => r.city === 'Miami');
  const pct = mt ? Math.round(mt.daycare_pct_of_rent_2025) : 0;
  const pctRoll = rollingText(local, {from: 0, to: pct, start: 5.9, duration: 0.75});
  const pctIn = spring(local, 5.85, 0.6) * (1 - spring(local, 8.4, 0.5));
  const rule = spring(local, 7.2, 0.9) * (1 - spring(local, 8.4, 0.5));
  const liftK = Math.max(0, ...[5.9, 7.3].map((bt) => {
    const dt = local - bt;
    return 0.5 * spring(dt, 0.3) * (1 - spring(dt - 0.8, 0.55));
  }));
  return (
    <Backdrop w={w}>
      <CountdownStage w={w} t={t} lift={{row: mi, k: liftK}} />
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <div style={{position: 'absolute', right: w.safe.right, top: w.safe.top}}><FamilyMark w={w} t={local} at={0.2} size={w.px(26)} /></div>
      {pctIn > 0.01 ? (
        <div data-safe="miami-pct" style={{position: 'absolute', left: W / 2, top: H * 0.3, transform: 'translate(-50%, 0)', textAlign: 'center', opacity: pctIn}}>
          <div style={{...w.ts.hero(0.55), lineHeight: 1.05, color: p.ink}}>{`${pctRoll.text}%`}</div>
          <div style={{...w.ts.label, lineHeight: 1.2, color: p.ink2, marginTop: H * 0.012}}>of Miami rent, on daycare</div>
          <div style={{margin: `${H * 0.03}px auto 0`, width: W * 0.22 * rule, height: w.px(3), borderRadius: w.px(2), background: mixHex(p.rentText, p.ink, 0.2)}} />
        </div>
      ) : null}
      {cur ? <div key={idx} data-safe="beat" style={{position: 'absolute', left: W / 2, top: H * 0.17, whiteSpace: 'nowrap', textAlign: 'center', transform: `translate(-50%, -50%) translateY(${(1 - kk) * 40 * k}px)`, ...w.ts.hero(0.5), lineHeight: 1.1, opacity: kk}}>{cur.node}</div> : null}
    </Backdrop>
  );
};
