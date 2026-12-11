// A short rendered NATIVELY at 1080x1920: the real scenes are laid out for the portrait frame (RedesignSequence with layout="vertical") and
// fill it. No band, no scaling and no landscape render underneath (compare ShortFilm.tsx, which scales the landscape film into a box).
//
// The wiring is the same as ShortFilm's, because the short is still a window on the long film's clock:
//   * film clock from `startAt`, the PICTURE stops at `freezeAt`; captions, headlines, the closing line and the sound follow the real clock;
//   * voice and sound design are the long film's own, shifted by one Sequence (src/shorts/ShortSound.tsx); nothing is re-recorded or re-timed;
//   * the kit's 4 s end card crossfades in over the last 0.5 s of the window.
// Zones come from VSTACK (src/shorts/config.ts), inside the safe zone x 60..1020, y 220..1500. The scenes' own PayRanked label is kept
// (it sits at the safe-zone top); there is no extra brand mark above the frame.
import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTheme} from 'ios-motion-kit';
import {RedesignSequence} from '../redesign/RedesignSequence';
import {TextHookCard} from './cards';
import {pagesOf} from './pages';
import {ShortEndCard} from './endcard/EndCard';
import {loadShortsFonts} from './endcard/fonts';
import {AUDIO_FADE_SECONDS, CLOSING_DELAY, SHORT_CANVAS, VSTACK, shortTiming} from './config';
import {ShortSound} from './ShortSound';
import {CaptionZone, ClosingLine, HeadlineZone, StackBackdrop, makeStackWorld} from './stack';
import type {ShortFilmProps} from './ShortFilm';

loadShortsFonts();

/** The end card fades in over the film (a crossfade) for the first `lead` frames of its Sequence. */
const CrossfadeIn: React.FC<{lead: number; children: React.ReactNode}> = ({lead, children}) => {
  const f = useCurrentFrame();
  const k = Math.min(1, Math.max(0, f / lead));
  return <div style={{position: 'absolute', inset: 0, opacity: k * k * (3 - 2 * k)}}>{children}</div>;
};

export const ShortFilmVertical: React.FC<ShortFilmProps> = ({spec, variant, scenes, atmosphere, finish, transitionDuration, audio, clips, draft}) => {
  const frame = useCurrentFrame();
  // One 1080x1920 theme for everything: the scenes, the zones and the cards.
  const theme = createTheme({canvas: SHORT_CANVAS});
  const w = makeStackWorld(theme);
  const {startFrame, voiceEndFrame, windowFrames, preFrames, ctaFrames, leadFrames} = shortTiming(spec);
  const fps = SHORT_CANVAS.fps;
  const local = frame / fps;
  // Film clock: sits on the first frame under the hook card, then runs through the window (and the hold after the last word).
  const clockFrame = startFrame + Math.min(windowFrames, Math.max(0, frame - preFrames));
  const filmT = clockFrame / fps;
  // The picture stops on a settled frame; it never plays into a scene exit or a camera flight.
  const pictureFrame = Math.min(clockFrame, Math.round(spec.freezeAt * fps));
  const windowEnd = preFrames + windowFrames;
  const ctaStart = windowEnd - leadFrames;
  const shift = preFrames - startFrame;

  return (
    <>
      <StackBackdrop w={w}>
        <div style={{position: 'absolute', left: 0, top: 0, width: w.W, height: w.H}}>
          <RedesignSequence frame={pictureFrame} theme={theme} scenes={scenes} atmosphere={atmosphere} finish={finish} transitionDuration={transitionDuration} layout="vertical" />
        </div>
        <HeadlineZone w={w} headlines={spec.headlines} t={filmT} geo={VSTACK} />
        <CaptionZone w={w} pages={pagesOf(spec)} t={filmT} geo={VSTACK} />
        {spec.closing ? <ClosingLine w={w} closing={spec.closing} t={filmT} from={spec.voiceEnd + CLOSING_DELAY} geo={VSTACK} /> : null}
      </StackBackdrop>
      {spec.hook ? <TextHookCard theme={theme} local={local} hold={spec.preroll} lines={spec.hook.lines} /> : null}
      <Sequence from={ctaStart} durationInFrames={ctaFrames} layout="none" name={`end card (${variant})`}>
        <CrossfadeIn lead={leadFrames}>
          <ShortEndCard variant={variant} />
        </CrossfadeIn>
      </Sequence>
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
