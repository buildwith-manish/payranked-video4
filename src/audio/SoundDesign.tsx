import React from 'react';
import {CueTrack, MusicBed, type VoEnvelope} from 'ios-motion-kit';
import {CANVAS} from '../canvas';
import env from './vo-envelope.json';
import {buildSfxCues} from './sfxPlan';
import {RecordedTrack} from './RecordedTrack';

const cues = buildSfxCues();
export const SOUND_SECONDS = (env as {durationSeconds: number}).durationSeconds;

/** Kit sound design: SFX cues + a ducked music bed, both keyed to the voice-over envelope (the same one in vo-envelope.json). */
export const SoundDesign: React.FC = () => (
  <>
    <MusicBed src="kit/music/pad-loop.wav" fps={CANVAS.fps} voice={env as VoEnvelope} totalSeconds={SOUND_SECONDS} />
    <CueTrack cues={cues} fps={CANVAS.fps} seed={4} mix={{voice: env as VoEnvelope}} />
    <RecordedTrack fps={CANVAS.fps} voice={env as VoEnvelope} />
  </>
);
