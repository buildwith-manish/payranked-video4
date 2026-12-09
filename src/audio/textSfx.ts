// Studio-pass SFX for in-scene text and numbers (not scene transitions, which sfxPlan.ts already covers directly).
// Every scene's spoken-word beats already drive its Hero/Label/Detail entrances and its Hero number counts (said() in
// src/redesign/voice.ts, count() in src/redesign/typo.tsx). This module turns those SAME beats into kit SFX cues, reusing
// the kit's own motion-to-sound helpers (src/kit/audio/motionCues.ts) so sound is derived from the animation, never hand-timed
// separately from it. Pure and deterministic: no frame/local time in, only the static beat seconds each scene already computes.
import {cue, cuesFromMotion, numberRollEvents, type Cue} from 'ios-motion-kit';

/** A Hero-weight phrase landing (the biggest text in a scene): one onset tap. Quieter than the countdown/hook pops. */
export const heroTextCue = (at: number, gain = 0.7): Cue => cue('tap', at, {gain});

/** A Label/Detail-weight line landing: a lighter tick. Default gain lower still — labels fire often and must stay a texture, not a beat. */
export const labelTextCue = (at: number, gain = 0.55): Cue => cue('tick', at, {gain});

/**
 * A Hero number counting up (count() in typo.tsx): a tap on the roll's start plus a few quiet number-tick hits sampled
 * through the roll, thinning out as the ease-out slows (kit numberRollEvents), never one hit per integer (which would be
 * near-continuous noise for a target like 304). `digits` lets a genuinely multi-column odometer stagger; the film's single
 * counting number (typo.tsx `count()`) is one column, so callers normally leave it at 1.
 */
export const numberRollCues = (at: number, {dur = 0.5, digits = 1, gain = 0.65, tickGain = 0.6}: {dur?: number; digits?: number; gain?: number; tickGain?: number} = {}): Cue[] => {
  const events = numberRollEvents({start: at, digits, rollSeconds: dur, ticksPerDigit: 4});
  return cuesFromMotion(events, [
    {on: 'number-roll-start', play: 'tap', gain},
    {on: 'number-tick', play: 'number-tick', gain: tickGain},
  ]);
};

/** A bar, slab or shape sliding/growing into place (not a text reveal): a soft slide. Used sparingly — most bars share a beat with a label that already sounds. */
export const moveCue = (at: number, gain = 0.5): Cue => cue('slide', at, {gain});

/** A moment where one shape is covered, cut, or lands on another (the FSA bite, a bar overtaking another) — a soft impact. */
export const landCue = (at: number, gain = 0.8): Cue => cue('impact-soft', at, {anchor: 'peak', gain});
