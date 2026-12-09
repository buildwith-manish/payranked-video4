// Studio pass, scene by scene: SFX for the text and numbers INSIDE a scene (sfxPlan.ts covers scene changes, the hook,
// the countdown ranks and the sign-off separately — those are untouched). Each builder below reads the same beat seconds
// the scene's own component renders from (exported next to the scene, e.g. toddlerSavingsBeats()), so sound can never
// drift out of sync with the picture. Scenes not yet listed here have no in-scene SFX yet; see docs/progress/sfx-pass.md.
import type {Cue} from 'ios-motion-kit';
import savings from '../../data/toddler_savings.json';
import {toddlerSavingsBeats} from '../redesign/scenes/ToddlerSavings';
import {fsaIntroBeats} from '../redesign/scenes/FsaIntro';
import {heroTextCue, labelTextCue, landCue, moveCue, numberRollCues} from './textSfx';
import {SCENE_START} from '../redesign/timeline';

const shift = (cues: Cue[], by: number): Cue[] => cues.map((c) => ({...c, at: c.at + by}));

/** toddler-savings: the left-panel rank rows (one quiet tick per row as it appears, same beat as its label/bar) plus the
 * right-panel hero beats (a phrase gets a tap, a counting number gets a roll). */
const toddlerSavingsSfx = (): Cue[] => {
  const b = toddlerSavingsBeats();
  const rowAt = (i: number) => b.tIntro + 0.2 + i * 0.1;
  const rows = savings.rows.map((_, i) => labelTextCue(rowAt(i), 0.4));
  return [
    ...rows,
    heroTextCue(b.tIntro),
    labelTextCue(b.tHou),
    heroTextCue(b.tRel),
    ...numberRollCues(b.t65, {dur: 0.5}),
    labelTextCue(b.tSmall),
    labelTextCue(b.tChi),
    ...numberRollCues(b.tChi, {dur: 0.5}),
    labelTextCue(b.tPho),
    ...numberRollCues(b.tPho, {dur: 0.5}),
    labelTextCue(b.tDrop),
    heroTextCue(b.tFive),
    labelTextCue(b.tUp - 0.2),
    labelTextCue(b.tUp),
  ];
};

/** fsa-intro: the two slabs sliding in, each of the four spoken beats (phrase or counting $7,500), and the bite landing
 * on "it eats into" (the FSA slab's leading edge reaching the credit slab). */
const fsaIntroSfx = (): Cue[] => {
  const b = fsaIntroBeats();
  return [
    moveCue(b.tLever + 0.3),
    heroTextCue(b.tLever),
    ...numberRollCues(b.tUpTo, {dur: 1.0}),
    heroTextCue(b.t2),
    heroTextCue(b.tEats),
    landCue(b.tEats),
  ];
};

/** Every scene wired up so far, keyed by scene id (src/redesign/timeline.ts), each scene-local. */
const SCENE_SFX: Record<string, () => Cue[]> = {
  'toddler-savings': toddlerSavingsSfx,
  'fsa-intro': fsaIntroSfx,
};

/** All in-scene SFX cues, shifted from scene-local to film-absolute seconds (SCENE_START, same clock sfxPlan.ts uses). */
export const buildSceneSfxCues = (): Cue[] => {
  const out: Cue[] = [];
  for (const [id, build] of Object.entries(SCENE_SFX)) {
    const startAt = SCENE_START[id];
    if (startAt === undefined) throw new Error(`sceneSfx: unknown scene id "${id}" (not in SCENE_START)`);
    out.push(...shift(build(), startAt));
  }
  return out.sort((a, b) => a.at - b.at);
};
