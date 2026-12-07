// Shared countdown progression helpers (no React / component imports, so geometry modules never cycle through MapWorld).
import {CITIES} from './cities';
import {clamp01, smoothstep} from './projection';

/** Index (0..9) of the latest city whose rank has been announced (-1 before #10). */
export const activeCityIndexAt = (t: number): number => {
  let idx = -1;
  for (const c of CITIES) if (t >= c.cue.rankHit - 0.35) idx = c.i;
  return idx;
};

/** 0 at #10 Atlanta → 1 at #1 Washington: tightens framing, cools the key light, dims the green halo, quickens hits. */
export const escalationAt = (t: number): number =>
  clamp01(smoothstep(CITIES[0].sceneStart, CITIES[9].cue.name, t));

/**
 * City whose beat is currently on screen: from its rank cue until just before its scene ends (-1 during the tease,
 * halfway, flag and guess interludes). #1 Washington stays active through the finale. Pins and the ladder keep using
 * `activeCityIndexAt` (latest announced city); headlines, callouts and active-column emphasis use this.
 */
export const spokenCityIndexAt = (t: number): number => {
  const idx = activeCityIndexAt(t);
  if (idx < 0) return -1;
  const c = CITIES[idx];
  if (idx < CITIES.length - 1 && t >= c.sceneEnd - 0.12) return -1;
  return idx;
};
