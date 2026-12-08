// countdown-intro text on the map world (13.3 s): one Hero + one Detail per spoken beat in a bottom band (shared system, src/redesign/typo.tsx),
// replacing the old top-left question line. Each beat is on screen once; the last beat stays until the scene exit. Times come from said() only.
// New Hero wording: "Leaves the least?", "Leaves the most?", "Miami", "Two cities flip", "Keep watching".
// New Detail wording: "which city", "and which city", "daycare costs less than rent", "everything you’d expect", "number 10 is next".
import React from 'react';
import {smoothSpring} from '../countdown/choreo';
import {rgba, type World} from '../tokens';
import {SCENE_DURATION, SCENE_START} from '../timeline';
import {Detail, Hero, roleSizes, sceneExit} from '../typo';
import {said} from '../voice';

const ID = 'countdown-intro';
const L1 = 'Which city leaves the least? You already know. Which leaves the most?';
const L2 = "Miami is the one city where daycare costs less than rent. Two cities on this list are about to flip everything you'd expect. Keep watching.";

export const IntroBand: React.FC<{w: World; t: number}> = ({w, t}) => {
  const {p, W, H} = w;
  const S = SCENE_START[ID];
  const local = t - S;
  const tLeast = S + said(ID, 0, L1, 'Which city leaves the least');
  const tMost = S + said(ID, 0, L1, 'Which leaves the most');
  const tMiami = S + said(ID, 1, L2, 'Miami is the one city');
  const tTwo = S + said(ID, 1, L2, 'Two cities on this list');
  const tWatch = S + said(ID, 1, L2, 'Keep watching');
  const beats = [
    {id: 'least', at: tLeast, end: tMost, hero: 'Leaves the least?', detail: 'which city'},
    {id: 'most', at: tMost, end: tMiami, hero: 'Leaves the most?', detail: 'and which city'},
    {id: 'miami', at: tMiami, end: tTwo, hero: 'Miami', detail: 'daycare costs less than rent'},
    {id: 'two', at: tTwo, end: tWatch, hero: 'Two cities flip', detail: 'everything you’d expect'},
    {id: 'watch', at: tWatch, end: Infinity, hero: 'Keep watching', detail: 'number 10 is next'},
  ];
  const sizes = roleSizes(w);
  // the band sits on the bottom safe edge: Detail's last line stays inside it
  const detailY = Math.min(H * 0.948, w.safe.top + w.safe.height - sizes.detail * 0.6);
  const heroY = detailY - H * 0.086;
  const exit = sceneExit(local, SCENE_DURATION[ID]);
  if (exit <= 0) return null;
  return (
    <div data-qa-ignore="" style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: exit}}>
      {/* matte bottom scrim (like the top one) so the band reads over the map */}
      <div style={{position: 'absolute', left: 0, top: H * 0.72, width: W, height: H * 0.28, background: `linear-gradient(0deg, ${rgba(p.deep, 0.92)} 0%, ${rgba(p.deep, 0.7)} 55%, ${rgba(p.deep, 0)} 100%)`}} />
      {beats.map((b) => {
        const out = b.end === Infinity ? 0 : smoothSpring(t, b.end - 0.05, 0.18);
        if (t < b.at - 0.1 || out >= 0.999) return null;
        return (
          <React.Fragment key={b.id}>
            <Hero w={w} local={t} at={b.at} out={out} text={b.hero} left={W / 2} top={heroY} maxWidth={w.safe.width} lines={[b.hero]} safe={`hero-${b.id}`} />
            <Detail w={w} local={t} at={b.at + 0.25} out={out} left={W / 2} top={detailY} safe={`detail-${b.id}`}>{b.detail}</Detail>
          </React.Fragment>
        );
      })}
    </div>
  );
};
