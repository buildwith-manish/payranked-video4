// The three shorts. Each one is a WINDOW into the long film's own timeline, not a re-cut project.
// Why: the map scenes (src/redesign/map/*) and the SFX plan read absolute film seconds from SCENE_START, so a re-laid-out subset of scenes
// would move the camera path and the sound cues. A window plays the real film clock from `startAt` to `endAt`, so the visuals, the voice
// plan and the sound design stay exactly in step with the long video, and the voiceover is reused as is (no re-recording).
//
// Every window below is contiguous in the film. Cut points were picked on scene starts so a voiceover line is never cut mid-word:
// a scene's first clip starts 0.1 s after the scene start (audio.voiceover.onset), so ending at SCENE_START[x] keeps every earlier line whole.
import {toFrames} from '../canvas';
import {SCENE_DURATION, SCENE_START} from '../redesign/timeline';

/** 9:16 canvas. The fps is the film's fps so the film clock, voice plan and composition share one clock. */
export const SHORT_CANVAS = {width: 1080, height: 1920, fps: 60} as const;

/** Platform UI overlays (design px at 1080x1920): account/caption at the top, caption + buttons at the bottom, action rail on the right. */
export const SHORT_SAFE = {top: 150, bottom: 200, left: 60, right: 180} as const;

export interface ShortSpec {
  id: string;
  /** Remotion composition id (also what .github/workflows/shorts.yml renders). */
  comp: string;
  /** Window on the film clock, seconds. */
  startAt: number;
  endAt: number;
  /** Silent text-hook card shown first, in seconds (0 = none: the film's own first line is already the hook). Fades out over 0.5 s into the window. */
  preroll: number;
  hook?: {lines: string[]; accent?: string};
  /** End card. The long video is the destination, so every short ends on a question the long video answers. */
  cta: {seconds: number; question: string; action: string};
}

const at = (scene: string, offset = 0): number => SCENE_START[scene] + offset;
const endOf = (scene: string): number => SCENE_START[scene] + SCENE_DURATION[scene];

export const SHORTS: readonly ShortSpec[] = [
  {
    // hook (0) -> takehome -> budget: contiguous in the film (scene order is hook, takehome, budget), ~29 s
    id: 'left-316',
    comp: 'PayRanked-Short-316',
    startAt: at('hook'),
    endAt: endOf('budget'),
    preroll: 0,
    cta: {seconds: 3, question: 'Which US city is the worst for this?', action: 'Full ranking in the long video'},
  },
  {
    // countdown-intro .. countdown-9, cut on the start of countdown-8 (the camera is about to leave for Miami): the ranking is unfinished on purpose
    id: 'map-countdown',
    comp: 'PayRanked-Short-Map',
    startAt: at('countdown-intro'),
    endAt: at('countdown-8'),
    preroll: 2.5,
    hook: {lines: ['I priced daycare', 'in 10 US cities.', 'Here’s where it hurts most.']},
    cta: {seconds: 3, question: 'Next up: #8… then #1', action: 'Watch the full countdown'},
  },
  {
    id: 'nine-of-ten',
    comp: 'PayRanked-Short-9of10',
    startAt: at('cities-dots'),
    endAt: endOf('cities-dots'),
    preroll: 3,
    hook: {lines: ['In 9 of 10 US cities,', 'daycare costs more', 'than rent.']},
    cta: {seconds: 3, question: 'Want all 10 ranked?', action: 'Full video on my channel'},
  },
];

export interface ShortTiming {
  startFrame: number;
  windowFrames: number;
  preFrames: number;
  ctaFrames: number;
  totalFrames: number;
}

/** All frame counts for a short, rounded once from exact seconds (same rule as src/audio/voiceover.ts). */
export const shortTiming = (s: ShortSpec): ShortTiming => {
  const startFrame = toFrames(s.startAt);
  const windowFrames = toFrames(s.endAt) - startFrame;
  const preFrames = toFrames(s.preroll);
  const ctaFrames = toFrames(s.cta.seconds);
  return {startFrame, windowFrames, preFrames, ctaFrames, totalFrames: preFrames + windowFrames + ctaFrames};
};
