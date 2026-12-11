// The three shorts. Each one is a WINDOW into the long film's own timeline, not a re-cut project.
// Why: the map scenes (src/redesign/map/*) and the SFX plan read absolute film seconds from SCENE_START, so a re-laid-out subset of scenes
// would move the camera path and the sound cues. A window plays the real film clock from `startAt`, so the visuals, the voice plan and the
// sound design stay exactly in step with the long video, and the voiceover is reused as is (no re-recording).
//
// Every window is contiguous in the film and ends on a FINISHED beat: the last voice line of its last scene has been spoken in full, the
// picture is held (see `freezeAt`) and, where there is one, the closing question sits on screen before the end card crossfades in.
import {toFrames} from '../canvas';
import {SCENE_DURATION, SCENE_START} from '../redesign/timeline';
import {lineWindow} from '../redesign/voice';
import {sayAt, sceneLineIds} from './captions';
import {SHORT_CTA_SECONDS, type CtaVariant} from './endcard/EndCard';

/** 9:16 canvas. The fps is the film's fps so the film clock, voice plan and composition share one clock. */
export const SHORT_CANVAS = {width: 1080, height: 1920, fps: 60} as const;

/** The film is always rendered at its own landscape size (a 1080p-equivalent theme) and scaled into the band; scenes are never re-laid-out. */
export const FILM_CANVAS = {width: 1920, height: 1080, fps: 60} as const;

/** Platform UI overlays (design px at 1080x1920): account/caption at the top, caption + buttons at the bottom, action rail on the right. */
export const SHORT_SAFE = {top: 150, bottom: 200, left: 60, right: 180} as const;

/**
 * The stacked layout (1080x1920): brand + headline above, the whole landscape film in a band at the vertical middle, captions below.
 * The band is the film scaled uniformly to the full width between the left/right margins (960 px = exactly 0.5x), so nothing is cropped.
 * Zones: top = brand mark and headline (starts under SHORT_SAFE.top); caption = under the band, ends above SHORT_SAFE.bottom.
 */
export const STACK = {
  band: {x: 60, y: 690, w: 960, h: 540, radius: 28},
  scale: 960 / FILM_CANVAS.width,
  brand: {y: 168},
  headline: {top: 250, bottom: 660, maxWidth: 900},
  caption: {top: 1280, bottom: 1700, maxWidth: 840, fontSize: 60},
  cx: SHORT_CANVAS.width / 2,
} as const;

/** The geometry the headline, caption and closing zones need (STACK satisfies it, so the stacked shorts pass nothing). */
export interface ZoneGeo {
  headline: {top: number; bottom: number; maxWidth: number};
  caption: {top: number; bottom: number; maxWidth: number; fontSize: number};
}

/**
 * Native vertical shorts (ShortFilmVertical): the scenes are laid out at 1080x1920 themselves and fill the frame; the headline and the
 * captions are drawn over them. Everything stays in the safe zone x 60..1020, y 220..1500 (VERTICAL_SAFE in src/redesign/tokens.ts).
 * Headline: y 230..480 (two lines of at most 96 px). Caption / closing: y 1250..1500 (a two-line 60 px pill is about 190 px tall, the
 * closing line at most 84 px two lines about 245 px, both centred in the zone).
 */
export const VSTACK: ZoneGeo = {
  headline: {top: 230, bottom: 480, maxWidth: 960},
  caption: {top: 1280, bottom: 1500, maxWidth: 880, fontSize: 60},
};

export interface Headline {
  /** Film seconds from which this headline shows (until the next one starts). */
  at: number;
  /** One or two short lines; written balanced, so none is ever a single orphaned word. */
  lines: readonly [string] | readonly [string, string];
}

export interface Closing {
  /** The closing question / next-up line shown big in the caption zone once the voice has finished, until the end card. */
  lines: readonly [string] | readonly [string, string];
}

export interface ShortSpec {
  id: string;
  /** Remotion composition id (also what .github/workflows/shorts.yml renders). */
  comp: string;
  /** The scenes the short plays, in film order (contiguous). Their voice lines are the short's captions. */
  scenes: readonly string[];
  /** Window start on the film clock, seconds. */
  startAt: number;
  /** The film second the last voice line finishes. */
  voiceEnd: number;
  /**
   * Film second the PICTURE stops moving (the film clock is held there). Chosen on a settled frame before the scene's exit fade or the
   * camera's next flight, so the short never ends mid-move. The sound design keeps playing to `voiceEnd` and then fades out.
   */
  freezeAt: number;
  /** Seconds held after the last voice line, before the end card is fully in. */
  hold: number;
  /** Silent text-hook card shown first, in seconds (0 = none: the film's own first line is already the hook). Fades out over 0.5 s into the window. */
  preroll: number;
  hook?: {lines: readonly string[]};
  headlines: readonly Headline[];
  closing?: Closing;
}

const at = (scene: string, offset = 0): number => SCENE_START[scene] + offset;
const endOf = (scene: string): number => SCENE_START[scene] + SCENE_DURATION[scene];
/** Film second the last line of a scene has been spoken in full. */
const voiceEndOf = (scene: string): number => SCENE_START[scene] + lineWindow(scene, sceneLineIds(scene).length - 1).end;
/** Film second a line starts being spoken. */
const lineAt = (scene: string, idx: number): number => SCENE_START[scene] + lineWindow(scene, idx).start;
/** A scene's content fades out over the 0.15 s before its last 0.5 s (the dissolve), so the picture is frozen before that. */
const BEFORE_EXIT = 0.7;

const HOLD = 0.6;

export const SHORTS: readonly ShortSpec[] = [
  {
    // hook -> takehome -> budget: contiguous in the film (scene order is hook, takehome, budget); ends with "…Before health insurance."
    id: 'left-316',
    comp: 'PayRanked-Short-316',
    scenes: ['hook', 'takehome', 'budget'],
    startAt: at('hook'),
    voiceEnd: voiceEndOf('budget'),
    freezeAt: endOf('budget') - BEFORE_EXIT,
    hold: HOLD + 2.2,
    preroll: 0,
    headlines: [
      {at: at('hook'), lines: ['This family earns', '$93,000 a year']},
      {at: sayAt('hook', 0, 'They have $316'), lines: ['They have', '$316 left a month']},
      {at: lineAt('hook', 1), lines: ['After rent, after', 'daycare, after tax']},
      {at: at('takehome'), lines: ['Meet Jess and Dan', 'Washington, DC']},
      {at: at('budget'), lines: ['Rent $2,168', 'Daycare $4,474']},
      {at: sayAt('budget', 0, 'Daycare costs twice'), lines: ['Daycare costs', 'twice the rent']},
      {at: lineAt('budget', 1), lines: ['What’s left', 'after tax: $316']},
    ],
    closing: {lines: ['Which US city is', 'the worst for this?']},
  },
  {
    // countdown-intro .. countdown-9. The camera leaves Dallas for Miami at 103.40 s, so the picture is held on the settled Dallas frame
    // (cards up, ranking filled to #9) while the last words finish; #8 and #1 are left for the long video.
    id: 'map-countdown',
    comp: 'PayRanked-Short-Map',
    scenes: ['countdown-intro', 'countdown-10', 'countdown-9'],
    startAt: at('countdown-intro'),
    voiceEnd: voiceEndOf('countdown-9'),
    freezeAt: at('countdown-8') - 0.9,
    hold: HOLD + 1.2,
    preroll: 2.5,
    hook: {lines: ['I priced daycare', 'in 10 US cities.', 'Here’s where', 'it hurts most.']},
    headlines: [
      {at: at('countdown-intro'), lines: ['Which city leaves', 'the least? The most?']},
      {at: sayAt('countdown-intro', 1, 'Miami is the one'), lines: ['In Miami, daycare', 'costs less than rent']},
      {at: sayAt('countdown-intro', 1, 'Two cities on'), lines: ['Two cities will', 'flip everything']},
      {at: at('countdown-10'), lines: ['Number 10', 'Atlanta']},
      {at: sayAt('countdown-10', 0, 'Left after tax'), lines: ['Atlanta leaves', '$1,965 a month']},
      {at: at('countdown-9'), lines: ['Number 9', 'Dallas']},
      {at: sayAt('countdown-9', 0, 'Left: $1,882'), lines: ['Dallas leaves', '$1,882 a month']},
    ],
    closing: {lines: ['Next up: #8…', 'then #1']},
  },
  {
    id: 'nine-of-ten',
    comp: 'PayRanked-Short-9of10',
    scenes: ['cities-dots'],
    startAt: at('cities-dots'),
    voiceEnd: voiceEndOf('cities-dots'),
    freezeAt: endOf('cities-dots') - BEFORE_EXIT,
    hold: HOLD + 1.2,
    preroll: 3,
    hook: {lines: ['In 9 of 10', 'US cities,', 'daycare costs', 'more than rent.']},
    headlines: [
      {at: at('cities-dots'), lines: ['One family,', '10 US cities']},
      {at: sayAt('cities-dots', 0, 'In 9 of them'), lines: ['In 9 of 10 cities,', 'daycare beats rent']},
      {at: sayAt('cities-dots', 0, 'Only one city'), lines: ['Only Miami', 'breaks the rule']},
      {at: sayAt('cities-dots', 0, 'Two more flip'), lines: ['Two more cities', 'flip the story']},
      {at: sayAt('cities-dots', 0, 'Stick around'), lines: ['Here’s what', 'actually helps']},
      {at: sayAt('cities-dots', 0, 'I built a free calculator'), lines: ['A free calculator', 'for your city']},
    ],
    closing: {lines: ['Want all 10', 'ranked?']},
  },
];

/** The end card ends every short, once per platform: YouTube (Related video button), Facebook (pinned-comment link), Instagram (bio link). */
export const END_VARIANTS: readonly {key: string; variant: CtaVariant}[] = [
  {key: 'youtube', variant: 'youtube'},
  {key: 'facebook', variant: 'social'},
  {key: 'instagram', variant: 'instagram'},
];

/** Every composition: each short x each platform end card (9). */
export const SHORT_COMPS = SHORTS.flatMap((spec) => END_VARIANTS.map((v) => ({spec, variant: v.variant, comp: `${spec.comp}-${v.key}`})));

/** The end card crossfades in over the last 0.5 s of the window. */
export const CTA_LEAD_SECONDS = 0.5;
/** The film's sound (music bed, sfx) fades out over the last 0.4 s of the window, so the audio never hard-cuts. */
export const AUDIO_FADE_SECONDS = 0.4;
/** The closing line appears this long after the last word. */
export const CLOSING_DELAY = 0.35;

export interface ShortTiming {
  /** Film frame the window starts at. */
  startFrame: number;
  /** Film frame the last voice line ends at. */
  voiceEndFrame: number;
  /** Film frame the picture is held from. */
  freezeFrame: number;
  /** Frames the window lasts (film frames startFrame .. startFrame + windowFrames). */
  windowFrames: number;
  preFrames: number;
  ctaFrames: number;
  leadFrames: number;
  totalFrames: number;
}

/** All frame counts for a short, rounded once from exact seconds (same rule as src/audio/voiceover.ts). */
export const shortTiming = (s: ShortSpec): ShortTiming => {
  const startFrame = toFrames(s.startAt);
  const voiceEndFrame = toFrames(s.voiceEnd);
  const freezeFrame = toFrames(s.freezeAt);
  const windowFrames = toFrames(s.voiceEnd + s.hold) - startFrame;
  const preFrames = toFrames(s.preroll);
  const ctaFrames = toFrames(SHORT_CTA_SECONDS);
  const leadFrames = toFrames(CTA_LEAD_SECONDS);
  return {startFrame, voiceEndFrame, freezeFrame, windowFrames, preFrames, ctaFrames, leadFrames, totalFrames: preFrames + windowFrames - leadFrames + ctaFrames};
};
