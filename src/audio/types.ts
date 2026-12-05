/**
 * The `audio` field of video.project.json.
 *
 * The voiceover is ONE CLIP PER SCRIPT LINE (public/voiceover/clips_wav/<n>_<line id>.wav), not one per scene and not one
 * continuous track. A scene plays the clips of its `lines` array, back to back, from the scene's own start. Scenes without
 * `lines` (sources, end card) are silent.
 *
 * Only exact clip lengths are stored; every start time is derived from the scene layout, so nothing is typed in twice.
 * Regenerate with `npm run audio:manifest`; verify with `npm run audio:check`.
 */
export interface VoiceoverClip {
  /** Script line id (scripts/lines.csv), e.g. "p1-04". Must be listed in exactly one scene's `lines`. */
  line: string;
  /** File name inside `voiceover.dir`. */
  file: string;
  /** Exact clip length in seconds (frames / sample rate from the WAV header). */
  seconds: number;
}

export interface VoiceoverSpec {
  /** Folder under public/ (passed to staticFile), e.g. "voiceover/clips_wav". */
  dir: string;
  /** Seconds from a scene's start to its first clip. Default 0.1 (the kit's shot onset). */
  onset: number;
  /** Seconds of silence between two clips of the same scene. Default 0. */
  gap: number;
  /** Linear gain 0..1. Default 1. */
  volume: number;
  /** One entry per script line, in script order. */
  clips: VoiceoverClip[];
}

export interface ProjectAudio {
  voiceover: VoiceoverSpec;
}
