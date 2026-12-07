// ONE absolute-time countdown world across all 15 `countdown-*` scenes (Phase B, behind COUNTDOWN_WORLD).
// RedesignSequence mounts a single instance while any countdown placement is live, so the 0.5 s scene overlaps never double
// the glass surfaces, never put backdrop-filter under an opacity < 1 scene-dissolve wrapper on internal cuts, and never cut
// a flying remainder (#8 Miami -> countdown-7, #2 New York -> countdown-flag). Pure function of absolute `t`.
import React from 'react';
import {COUNTDOWN_CORE, COUNTDOWN_PERF} from '../../flags';
import {ClockProvider} from '../clock';
import {Backdrop} from '../pieces';
import type {World} from '../tokens';
import {BridgeStage} from './BridgeStage';
import {CityStage} from './CityStage';
import {smoothSpring, worldCameraAt} from './choreo';
import {COUNTDOWN_CITIES} from './data';
import {stageLayout, type StageLayout} from './layout';
import {surfacePlan} from './materials';
import {RankingRail} from './Rail';
import {CITY_MORPH_RESPONSE, railViewAt, stageAt, type StageSpec} from './schedule';

const layoutCache = new WeakMap<World, StageLayout>();
export const worldLayoutFor = (w: World): StageLayout => {
  let l = layoutCache.get(w);
  if (!l) {
    l = stageLayout(w, COUNTDOWN_CITIES);
    layoutCache.set(w, l);
  }
  return l;
};

const LA_SHARE = COUNTDOWN_CITIES.find((c) => c.city === 'Los Angeles')!.share;
const bridgeMorphFrom = (st: Extract<StageSpec, {kind: 'bridge'}>) => (st.id === 'countdown-tease' ? LA_SHARE : null);

export interface CountdownWorldProps {
  w: World;
  /** Absolute composition seconds (frame / fps). */
  t: number;
}

export const CountdownWorld: React.FC<CountdownWorldProps> = ({w, t}) => {
  const lay = worldLayoutFor(w);
  const st = stageAt(t);
  const cam = worldCameraAt(w, lay, t);
  const surfaces = surfacePlan(COUNTDOWN_CORE, COUNTDOWN_PERF);
  const view = railViewAt(t, smoothSpring);
  const k = smoothSpring(t, st.enterAt, CITY_MORPH_RESPONSE);
  const t0 = st.kind === 'city' ? st.city.start : st.bridge.start;
  const centreBrand: React.CSSProperties = {
    position: 'absolute', left: lay.brand.x, top: lay.brand.y, transform: 'translateY(-50%)', ...w.ts.eyebrow, lineHeight: 1,
  };

  return (
    <Backdrop w={w}>
      <div data-safe="brand" style={centreBrand}>PayRanked</div>
      <ClockProvider t={t} t0={t0} fps={w.fps}>
        {st.kind === 'city' ? (
          <CityStage
            w={w}
            city={st.city}
            t={t}
            start={st.city.start}
            cam={cam}
            morphFrom={st.morphFrom ? st.morphFrom.share : null}
            morphK={k}
            chrome={false}
            showRail={false}
          />
        ) : (
          <BridgeStage
            w={w}
            lay={lay}
            id={st.id}
            bridge={st.bridge}
            t={t}
            enterAt={st.enterAt}
            cam={cam}
            morphFrom={bridgeMorphFrom(st)}
          />
        )}
      </ClockProvider>
      {/* One persistent rail outside the moving/peeling wrappers and outside any scene-dissolve opacity. */}
      <RankingRail w={w} lay={lay} surface={surfaces.rail} view={view} />
    </Backdrop>
  );
};
