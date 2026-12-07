// One city's set piece: one month monolith (~half frame height, same height for every rank), opaque rent/daycare/tax bills
// peeling top-down with springs + directional blur, the green remainder core (liquid OR lit-opaque) uncovered underneath,
// rolling tabular figures + small captions directly on the navy (no black label cards), ONE slow-push camera + sibling-only
// focus pull, and the remainder's sharedElement flight into its ranking-rail row.
import React from 'react';
import type {CSSProperties} from 'react';
import {cameraTransform, scaleStyle, type CameraState} from 'ios-motion-kit';
import {COUNTDOWN_CORE, COUNTDOWN_PERF} from '../../flags';
import {Backdrop} from '../pieces';
import {rgba, type World} from '../tokens';
import {
  edgePassAt,
  edgePassesFor,
  landingPulse,
  peelPose,
  remainderHandoff,
  siblingDefocus,
  smoothSpring,
} from './choreo';
import {activeCallout, activeLoss, calloutsFor, deltaTagFor} from './copy';
import {COUNTDOWN_CITIES, usd, type CountdownCity} from './data';
import {mixShares, sliceRects, sliceRectsFromShares, stageLayout, type BoxRect, type PeelKey, type SlabShares, type StageLayout} from './layout';
import {LitRollNumber} from './LitRollNumber';
import {DeltaTag, PeelSlice, RemainderCore, bandColor, bandTextColor, surfacePlan} from './materials';
import {RankingRail} from './Rail';

const layoutCache = new WeakMap<World, StageLayout>();
const layoutFor = (w: World): StageLayout => {
  let l = layoutCache.get(w);
  if (!l) {
    l = stageLayout(w, COUNTDOWN_CITIES);
    layoutCache.set(w, l);
  }
  return l;
};

const PEEL_KEYS: readonly PeelKey[] = ['tax', 'daycare', 'rent']; // paint bottom-most peelable first; rent is on top
const r3 = (n: number): number => Math.round(n * 1000) / 1000;

export interface CityStageProps {
  w: World;
  city: CountdownCity;
  /** Absolute film seconds. */
  t: number;
  /** Scene start in absolute film seconds. */
  start: number;
  /** Shared world camera (Phase B). Defaults to this city's standalone plan (Phase A). */
  cam?: CameraState;
  /** Previous slab shares to morph from on entry (Phase B city-to-city morph). */
  morphFrom?: SlabShares | null;
  /** 0..1 entry morph progress; 1 = settled on `city.share`. */
  morphK?: number;
  /** Draw Backdrop + PayRanked brand (false when hosted inside CountdownWorld). */
  chrome?: boolean;
  /** Draw the ranking rail (false when CountdownWorld owns the single persistent rail). */
  showRail?: boolean;
}

export const CityStage: React.FC<CityStageProps> = ({w, city, t, start, cam: camProp, morphFrom = null, morphK = 1, chrome = true, showRail = true}) => {
  const {p} = w;
  const local = t - start;
  const lay = layoutFor(w);
  const enterK = Math.min(1, Math.max(0, morphK));
  const rects = morphFrom && enterK < 1 ? sliceRectsFromShares(w, lay, mixShares(morphFrom, city.share, enterK)) : sliceRects(w, lay, city);
  const surfaces = surfacePlan(COUNTDOWN_CORE, COUNTDOWN_PERF);
  const poses = {
    rent: peelPose(w, city, 'rent', local),
    daycare: peelPose(w, city, 'daycare', local),
    tax: peelPose(w, city, 'tax', local),
  };
  const handoff = remainderHandoff(w, lay, city, t);
  const pulse = landingPulse(city, local);
  const cam = camProp ?? handoff.cam;
  const ghostBlur = siblingDefocus(w, city, local, 'peels');

  // Hosted inside CountdownWorld the monolith never unmounts on a cut: shares morph via enterK, unpeeled bills refill
  // bottom-up over enterK (no one-frame empty->full snap), and title/peels/figures still follow their own VO cues.
  // Standalone Phase A keeps the original entrance timing.
  const cueAppear = smoothSpring(local, Math.max(0, city.cue.name - 0.8), 0.65);
  const appear = chrome ? cueAppear * enterK : 1;
  const refillK = !chrome && enterK < 1 ? enterK : 1;
  const titleIn = smoothSpring(local, Math.max(0, city.cue.name - 0.6), 0.6) * enterK;
  const loss = activeLoss(city, local);
  const heroOn = local >= city.cue.left - 0.06;
  const heroIn = smoothSpring(local, city.cue.left - 0.06, 0.5);
  const callout = activeCallout(city, local);
  const calloutIn = callout ? smoothSpring(local, callout.at - 0.08, 0.55) : 0;
  const pillAt = city.cue.rollStart + city.cue.rollDuration + 0.15;
  const pillIn = smoothSpring(local, pillAt, 0.5);

  const isMiamiCompare = city.city === 'Miami' && city.cue.driver !== null && local >= city.cue.driver - 0.05 && local < city.cue.tax;
  const miamiK = city.cue.driver !== null ? smoothSpring(local, city.cue.driver, 0.65) : 0;
  const houstonNotch = city.city === 'Houston' && city.cue.driver !== null ? smoothSpring(local, city.cue.driver, 0.6) : 0;
  const rulerK = city.cue.needed !== null ? smoothSpring(local, city.cue.needed, 0.7) : 0;
  const halfPulse = city.cue.halfPay !== null
    ? smoothSpring(local, city.cue.halfPay, 0.4) * (1 - smoothSpring(local, city.cue.halfPay + 0.55, 0.45))
    : 0;
  const costShare = (city.rent + city.daycare) / city.incomeMonth;

  const titleStyle = scaleStyle(w.theme, 'title', {scale: 1.1, color: p.ink, weight: 'bold'});
  const locStyle = scaleStyle(w.theme, 'caption', {color: p.ink2, weight: 'regular'});
  const capStyle = scaleStyle(w.theme, 'label', {color: p.ink2, weight: 'regular'});
  const beatStyle = scaleStyle(w.theme, 'title', {scale: 0.8, color: p.ink, weight: 'bold'});
  const pillStyle = scaleStyle(w.theme, 'caption', {color: p.leftText, weight: 'medium', tabular: true});

  const slab = lay.slab;
  const pool = lay.slab.pool;

  // Previous ranks' bars echoed behind the monolith + a soft key-light pool: gives liquid glass real colour/shape to refract.
  const historyBars = COUNTDOWN_CITIES.filter((c) => c.i < city.i).slice(-3);
  // Camera-local box: follows the morphing base until enterK = 1 (then identical to handoff.localRect), attached to the
  // slab before launch and inverse-mapped during flight so landing on the un-pushed rail has zero pop.
  const coreRect: Required<BoxRect> = !handoff.active && !handoff.complete && enterK < 1
    ? {x: rects.left.x, y: rects.left.y, width: rects.left.width, height: rects.left.height, radius: rects.left.radius ?? slab.radius}
    : handoff.localRect;
  const coreJoined = !handoff.active && !handoff.complete && poses.tax.progress < 0.45;
  const passes = edgePassesFor(city, calloutsFor(city).map((l) => l.at));
  const pass = edgePassAt(passes, local);
  const exposedY = poses.rent.progress < 0.6 ? rects.rent.y : poses.daycare.progress < 0.6 ? rects.daycare.y : poses.tax.progress < 0.6 ? rects.tax.y : rects.left.y;

  const centreBox = (x: number, y: number): CSSProperties => ({position: 'absolute', left: x, top: y, transform: 'translateY(-50%)'});

  const body = (
    <>
      {chrome ? <div data-safe="brand" style={{...centreBox(lay.brand.x, lay.brand.y), ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div> : null}
      <div data-safe="title" style={{...centreBox(lay.title.x, lay.title.y), ...titleStyle, lineHeight: 1.05, whiteSpace: 'nowrap', opacity: titleIn, transform: `translateY(calc(-50% + ${(1 - titleIn) * w.px(14)}px))`}}>
        <span style={{...w.ts.hero(0.42), color: p.leftText, marginRight: w.px(16)}}>{`#${city.rank}`}</span>
        <span>{city.displayName}</span>
      </div>
      <div data-safe="location" style={{...centreBox(lay.location.x, lay.location.y), ...locStyle, lineHeight: 1.15, whiteSpace: 'nowrap', opacity: titleIn}}>
        {`${city.state} · one month of family pay`}
      </div>

      {/* Camera world: transform only. Never opacity < 1 and never a CSS filter on this ancestor of the glass core. */}
      <div data-camera-move={city.move} style={{position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: cameraTransform(cam)}}>
        {/* Key-light pool + soft floor contact + prior bars behind the slab (siblings painted BEHIND the core). */}
        <div
          aria-hidden
          style={{
            position: 'absolute', left: pool.cx - pool.rx, top: pool.cy - pool.ry, width: pool.rx * 2, height: pool.ry * 2,
            background: `radial-gradient(closest-side, ${rgba(p.lift, 0.72)} 0%, ${rgba(p.lift, 0.28)} 48%, ${rgba(p.lift, 0)} 100%)`,
          }}
        />
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            filter: ghostBlur > 0 ? `blur(${ghostBlur}px)` : undefined,
          }}
        >
          {historyBars.map((h, idx) => {
            // Low behind the core / light pool ONLY: peeks out to the right of the monolith base so liquid has real colour
            // to refract, never floating as stray dashes inside the peeled upper slot (run 47833073234).
            const yy = slab.bottom - slab.height * (0.05 + idx * 0.085) - w.px(10);
            const ww = slab.width * (0.85 + 0.95 * h.railShare);
            return (
              <div
                key={h.id}
                style={{
                  position: 'absolute', left: slab.x + slab.width * 0.22, top: yy, width: ww, height: w.px(14), borderRadius: w.px(7),
                  background: `linear-gradient(90deg, ${rgba(p.left, 0.3)}, ${rgba(p.left, 0.16)} 45%, ${rgba(p.rent, 0.08)} 80%, ${rgba(p.rent, 0)})`,
                }}
              />
            );
          })}
          {/* Peeled slot ghosts keep each bill's original share legible (Miami blue > coral; Houston thin tax; DC >2x coral). */}
          {(['rent', 'daycare', 'tax'] as const).map((k) => {
            const r = rects[k];
            const g = smoothSpring(local, poses[k].at + 0.18, 0.5);
            if (g <= 0) return null;
            const col = bandColor(w, k);
            const emph = city.city === 'Miami' && (k === 'rent' || k === 'daycare') ? miamiK : 0;
            const bw = w.px(2.5 + 2.5 * emph);
            return (
              <React.Fragment key={k}>
                <div style={{position: 'absolute', left: r.x, top: r.y, width: r.width, height: Math.max(w.px(2), r.height - w.px(1.5)), background: rgba(col, 0.05 + 0.06 * g + 0.05 * emph), opacity: g}} />
                <div style={{position: 'absolute', left: r.x + r.width + w.px(10), top: r.y + r.height * (1 - g) * 0.5, width: bw, height: Math.max(w.px(2), r.height * g), borderRadius: bw / 2, background: rgba(col, 0.45 + 0.45 * emph)}} />
              </React.Fragment>
            );
          })}
        </div>

        <div
          aria-hidden
          style={{
            position: 'absolute', left: slab.x - w.px(36) + w.cast.x * w.px(24), top: slab.floorY - w.px(14) + w.cast.y * w.px(10),
            width: slab.width + w.px(96), height: w.px(44),
            background: `radial-gradient(closest-side, ${rgba(p.deep, 0.82)} 0%, ${rgba(p.deep, 0.35)} 55%, ${rgba(p.deep, 0)} 100%)`,
          }}
        />

        {/* One-month slot guide: identical height on every rank; hairline frame + peeled interface ticks. */}
        <div
          aria-hidden
          style={{
            position: 'absolute', left: slab.x, top: slab.top, width: slab.width, height: slab.height, borderRadius: slab.radius,
            boxShadow: `inset 0 0 0 ${w.px(1)} ${rgba(p.ink, 0.12 * appear)}`,
            background: rgba(p.deep, 0.22 * appear),
          }}
        />
        {appear > 0.02 ? (
          <>
            <div aria-hidden style={{position: 'absolute', left: slab.x + w.px(6), top: rects.daycare.y, width: slab.width - w.px(12), height: w.px(1), background: rgba(p.ink, 0.16 * appear * (1 - poses.rent.progress))}} />
            <div aria-hidden style={{position: 'absolute', left: slab.x + w.px(6), top: rects.tax.y, width: slab.width - w.px(12), height: w.px(1), background: rgba(p.ink, 0.16 * appear * (1 - poses.daycare.progress))}} />
            <div aria-hidden style={{position: 'absolute', left: slab.x + w.px(6), top: rects.left.y, width: slab.width - w.px(12), height: w.px(1), background: rgba(p.left, 0.35 * appear * (1 - poses.tax.progress))}} />
          </>
        ) : null}

        {/* Green footprint once the carried core has left for the rail (fading out during the next hosted refill). */}
        {handoff.complete || refillK < 1 ? (
          <div aria-hidden style={{position: 'absolute', left: rects.left.x, top: rects.left.y, width: rects.left.width, height: rects.left.height, borderRadius: rects.left.radius ?? slab.radius, background: rgba(p.left, handoff.complete ? 0.16 : 0.16 * (1 - refillK)), boxShadow: `inset 0 0 0 ${w.px(1)} ${rgba(p.left, handoff.complete ? 0.3 : 0.3 * (1 - refillK))}`}} />
        ) : null}

        {/* The ONE green remainder object: sits at the monolith base, then IS the morphing sharedElement into its rail row. */}
        {!handoff.complete && appear > 0.01 ? (
          <RemainderCore w={w} rect={coreRect} material={surfaces.core} sweep={handoff.active ? 1 : pulse.sweep} joined={coreJoined} safeName={handoff.active ? undefined : 'remainder-core'} />
        ) : null}

        {/* Opaque bills above the core; directional blur wraps ONLY each moving opaque bill. */}
        {PEEL_KEYS.map((k) => <PeelSlice key={k} w={w} rect={rects[k]} pose={poses[k]} slabRadius={slab.radius} growK={poses[k].progress === 0 ? refillK : 1} />)}

        {/* Bounded exposed-edge light pass (bridges >1.2 s post-entrance VO gaps; null at exact rest). Opaque sibling, never an ancestor of glass. */}
        {pass && appear > 0.05 ? (
          <div
            aria-hidden
            style={{
              position: 'absolute', left: slab.x + slab.width * pass.x - w.px(32), top: exposedY - w.px(1),
              width: w.px(64), height: w.px(2.5), borderRadius: w.px(1.5), opacity: pass.opacity * appear, pointerEvents: 'none',
              background: `linear-gradient(90deg, ${rgba(p.ink, 0)} 0%, ${rgba(p.ink, 0.78)} 50%, ${rgba(p.ink, 0)} 100%)`,
            }}
          />
        ) : null}

        {/* Houston: take-home line at the net-tax / remainder interface — cheap care + thin tax sit on the lowest take-home. */}
        {houstonNotch > 0 ? (
          <>
            <div aria-hidden style={{position: 'absolute', left: slab.x - w.px(10) * houstonNotch, top: rects.left.y - w.px(1), width: (slab.width + w.px(20)) * houstonNotch, height: w.px(2), borderRadius: w.px(1), background: rgba(p.taxText, 0.85)}} />
            <div data-safe="takehome-tag" style={{position: 'absolute', left: slab.x + w.px(2), top: rects.tax.y - w.px(28), width: slab.width - w.px(16), textAlign: 'left', transform: 'translateY(-100%)', ...scaleStyle(w.theme, 'caption', {color: p.taxText, weight: 'medium'}), lineHeight: 1.1, opacity: houstonNotch}}>
              take-home line
            </div>
          </>
        ) : null}

        {/* Half-pay shortfall ruler (Houston / Chicago / DC): top-down rent+daycare share vs 50%, labelled inside the empty slot. */}
        {city.cue.needed !== null && rulerK > 0 ? (
          <>
            <div aria-hidden style={{position: 'absolute', left: slab.x - w.px(26), top: slab.top, width: w.px(18 + 10 * halfPulse), height: Math.max(w.px(3), slab.height * costShare * rulerK), borderLeft: `${w.px(3)}px solid ${rgba(p.daycare, 0.85)}`, borderBottom: `${w.px(3)}px solid ${rgba(p.daycare, 0.85)}`}} />
            <div aria-hidden style={{position: 'absolute', left: slab.x + w.px(10), top: slab.top + slab.height * costShare * rulerK, width: (slab.width - w.px(102)) * rulerK, height: w.px(1.5), background: rgba(p.daycare, 0.55 * poses.tax.progress)}} />
            <div data-safe="cost-share-tag" style={{position: 'absolute', left: slab.x + slab.width - w.px(76), top: slab.top + slab.height * costShare * rulerK, width: w.px(64), textAlign: 'right', transform: 'translateY(-50%)', ...scaleStyle(w.theme, 'caption', {color: p.daycareText, weight: 'medium', tabular: true}), lineHeight: 1.1, opacity: rulerK * poses.tax.progress}}>
              {`${Math.round(costShare * 100)}%`}
            </div>
            <div aria-hidden style={{position: 'absolute', left: slab.x - w.px(26) - w.px(6) * halfPulse, top: slab.top + slab.height * 0.5, width: slab.width - w.px(90) + w.px(26) + w.px(6) * halfPulse, height: w.px(1.5 + halfPulse), background: rgba(p.ink, (0.42 + 0.35 * halfPulse) * rulerK * poses.tax.progress)}} />
            <div data-safe="half-pay-tag" style={{position: 'absolute', left: slab.x + slab.width - w.px(76), top: slab.top + slab.height * 0.5, width: w.px(64), textAlign: 'right', transform: `translateY(-50%) scale(${r3(1 + 0.06 * halfPulse)})`, transformOrigin: '100% 50%', ...scaleStyle(w.theme, 'caption', {color: halfPulse > 0.2 ? p.ink : p.ink2, weight: 'medium', tabular: true}), lineHeight: 1.1, opacity: rulerK * poses.tax.progress}}>
              50%
            </div>
          </>
        ) : null}
      </div>

      {/* Figure column: one slot. Loss (minus sign) while bills peel -> green remainder roll with landing pulse + sweep. */}
      {loss && !heroOn && !isMiamiCompare ? (
        <div data-safe="loss-figure" style={{...centreBox(lay.figure.x, lay.figure.y), opacity: smoothSpring(local, loss.at - 0.05, 0.4)}}>
          <div style={{transform: `translateY(${(1 - smoothSpring(local, loss.at - 0.05, 0.45)) * w.px(16)}px)`, transformOrigin: '0% 50%'}}>
            <LitRollNumber w={w} value={Math.round(loss.amount)} from={Math.round(loss.amount)} at={0} duration={0.01} prefix="−$" fontSize={lay.figure.lossSize} color={bandTextColor(w, loss.key)} />
          </div>
          <div style={{...capStyle, lineHeight: 1.15, marginTop: w.px(14), color: p.ink2}}>{loss.label}</div>
        </div>
      ) : null}

      {/* Miami's deliberate beat: blue rent slice vs coral daycare slice, compared directly on the background. */}
      {isMiamiCompare ? (
        <div data-safe="miami-compare" style={{...centreBox(lay.figure.x, lay.figure.y - w.px(10)), opacity: miamiK}}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: w.px(18), transform: `translateY(${(1 - miamiK) * w.px(14)}px)`}}>
            <span style={{...scaleStyle(w.theme, 'figure', {color: p.rentText, tabular: true}), fontSize: w.px(68), lineHeight: 1.1}}>{usd(city.rent)}</span>
            <span style={{...capStyle, color: p.rentText}}>rent</span>
          </div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: w.px(18), marginTop: w.px(16), opacity: 0.92}}>
            <span style={{...scaleStyle(w.theme, 'figure', {color: p.daycareText, tabular: true}), fontSize: w.px(60), lineHeight: 1.1}}>{usd(city.daycare)}</span>
            <span style={{...capStyle, color: p.daycareText}}>daycare</span>
          </div>
        </div>
      ) : null}

      {heroOn ? (
        <div
          data-safe="hero-left"
          data-qa-role="hero"
          style={{
            position: 'absolute', left: lay.figure.x, top: lay.figure.y - lay.figure.heroSize * 0.56,
            // Explicit px: a bare React lineHeight number is UNITLESS (340.48 = 340.48 x 304px = 103,506px line box,
            // pushing every glyph layer to y=52,653px in run 47839422708 while DOM boxes stayed non-zero).
            fontSize: lay.figure.heroSize, lineHeight: `${lay.figure.heroSize * 1.12}px`,
            opacity: heroIn,
          }}
        >
          <div style={{transform: `scale(${r3(pulse.scale)})`, transformOrigin: '0% 50%'}}>
            <LitRollNumber
              w={w}
              value={city.left}
              from={0}
              at={city.cue.rollStart}
              duration={city.cue.rollDuration}
              prefix="$"
              fontSize={lay.figure.heroSize}
              color={p.left}
              sweep={pulse.sweep}
            />
          </div>
        </div>
      ) : null}
      {heroOn ? (
        <div data-safe="hero-caption" style={{...centreBox(lay.figure.x, lay.figure.captionY), ...capStyle, lineHeight: 1.15, opacity: heroIn, whiteSpace: 'nowrap'}}>
          left a month, after tax
        </div>
      ) : null}

      {/* At most ONE short delta pill, after the roll lands. */}
      <DeltaTag w={w} x={lay.deltaPill.x} y={lay.deltaPill.y} height={lay.deltaPill.height} kind={surfaces.pill} present={local >= pillAt} opacity={pillIn}>
        <span data-safe="delta-pill" style={{...pillStyle, lineHeight: 1.1}}>{deltaTagFor(city)}</span>
      </DeltaTag>

      {/* One direct-on-background narrative caption (no black label card). */}
      {callout ? (
        <div
          key={callout.at}
          data-safe="callout"
          style={{
            ...centreBox(lay.callout.x, lay.callout.y),
            width: lay.callout.maxWidth,
            ...beatStyle,
            lineHeight: 1.18,
            color: p.ink,
            opacity: calloutIn,
            transform: `translateY(calc(-50% + ${(1 - calloutIn) * w.px(12)}px))`,
          }}
        >
          {callout.text}
        </div>
      ) : null}

      {/* Ranking rail sits OUTSIDE the moving/peeling wrappers: never blurred, never faded by an ancestor. */}
      {showRail ? <RankingRail w={w} lay={lay} active={city} local={local} handoff={handoff} surface={surfaces.rail} /> : null}
    </>
  );
  return chrome ? <Backdrop w={w}>{body}</Backdrop> : body;
};
