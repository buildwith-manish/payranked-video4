// MapWorld: ONE pure function of ABSOLUTE film time `t` (seconds) shared by all 15 countdown scenes.
// Every countdown scene renders <MapWorld w={w} t={t} /> with no scene-local overrides. We re-root ClockProvider at
// t0 = 0 so kit text components (RevealText / NumberText / HeroNumeral) also receive absolute start times — during each
// 0.5 s scene overlap both scenes draw identical pixels and the sequence dissolve disappears.
import React, {useMemo} from 'react';
import type {GeoProjection} from 'd3-geo';
import {MapViewProvider, fitUsOutline, useBakedTopo} from 'ios-motion-kit';
import {MapCalloutsVertical} from '../../shorts/MapCalloutsVertical';
import {ClockProvider} from '../clock';
import {Backdrop} from '../pieces';
import {KLine} from '../text';
import {mixHex, rgba, spring, type World} from '../tokens';
import {SCENE_DURATION, SCENE_START} from '../timeline';
import {CITIES} from './cities';
import {buildColumns} from './columnGeometry';
import {buildDeltaArcs, DeltaArcs} from './DeltaArcs';
import {activeCityIndexAt, escalationAt, spokenCityIndexAt} from './escalation';
import {MAP_ZONE_LEFT} from './layout';
import {MapCallouts} from './MapCallouts';
import {MapColumns} from './MapColumns';
import {MapPins} from './MapPins';
import {MapStage} from './MapStage';
import {getMapPath} from './path';
import {makeGroundView} from './projection';
import {LADDER_RIGHT, RankingLadder} from './RankingLadder';

export {MAP_ZONE_LEFT} from './layout';
export {activeCityIndexAt, escalationAt, spokenCityIndexAt} from './escalation';

export interface MapWorldProps {
  w: World;
  /** Absolute seconds on the composition timeline. */
  t: number;
}

/** Delta arcs (dashed route + "$X less than" callout) are off: they collided with the ring and the number. Comparison returns on recap beats. */
const SHOW_DELTA_ARCS = false;

/** 0..1: the ranking ladder is earned only on the halfway recap and the closing pull-back, never on single-city beats. */
const ladderAt = (t: number): number => {
  const win = (a: number, b: number): number => spring(t, a, 0.4) * (1 - spring(t, b - 0.45, 0.4));
  const hs = SCENE_START['countdown-halfway'], he = hs + SCENE_DURATION['countdown-halfway'];
  const ls = SCENE_START['countdown-1'], le = ls + SCENE_DURATION['countdown-1'];
  const halfway = hs === undefined ? 0 : win(hs, he);
  const closing = ls === undefined ? 0 : spring(t, le - 2.6, 0.5);
  return Math.max(halfway, closing);
};

/** City reveal: the rank pops in a glass tile, then the name slides out beside it and an accent line draws under it. */
const RankBadge: React.FC<{w: World; t: number; at: number; rank: number; name: string; opacity: number}> = ({w, t, at, rank, name, opacity}) => {
  const pop = spring(t, at - 0.05, 0.45);
  const slide = spring(t, at + 0.15, 0.55);
  const line = spring(t, at + 0.35, 0.7);
  const accent = rank === 1 ? w.p.daycareText : w.p.leftText;
  const meaning = rank === 1 ? 'Least money left' : rank === 10 ? 'Most money left' : 'Money left ranking';
  // Portrait: literal canvas px (1080 wide), so the badge reads on a phone. Same springs and timing.
  const v = w.layout === 'vertical' && w.H > w.W;
  const s = (landscape: number, vertical: number): number => (v ? vertical * (w.W / 1080) : w.px(landscape));
  return (
    <div data-qa-safe="map-title" style={{position: 'absolute', left: w.safe.left, top: w.safe.top + s(62, 76), display: 'flex', alignItems: 'center', gap: s(28, 32), opacity, fontFamily: (w.ts.headline as {fontFamily?: string}).fontFamily}}>
      <div style={{width: s(168, 220), height: s(132, 170), borderRadius: s(24, 30), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * pop})`, opacity: Math.min(1, pop * 2), background: `linear-gradient(135deg, ${rgba(accent, 0.28)}, ${rgba(w.p.ink, 0.05)})`, border: `${w.px(2.5)}px solid ${rgba(accent, 0.7)}`, boxShadow: `0 0 ${w.px(40)}px ${rgba(accent, 0.35)}`, fontSize: s(80, 100), fontWeight: 800, color: w.p.ink}}>
        #{rank}
      </div>
      <div style={{opacity: slide, transform: `translateX(${(1 - slide) * -w.px(40)}px)`}}>
        <div style={{fontSize: s(34, 46), fontWeight: 700, lineHeight: 1.1, color: accent}}>{meaning}</div>
        <div style={{fontSize: s(84, 120), fontWeight: 800, lineHeight: 1.1, color: w.p.ink, whiteSpace: 'nowrap'}}>{name}</div>
        <div style={{height: w.px(6), width: `${line * 100}%`, borderRadius: w.px(3), background: `linear-gradient(90deg, ${accent}, ${rgba(accent, 0)})`}} />
      </div>
    </div>
  );
};

const MapWorldInner: React.FC<MapWorldProps & {projection: GeoProjection}> = ({w, t, projection}) => {
  const outlineTopo = useBakedTopo('outline.json');
  const statesTopo = useBakedTopo('states.json');
  const countiesTopo = useBakedTopo('counties.json');
  const cbsaTopo = useBakedTopo('cbsa.json');

  const path = useMemo(() => getMapPath(projection, w.theme.canvas, w.layout), [projection, w.theme.canvas, w.layout]);
  const gp = path.at(t);
  const frame = Math.round(t * w.fps);
  const gv = useMemo(() => makeGroundView(w.theme.canvas, projection, gp, frame), [w.theme.canvas, projection, gp, frame]);

  const latestIndex = activeCityIndexAt(t);
  const activeIndex = spokenCityIndexAt(t);
  const active = activeIndex >= 0 ? CITIES[activeIndex] : null;
  const titleOut = active && active.i < CITIES.length - 1 ? 1 - spring(t, active.sceneEnd - 0.45, 0.3) : 1;
  const escalation = escalationAt(t);
  const intro = t < CITIES[0].sceneStart;
  const columns = buildColumns(t, gv, activeIndex, w.W, w.H);
  const arcs = SHOW_DELTA_ARCS ? buildDeltaArcs(t, gv, columns, activeIndex, w) : [];
  const ladderK = ladderAt(t);
  // Callout BOXES are placed once per city at a fixed reference pose (its \"left after tax\" beat) and stay locked to the screen; only leaders follow the ring.
  const portrait = w.layout === 'vertical' && w.H > w.W;
  const lockT = active ? active.cue.left : null;
  const lockGv = lockT === null ? null : makeGroundView(w.theme.canvas, projection, path.at(lockT), Math.round(lockT * w.fps));
  const lock = lockGv && lockT !== null ? {gv: lockGv, columns: buildColumns(lockT, lockGv, activeIndex, w.W, w.H)} : undefined;
  // Camera departure for the active city = first flight / cut / flag ease-out after its "left" beat; callouts exit before it.
  const departAt = active
    ? path.moves.find((m) => m.from > active.cue.left + 0.5 && (m.kind !== 'spring' || m.label.startsWith('flag:')))?.from
    : undefined;

  return (
    <Backdrop w={w}>
      {/* subtle cool vignette that deepens toward #1 (theme tokens only) */}
      <div
        data-qa-ignore=""
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: `radial-gradient(90% 90% at 60% 55%, ${rgba(w.p.deep, 0)} 40%, ${rgba(mixHex(w.p.deep, w.theme.colors.tint.a, 0.08 * escalation), 0.35 + 0.25 * escalation)} 100%)`,
        }}
      />
      <MapViewProvider value={gv.mapView}>
        {statesTopo && outlineTopo ? (
          <MapStage
            w={w} t={t} gv={gv}
            statesTopo={statesTopo} countiesTopo={countiesTopo} outlineTopo={outlineTopo} cbsaTopo={cbsaTopo}
            escalation={escalation}
            activeCbsa={gv.zoom >= 1.6 && active ? active.cbsa : null}
          />
        ) : null}
        <MapPins w={w} t={t} gv={gv} activeIndex={activeIndex} />
        <MapColumns w={w} gv={gv} columns={columns} escalation={escalation} />
        <DeltaArcs w={w} gv={gv} arcs={arcs} />

        {/* matte top + left scrims: state/county lines never cut behind the brand, headline or ranking ladder */}
        <div
          data-qa-ignore=""
          style={{
            position: 'absolute', left: 0, top: 0, width: w.W, height: portrait ? w.H * 0.27 : w.px(210), pointerEvents: 'none',
            background: `linear-gradient(180deg, ${rgba(w.p.deep, 0.94)} 0%, ${rgba(w.p.deep, 0.82)} 52%, ${rgba(w.p.deep, 0)} 100%)`,
          }}
        />
        <div
          data-qa-ignore=""
          style={{
            position: 'absolute', left: 0, top: 0, width: LADDER_RIGHT + w.px(70), height: w.H, pointerEvents: 'none', opacity: ladderK,
            background: `linear-gradient(90deg, ${rgba(w.p.deep, 0.9)} 0%, ${rgba(w.p.deep, 0.78)} 82%, ${rgba(w.p.deep, 0)} 100%)`,
          }}
        />

        {/* upright screen-space HUD layer (never inside the 3D ground transform) */}
        {ladderK > 0.01 ? (
          <div data-qa-ignore="" style={{position: 'absolute', inset: 0, opacity: ladderK, pointerEvents: 'none'}}>
            <RankingLadder w={w} t={t} activeIndex={latestIndex} escalation={escalation} />
          </div>
        ) : null}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - Math.min(1, ladderK * 3)}}>
          {portrait ? (
            <MapCalloutsVertical w={w} t={t} columns={columns} activeIndex={activeIndex} zoom={gv.zoom} departAt={departAt} />
          ) : (
            <MapCallouts w={w} t={t} gv={gv} columns={columns} arcs={arcs} activeIndex={activeIndex} lock={lock} departAt={departAt} />
          )}
        </div>
        <div data-qa-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, ...(portrait ? {fontSize: w.W * (40 / 1080)} : {}), lineHeight: 1}}>PayRanked</div>
        {intro && portrait ? (
          <KLine
            w={w}
            top={w.H * (480 / 1920)}
            at={SCENE_START['countdown-intro'] + 0.35}
            text="Which city leaves the least — and the most?"
            lines={['Which city leaves', 'the least —', 'and the most?']}
            size={{fontSize: w.W * (100 / 1080)}}
            color={w.p.ink}
            maxWidth={w.safe.width}
            boxProps={{'data-qa-safe': 'map-title'}}
          />
        ) : intro ? (
          <KLine
            w={w}
            left={MAP_ZONE_LEFT + w.px(16)}
            top={w.safe.top + w.px(160)}
            at={SCENE_START['countdown-intro'] + 0.35}
            text="Which city leaves the least — and the most?"
            lines={['Which city leaves the least', '— and the most?']}
            size={w.ts.headline}
            color={w.p.ink}
            anchor="left"
            maxWidth={w.W - w.safe.right - (MAP_ZONE_LEFT + w.px(16))}
            boxProps={{'data-qa-safe': 'map-title'}}
          />
        ) : active ? (
          <RankBadge w={w} t={t} at={active.cue.rankHit} rank={active.rank} name={active.name} opacity={titleOut * (1 - ladderK)} />
        ) : null}
      </MapViewProvider>
    </Backdrop>
  );
};

const fitUsProjection = (topo: unknown) => (topo ? fitUsOutline(topo) : null);

export const MapWorld: React.FC<MapWorldProps> = ({w, t}) => {
  const outlineTopo = useBakedTopo('outline.json');
  const projection = useMemo(() => fitUsProjection(outlineTopo), [outlineTopo]);
  return (
    <ClockProvider t={t} t0={0} fps={w.fps}>
      {projection ? <MapWorldInner w={w} t={t} projection={projection} /> : <Backdrop w={w} />}
    </ClockProvider>
  );
};
