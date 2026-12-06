// countdown-tease (5.6 s): pull back; the camera sees the rows ahead. The city with the cheapest daycare is not named: its daycare slab lifts. Phrase times ESTIMATED.
import React from 'react';
import {Backdrop} from '../pieces';
import {CountdownStage, CITY_SCENES} from '../act3';
import {makeWorld, settle, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'This city has the cheapest daycare of all 10. Where do you think it lands on money left?';

export const CountdownTease: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  const row = CITY_SCENES.findIndex((c) => c.city === 'Houston');
  const tA = said('countdown-tease', 0, L, 'This city has');
  const tB = said('countdown-tease', 0, L, 'Where do you think');
  const a = spring(local, tA, 0.6) * (1 - spring(local, tB - 0.1, 0.4));
  const b = spring(local, tB, 0.6);
  const lift = settle(local, tA + 0.6);
  const line = (kk: number, node: React.ReactNode, top: number, key: string) => (
    <div key={key} data-safe={key} style={{position: 'absolute', left: W / 2, top, whiteSpace: 'nowrap', textAlign: 'center', transform: `translate(-50%, -50%) translateY(${(1 - kk) * 40 * k}px)`, ...w.ts.hero(0.5), lineHeight: 1.1, opacity: kk}}>{node}</div>
  );
  return (
    <Backdrop w={w}>
      <CountdownStage w={w} t={t} lift={{row, k: lift.k}} />
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      {line(a, <>The <span style={{color: p.daycareText}}>cheapest daycare</span> of all 10</>, H * 0.17, 'tease-a')}
      {line(b, 'Where does it land on money left?', H * 0.17, 'tease-b')}
    </Backdrop>
  );
};
