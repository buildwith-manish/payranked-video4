// Countdown-world set piece (ship dark behind COUNTDOWN_WORLD). Phase A routes only #10 Atlanta, #5 Houston and #1 Washington
// here (WORLD_SCENE_IDS in registry.ts); every other scene keeps its existing OWNED / map wiring until Phase B is approved.
import React from 'react';
import {CityStage} from '../countdown/CityStage';
import {CITY_BY_SCENE} from '../countdown/data';
import {makeWorld} from '../tokens';
import type {RedesignScene} from '../scene';

export const CountdownWorldScene: RedesignScene = ({id, t, start, theme, layout}) => {
  const city = CITY_BY_SCENE[id];
  if (!city) throw new Error(`CountdownWorldScene: ${id} is not one of the 10 countdown cities`);
  const w = makeWorld(theme, layout);
  return <CityStage w={w} city={city} t={t} start={start} />;
};
