// countdown-intro (13.3 s): the ten rows rise as a stack and the camera looks down it; the questions are typographic. The family mark opens Act 3.
// Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import {Backdrop, FamilyMark} from '../pieces';
import {CountdownStage} from '../act3';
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
  return (
    <Backdrop w={w}>
      <CountdownStage w={w} t={t} />
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <div style={{position: 'absolute', right: w.safe.right, top: w.safe.top}}><FamilyMark w={w} t={local} at={0.2} size={w.px(26)} /></div>
      {cur ? <div key={idx} data-safe="beat" style={{position: 'absolute', left: W / 2, top: H * 0.17, whiteSpace: 'nowrap', textAlign: 'center', transform: `translate(-50%, -50%) translateY(${(1 - kk) * 40 * k}px)`, ...w.ts.hero(0.5), lineHeight: 1.1, opacity: kk}}>{cur.node}</div> : null}
    </Backdrop>
  );
};
