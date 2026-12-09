// hook (9.7 s): "This family earns about $93,000 a year. They have $316 left a month. After rent. After daycare. After tax."
// Opens as typography (title, $93,000, a giant lit $316 on the spoken words), then the camera tilts down and reveals the family's month as slabs.
// The hero $316 and the green sliver are one object: same green, joined by a light leader, and the sliver settles when the number lands.
// Word times: docs/look-dev/timing.md (hit times are ESTIMATED, phrase edges are measured).
import React from 'react';
import {iosSpring} from 'ios-motion-kit';
import {DATA, MINUS, usd} from '../../lookdev/data';
import {T, TILT} from '../../lookdev/timing';
import {Backdrop, FamilyMark, fitFontSize} from '../pieces';
import {HeroNumeral} from '../HeroNumeral';
import {KLine} from '../text';
import {sceneExit} from '../typo';
import {SourceCard} from '../SourceCard';
import {said} from '../voice';
import {SlabStage, dofBlur, fitToRegion, layoutRow, makeProject, mix, pitched, type BoxSpec, type Cam, type V3} from '../pieces3d';
import {SPRINGS, makeWorld, mixHex, rgba, settle, spring} from '../tokens';
import type {RedesignScene} from '../scene';

const ROW = 100; // cm
const GAP = 1.6;
const DEPTH = 24;
const THICK = 6;
const POS: V3 = [44, -62, 36];
const AIM: V3 = [52, 12, 0];
const FOV = 36;
const L1 = 'This family earns about $93,000 a year. They have $316 left a month.';
const TILT_DEG = 44; // how far the camera starts pitched up (slabs are below the frame)

/** The one spoken-word beat this scene computes (the rest — $93,000, $316, rent/daycare/tax — are the fixed estimates in
 * src/lookdev/timing.ts, already read directly by src/audio/sceneSfx.ts). Pure (no frame/local in). */
export const hookBeats = () => ({tYear: said('hook', 0, L1, 'a year')});

export const Hook: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160; // look-dev numbers were set at 4K
  const local = t - start;

  // ---- springs ----
  const kCam = Math.min(1, iosSpring(local - TILT.start, SPRINGS.camera.response * (TILT.response / 1.5)));
  const kHero = Math.min(1, iosSpring(local - TILT.start - 0.04, TILT.response + 0.1));
  const heroHit = iosSpring(local - (T.hit316 - 0.8), SPRINGS.hero.response, {bounce: SPRINGS.hero.bounce});
  const heroOp = Math.min(1, Math.max(0, (heroHit - 0.12) * 3)); // $316 appears only after $93,000 has fully left (no cross-fade of two big numbers)
  const outK = spring(local, 3.5, 0.35); // $93,000 is gone (~4.0 s) before $316 starts to arrive (~4.15 s)
  const in93 = 1; // on screen from frame 0, so the film never opens on an empty frame
  // "a year" rises and unblurs on the spoken words, so the 0-3.7 s stretch has a change the viewer notices
  const kYear = spring(local, said('hook', 0, L1, 'a year') - 0.1, 0.5);
  // everything leaves before the next scene starts (end - 0.5 s transition), so the two never overlap
  const exit = sceneExit(local, 9.7);
  const land = settle(local, T.hit316);

  // ---- the row of slabs (world) ----
  const items = [
    {id: 'rent', value: DATA.rent, band: p.rent, key: spring(local, T.rent.key - 0.35, 0.6)},
    {id: 'daycare', value: DATA.daycare, band: p.daycare, key: spring(local, T.daycare.key - 0.35, 0.6)},
    {id: 'tax', value: DATA.tax, band: p.tax, key: spring(local, T.tax.key - 0.35, 0.6)},
    {id: 'left', value: DATA.left, band: p.left, key: spring(local, TILT.start + 0.5 - 0.0, 0.7)},
  ] as const;
  const xs = layoutRow(items.map((i) => i.value), ROW, GAP);
  const endCam: Cam = {pos: POS, aim: AIM, fov: FOV};
  const cam: Cam = {pos: POS, aim: pitched(POS, AIM, TILT_DEG * (1 - kCam)), fov: FOV};
  const corners: V3[] = [];
  for (const x of xs) for (const px of [x.x0, x.x1]) for (const py of [0, DEPTH]) for (const pz of [0, THICK]) corners.push([px, py, pz]);
  const region = {x: w.safe.left + 40 * k, y: H * 0.545, w: w.safe.width - 80 * k, h: H * 0.205};
  const fit = fitToRegion(makeProject(endCam, W, H), corners, region);
  const P = makeProject(cam, W, H, fit);
  const focusDist = Math.hypot(...[ (xs[2].x0 + xs[2].x1) / 2 - POS[0], DEPTH / 2 - POS[1], 0 - POS[2] ]);
  const boxes: BoxSpec[] = items.map((it, i) => {
    const b: BoxSpec = {id: it.id, x0: xs[i].x0, x1: xs[i].x1, y0: 0, y1: DEPTH, h: THICK, color: mixHex(p.neutral, it.band, it.key)};
    return {...b, blur: dofBlur(cam, b, focusDist, 2.6 * H / 1080)};
  });
  // the floor stays in front of the camera (y0 > camera y) and is wide enough that its side edges are never on screen
  const floor = {x0: -3000, x1: 3000, y0: -30, y1: 4000};

  // ---- text layout: start (typography) -> end (slabs revealed) ----
  const headY = mix(H * 0.17, H * 0.105, kHero);
  const heroY = mix(H * 0.44, H * 0.275, kHero);
  const heroScale = mix(1, 0.46, kHero);
  const heroFs0 = fitFontSize(w, usd(DATA.left), 0.6);
  // the tail sits a fixed gap under the numeral's own box, so the two never collide while the hero travels up
  const tailY = heroY + heroFs0 * heroScale * 0.5 + w.px(46);
  const afterY = mix(H * 0.9, H * 0.485, kCam);
  const centred: React.CSSProperties = {position: 'absolute', left: W / 2, whiteSpace: 'nowrap', textAlign: 'center'};

  // leader from the hero to the green sliver (drawn once the camera has settled)
  const lead = spring(local, TILT.start + 1.0, 0.9);
  const tf = P([xs[3].x1 - 0.5, DEPTH * 0.45, THICK]);
  const heroRight = W / 2 + heroFs0 * heroScale * 1.15;
  const heroBase = heroY + heroFs0 * heroScale * 0.3;
  const leader = `M ${heroRight} ${heroBase} C ${(heroRight + tf.x) / 2 + 300 * k} ${heroBase - 40 * k}, ${tf.x} ${heroBase - 20 * k}, ${tf.x} ${heroBase + 260 * k} L ${tf.x} ${tf.y}`;

  const afters = [
    {id: 'rent', word: 'rent', band: p.rent, text: p.rentText, at: T.rent.start},
    {id: 'daycare', word: 'daycare', band: p.daycare, text: p.daycareText, at: T.daycare.start},
    {id: 'tax', word: 'tax', band: p.tax, text: p.taxText, at: T.tax.start},
  ];
  const slabAmount = (w.ts.figure as {fontSize: number}).fontSize * 1.08;
  const slabName = 96 * k;

  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: exit}}>
      <SourceCard w={w} local={local} sources={[{at: 0.9, text: 'Census data, Labor Department prices'}]} />
      <SlabStage w={w} cam={cam} fit={fit} boxes={boxes} floor={floor} floorOpacity={Math.min(1, kCam * 2.2)} pool={[ROW * 0.45, DEPTH * 0.5, 0]} unitPx={k * 2} />

      {/* hero <-> sliver: the same green, joined by a light leader */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={leader} fill="none" stroke={rgba(p.leftText, 0.9)} strokeWidth={5 * k} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lead} opacity={heroOp} />
        <circle cx={tf.x} cy={tf.y} r={16 * k} fill={p.leftText} opacity={lead * heroOp} />
        <circle cx={tf.x} cy={tf.y} r={46 * k} fill={rgba(p.left, 0.28)} opacity={lead * heroOp} />
      </svg>

      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <div style={{position: 'absolute', right: w.safe.right, top: w.safe.top}}><FamilyMark w={w} t={local} at={0.5} size={w.px(26)} /></div>
      {/* headline words rise and unblur like every converted scene; sizes stay as they were (larger than the label role) */}
      <div data-safe="title-line1" style={{position: 'absolute', inset: 0}}>
        <KLine key={local < 4.15 ? 'earns' : 'have'} w={w} left={W / 2} top={headY} at={local < 4.15 ? 0 : 4.15} text={local < 4.15 ? 'This family earns about' : 'They have'} size={w.ts.headline} color={p.ink2} anchor="center" lines={[local < 4.15 ? 'This family earns about' : 'They have']} role="display" />
      </div>

      {/* $93,000, flat, then it steps aside */}
      <div data-safe="num-93000" style={{...centred, top: H * 0.43, transform: `translate(-50%, calc(-50% + ${(1 - in93) * 50 * k - outK * 60 * k}px)) scale(${0.96 + 0.04 * in93 - 0.04 * outK})`, opacity: in93 * (1 - outK)}}>
        {/* lit, not invisible: the flat ink fill sat at about 7 % contrast on the navy ground. The lit body (sweep 0, no roll)
            puts the numeral at ~6:1 against the backdrop while staying quiet next to the $316 hero that follows. */}
        <HeroNumeral w={w} value={DATA.annualStated} at={0} duration={0} fontSize={Number(w.ts.hero(1.7).fontSize)} prefix="$" sweep={0} />
        <span style={{...w.ts.label, fontSize: slabName, marginLeft: 36 * k, display: 'inline-block', opacity: kYear, transform: `translateY(${(1 - kYear) * 40 * k}px)`, filter: `blur(${(1 - kYear) * 10 * k}px)`}}>a year</span>
      </div>

      {/* the hero */}
      <div data-safe="hero-316" style={{...centred, top: heroY, transform: `translate(-50%, -50%) translateY(${(1 - Math.min(1, heroHit)) * 90 * k}px) scale(${(0.9 + 0.1 * Math.min(1.05, heroHit)) * heroScale})`, opacity: heroOp}}>
        <HeroNumeral w={w} value={DATA.left} at={T.hit316} duration={0} fontSize={heroFs0} tint="left" prefix="$" sweep={land.sweep} />
      </div>
      <div data-safe="title-line2" style={{position: 'absolute', inset: 0}}>
        <KLine w={w} left={W / 2} top={tailY} at={T.hit316 - 0.25} text="left a month." size={w.ts.headline} color={p.ink} anchor="center" lines={['left a month.']} role="display" />
      </div>

      {/* the three "After ..." lines: centred under the hero, each on its spoken word */}
      <div style={{position: 'absolute', left: w.safe.left, width: w.safe.width, top: afterY, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', gap: 120 * k}}>
        {afters.map((a) => {
          const kk = spring(local, a.at, 0.5);
          return (
            <div key={a.id} data-safe={`after-${a.id}`} style={{...w.ts.after, fontSize: (w.ts.after as {fontSize: number}).fontSize * 1.1, display: 'flex', alignItems: 'center', gap: '0.4em', lineHeight: 1.1, whiteSpace: 'nowrap', opacity: kk, transform: `translateY(${(1 - kk) * 48 * k}px)`}}>
              <span style={{width: '0.5em', height: '0.5em', flex: 'none', borderRadius: '0.15em', background: `linear-gradient(${w.lit}deg, ${mixHex(a.band, p.ink, 0.35)}, ${a.band} 45%, ${mixHex(a.band, p.deep, 0.4)})`}} />
              <span>After <span style={{color: a.text}}>{a.word}</span>.</span>
            </div>
          );
        })}
      </div>

      {/* slab labels: name and amount, never below 36 px at 1080p (name 96 px at 4K = 48 px at 1080p) */}
      {items.slice(0, 3).map((it, i) => {
        const front = P([(xs[i].x0 + xs[i].x1) / 2, 0, 0]);
        const name = it.id === 'rent' ? 'Rent' : it.id === 'daycare' ? 'Daycare' : 'Tax';
        const kk = it.key * kCam;
        return (
          <div key={it.id} data-safe={`label-${it.id}`} style={{position: 'absolute', left: front.x, top: front.y + 36 * k, transform: `translate(-50%, ${(1 - it.key) * 36 * k}px)`, opacity: kk, textAlign: 'center', whiteSpace: 'nowrap'}}>
            <div style={{...w.ts.label, fontSize: slabName, lineHeight: 1.1, color: p.ink2}}>{name}</div>
            <div style={{...w.ts.figure, fontSize: slabAmount, lineHeight: 1.05}}>{`${MINUS}${usd(it.value)}`}</div>
          </div>
        );
      })}
      </div>
    </Backdrop>
  );
};
