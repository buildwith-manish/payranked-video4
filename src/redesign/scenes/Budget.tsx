// budget (17.1 s): "Washington, DC: where the month goes". The take-home month is carved into slabs in the order they are said:
// rent, daycare, and last a thin green sliver. Daycare is twice the rent (a typographic beat), then the hero $316 joins the sliver.
// Numbers: data/budget_bar.json. Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import budget from '../../../data/budget_bar.json';
import {Backdrop, HeroNumber, fitFontSize} from '../pieces';
import {SlabStage, dofBlur, fitToRegion, layoutRow, makeProject, type BoxSpec, type Cam, type V3} from '../pieces3d';
import {makeWorld, mixHex, rgba, spring} from '../tokens';
import {said} from '../voice';
import {Label, sceneExit} from '../typo';
import type {RedesignScene} from '../scene';
import {BudgetVertical} from '../../shorts/BudgetVertical';

const L4 = 'Rent: $2,168. Daycare for two kids: $4,474. Daycare costs twice the rent.';
const L5 = "What's actually left, after tax: $316. Before food. Before gas. Before health insurance.";
const usd = (n: number): string => `$${Math.round(n).toLocaleString('en-US')}`;
const DEPTH = 24;
const THICK = 6;

export const Budget: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160;
  const local = t - start;
  const {rent, daycare, left} = budget;
  if (Math.round(rent + daycare + left) !== Math.round(budget.takeHomeMonthly)) throw new Error('budget: bands do not sum to take-home');

  const tRent = said('budget', 0, L4, 'Rent:');
  const tDay = said('budget', 0, L4, 'Daycare for two');
  const tTwice = said('budget', 0, L4, 'Daycare costs twice');
  const tLeft = said('budget', 1, L5, "What's actually left");
  const tNum = said('budget', 1, L5, '$316');
  const tFood = said('budget', 1, L5, 'Before food');
  const tGas = said('budget', 1, L5, 'Before gas');
  const tIns = said('budget', 1, L5, 'Before health');

  if (layout === 'vertical') {
    return <BudgetVertical w={w} local={local} rent={rent} daycare={daycare} left={left} at={{rent: tRent, day: tDay, twice: tTwice, left: tLeft, num: tNum, food: tFood, gas: tGas, ins: tIns}} />;
  }

  const rise = (at: number) => spring(local, at, 0.7);
  const kRent = rise(tRent);
  const kDay = rise(tDay);
  const kLeft = rise(tLeft + 0.2);
  const xs = layoutRow([rent, daycare, left], 100, 1.6);
  const corners: V3[] = [];
  for (const x of xs) for (const px of [x.x0, x.x1]) for (const py of [0, DEPTH]) for (const pz of [0, THICK]) corners.push([px, py, pz]);

  // camera: one slow orbit around the middle of the row, from -18 to +18 degrees over the whole scene.
  // The row is re-fitted every frame, so no block can leave the frame while the camera turns.
  const progress = Math.min(1, Math.max(0, local / 16.6));
  const eased = 0.5 * progress + 0.5 * progress * progress * (3 - 2 * progress);
  const angle = ((-18 + 36 * eased) * Math.PI) / 180;
  const aim: V3 = [51, 12, 0];
  const cam: Cam = {pos: [aim[0] + 88 * Math.sin(angle), aim[1] - 88 * Math.cos(angle), 40], aim, fov: 34};
  const region = {x: w.safe.left, y: H * 0.42, w: w.safe.width, h: H * 0.26};
  const fit = fitToRegion(makeProject(cam, W, H), corners, region);
  const P = makeProject(cam, W, H, fit);
  const focus = Math.hypot(cam.aim[0] - cam.pos[0], cam.aim[1] - cam.pos[1], cam.aim[2] - cam.pos[2]);
  const specs = [
    {id: 'rent', k: kRent, color: p.rent, i: 0},
    {id: 'daycare', k: kDay, color: p.daycare, i: 1},
    {id: 'left', k: kLeft, color: p.left, i: 2},
  ];
  const boxes: BoxSpec[] = specs.map((s) => {
    const b: BoxSpec = {id: s.id, x0: xs[s.i].x0, x1: xs[s.i].x1, y0: 0, y1: DEPTH, h: THICK, color: mixHex(p.neutral, s.color, Math.min(1, s.k)), opacity: 0.3 + 0.7 * Math.min(1, s.k)};
    return {...b, blur: dofBlur(cam, b, focus, (2.4 * H) / 1080)};
  });

  // typography
  const twice = spring(local, tTwice, 0.6) * (1 - spring(local, tNum - 0.5, 0.5));
  const heroFs = fitFontSize(w, usd(left), 0.3);
  const heroIn = spring(local, tNum - 0.1, 0.6);
  const centred: React.CSSProperties = {position: 'absolute', left: W / 2, whiteSpace: 'nowrap', textAlign: 'center'};
  const sliverTop = P([xs[2].x0 + (xs[2].x1 - xs[2].x0) / 2, DEPTH * 0.5, THICK]);
  const heroBottom = H * 0.29 + heroFs * 0.4;
  const lead = spring(local, tNum + 0.5, 0.9);
  const leader = `M ${W / 2} ${heroBottom} C ${W / 2} ${heroBottom + 140 * k}, ${sliverTop.x} ${heroBottom + 60 * k}, ${sliverTop.x} ${sliverTop.y}`;
  const before = [{at: tFood, s: 'Before food.'}, {at: tGas, s: 'Before gas.'}, {at: tIns, s: 'Before health insurance.'}];
  const slabName = 96 * k;
  const slabAmount = (w.ts.figure as {fontSize: number}).fontSize * 1.08;
  // leave before the next scene dissolves in (17.1 s scene, 0.5 s transition)
  const exit = sceneExit(local, 17.1);

  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: exit}}>
      <SlabStage w={w} cam={cam} fit={fit} boxes={boxes} floor={{x0: -3000, x1: 3000, y0: -30, y1: 4000}} pool={[45, DEPTH * 0.5, 0]} unitPx={k * 2} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={leader} fill="none" stroke={rgba(p.leftText, 0.9)} strokeWidth={9 * k} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lead} />
        <circle cx={sliverTop.x} cy={sliverTop.y} r={22 * k} fill={p.leftText} opacity={lead} />
      </svg>
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <Label w={w} local={local} at={0.25} left={W / 2} top={H * 0.13} color={p.ink2} safe="title">Washington, DC: where the month goes</Label>

      {/* "twice the rent" beat, then the hero $316 takes the same place */}
      <div data-safe="twice" style={{...centred, top: H * 0.27, transform: `translate(-50%, -50%) scale(${0.94 + 0.06 * twice})`, opacity: twice}}>
        <span style={{...w.ts.hero(1.1), color: p.daycareText}}>2×</span>
        <span style={{...w.ts.headline, color: p.ink2, marginLeft: 40 * k}}>the rent</span>
      </div>
      <div data-safe="hero-316" style={{...centred, top: H * 0.29, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * heroIn})`, opacity: heroIn}}>
        <HeroNumber w={w} text={usd(left)} reserve={usd(left)} fontSize={heroFs} tint="left" />
      </div>

      {/* says what the big number is, beside it so the leader stays clear */}
      <Label w={w} local={local} at={tNum + 0.1} left={W * 0.67} top={H * 0.27} anchor="left" color={p.leftText} safe="left-name">left a month</Label>
      <Label w={w} local={local} at={tNum + 0.3} left={W * 0.67} top={H * 0.32} anchor="left" color={p.ink2} safe="left-tax">after tax</Label>

      {specs.slice(0, 2).map((s) => {
        const front = P([(xs[s.i].x0 + xs[s.i].x1) / 2, 0, 0]);
        return (
          <div key={s.id} data-safe={`label-${s.id}`} style={{position: 'absolute', left: front.x, top: front.y + 36 * k, transform: `translate(-50%, ${(1 - s.k) * 30 * k}px)`, opacity: s.k, textAlign: 'center', whiteSpace: 'nowrap'}}>
            <div style={{...w.ts.label, fontSize: slabName, lineHeight: 1.1, color: p.ink2}}>{s.id === 'rent' ? 'Rent' : 'Daycare'}</div>
            <div style={{...w.ts.figure, fontSize: slabAmount, lineHeight: 1.05}}>{usd(s.id === 'rent' ? rent : daycare)}</div>
          </div>
        );
      })}

      <div data-safe="before" style={{position: 'absolute', left: w.safe.left, width: w.safe.width, top: H * 0.86, display: 'flex', justifyContent: 'center', gap: 56 * k}}>
        {before.map((b) => {
          const kk = spring(local, b.at, 0.5);
          return <div key={b.s} style={{...w.ts.after, lineHeight: 1.1, whiteSpace: 'nowrap', opacity: kk, transform: `translateY(${(1 - kk) * 36 * k}px)`}}>{b.s}</div>;
        })}
      </div>
      </div>
    </Backdrop>
  );
};
