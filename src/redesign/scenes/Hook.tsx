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

/**
 * layout="vertical" (1080x1920): the slabs stack as a column of bars under the numeral (rent, daycare, tax, then the green sliver at the bottom),
 * bar length proportional to value (daycare = 100 cm). The camera is nearly top-down, far away and narrow (little perspective, so the bars' left
 * edges line up), pitched up slightly by VERT.tilt at the start; the bars fade in as they rise, so none is ever cut off at the bottom edge. Landscape does not read any of this.
 */
const VERT = {pitch: 15.4, depth: 2.2, thick: 2.2, elev: 55, dist: 1200, fov: 6, tilt: 0.5} as const;
const VERT_CENTRE: V3 = [50, (3 * VERT.pitch + VERT.depth) / 2, 0];
const VERT_POS: V3 = [50, VERT_CENTRE[1] - Math.cos((VERT.elev * Math.PI) / 180) * VERT.dist, Math.sin((VERT.elev * Math.PI) / 180) * VERT.dist];

/** The one spoken-word beat this scene computes (the rest — $93,000, $316, rent/daycare/tax — are the fixed estimates in
 * src/lookdev/timing.ts, already read directly by src/audio/sceneSfx.ts). Pure (no frame/local in). */
export const hookBeats = () => ({tYear: said('hook', 0, L1, 'a year')});

export const Hook: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const k = H / 2160; // look-dev numbers were set at 4K
  const vertical = layout === 'vertical';
  const vs = W / 1080; // design px of the 1080-wide portrait frame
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
  // one slab per item: a row along x (landscape) or a column of bars stacked in depth (vertical, rent farthest, the sliver nearest)
  const slabs = items.map((it, i) => (vertical
    ? {x0: 0, x1: (it.value / DATA.daycare) * 100, y0: (3 - i) * VERT.pitch, y1: (3 - i) * VERT.pitch + VERT.depth, h: VERT.thick}
    : {x0: xs[i].x0, x1: xs[i].x1, y0: 0, y1: DEPTH, h: THICK}));
  const camPos = vertical ? VERT_POS : POS;
  const camAim = vertical ? VERT_CENTRE : AIM;
  const camFov = vertical ? VERT.fov : FOV;
  const endCam: Cam = {pos: camPos, aim: camAim, fov: camFov};
  const cam: Cam = {pos: camPos, aim: pitched(camPos, camAim, (vertical ? VERT.tilt : TILT_DEG) * (1 - kCam)), fov: camFov};
  const corners: V3[] = [];
  for (const sl of slabs) for (const px of [sl.x0, sl.x1]) for (const py of [sl.y0, sl.y1]) for (const pz of [0, sl.h]) corners.push([px, py, pz]);
  // vertical: the column sits between the numeral's tail and the caption zone (y 858..1250 at 1080x1920), full safe width
  const region = vertical
    ? {x: w.safe.left, y: H * 0.447, w: w.safe.width, h: H * 0.204} // y 858..1250
    : {x: w.safe.left + 40 * k, y: H * 0.545, w: w.safe.width - 80 * k, h: H * 0.205};
  const fit = fitToRegion(makeProject(endCam, W, H), corners, region);
  const P = makeProject(cam, W, H, fit);
  const fs = slabs[vertical ? 1 : 2];
  const focusDist = Math.hypot(...[ (fs.x0 + fs.x1) / 2 - camPos[0], (fs.y0 + fs.y1) / 2 - camPos[1], 0 - camPos[2] ]);
  const boxes: BoxSpec[] = items.map((it, i) => {
    const b: BoxSpec = {id: it.id, x0: slabs[i].x0, x1: slabs[i].x1, y0: slabs[i].y0, y1: slabs[i].y1, h: slabs[i].h, color: mixHex(p.neutral, it.band, it.key), ...(vertical ? {opacity: Math.min(1, kCam * 1.4)} : {})};
    return {...b, blur: dofBlur(cam, b, focusDist, vertical ? 1.6 : 2.6 * H / 1080)};
  });
  // the floor stays in front of the camera (y0 > camera y) and is wide enough that its side edges are never on screen
  const floor = {x0: -3000, x1: 3000, y0: vertical ? -100 : -30, y1: 4000};

  // ---- text layout: start (typography) -> end (slabs revealed) ----
  // vertical: "They have" above, the $316 at about 0.85 of the width (the estimate under-reads the real glyph widths by ~7 %), "left a month." below
  const headY = vertical ? mix(H * 0.22, H * 0.163, kHero) : mix(H * 0.17, H * 0.105, kHero);
  const heroY = vertical ? mix(H * 0.37, H * 0.275, kHero) : mix(H * 0.44, H * 0.275, kHero);
  const heroScale = vertical ? 1 : mix(1, 0.46, kHero);
  const heroFs0 = fitFontSize(w, usd(DATA.left), vertical ? 0.797 : 0.6);
  // the tail sits a fixed gap under the numeral's own box, so the two never collide while the hero travels up
  // (vertical: under the glyphs, which are about 0.72 of the font size tall)
  const tailY = vertical ? heroY + heroFs0 * 0.36 + 62 * vs : heroY + heroFs0 * heroScale * 0.5 + w.px(46);
  const afterY = mix(H * 0.9, H * 0.485, kCam);
  const centred: React.CSSProperties = {position: 'absolute', left: W / 2, whiteSpace: 'nowrap', textAlign: 'center'};

  // leader from the hero to the green sliver (drawn once the camera has settled)
  const lead = spring(local, TILT.start + 1.0, 0.9);
  const tf = P([slabs[3].x1 - 0.5, slabs[3].y0 + (slabs[3].y1 - slabs[3].y0) * 0.45, slabs[3].h]);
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
      <SlabStage w={w} cam={cam} fit={fit} boxes={boxes} floor={floor} floorOpacity={Math.min(1, kCam * 2.2)} pool={vertical ? [50, 25, 0] : [ROW * 0.45, DEPTH * 0.5, 0]} unitPx={k * 2} />

      {/* hero <-> sliver: the same green, joined by a light leader */}
      {vertical ? null : <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={leader} fill="none" stroke={rgba(p.leftText, 0.9)} strokeWidth={5 * k} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lead} opacity={heroOp} />
        <circle cx={tf.x} cy={tf.y} r={16 * k} fill={p.leftText} opacity={lead * heroOp} />
        <circle cx={tf.x} cy={tf.y} r={46 * k} fill={rgba(p.left, 0.28)} opacity={lead * heroOp} />
      </svg>}

      <div data-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
      <div style={{position: 'absolute', right: w.safe.right, top: w.safe.top}}><FamilyMark w={w} t={local} at={0.5} size={w.px(26)} /></div>
      {/* headline words rise and unblur like every converted scene; sizes stay as they were (larger than the label role) */}
      <div data-safe="title-line1" style={{position: 'absolute', inset: 0}}>
        <KLine key={local < 4.15 ? 'earns' : 'have'} w={w} left={W / 2} top={headY} at={local < 4.15 ? 0 : 4.15} text={local < 4.15 ? 'This family earns about' : 'They have'} size={w.ts.headline} color={p.ink2} anchor="center" lines={[local < 4.15 ? 'This family earns about' : 'They have']} role="display" />
      </div>

      {/* $93,000, flat, then it steps aside */}
      <div data-safe="num-93000" style={{...centred, top: H * (vertical ? 0.42 : 0.43), ...(vertical ? {display: 'flex', flexDirection: 'column', alignItems: 'center'} : {}), transform: `translate(-50%, calc(-50% + ${(1 - in93) * 50 * k - outK * 60 * k}px)) scale(${0.96 + 0.04 * in93 - 0.04 * outK})`, opacity: in93 * (1 - outK)}}>
        {/* lit, not invisible: the flat ink fill sat at about 7 % contrast on the navy ground. The lit body (sweep 0, no roll)
            puts the numeral at ~6:1 against the backdrop while staying quiet next to the $316 hero that follows. */}
        <HeroNumeral w={w} value={DATA.annualStated} at={0} duration={0} fontSize={vertical ? fitFontSize(w, usd(DATA.annualStated), 0.74) : Number(w.ts.hero(1.7).fontSize)} prefix="$" sweep={0} />
        <span style={{...w.ts.label, fontSize: vertical ? 72 * vs : slabName, ...(vertical ? {marginTop: 28 * vs} : {marginLeft: 36 * k}), display: 'inline-block', opacity: kYear, transform: `translateY(${(1 - kYear) * 40 * k}px)`, filter: `blur(${(1 - kYear) * 10 * k}px)`}}>a year</span>
      </div>

      {/* the hero */}
      <div data-safe="hero-316" style={{...centred, top: heroY, transform: `translate(-50%, -50%) translateY(${(1 - Math.min(1, heroHit)) * 90 * k}px) scale(${(0.9 + 0.1 * Math.min(1.05, heroHit)) * heroScale})`, opacity: heroOp}}>
        <HeroNumeral w={w} value={DATA.left} at={T.hit316} duration={0} fontSize={heroFs0} tint="left" prefix="$" sweep={land.sweep} />
      </div>
      <div data-safe="title-line2" style={{position: 'absolute', inset: 0}}>
        <KLine w={w} left={W / 2} top={tailY} at={T.hit316 - 0.25} text="left a month." size={w.ts.headline} color={p.ink} anchor="center" lines={['left a month.']} role="display" />
      </div>

      {/* the three "After ..." lines: centred under the hero, each on its spoken word */}
      {vertical ? null : <div style={{position: 'absolute', left: w.safe.left, width: w.safe.width, top: afterY, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', gap: 120 * k}}>
        {afters.map((a) => {
          const kk = spring(local, a.at, 0.5);
          return (
            <div key={a.id} data-safe={`after-${a.id}`} style={{...w.ts.after, fontSize: (w.ts.after as {fontSize: number}).fontSize * 1.1, display: 'flex', alignItems: 'center', gap: '0.4em', lineHeight: 1.1, whiteSpace: 'nowrap', opacity: kk, transform: `translateY(${(1 - kk) * 48 * k}px)`}}>
              <span style={{width: '0.5em', height: '0.5em', flex: 'none', borderRadius: '0.15em', background: `linear-gradient(${w.lit}deg, ${mixHex(a.band, p.ink, 0.35)}, ${a.band} 45%, ${mixHex(a.band, p.deep, 0.4)})`}} />
              <span>After <span style={{color: a.text}}>{a.word}</span>.</span>
            </div>
          );
        })}
      </div>}

      {/* slab labels: name and amount, never below 36 px at 1080p (name 96 px at 4K = 48 px at 1080p) */}
      {vertical ? items.map((it, i) => {
        // one line above each bar, left-aligned on the bar's back-left corner: swatch, name, amount (the sliver is "Left $316", in the hero's green)
        const a = P([slabs[i].x0, slabs[i].y1, slabs[i].h]);
        const isLeft = it.id === 'left';
        const name = it.id === 'rent' ? 'Rent' : it.id === 'daycare' ? 'Daycare' : it.id === 'tax' ? 'Tax' : 'Left';
        const kk = it.key * kCam;
        return (
          <div key={it.id} data-safe={`label-${it.id}`} style={{position: 'absolute', left: a.x, top: a.y - 6 * vs, transform: `translateY(calc(-100% + ${(1 - it.key) * 28 * vs}px))`, opacity: kk, display: 'flex', alignItems: 'baseline', gap: 20 * vs, whiteSpace: 'nowrap', lineHeight: 1.05}}>
            <span style={{width: 26 * vs, height: 26 * vs, alignSelf: 'center', borderRadius: 7 * vs, background: `linear-gradient(${w.lit}deg, ${mixHex(it.band, p.ink, 0.35)}, ${it.band} 45%, ${mixHex(it.band, p.deep, 0.4)})`}} />
            <span style={{...w.ts.label, fontSize: 48 * vs, color: isLeft ? p.leftText : p.ink2}}>{name}</span>
            <span style={{...w.ts.figure, fontSize: 56 * vs, ...(isLeft ? {color: p.leftText} : {})}}>{isLeft ? usd(it.value) : `${MINUS}${usd(it.value)}`}</span>
          </div>
        );
      }) : items.slice(0, 3).map((it, i) => {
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
