import type {ProjectAudio, VoiceoverClip} from './types';

/** The part of a kit ScenePlacement this file needs (seconds). Structural, so no kit import is required. */
export interface PlacementLike {
  scene: {id: string};
  start: number;
  end: number;
}

export interface PlannedClip {
  line: string;
  sceneId: string;
  file: string;
  /** Exact times in seconds on the composition timeline. */
  startSeconds: number;
  endSeconds: number;
  /** Whole frames: `from` is rounded once from the exact start (never from a running total), `frames` is the clip length rounded up (never cuts audio). */
  from: number;
  frames: number;
  /** Where the audio really stops, in (fractional) frames. Used for the overlap check; `from + frames` can be up to a frame later (silence). */
  audioEndFrame: number;
}

export interface VoiceoverPlan {
  clips: PlannedClip[];
  /** Problems that make the mix wrong (clip missing, VO runs past its scene, two clips overlap). */
  errors: string[];
  /** Things worth a look (VO runs into the outgoing transition). */
  warnings: string[];
}

/**
 * Places every voiceover clip on the composition timeline.
 *
 * Drift guard: scenes overlap during transitions, so a scene starts at (previous end - transition), NOT at the previous end.
 * `placements` must come from the same `layoutSceneSequence` call options as the visuals; the start of each clip is then
 * `placement.start + onset + (exact length of the earlier clips in that scene) + gaps`, rounded to a frame once per clip.
 * Rounding error is at most half a frame and never accumulates across scenes.
 */
export const planVoiceover = (
  audio: ProjectAudio | undefined,
  placements: readonly PlacementLike[],
  lineMap: Readonly<Record<string, string>>,
  fps: number,
  totalFrames: number,
): VoiceoverPlan => {
  const plan: VoiceoverPlan = {clips: [], errors: [], warnings: []};
  const vo = audio?.voiceover;
  if (!vo) return plan;
  const halfFrame = 0.5 / fps;
  const byScene = new Map<string, VoiceoverClip[]>();
  for (const clip of vo.clips) {
    const sceneId = lineMap[clip.line];
    if (!sceneId) { plan.errors.push(`clip "${clip.line}" is not in any scene's lines`); continue; }
    if (!(clip.seconds > 0)) { plan.errors.push(`clip "${clip.line}" has no length`); continue; }
    byScene.set(sceneId, [...(byScene.get(sceneId) ?? []), clip]);
  }
  for (const line of Object.keys(lineMap)) if (!vo.clips.some((c) => c.line === line)) plan.errors.push(`scene "${lineMap[line]}" lists line "${line}" but audio.voiceover.clips has no clip for it`);

  for (const p of placements) {
    const clips = byScene.get(p.scene.id);
    if (!clips) continue;
    let t = p.start + vo.onset;
    for (const clip of clips) {
      const from = Math.round(t * fps);
      const frames = Math.ceil(clip.seconds * fps - 1e-9);
      plan.clips.push({line: clip.line, sceneId: p.scene.id, file: clip.file, startSeconds: t, endSeconds: t + clip.seconds, from, frames, audioEndFrame: from + clip.seconds * fps});
      t += clip.seconds + vo.gap;
    }
    const end = t - vo.gap;
    if (end > p.end + halfFrame) plan.errors.push(`scene "${p.scene.id}" lasts ${(p.end - p.start).toFixed(2)} s but its voiceover needs ${(end - p.start).toFixed(2)} s (onset ${vo.onset} s + clips): lengthen the scene to at least ${(end - p.start + 0.5).toFixed(1)} s`);
    else if (end > p.end - 0.4) plan.warnings.push(`scene "${p.scene.id}": voiceover ends ${(p.end - end).toFixed(2)} s before the scene ends, inside the outgoing transition`);
  }

  plan.clips.sort((a, b) => a.from - b.from);
  for (let i = 1; i < plan.clips.length; i++) {
    const prev = plan.clips[i - 1];
    const next = plan.clips[i];
    // Frame rounding can make the end of one clip touch the start of the next by up to one frame; more than that is a real overlap.
    if (prev.audioEndFrame > next.from + 1) plan.errors.push(`clips "${prev.line}" and "${next.line}" overlap by ${(prev.audioEndFrame - next.from).toFixed(1)} frames`);
  }
  const last = plan.clips[plan.clips.length - 1];
  if (last && last.audioEndFrame > totalFrames + 1) plan.errors.push(`clip "${last.line}" ends at frame ${Math.ceil(last.audioEndFrame)}, after the composition (${totalFrames} frames)`);
  return plan;
};
