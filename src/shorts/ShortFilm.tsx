// One short = a window on the long film's clock (see config.ts), framed 9:16, with an optional silent text hook before it and an end card after.
// The film is rendered by the same RedesignSequence as the long video, with `layout="vertical"` and a 1080x1920 theme, at film frame
// `startFrame + (frame - preFrames)`. Voice and sound design are the long film's own, shifted by one Sequence so every clip lands where it does
// in the film.
import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTheme, type Theme} from 'ios-motion-kit';
import {RedesignSequence} from '../redesign/RedesignSequence';
import {VoiceOver} from '../audio/VoiceOver';
import {SoundDesign} from '../audio/SoundDesign';
import type {PlannedClip} from '../audio/voiceover';
import type {ProjectAudio} from '../audio/types';
import {TextHookCard} from './cards';
import {ShortEndCard, type CtaVariant} from './endcard/EndCard';
import {loadShortsFonts} from './endcard/fonts';
import {CTA_LEAD_SECONDS, SHORT_CANVAS, shortTiming, type ShortSpec} from './config';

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

export const ShortFilm: React.FC<ShortFilmProps> = ({spec, variant, scenes, atmosphere, finish, transitionDuration, audio, clips, draft}) => {
  const frame = useCurrentFrame();
  const theme: Theme = createTheme({canvas: SHORT_CANVAS});
  const {startFrame, windowFrames, preFrames, ctaFrames} = shortTiming(spec);
  const fps = SHORT_CANVAS.fps;
  const local = frame / fps;
  // Before the window the film sits on its first frame, under the hook card.
  const filmFrame = startFrame + Math.min(windowFrames, Math.max(0, frame - preFrames));
  const ctaFrom = preFrames + windowFrames;
  const ctaStart = ctaFrom - Math.round(CTA_LEAD_SECONDS * fps); // the card fades in over the last 0.4 s of the window
  const shift = preFrames - startFrame; // film frame f plays at composition frame f + shift (negative: film frames before the window never play)

  return (
    <>
      <RedesignSequence frame={filmFrame} theme={theme} scenes={scenes} atmosphere={atmosphere} finish={finish} transitionDuration={transitionDuration} layout="vertical" />
      {spec.hook ? <TextHookCard theme={theme} local={local} hold={spec.preroll} lines={spec.hook.lines} /> : null}
      {/* The kit's end card (the same 4 s tap demo every PayRanked short ends on), one per platform. Its frames are local to its Sequence. */}
      <Sequence from={ctaStart} durationInFrames={ctaFrames} layout="none" name={`end card (${variant})`}>
        <ShortEndCard variant={variant} />
      </Sequence>
      {/* Audio: the long film's own tracks, shifted so the window start lands at `preFrames`. Cut off at the end of the window. */}
      {audio && !draft ? (
        <Sequence from={shift} durationInFrames={startFrame + windowFrames} layout="none" name="film audio">
          <VoiceOver spec={audio.voiceover} clips={clips} />
          <SoundDesign />
        </Sequence>
      ) : null}
    </>
  );
};

export const shortDuration = (spec: ShortSpec): number => shortTiming(spec).totalFrames;
