// countdown-intro (13.3 s): the ten rows rise as a stack and the camera looks down it; the questions are typographic. The family mark opens Act 3.
// Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import table from '../../../data/final_table.json';
import {Backdrop, FamilyMark} from '../pieces';
import {CountdownStage, ROWS, actView} from '../act3';
import {makeProject} from '../pieces3d';
import {makeWorld, spring} from '../tokens';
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
  // Miami: the stage dims and its rent and daycare are compared directly (no row is picked out, so its rank is not spoiled)
  const mt = table.find((r) => r.city === 'Miami');
  if (!mt) throw new Error('countdown-intro: no Miami row');
  const miamiK = spring(local, beats[2].at, 0.6) * (1 - spring(local, beats[3].at - 0.1, 0.4));
  const {cam, fit} = actView(w, t);
  const P = makeProject(cam, W, H, fit);
  const bars = [
    {name: 'Rent', value: mt.rent_monthly, color: p.rent},
    {name: 'Daycare', value: mt.daycare_monthly_2025, color: p.daycare},
  ];
  const maxBar = Math.max(...bars.map((x) => x.value));
  // leave before the next scene dissolves in (13.3 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (12.8 - local) / 0.15));
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: exit}}>
      <CountdownStage w={w} t={t} dim={miamiK} />
      {/* rank numbers say what each row is */}
      {ROWS.map((r) => {
        const at = P([r.x[0].x0 - 6, r.y + 6, 6]);
        return <div key={r.city} style={{position: 'absolute', left: at.x, top: at.y, transform: 'translate(-100%, -50%)', ...w.ts.label, lineHeight: 1, color: p.ink2, opacity: spring(local, 0.3 + r.i * 0.1, 0.5) * (1 - miamiK)}}>{`#${10 - r.i}`}</div>;
      })}
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <div style={{position: 'absolute', right: w.safe.right, top: w.safe.top}}><FamilyMark w={w} t={local} at={0.2} size={w.px(26)} /></div>
      {bars.map((x, i) => (
        <div key={x.name} data-safe={`miami-${x.name}`} style={{position: 'absolute', left: W * 0.2, top: H * (0.4 + i * 0.2), opacity: miamiK}}>
          <div style={{...w.ts.headline, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{`${x.name} $${x.value.toLocaleString('en-US')}`}</div>
          <div style={{marginTop: H * 0.015, width: W * 0.6 * (x.value / maxBar) * miamiK, height: H * 0.07, borderRadius: w.px(10), background: x.color}} />
        </div>
      ))}
      {cur ? <div key={idx} data-safe="beat" style={{position: 'absolute', left: W / 2, top: H * 0.17, whiteSpace: 'nowrap', textAlign: 'center', transform: `translate(-50%, -50%) translateY(${(1 - kk) * 40 * k}px)`, ...w.ts.hero(0.5), lineHeight: 1.1, opacity: kk}}>{cur.node}</div> : null}
      </div>
    </Backdrop>
  );
};
