// Stylised dark-graphite US ground stage. Original vector art from the kit's baked Census topology only:
// states, faint counties at regional zoom, a soft glowing national coastline (concentric low-alpha strokes, no blur
// filter), per-state reveal lift, and the active metro's CBSA ring. NO map tiles, NO street layer (`metro` / `CityLayer`
// / `MetroMap` are deliberately never used — kit gap M5).
import React, {useMemo} from 'react';
import {outlineLand, pathFor, selectShapes, type MapShape} from 'ios-motion-kit';
import {mixHex, rgba, spring, type World} from '../tokens';
import {SCENE_START} from '../timeline';
import {CITIES} from './cities';
import {scaledUsProjection, smoothstep, type GroundView} from './projection';

export interface MapStageProps {
  w: World;
  t: number;
  gv: GroundView;
  statesTopo: unknown;
  countiesTopo: unknown;
  outlineTopo: unknown;
  cbsaTopo: unknown;
  /** 0 (#10) → 1 (#1): cools the graphite slightly as the squeeze escalates. */
  escalation: number;
  activeCbsa: string | null;
}

export const MapStage: React.FC<MapStageProps> = ({w, t, gv, statesTopo, countiesTopo, outlineTopo, cbsaTopo, escalation, activeCbsa}) => {
  const {p} = w;
  const factor = gv.factor;
  const {projection} = useMemo(() => scaledUsProjection(gv.projection, gv.zoom), [gv.projection, gv.zoom]);
  const cull = useMemo(() => ({
    x0: gv.cull.x0 * factor, y0: gv.cull.y0 * factor, x1: gv.cull.x1 * factor, y1: gv.cull.y1 * factor,
  }), [gv.cull, factor]);

  const states: MapShape[] = useMemo(
    () => (statesTopo ? selectShapes(statesTopo, projection, cull, {}, 15000) : []),
    [statesTopo, projection, cull],
  );
  const countyK = smoothstep(1.9, 2.9, gv.zoom);
  const counties: MapShape[] = useMemo(
    () => (countiesTopo && countyK > 0.01 ? selectShapes(countiesTopo, projection, cull, {}, 9000) : []),
    [countiesTopo, projection, cull, countyK],
  );
  const coast = useMemo(() => {
    if (!outlineTopo) return null;
    try {
      return pathFor(projection, 1)(outlineLand(outlineTopo) as never) ?? null;
    } catch {
      return null;
    }
  }, [outlineTopo, projection]);
  const cbsaRing = useMemo(() => {
    if (!cbsaTopo || !activeCbsa || gv.zoom < 1.6) return [];
    return selectShapes(cbsaTopo, projection, cull, {ids: [activeCbsa]}, 3000);
  }, [cbsaTopo, activeCbsa, gv.zoom, projection, cull]);

  // Reveal lift per state: springs on when the first city in that state is named.
  const stateReveal = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of CITIES) {
      const k = spring(t, c.cue.name - 0.15, 0.9);
      m.set(c.stateFips, Math.max(m.get(c.stateFips) ?? 0, k));
    }
    return m;
  }, [t]);
  const halfwayK = spring(t, SCENE_START['countdown-halfway'] + 0.5, 1.2);

  // Theme-token graphite: base lifted slightly toward cool tint as rank approaches #1. No raw hex anywhere.
  const cool = w.theme.colors.tint.a;
  const landBase = mixHex(mixHex(p.base, p.deep, 0.28), cool, 0.04 + 0.07 * escalation);
  const landLit = mixHex(mixHex(p.lift, p.base, 0.35), cool, 0.05 + 0.1 * escalation);
  const landRevealed = mixHex(landBase, p.lift, 0.34 + 0.1 * halfwayK);
  const edge = mixHex(p.ink3, cool, 0.18 + 0.22 * escalation);
  // Stroke widths in SCALED-plane units so a border keeps a constant screen width (w.px(designPx)) at any zoom.
  const sw = (designPx: number) => w.px(designPx) * gv.unitPx;

  return (
    <div
      data-qa-ignore=""
      aria-hidden
      style={{
        position: 'absolute', inset: 0,
        transform: gv.cssTransform,
        transformOrigin: `${gv.ax}px ${gv.ay}px`,
      }}
    >
      <svg
        width={w.W}
        height={w.H}
        viewBox={gv.viewBox}
        style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', display: 'block'}}
      >
        <defs>
          <radialGradient
            id="mw-key-pool"
            gradientUnits="userSpaceOnUse"
            cx={gv.vb.x + (w.keyAt.x / 100) * gv.vb.w}
            cy={gv.vb.y + (w.keyAt.y / 100) * gv.vb.h}
            r={Math.max(gv.vb.w, gv.vb.h) * 0.85}
          >
            <stop offset="0" stopColor={rgba(p.lift, 0.32)} />
            <stop offset="1" stopColor={rgba(p.lift, 0)} />
          </radialGradient>
        </defs>
        <g>
          {/* soft outer coastline glow: three concentric low-alpha passes (no blur filter) */}
          {coast ? (
            <>
              <path d={coast} fill="none" stroke={rgba(edge, 0.06)} strokeWidth={sw(18)} strokeLinejoin="round" />
              <path d={coast} fill="none" stroke={rgba(edge, 0.11)} strokeWidth={sw(8)} strokeLinejoin="round" />
              <path d={coast} fill="none" stroke={rgba(edge, 0.2)} strokeWidth={sw(3.2)} strokeLinejoin="round" />
            </>
          ) : null}

          {/* land mass: dark graphite, revealed states lifted a step */}
          {states.map((s) => {
            const r = stateReveal.get(s.id) ?? 0;
            return <path key={s.id} d={s.d} fill={mixHex(landBase, landRevealed, r)} stroke="none" />;
          })}
          {/* one key-light pool across the land, clipped by painting the state fills again with the gradient */}
          <g opacity={0.85}>
            {states.map((s) => <path key={`lit-${s.id}`} d={s.d} fill="url(#mw-key-pool)" stroke="none" />)}
          </g>

          {/* county hairlines at regional zoom */}
          {countyK > 0.01 ? (
            <g fill="none" stroke={rgba(p.ink3, 0.16 * countyK)} strokeWidth={sw(0.8)} strokeLinejoin="round">
              {counties.map((c) => <path key={c.id} d={c.d} />)}
            </g>
          ) : null}

          {/* state borders: soft under-stroke + crisp hairline; revealed states get a brighter edge */}
          <g fill="none" stroke={rgba(edge, 0.12)} strokeWidth={sw(3.2)} strokeLinejoin="round">
            {states.map((s) => <path key={`glow-${s.id}`} d={s.d} />)}
          </g>
          {states.map((s) => {
            const r = stateReveal.get(s.id) ?? 0;
            return (
              <path
                key={`edge-${s.id}`}
                d={s.d}
                fill="none"
                stroke={rgba(mixHex(edge, landLit, 0.25 * r), 0.34 + 0.34 * r)}
                strokeWidth={sw(1.1 + 0.5 * r)}
                strokeLinejoin="round"
              />
            );
          })}

          {/* crisp coastline on top */}
          {coast ? <path d={coast} fill="none" stroke={rgba(mixHex(edge, p.ink, 0.2), 0.62)} strokeWidth={sw(1.4)} strokeLinejoin="round" /> : null}

          {/* active metro (CBSA) outline: geographic boundary only, never streets */}
          {cbsaRing.map((c) => (
            <g key={`cbsa-${c.id}`} fill="none" strokeLinejoin="round">
              <path d={c.d} stroke={rgba(p.ink2, 0.12)} strokeWidth={sw(5)} />
              <path d={c.d} stroke={rgba(p.ink2, 0.42)} strokeWidth={sw(1.3)} strokeDasharray={`${sw(5)} ${sw(4)}`} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
};
