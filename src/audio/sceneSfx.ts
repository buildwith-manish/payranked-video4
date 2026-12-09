// Studio pass, scene by scene: SFX for the text and numbers INSIDE a scene (sfxPlan.ts covers scene changes, the hook,
// the countdown ranks and the sign-off separately — those are untouched). Each builder below reads the same beat seconds
// the scene's own component renders from (exported next to the scene, e.g. toddlerSavingsBeats()), so sound can never
// drift out of sync with the picture. Scenes not yet listed here have no in-scene SFX yet; see docs/progress/sfx-pass.md.
import {cue, type Cue} from 'ios-motion-kit';
import savings from '../../data/toddler_savings.json';
import {T as HOOK_T} from '../lookdev/timing';
import {hookBeats} from '../redesign/scenes/Hook';
import {toddlerSavingsBeats} from '../redesign/scenes/ToddlerSavings';
import {fsaIntroBeats} from '../redesign/scenes/FsaIntro';
import {subsidyBeats} from '../redesign/scenes/Subsidy';
import {copayCapBeats} from '../redesign/scenes/CopayCap';
import {realityCheckBeats} from '../redesign/scenes/RealityCheck';
import {realityWaterfallBeats} from '../redesign/scenes/RealityWaterfall';
import {incomeMeasureBeats} from '../redesign/scenes/IncomeMeasure';
import {CITIES} from '../redesign/map/cities';
import {cardBeats, pinLandAt} from '../redesign/map/beats';
import {FLIGHTS, INTRO_FLYBY_AT} from '../redesign/map/path';
import {MIAMI_PREVIEW_AT} from '../redesign/map/MapPins';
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

/** hook: the $93,000 and $316 hits are already sfxPlan.ts step 2 (untouched here). This adds the quieter beats around them
 * — "a year" landing, and each "After rent / daycare / tax" line as it appears below the slabs. */
const hookSfx = (): Cue[] => {
  const {tYear} = hookBeats();
  return [
    labelTextCue(tYear),
    labelTextCue(HOOK_T.rent.start),
    labelTextCue(HOOK_T.daycare.start),
    labelTextCue(HOOK_T.tax.start),
  ];
};

/** subsidy: a phrase gets a tap, the one counting number (16%) gets a roll; the 16 dots lighting up are one soft cue at
 * the moment they start (not one per dot — a cascade, not sixteen spoken beats). */
const subsidySfx = (): Cue[] => {
  const b = subsidyBeats();
  return [
    heroTextCue(b.tHelp),
    heroTextCue(b.tBarely),
    ...numberRollCues(b.tOnly, {dur: 0.9}),
    labelTextCue(b.tOnly + 0.1, 0.5),
    heroTextCue(b.tMil),
  ];
};

/** copay-cap: the slab rising at scene start, the ceiling line going dashed and fading as the rule is dropped (a land, not
 * a reveal), and the three Hero beats (two phrases, one counting 7%). */
const copayCapSfx = (): Cue[] => {
  const b = copayCapBeats();
  return [
    moveCue(0.4),
    landCue(b.tDrop),
    heroTextCue(b.tDrop),
    ...numberRollCues(b.tCap, {dur: 0.6}),
    heroTextCue(b.tStates),
  ];
};

/** reality-check: the before figure counts up, then (on "Taxes alone take") counts down to what is left — the two rolls
 * that matter; "Before tax" / "Taxes alone take" / "After tax" land on the same two beats, so one tick per beat covers
 * all three rather than firing the identical tick twice at the same instant. */
const realityCheckSfx = (): Cue[] => {
  const b = realityCheckBeats();
  return [
    ...numberRollCues(b.tBefore + 0.3, {dur: 0.8}),
    labelTextCue(b.tBefore + 0.2),
    labelTextCue(b.tTax + 0.1),
    ...numberRollCues(b.tDown, {dur: 0.9}),
  ];
};

/** reality-waterfall: the four family-fact phrases, the gross/fed/pay/take-home figures as they roll in (fed and pay
 * each a genuine count, take-home too), the rent/daycare slide-away as a single move, the $316 hero roll landing on
 * the floor, and the three "before X" chips underneath. Detail lines ("a month") stay silent by design. */
const realityWaterfallSfx = (): Cue[] => {
  const b = realityWaterfallBeats();
  return [
    heroTextCue(b.tDC),
    heroTextCue(b.tMarr),
    heroTextCue(b.tKids),
    heroTextCue(b.tRules),
    labelTextCue(b.tSame + 0.3),
    labelTextCue(b.tFed),
    ...numberRollCues(b.tFed, {dur: 0.5}),
    labelTextCue(b.tFed + 0.2),
    labelTextCue(b.tPay + 0.85),
    ...numberRollCues(b.tPay + 0.85, {dur: 0.5}),
    labelTextCue(b.tPay + 0.85 + 0.2),
    labelTextCue(b.tTake),
    ...numberRollCues(b.tTake, {dur: 0.5}),
    moveCue(b.tAfter),
    labelTextCue(b.tAfter + 0.4),
    labelTextCue(b.tAfter + 0.4),
    labelTextCue(b.tAfter + 0.5),
    labelTextCue(b.tAfter + 0.5),
    ...numberRollCues(b.tAfter + 0.6, {dur: 0.7}),
    labelTextCue(b.tHealth),
    labelTextCue(b.tFood),
    labelTextCue(b.tTrans),
  ];
};

/** income-measure: the two Hero figures land without an audible count (dur is near-instant on both — a tap, not a
 * roll), the two slab names and the unit caption tick, the second slab's baseline crossing gets the one "bar" land,
 * and the closing phrase gets its own tap. */
const incomeMeasureSfx = (): Cue[] => {
  const b = incomeMeasureBeats();
  return [
    labelTextCue(0.3),
    heroTextCue(0.3),
    labelTextCue(0.4),
    labelTextCue(b.tSwap + 0.25),
    landCue(b.tDrop),
    heroTextCue(b.tNeg - 0.1),
    heroTextCue(b.tRank),
  ];
};

/** Every scene wired up so far, keyed by scene id (src/redesign/timeline.ts), each scene-local. */
const SCENE_SFX: Record<string, () => Cue[]> = {
  hook: hookSfx,
  'toddler-savings': toddlerSavingsSfx,
  'fsa-intro': fsaIntroSfx,
  subsidy: subsidySfx,
  'copay-cap': copayCapSfx,
  'reality-check': realityCheckSfx,
  'reality-waterfall': realityWaterfallSfx,
  'income-measure': incomeMeasureSfx,
};

/** Map countdown (absolute film seconds, not scene-local): each city's pin landing, and every callout card building as
 * dot -> line -> card (a tick on the dot, a soft tap as the card opens) with its figure rolling. Kept quiet: the rank pop and the
 * scene whoosh already carry the city change. The intro's Miami preview pin gets its landing too. */
const mapCountdownSfx = (): Cue[] => {
  const out: Cue[] = [landCue(MIAMI_PREVIEW_AT, 0.4)];
  for (const c of CITIES) {
    out.push(landCue(pinLandAt(c), 0.45));
    for (const b of cardBeats(c)) {
      out.push(labelTextCue(b.at - 0.05, 0.4));
      out.push(heroTextCue(b.at + 0.22, 0.45));
      out.push(...numberRollCues(b.rollAt, {dur: b.rollDuration, gain: 0.4, tickGain: 0.45}));
    }
  }
  return [...out, ...mapFlightSfx()];
};

/** Camera flights: one quiet rising swell per flight, peaking early in the move (the camera's spring ease is fastest in its first
 * third). The scene-change whoosh (sfxPlan.ts, 0.12 s before each scene) already lands inside most flights, so a whoosh is added
 * only where no scene change falls in the move: the intro flyby and the finale pull-back. Gains stay under the rank pops (0.9). */
const mapFlightSfx = (): Cue[] => {
  const sceneChangeIn = (a: number, b: number): boolean => Object.values(SCENE_START).some((s) => s - 0.12 >= a && s - 0.12 <= b);
  const out: Cue[] = [cue('rise', INTRO_FLYBY_AT + 0.4, {gain: 0.3}), cue('whoosh-soft', INTRO_FLYBY_AT + 0.5, {gain: 0.4})];
  for (const f of FLIGHTS) {
    out.push(cue('rise', f.start + f.duration * 0.15, {gain: 0.3}));
    if (!sceneChangeIn(f.start, f.start + f.duration)) out.push(cue('whoosh-soft', f.start + f.duration * 0.2, {gain: 0.45}));
  }
  return out;
};

/** All in-scene SFX cues, shifted from scene-local to film-absolute seconds (SCENE_START, same clock sfxPlan.ts uses). */
export const buildSceneSfxCues = (): Cue[] => {
  const out: Cue[] = [];
  for (const [id, build] of Object.entries(SCENE_SFX)) {
    const startAt = SCENE_START[id];
    if (startAt === undefined) throw new Error(`sceneSfx: unknown scene id "${id}" (not in SCENE_START)`);
    out.push(...shift(build(), startAt));
  }
  out.push(...mapCountdownSfx());
  return out.sort((a, b) => a.at - b.at);
};
