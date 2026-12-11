import React from 'react';
import {Composition, getInputProps, useCurrentFrame} from 'remotion';
import {KitFontGate, compileEpisodeOrDraft, createTheme, layoutSceneSequence, sceneSequenceFrames} from 'ios-motion-kit';
import project from '../video.project.json';
import manifest from '../data.manifest.json';
import datasets from '../data/datasets.bundle.json';
import {VoiceOver} from './audio/VoiceOver';
import {SoundDesign} from './audio/SoundDesign';
import {planVoiceover} from './audio/voiceover';
import type {ProjectAudio} from './audio/types';
import {LookDevCompositions} from './lookdev';
import {CANVAS} from './canvas';
import {RedesignSequence} from './redesign/RedesignSequence';
import {ShortFilm, shortDuration} from './shorts/ShortFilm';
import {ShortFilmVertical} from './shorts/ShortFilmVertical';
import {SHORT_V_COMPS} from './shorts/verticalComps';
import {SHORT_COMPS, SHORT_CANVAS} from './shorts/config';

// The video is data: edit video.project.json, then `npm run kit:episode -- build` after changing a dataset
// (refreshes data/datasets.bundle.json). An incomplete project (UNKNOWN placeholders) renders a "Project incomplete" card.
const episode = compileEpisodeOrDraft(project, {file: 'video.project.json', manifest: manifest as never, datasets});

// Voiceover: one clip per script line, placed from the SAME scene layout the visuals use (scenes overlap during transitions,
// so a scene starts at previous end minus the transition, not at the previous end). Options are shared so they cannot differ.
const SEQUENCE_OPTIONS = {transitionDuration: 0.5};
// One grade for the whole film, decided here rather than inherited from the look preset: `graphite` maps to finish 'off', and the
// redesign's navy needs the kit's light grade (a subtle curve, no visible grain on text) to keep the background from banding.
// A QA-only override for the static-stretch audit: `--props '{"finish":"off"}'` renders without the grade, so the audit measures
// content motion instead of the dither. Nothing else reads it, and the default is unchanged, so a real render is unaffected.
const auditFinish = (getInputProps() as {finish?: 'off' | 'light' | 'full'}).finish;
const FINISH = auditFinish ?? ('light' as const);
const audio = (project as {audio?: ProjectAudio}).audio;
// fps comes from src/canvas.ts, never from the kit's `long` preset (1080p30): the timeline, the voice plan and the
// composition must share one clock or the film plays at the wrong speed.
const totalFrames = sceneSequenceFrames(episode.scenes, CANVAS.fps, SEQUENCE_OPTIONS);
const voice = planVoiceover(audio, layoutSceneSequence(episode.scenes, SEQUENCE_OPTIONS).placements, episode.lineMap, CANVAS.fps, totalFrames);
if (!episode.draft && voice.errors.length) throw new Error(`Voiceover does not fit the scenes:\n${voice.errors.join('\n')}`);

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = createTheme({canvas: CANVAS});
  return (
    <>
      <RedesignSequence frame={frame} theme={theme} scenes={episode.scenes} atmosphere={episode.atmosphere} finish={FINISH} {...SEQUENCE_OPTIONS} />
      {/* VOICEOVER_ONLY_AUDIO: <VoiceOver> is the film's only audio source (`finish` above is visual-only), so CI/deliver
          builds this exact planVoiceover signal via scripts/mix_wav.mjs instead of stepping 30,438 Chromium frames. */}
      {audio && !episode.draft ? <VoiceOver spec={audio.voiceover} clips={voice.clips} /> : null}
      {audio && !episode.draft ? <SoundDesign /> : null}
    </>
  );
};

// Audio-only twin (voice + SFX + music, no visuals) on a tiny canvas: the final render's soundtrack step uses it (`audio_comp`) instead of
// stepping the 4K picture through Chromium just to collect audio.
const AudioOnly: React.FC = () => (
  <>
    {audio && !episode.draft ? <VoiceOver spec={audio.voiceover} clips={voice.clips} /> : null}
    {audio && !episode.draft ? <SoundDesign /> : null}
  </>
);

// Shorts (9:16): windows on this same film clock, reusing its voice plan. See src/shorts/config.ts and docs/shorts/plan.md.
const shortComponent = ({spec, variant}: (typeof SHORT_COMPS)[number]): React.FC => () => (
  <ShortFilm spec={spec} variant={variant} scenes={episode.scenes} atmosphere={episode.atmosphere} finish={FINISH} transitionDuration={SEQUENCE_OPTIONS.transitionDuration} audio={audio} clips={voice.clips} draft={episode.draft} />
);

// Built once at module load so each composition keeps one stable component identity.
const SHORT_COMPONENTS = SHORT_COMPS.map(shortComponent);

// Native vertical shorts (1080x1920, layout="vertical", no band): same wiring, scenes laid out for the portrait frame.
const shortVerticalComponent = ({spec, variant}: (typeof SHORT_V_COMPS)[number]): React.FC => () => (
  <ShortFilmVertical spec={spec} variant={variant} scenes={episode.scenes} atmosphere={episode.atmosphere} finish={FINISH} transitionDuration={SEQUENCE_OPTIONS.transitionDuration} audio={audio} clips={voice.clips} draft={episode.draft} />
);
const SHORT_V_COMPONENTS = SHORT_V_COMPS.map(shortVerticalComponent);

export const Root: React.FC = () => (
  <KitFontGate>
    <LookDevCompositions />
    <Composition id="PayRanked-Video4" component={Video} durationInFrames={totalFrames} width={CANVAS.width} height={CANVAS.height} fps={CANVAS.fps} />
    {SHORT_COMPS.map(({spec, comp}, i) => (
      <Composition key={comp} id={comp} component={SHORT_COMPONENTS[i]} durationInFrames={shortDuration(spec)} width={SHORT_CANVAS.width} height={SHORT_CANVAS.height} fps={SHORT_CANVAS.fps} />
    ))}
    {SHORT_V_COMPS.map(({spec, comp}, i) => (
      <Composition key={comp} id={comp} component={SHORT_V_COMPONENTS[i]} durationInFrames={shortDuration(spec)} width={SHORT_CANVAS.width} height={SHORT_CANVAS.height} fps={SHORT_CANVAS.fps} />
    ))}
    <Composition id="PayRanked-Video4-Audio" component={AudioOnly} durationInFrames={totalFrames} width={160} height={90} fps={CANVAS.fps} />
  </KitFontGate>
);
