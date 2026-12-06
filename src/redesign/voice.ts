// Where the locked voiceover says things, in scene-LOCAL seconds. Clip starts are exact (same rule as src/audio: onset + earlier clips + gap).
// Times INSIDE a clip are ESTIMATED from the share of characters before the phrase (no word-level cues exist yet, see kit/docs/cues.md).
// Good to roughly +/-0.3 s; replace `said` with measured cues if a cues.json is ever produced.
import project from '../../video.project.json';

const vo = project.audio.voiceover;
const clipSeconds = new Map<string, number>(vo.clips.map((c: {line: string; seconds: number}) => [c.line, c.seconds] as [string, number]));
const scenes = project.scenes as unknown as Array<{id: string; duration: number; lines: string[]}>;

export const lineWindow = (sceneId: string, idx: number): {start: number; dur: number; end: number} => {
  const sc = scenes.find((s) => s.id === sceneId);
  if (!sc) throw new Error(`voice: unknown scene ${sceneId}`);
  let t = vo.onset;
  for (let i = 0; i < idx; i++) t += (clipSeconds.get(sc.lines[i]) ?? 0) + vo.gap;
  const dur = clipSeconds.get(sc.lines[idx]);
  if (dur === undefined) throw new Error(`voice: no clip for ${sceneId} line ${idx}`);
  return {start: t, dur, end: t + dur};
};

/** Estimated local time at which `phrase` starts (or ends) inside line `idx` of the scene, whose spoken text is `text`. */
export const said = (sceneId: string, idx: number, text: string, phrase: string, edge: 'start' | 'end' = 'start'): number => {
  const i = text.indexOf(phrase);
  if (i < 0) throw new Error(`voice: "${phrase}" not found in "${text}"`);
  const win = lineWindow(sceneId, idx);
  return win.start + (((edge === 'start' ? i : i + phrase.length) / text.length) * win.dur);
};
