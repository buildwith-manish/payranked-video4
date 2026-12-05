import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import type {VoiceoverSpec} from './types';
import type {PlannedClip} from './voiceover';

/**
 * One <Sequence><Audio/></Sequence> per clip. Each Sequence's `from` comes from the plan (exact seconds, rounded once), so
 * playback is a pure function of the frame: seeking, Studio scrubbing and the CI soundtrack render all land on the same
 * samples, and an error in one clip cannot move another.
 */
export const VoiceOver: React.FC<{spec: VoiceoverSpec; clips: readonly PlannedClip[]}> = ({spec, clips}) => (
  <>
    {clips.map((c) => (
      <Sequence key={c.line} from={c.from} durationInFrames={c.frames} layout="none" name={`vo ${c.line}`}>
        <Audio src={staticFile(`${spec.dir}/${c.file}`)} volume={spec.volume} />
      </Sequence>
    ))}
  </>
);
