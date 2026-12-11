// The long film's sound for a short: the same voice clips, music bed, kit SFX and recorded layer as src/audio/SoundDesign.tsx, on the film
// clock (the caller shifts it with one Sequence), with two differences that make the ending clean:
//   * only what belongs to the window plays: voice clips that start after the last spoken line and SFX cues from the scenes that follow
//     the held picture are left out (otherwise the next scene's first line or whoosh would leak into the hold);
//   * everything fades out over the last `fadeSeconds` before `endAt`, so the sound never hard-cuts (the end card brings its own sound).
// Cue resolution is the kit's own (resolveCached over the full film plan, same seed as the film), so every kept sound is exactly the one the
// long video plays; cues are only filtered after resolving.
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {MusicBed, dbToGain, getDuck, resolveCached, sfxGainAt, voiceLevelAt, type Cue, type VoEnvelope} from 'ios-motion-kit';
import {CANVAS} from '../canvas';
import env from '../audio/vo-envelope.json';
import manifest from '../audio/sfx-rec.manifest.json';
import {buildRecordedCues, buildSfxCues} from '../audio/sfxPlan';
import {VoiceOver} from '../audio/VoiceOver';
import type {PlannedClip} from '../audio/voiceover';
import type {VoiceoverSpec} from '../audio/types';

const voiceEnv = env as VoEnvelope;
const files = manifest.files as Record<string, {dur: number; rmsDb: number}>;
const cues: Cue[] = buildSfxCues();
const SFX_SEED = 4; // the film's own (src/audio/SoundDesign.tsx)

/** 1 until `fadeSeconds` before `end`, then a smooth ramp to 0 at `end`. */
export const fadeOut = (t: number, end: number, fadeSeconds: number): number => {
  const x = (end - t) / fadeSeconds;
  return x >= 1 ? 1 : x <= 0 ? 0 : x * x * (3 - 2 * x);
};

export interface ShortSoundProps {
  spec: VoiceoverSpec;
  clips: readonly PlannedClip[];
  /** Film second the window starts. */
  startAt: number;
  /** Film frame the last voice line ends at: clips starting at or after it do not play. */
  voiceEndFrame: number;
  /** Film second the picture is held from: SFX for anything after it do not play. */
  until: number;
  /** Film second the sound is fully faded out. */
  endAt: number;
  fadeSeconds: number;
}

export const ShortSound: React.FC<ShortSoundProps> = ({spec, clips, startAt, voiceEndFrame, until, endAt, fadeSeconds}) => {
  const fps = CANVAS.fps;
  const kept = clips.filter((c) => c.from < voiceEndFrame && c.from + c.frames > startAt * fps);
  const resolved = resolveCached(cues, SFX_SEED).cues.filter((c) => c.at < until && c.end > startAt);
  const duck = getDuck(voiceEnv, {depthDb: 6});
  const mix = {voice: voiceEnv};
  return (
    <>
      <VoiceOver spec={spec} clips={kept} />
      <MusicBed src="kit/music/pad-loop.wav" fps={fps} voice={voiceEnv} totalSeconds={endAt} fadeOutSeconds={fadeSeconds} />
      {resolved.map((c) => {
        const from = Math.round(c.at * fps);
        const frames = Math.ceil(c.info.duration * fps) + 1;
        return (
          <Sequence key={`${c.id}-${c.name}-${c.variant}`} from={from} durationInFrames={frames} layout="none" name={`cue ${c.info.name}`}>
            <Audio src={staticFile(c.file)} volume={(f: number) => sfxGainAt(c, (from + f) / fps, mix) * fadeOut((from + f) / fps, endAt, fadeSeconds)} />
          </Sequence>
        );
      })}
      {manifest.enabled
        ? buildRecordedCues()
            .filter((c) => files[c.file] && c.at < until && c.at + files[c.file].dur > startAt)
            .map((c, i) => {
              const from = Math.round(c.at * fps);
              const info = files[c.file];
              const base = dbToGain(c.gainDb);
              return (
                <Sequence key={`${c.file}-${i}`} from={from} durationInFrames={Math.ceil(info.dur * fps) + 1} layout="none">
                  <Audio
                    src={staticFile(`sfx-rec/${c.file}.wav`)}
                    volume={(f) => {
                      const t = (from + f) / fps;
                      let g = base * duck.gainAtSeconds(t);
                      const v = voiceLevelAt(voiceEnv, t);
                      if (v > dbToGain(-50)) g = Math.min(g, (v * dbToGain(-3)) / dbToGain(info.rmsDb));
                      return Math.min(1, Math.max(0, g)) * fadeOut(t, endAt, fadeSeconds);
                    }}
                  />
                </Sequence>
              );
            })
        : null}
    </>
  );
};
