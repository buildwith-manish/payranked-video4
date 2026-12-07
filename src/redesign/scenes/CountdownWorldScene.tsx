// Countdown-world set piece (ship dark behind COUNTDOWN_WORLD). Phase B routes ALL 15 countdown-* scenes (WORLD_SCENE_IDS in
// registry.ts) to ONE absolute-time CountdownWorld; RedesignSequence also collapses overlapping live countdown placements into
// a single instance so internal 0.5 s transitions never duplicate glass or cut a cross-scene handoff.
import React from 'react';
import {CountdownWorld} from '../countdown/CountdownWorld';
import {COUNTDOWN_SCENE_IDS} from '../countdown/schedule';
import {makeWorld} from '../tokens';
import type {RedesignScene} from '../scene';

const WORLD_IDS: ReadonlySet<string> = new Set(COUNTDOWN_SCENE_IDS);

export const CountdownWorldScene: RedesignScene = ({id, t, theme, layout}) => {
  if (!WORLD_IDS.has(id)) throw new Error(`CountdownWorldScene: ${id} is not one of the 15 countdown-* scenes`);
  const w = makeWorld(theme, layout);
  return <CountdownWorld w={w} t={t} />;
};
