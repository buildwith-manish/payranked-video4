// MapWorld: ONE pure function of ABSOLUTE film time `t` (seconds) shared by all 15 countdown scenes.
// Every countdown scene renders <MapWorld w={w} t={t} /> with no scene-local overrides. We re-root ClockProvider at
// t0 = 0 so kit text components (RevealText / NumberText / HeroNumeral) also receive absolute start times — during each
// 0.5 s scene overlap both scenes draw identical pixels and the sequence dissolve disappears.
import React, {useMemo} from 'react';
import type {GeoProjection} from 'd3-geo';
import {MapViewProvider, fitUsOutline, useBakedTopo} from 'ios-motion-kit';
import {ClockProvider} from '../clock';
import {Backdrop} from '../pieces';
import {KLine} from '../text';
import {mixHex, rgba, type World} from '../tokens';
import {SCENE_START} from '../timeline';
import {CITIES} from './cities';
import {MapPins} from './MapPins';
import {MapStage} from './MapStage';
import {getMapPath} from './path';
import {clamp01, makeGroundView, smoothstep} from './projection';

export interface MapWorldProps {
  w: World;
  /** Absolute seconds on the composition timeline. */
  t: number;
}

/** Left edge of the map-side safe zone (right of the persistent ladder). */
export const MAP_ZONE_LEFT = 1060; // 4K canvas px (= 530 design px)

export const activeCityIndexAt = (t: number): number => {
  let idx = -1;
  for (const c of CITIES) if (t >= c.cue.rankHit - 0.35) idx = c.i;
  return idx;
};

/** 0 at #10 → 1 at #1, spring-smoothed along the countdown. */
export const escalationAt = (t: number): number => {
  const s = smoothstep(CITIES[0].sceneStart, CITIES[9].cue.name, t);
  return clamp01(s);
};

const MapWorldInner: React.FC<MapWorldProps & {projection: GeoProjection}> = ({w, t, projection}) => {
  const outlineTopo = useBakedTopo('outline.json');
  const statesTopo = useBakedTopo('states.json');
  const countiesTopo = useBakedTopo('counties.json');
  const cbsaTopo = useBakedTopo('cbsa.json');

  const path = useMemo(() => getMapPath(projection, w.theme.canvas), [projection, w.theme.canvas]);
  const gp = path.at(t);
  const frame = Math.round(t * w.fps);
  const gv = useMemo(() => makeGroundView(w.theme.canvas, projection, gp, frame), [w.theme.canvas, projection, gp, frame]);

  const activeIndex = activeCityIndexAt(t);
  const active = activeIndex >= 0 ? CITIES[activeIndex] : null;
  const escalation = escalationAt(t);
  const intro = t < CITIES[0].sceneStart;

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

        {/* upright screen-space HUD layer (never inside the 3D ground transform) */}
        <div data-qa-safe="brand" style={{position: 'absolute', left: w.safe.left, top: w.safe.top, ...w.ts.eyebrow, lineHeight: 1}}>PayRanked</div>
        {intro ? (
          <KLine
            w={w}
            left={MAP_ZONE_LEFT + w.px(16)}
            top={w.safe.top + w.px(92)}
            at={SCENE_START['countdown-intro'] + 0.35}
            text="Which city leaves the least — and the most?"
            lines={['Which city leaves the least', '— and the most?']}
            size={w.ts.headline}
            color={w.p.ink}
            anchor="left"
            maxWidth={w.W - w.safe.right - (MAP_ZONE_LEFT + w.px(16))}
            boxProps={{'data-qa-safe': 'map-title', 'data-qa-role': 'label'}}
          />
        ) : active ? (
          <KLine
            key={active.id}
            w={w}
            left={MAP_ZONE_LEFT + w.px(16)}
            top={w.safe.top + w.px(38)}
            at={active.cue.rankHit}
            text={`#${active.rank}  ${active.name}`}
            size={w.ts.headline}
            color={w.p.ink}
            anchor="left"
            maxWidth={w.W - w.safe.right - (MAP_ZONE_LEFT + w.px(16))}
            boxProps={{'data-qa-safe': 'map-title', 'data-qa-role': 'label'}}
          />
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
