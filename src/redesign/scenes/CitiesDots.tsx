// cities-dots (18.8 s): the same family in 10 US cities. Each city is a pair of bars, rent (blue) beside daycare (coral), height = dollars a month.
// Daycare is taller in 9 of 10. Miami flips: the camera finds it and its pair is the only one left lit. Numbers: data/final_table.json.
// Phrase times are ESTIMATED (src/redesign/voice.ts). Act 2 opens with the family mark.
import React from 'react';
import table from '../../../data/final_table.json';
import {Backdrop, FamilyMark} from '../pieces';
import {SlabStage, dofBlur, fitToRegion, lerpCam, makeProject, type BoxSpec, type Cam, type V3} from '../pieces3d';
import {makeWorld, mixHex, spring} from '../tokens';
import {said} from '../voice';
import {Hero, Label, roleSizes, sceneExit} from '../typo';
import {SourceCard} from '../SourceCard';
import type {RedesignScene} from '../scene';
import {CitiesDotsVertical} from '../../shorts/CitiesDotsVertical';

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
  const tLook = said('cities-dots', 0, L, 'once you look');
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

  // one hero phrase per spoken beat, with a label under it; each beat leaves as the next arrives
  // a sub waits for its own phrase when it is spoken later ("once you look at what's left"), so 9-12 s has a new line on the spoken words
  const beats: Array<{at: number; hero: string; sub: string; color: string; subAt?: number}> = [
    {at: 0.2, hero: '10 US cities', sub: 'The same family', color: p.ink},
    {at: tNine, hero: '9 of 10', sub: 'daycare costs more than rent', color: p.daycareText},
    {at: tOne + 0.2, hero: miami.city, sub: `daycare is ${Math.round(miami.daycare_pct_of_rent_2025)}% of rent`, color: p.rentText},
    {at: tTwo, hero: 'Two more flip', sub: 'once you look at what’s left', color: p.ink, subAt: tLook},
    {at: tStick, hero: 'What helps', sub: 'stick around', color: p.ink},
    {at: tCalc - 0.3, hero: 'Free calculator', sub: 'run your own city', color: p.ink},
  ];
  const n = beats.reduce((acc, b, i) => (local >= b.at ? i : acc), 0);
  const beat = beats[n];
  const out = n + 1 < beats.length ? Math.min(1, Math.max(0, (local - (beats[n + 1].at - 0.2)) / 0.2)) : 0;
  // leave before the next scene dissolves in (18.8 s scene, 0.5 s transition)
  const exit = sceneExit(local, 18.8);
  // 9:16: the ten cities as full-width rows (same data and beats; no 3D camera)
  if (layout === 'vertical') return <CitiesDotsVertical w={w} local={local} rows={rows} flipCity={miami.city} beat={beat} out={out} focus={dim * (1 - spring(local, tTwo - 0.2, 0.5))} tNine={tNine} exit={exit} />;
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: exit}}>
      <SourceCard w={w} local={local} sources={[{at: 0.9, text: 'Metro median rent, Labor Department prices'}]} />
      <SlabStage w={w} cam={cam} fit={fit} boxes={boxes} floor={{x0: -3000, x1: 3000, y0: -30, y1: 4000}} pool={[48, 2, 0]} unitPx={k * 2} />
      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <div style={{position: 'absolute', right: w.safe.right, top: w.safe.top}}><FamilyMark w={w} t={local} at={0.2} size={w.px(26)} /></div>
      <Hero key={beat.hero} w={w} local={local} at={beat.at} left={W / 2} top={H * 0.135} text={beat.hero} lines={[beat.hero]} color={beat.color} out={out} safe="hero" />
      <Label key={beat.sub} w={w} local={local} at={beat.subAt ?? beat.at + 0.2} left={W / 2} top={H * 0.225} color={p.ink2} out={out} safe="sub">{beat.sub}</Label>

      {/* city names at 36 px (1080p) or more, staggered on three rows 72 px (4K) apart so none touch, also when the film is shown scaled down in the shorts band */}
      {rows.map((r, i) => {
        const front = P([i * PITCH + BAR + 0.1, 0, 0]);
        const kr = spring(local, 0.3 + i * 0.07, 0.5);
        const isM = i === mi;
        // in the close-up on the one city that breaks the rule, names far from the middle step aside
        const edge = Math.min(1, Math.max(0, (Math.abs(front.x - W / 2) / (W / 2) - 0.18) * 1.8));
        const nameVis = kr * (1 - toMiami * (1 - back) * edge);
        return (
          <div key={r.city} data-safe={`city-${i}`} style={{position: 'absolute', left: Math.min(w.safe.left + w.safe.width - w.px(120), Math.max(w.safe.left + w.px(120), front.x)), top: front.y + (26 + (i % 3) * 72) * k, transform: 'translateX(-50%)', ...w.ts.label, fontSize: (w.ts.label as {fontSize: number}).fontSize * 0.92, lineHeight: 1.1, whiteSpace: 'nowrap', color: isM ? p.ink : p.ink2, opacity: nameVis * (isM ? 1 : 1 - 0.28 * dim)}}>{r.city}</div>
        );
      })}
      {/* Rent / Daycare key: on screen for the whole scene at full opacity (static, no entrance), swatches in the bar colours */}
      <div data-safe="legend" style={{position: 'absolute', left: w.safe.left, top: H * 0.88, transform: 'translateY(-50%)', display: 'flex', gap: w.px(36), ...w.ts.label, fontSize: roleSizes(w).label, lineHeight: 1.1, whiteSpace: 'nowrap'}}>
        {([['Rent', p.rent, p.rentText], ['Daycare', p.daycare, p.daycareText]] as const).map(([name, swatch, text]) => (
          <span key={name} data-safe={`legend-${name === 'Rent' ? 'rent' : 'day'}`} style={{display: 'flex', alignItems: 'center', gap: '0.35em', color: text}}>
            <span style={{width: '0.6em', height: '0.6em', borderRadius: '0.12em', background: swatch, flex: 'none'}} />
            {name}
          </span>
        ))}
      </div>
      </div>
    </Backdrop>
  );
};
