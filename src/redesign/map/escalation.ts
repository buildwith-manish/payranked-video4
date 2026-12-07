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
