// cities-dots (18.8 s): the same family in 10 US cities. Each city is a pair of bars, rent (blue) beside daycare (coral), height = dollars a month.
// Daycare is taller in 9 of 10. Miami flips: the camera finds it and its pair is the only one left lit. Numbers: data/final_table.json.
// Phrase times are ESTIMATED (src/redesign/voice.ts). Act 2 opens with the family mark.
import React from 'react';
import table from '../../../data/final_table.json';
import {Backdrop, FamilyMark} from '../pieces';
import {SlabStage, dofBlur, fitToRegion, lerpCam, makeProject, type BoxSpec, type Cam, type V3} from '../pieces3d';
import {makeWorld, mixHex, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = "I ran this same family through 10 US cities. In 9 of them, daycare costs more than rent. Only one city breaks that rule. Two more flip the story completely once you look at what's left. Stick around — I'll show you what actually helps, and I built a free calculator so you can run your own city.";
const PITCH = 10;
const BAR = 3.6;
const MAXH = 24;

export const CitiesDots: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  const rows = [...table].sort((a, b) => b.daycare_monthly_2025 - a.daycare_monthly_2025);
  const more = rows.filter((r) => r.daycare_monthly_2025 > r.rent_monthly).length;
  const flips = rows.filter((r) => r.daycare_monthly_2025 <= r.rent_monthly);
  if (rows.length !== 10 || more !== 9 || flips.length !== 1) throw new Error('cities-dots: data no longer says 9 of 10');
  const maxV = Math.max(...rows.map((r) => r.daycare_monthly_2025));
  const mi = rows.findIndex((r) => r.city === flips[0].city);
  const miami = rows[mi];

  const tNine = said('cities-dots', 0, L, 'In 9 of them');
  const tOne = said('cities-dots', 0, L, 'Only one city');
  const tTwo = said('cities-dots', 0, L, 'Two more flip');
  const tStick = said('cities-dots', 0, L, 'Stick around');
  const tCalc = said('cities-dots', 0, L, 'I built a free calculator');

  const mx = mi * PITCH + BAR + 0.1;
  const wide: Cam = {pos: [66, -116, 60], aim: [48, 0, 12], fov: 32};
  const wide2: Cam = {pos: [42, -114, 60], aim: [50, 0, 12], fov: 32};
  const onMiami: Cam = {pos: [mx + 8, -76, 30], aim: [mx - 6, 0, 8], fov: 32};
  const pull: Cam = {pos: [50, -126, 66], aim: [50, 0, 12], fov: 32};
  const toMiami = spring(local, tOne - 0.1, 0.85);
  const back = spring(local, tStick - 0.3, 1.6);
  // open on the whole row (all ten cities are on screen from the first beat), then creep in; the Miami move comes later
  const cam = lerpCam(lerpCam(lerpCam(wide2, wide, spring(local, 0.6, 9)), onMiami, toMiami), pull, back);
  const corners: V3[] = [];
  for (let i = 0; i < 10; i++) for (const px of [i * PITCH, i * PITCH + 2 * BAR + 0.2]) for (const py of [0, BAR]) for (const pz of [0, MAXH]) corners.push([px, py, pz]);
  const fit = fitToRegion(makeProject(wide, W, H), corners, {x: w.safe.left, y: H * 0.35, w: w.safe.width, h: H * 0.38});
  const P = makeProject(cam, W, H, fit);
  const focus = Math.hypot(cam.aim[0] - cam.pos[0], cam.aim[1] - cam.pos[1], cam.aim[2] - cam.pos[2]);
  const dim = toMiami * (1 - back);
  const boxes: BoxSpec[] = [];
  rows.forEach((r, i) => {
    const kr = spring(local, 0.1 + i * 0.07, 0.6);
    const isM = i === mi;
    const op = Math.min(1, kr * 3) * (isM ? 1 : 1 - 0.7 * dim);
    const mk = (id: string, x0: number, v: number, col: string): BoxSpec => {
      const b: BoxSpec = {id: `${id}-${i}`, x0, x1: x0 + BAR, y0: 0, y1: BAR, h: Math.max(0.05, (v / maxV) * MAXH * kr), color: mixHex(p.neutral, col, Math.min(1, kr)), opacity: op};
      return {...b, blur: dofBlur(cam, b, focus, (2.4 * H) / 1080)};
    };
    boxes.push(mk('rent', i * PITCH, r.rent_monthly, p.rent), mk('day', i * PITCH + BAR + 0.2, r.daycare_monthly_2025, p.daycare));
  });

  const title = spring(local, 0.2, 0.6);
  const nine = spring(local, tNine, 0.6) * (1 - spring(local, tOne - 0.1, 0.5));
  const one = spring(local, tOne + 0.2, 0.6) * (1 - spring(local, tTwo - 0.15, 0.5));
  const two = spring(local, tTwo, 0.6) * (1 - spring(local, tStick - 0.1, 0.5));
  const calc = spring(local, tCalc - 0.3, 0.6);
  // leave before the next scene dissolves in (18.8 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (18.3 - local) / 0.15));
  const centred: React.CSSProperties = {position: 'absolute', left: W / 2, whiteSpace: 'nowrap', textAlign: 'center'};
  const rise = (kk: number, d = 40) => `translateY(${(1 - kk) * d * k}px)`;

  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: exit}}>
      <SlabStage w={w} cam={cam} fit={fit} boxes={boxes} floor={{x0: -3000, x1: 3000, y0: -30, y1: 4000}} pool={[48, 2, 0]} unitPx={k * 2} />
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <div style={{position: 'absolute', right: w.safe.right, top: w.safe.top}}><FamilyMark w={w} t={local} at={0.2} size={w.px(26)} /></div>
      <div data-safe="title" style={{...centred, top: H * 0.125, transform: `translate(-50%, -50%) ${rise(title)}`, ...w.ts.headline, lineHeight: 1.1, opacity: title * Math.min(1, 1 - spring(local, tNine - 0.25, 0.3) + spring(local, tStick, 0.5))}}>The same family, 10 US cities</div>

      <div data-safe="nine" style={{...centred, top: H * 0.15, transform: `translate(-50%, -50%) ${rise(nine)}`, opacity: nine}}>
        <span style={{...w.ts.hero(0.9), color: p.daycareText}}>9 of 10</span>
        <span style={{...w.ts.headline, color: p.ink2, marginLeft: 36 * k}}>daycare costs more than rent</span>
      </div>
      <div data-safe="one" style={{...centred, top: H * 0.15, transform: `translate(-50%, -50%) ${rise(one)}`, opacity: one}}>
        <span style={{...w.ts.hero(0.9), color: p.rentText}}>{miami.city}</span>
        <span style={{...w.ts.headline, color: p.ink2, marginLeft: 36 * k}}>{`daycare is ${Math.round(miami.daycare_pct_of_rent_2025)}% of rent`}</span>
      </div>
      <div data-safe="two" style={{...centred, top: H * 0.15, transform: `translate(-50%, -50%) ${rise(two)}`, ...w.ts.headline, color: p.ink, opacity: two}}>Two more flip once you look at what’s left</div>
      <div data-safe="calc" style={{...centred, top: H * 0.82, transform: `translate(-50%, -50%) ${rise(calc)}`, ...w.ts.headline, color: p.ink2, opacity: calc}}>A free calculator to run your own city</div>

      {/* city names at 36 px (1080p) or more, staggered on two rows so none collide */}
      {rows.map((r, i) => {
        const front = P([i * PITCH + BAR + 0.1, 0, 0]);
        const kr = spring(local, 0.3 + i * 0.07, 0.5);
        const isM = i === mi;
        // in the close-up on the one city that breaks the rule, names far from the middle step aside
        const edge = Math.min(1, Math.max(0, (Math.abs(front.x - W / 2) / (W / 2) - 0.18) * 1.8));
        const nameVis = kr * (1 - toMiami * (1 - back) * edge);
        return (
          <div key={r.city} data-safe={`city-${i}`} style={{position: 'absolute', left: Math.min(w.safe.left + w.safe.width - w.px(120), Math.max(w.safe.left + w.px(120), front.x)), top: front.y + (26 + (i % 3) * 56) * k, transform: 'translateX(-50%)', ...w.ts.label, fontSize: (w.ts.label as {fontSize: number}).fontSize * 0.92, lineHeight: 1.1, whiteSpace: 'nowrap', color: isM ? p.ink : p.ink2, opacity: nameVis * (isM ? 1 : 1 - 0.28 * dim)}}>{r.city}</div>
        );
      })}
      <div data-safe="legend" style={{position: 'absolute', left: w.safe.left, bottom: H * 0.075, display: 'flex', gap: 48 * k, ...w.ts.label, lineHeight: 1}}>
        <span style={{color: p.rentText}}>■ Rent</span><span style={{color: p.daycareText}}>■ Daycare</span>
      </div>
      </div>
    </Backdrop>
  );
};
