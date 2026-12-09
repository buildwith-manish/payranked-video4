import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {dbToGain, getDuck, voiceLevelAt, type VoEnvelope} from 'ios-motion-kit';
import manifest from './sfx-rec.manifest.json';
import {buildRecordedCues} from './sfxPlan';

const files = manifest.files as Record<string, {dur: number; rmsDb: number}>;

/** The recorded layer: ducked 6 dB under speech and held 3 dB under the voice RMS, like the kit's own SFX. Renders nothing when disabled. */
export const RecordedTrack: React.FC<{fps: number; voice: VoEnvelope}> = ({fps, voice}) => {
  if (!manifest.enabled) return null;
  const duck = getDuck(voice, {depthDb: 6});
  return (
    <>
      {buildRecordedCues().filter((c) => files[c.file]).map((c, i) => {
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
                const v = voiceLevelAt(voice, t);
                if (v > dbToGain(-50)) g = Math.min(g, (v * dbToGain(-3)) / dbToGain(info.rmsDb));
                return Math.min(1, Math.max(0, g));
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};
