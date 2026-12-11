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
import {Freeze, Sequence, useCurrentFrame} from 'remotion';
import {createTheme} from 'ios-motion-kit';
import {RedesignSequence} from '../redesign/RedesignSequence';
import {TextHookCard} from './cards';
import {pagesOf} from './pages';
import {ShortEndCard} from './endcard/EndCard';
import {loadShortsFonts} from './endcard/fonts';
import {SCENE_DURATION, SCENE_START} from '../redesign/timeline';
import {AUDIO_FADE_SECONDS, CLOSING_DELAY, SHORT_CANVAS, VSTACK, shortTiming} from './config';
import {ShortSound} from './ShortSound';
import {CaptionZone, ClosingLine, HeadlineZone, StackBackdrop, makeStackWorld} from './stack';
import type {ShortFilmProps} from './ShortFilm';

loadShortsFonts();

/**
 * Scenes whose vertical layout carries its own title lines (hook, takehome, budget, cities-dots, and the Map countdown: its headline and rank badge). While one is on
 * screen the headline zone stays empty, so the same words are not printed twice on top of each other.
 */
const SELF_TITLED = ['hook', 'takehome', 'budget', 'cities-dots', 'countdown-intro', 'countdown-10', 'countdown-9'] as const;
/** The tiny source line cannot be 40 px and still fit above the captions; the vertical shorts leave it out (the stacked shorts hid it too). */
const HIDE_IN_SCENE = '.short-film-v [data-safe="source"] {display: none !important;}';

/** Loop: over the last LOOP_FRAMES the picture returns to an exact copy of frame 0, so the last frame leads into the first with no jump. */
const LOOP_FRAMES = 12;

/** The end card fades in over the film (a crossfade) for the first `lead` frames of its Sequence. */
const smooth = (k: number): number => {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
};
/** The end card comes in over the SECOND half of the lead only: the picture is already gone by then, so the two never show through each other. */
const CrossfadeIn: React.FC<{lead: number; children: React.ReactNode}> = ({lead, children}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', inset: 0, opacity: smooth((f / lead - 0.5) / 0.5)}}>{children}</div>;
};

export const ShortFilmVertical: React.FC<ShortFilmProps> = ({spec, variant, scenes, atmosphere, finish, transitionDuration, audio, clips, draft}) => {
  const frame = useCurrentFrame();
  // One 1080x1920 theme for everything: the scenes, the zones and the cards.
  const theme = createTheme({canvas: SHORT_CANVAS});
  const w = makeStackWorld(theme);
  const {startFrame, voiceEndFrame, windowFrames, preFrames, ctaFrames, leadFrames, totalFrames} = shortTiming(spec);
  const fps = SHORT_CANVAS.fps;
  const local = frame / fps;
  const windowEnd = preFrames + windowFrames;
  const ctaStart = windowEnd - leadFrames;
  const shift = preFrames - startFrame;
  const loopK = Math.min(1, Math.max(0, (frame - (totalFrames - 1 - LOOP_FRAMES)) / LOOP_FRAMES));

  // The film picture at short frame `f` (a pure function of `f`, so the loop can draw frame 0 again at the end).
  const picture = (f: number): React.ReactNode => {
    // Film clock: sits on the first frame under the hook card, then runs through the window (and the hold after the last word).
    const clockFrame = startFrame + Math.min(windowFrames, Math.max(0, f - preFrames));
    const filmT = clockFrame / fps;
    // The picture stops on a settled frame; it never plays into a scene exit or a camera flight.
    const pictureFrame = Math.min(clockFrame, Math.round(spec.freezeAt * fps));
    // Judged on the PICTURE clock: after the freeze the budget scene is still on screen while the film clock runs on under the closing line.
    const pictureT = pictureFrame / fps;
    // Map short: the scene's own big headline is only right for the opening question. From the Miami line on it is hidden and the spec headlines run.
    const introTitleEnd = spec.id === 'map-countdown' ? spec.headlines[1]?.at ?? Infinity : Infinity;
    const introTitleGone = filmT >= introTitleEnd;
    const selfTitled = SELF_TITLED.some(
      (id) => pictureT >= SCENE_START[id] && pictureT < SCENE_START[id] + SCENE_DURATION[id] - 0.5 && !(id === 'countdown-intro' && introTitleGone),
    );
    // Picture, headline, captions and closing line all leave in the first half of the lead; only then does the end card come in.
    const filmOpacity = 1 - smooth(((f - ctaStart) / leadFrames) * 2);
    return (
      <StackBackdrop w={w}>
        <div className="short-film-v" style={{position: 'absolute', left: 0, top: 0, width: w.W, height: w.H, opacity: filmOpacity}}>
          <style>{HIDE_IN_SCENE + (introTitleGone ? ' .short-film-v [data-qa-safe="map-title"] {display: none !important;}' : '')}</style>
          <RedesignSequence frame={pictureFrame} theme={theme} scenes={scenes} atmosphere={atmosphere} finish={finish} transitionDuration={transitionDuration} layout="vertical" />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: filmOpacity}}>
          {selfTitled ? null : <HeadlineZone w={w} headlines={spec.headlines} t={filmT} geo={VSTACK} />}
          <CaptionZone w={w} pages={pagesOf(spec)} t={filmT} geo={VSTACK} />
          {spec.closing ? <ClosingLine w={w} closing={spec.closing} t={filmT} from={spec.voiceEnd + CLOSING_DELAY} geo={VSTACK} /> : null}
        </div>
      </StackBackdrop>
    );
  };

  return (
    <>
      {picture(frame)}
      {spec.hook ? <TextHookCard theme={theme} local={local} hold={spec.preroll} lines={spec.hook.lines} /> : null}
      <Sequence from={ctaStart} durationInFrames={ctaFrames} layout="none" name={`end card (${variant})`}>
        <CrossfadeIn lead={leadFrames}>
          <ShortEndCard variant={variant} pinHeadline />
        </CrossfadeIn>
      </Sequence>
      {loopK > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: loopK}}>
          <Freeze frame={0}>{picture(0)}</Freeze>
          {/* frame 0 of a short with a hook card IS the card, so the loop has to draw it too */}
          {spec.hook ? <TextHookCard theme={theme} local={0} hold={spec.preroll} lines={spec.hook.lines} /> : null}
        </div>
      ) : null}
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
