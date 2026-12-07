// Flag-gated countdown scene (all 15 countdown ids when MAP_COUNTDOWN is true).
// Renders ONLY the shared absolute-time MapWorld: no scene-local clock, no extra camera, no per-scene overlay, so the
// camera path and every map element continue unbroken across all 14 internal scene boundaries.
import React from 'react';
import {MapWorld} from '../map/MapWorld';
import type {RedesignScene} from '../scene';
import {makeWorld} from '../tokens';

export const MapCountdownScene: RedesignScene = ({t, theme, layout}) => {
  const w = makeWorld(theme, layout);
  return <MapWorld w={w} t={t} />;
};
