// One short = a window on the long film's clock (see config.ts) in the stacked 9:16 layout, with an optional silent text hook before it and the
// kit's end card after.
//
//   * The film is the landscape film (FILM_CANVAS, layout "landscape"), scaled uniformly into a band at the vertical middle: nothing is cropped
//     and no scene is re-laid-out. Brand + headline sit above the band, word-by-word captions below it (src/shorts/stack.tsx).
//   * The film clock runs from `startAt`; the PICTURE stops at `freezeAt` (a settled frame, before the scene's exit fade or the camera's next
//     flight) while the voice finishes and the closing line shows. Captions, headlines and sound keep following the real film clock.
//   * Voice and sound design are the long film's own, shifted by one Sequence so every clip lands where it does in the film (src/shorts/ShortSound.tsx):
//     nothing is re-recorded, and the sound fades out over the last 0.4 s instead of cutting.
//   * The end card crossfades in over the last 0.5 s of the window.
import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTheme} from 'ios-motion-kit';
import {RedesignSequence} from '../redesign/RedesignSequence';
import type {PlannedClip} from '../audio/voiceover';
import type {ProjectAudio} from '../audio/types';
import {TextHookCard} from './cards';
import {pagesOf} from './pages';
import {ShortEndCard, type CtaVariant} from './endcard/EndCard';
import {loadShortsFonts} from './endcard/fonts';
import {AUDIO_FADE_SECONDS, CLOSING_DELAY, FILM_CANVAS, SHORT_CANVAS, shortTiming, type ShortSpec} from './config';
import {ShortSound} from './ShortSound';
import {BrandMark, CaptionZone, ClosingLine, FilmBand, HeadlineZone, StackBackdrop, makeStackWorld} from './stack';

loadShortsFonts();

type SequenceScenes = React.ComponentProps<typeof RedesignSequence>['scenes'];
type Atmosphere = React.ComponentProps<typeof RedesignSequence>['atmosphere'];

export interface ShortFilmProps {
  spec: ShortSpec;
  /** Which platform's end card the short ends on. */
  variant: CtaVariant;
  scenes: SequenceScenes;
  atmosphere: Atmosphere;
  finish: 'off' | 'light' | 'full';
  transitionDuration: number;
  audio?: ProjectAudio;
  /** The long film's voice plan (planVoiceover over the whole film). */
  clips: readonly PlannedClip[];
  draft: boolean;
}

/** The end card fades in over the film (a crossfade) for the first `lead` frames of its Sequence. */
const CrossfadeIn: React.FC<{lead: number; children: React.ReactNode}> = ({lead, children}) => {
  const f = useCurrentFrame();
  const k = Math.min(1, Math.max(0, f / lead));
  return <div style={{position: 'absolute', inset: 0, opacity: k * k * (3 - 2 * k)}}>{children}</div>;
};

export const ShortFilm: React.FC<ShortFilmProps> = ({spec, variant, scenes, atmosphere, finish, transitionDuration, audio, clips, draft}) => {
  const frame = useCurrentFrame();
  const stackTheme = createTheme({canvas: SHORT_CANVAS});
  const filmTheme = createTheme({canvas: FILM_CANVAS});
  const w = makeStackWorld(stackTheme);
  const {startFrame, voiceEndFrame, windowFrames, preFrames, ctaFrames, leadFrames} = shortTiming(spec);
  const fps = SHORT_CANVAS.fps;
  const local = frame / fps;
  // Film clock: sits on the first frame under the hook card, then runs through the window (and the hold after the last word).
  const clockFrame = startFrame + Math.min(windowFrames, Math.max(0, frame - preFrames));
  const filmT = clockFrame / fps;
  // The picture stops on a settled frame; it never plays into a scene exit or a camera flight.
  const pictureFrame = Math.min(clockFrame, Math.round(spec.freezeAt * fps));
  const windowEnd = preFrames + windowFrames;
  const ctaStart = windowEnd - leadFrames; // the end card crossfades in over the last 0.5 s of the window
  const shift = preFrames - startFrame; // film frame f plays at composition frame f + shift (negative: film frames before the window never play)

  return (
    <>
      <StackBackdrop w={w}>
        <BrandMark w={w} />
        <HeadlineZone w={w} headlines={spec.headlines} t={filmT} />
        <FilmBand w={w}>
          <RedesignSequence frame={pictureFrame} theme={filmTheme} scenes={scenes} atmosphere={atmosphere} finish={finish} transitionDuration={transitionDuration} layout="landscape" />
        </FilmBand>
        <CaptionZone w={w} pages={pagesOf(spec)} t={filmT} />
        {spec.closing ? <ClosingLine w={w} closing={spec.closing} t={filmT} from={spec.voiceEnd + CLOSING_DELAY} /> : null}
      </StackBackdrop>
      {spec.hook ? <TextHookCard theme={stackTheme} local={local} hold={spec.preroll} lines={spec.hook.lines} /> : null}
      {/* The kit's end card (the same 4 s tap demo every PayRanked short ends on), one per platform. Its frames are local to its Sequence. */}
      <Sequence from={ctaStart} durationInFrames={ctaFrames} layout="none" name={`end card (${variant})`}>
        <CrossfadeIn lead={leadFrames}>
          <ShortEndCard variant={variant} />
        </CrossfadeIn>
      </Sequence>
      {/* Audio: the long film's own tracks, shifted so the window start lands at `preFrames`; faded out over the last 0.4 s of the window. */}
      {audio && !draft ? (
        <Sequence from={shift} durationInFrames={startFrame + windowFrames} layout="none" name="film audio">
          <ShortSound
            spec={audio.voiceover}
            clips={clips}
            startAt={spec.startAt}
            voiceEndFrame={voiceEndFrame}
            until={spec.freezeAt}
            endAt={(startFrame + windowFrames) / fps}
            fadeSeconds={AUDIO_FADE_SECONDS}
          />
        </Sequence>
      ) : null}
    </>
  );
};

export const shortDuration = (spec: ShortSpec): number => shortTiming(spec).totalFrames;
