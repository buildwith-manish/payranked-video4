// Where the locked voiceover says things, in scene-LOCAL seconds. Clip starts are exact (same rule as src/audio: onset + earlier clips + gap).
// Times INSIDE a clip are MEASURED from the clip: `scripts/redesign_voice_words.py` runs the kit's offline word timer over
// public/voiceover/clips_wav (kit/scripts/pipeline/vo_words.py) and writes src/redesign/voice.words.json, a list of
// [character offset, seconds] anchors per line. Re-run those two scripts after replacing a clip; the anchors then follow the audio.
// Where the recogniser hears a line in a different order or place than the script (a few clips say a slightly edited version of
// the line; the generator lists them) the anchor falls back to the word's share of the line's characters, so a line is never
// worse than the old estimate.
import project from '../../video.project.json';
import measured from './voice.words.json';

const vo = project.audio.voiceover;
const clipSeconds = new Map<string, number>(vo.clips.map((c: {line: string; seconds: number}) => [c.line, c.seconds] as [string, number]));
const scenes = project.scenes as unknown as Array<{id: string; duration: number; lines: string[]}>;
type Line = {dur: number; words: number; matched: number; anchors: Array<[number, number]>};
const words = measured as unknown as Record<string, Line>;

export const lineWindow = (sceneId: string, idx: number): {start: number; dur: number; end: number} => {
  const sc = scenes.find((s) => s.id === sceneId);
  if (!sc) throw new Error(`voice: unknown scene ${sceneId}`);
  let t = vo.onset;
  for (let i = 0; i < idx; i++) t += (clipSeconds.get(sc.lines[i]) ?? 0) + vo.gap;
  const dur = clipSeconds.get(sc.lines[idx]);
  if (dur === undefined) throw new Error(`voice: no clip for ${sceneId} line ${idx}`);
  return {start: t, dur, end: t + dur};
};

/** Measured anchors for line `idx` of a scene, rescaled to the text the scene passes (scenes may differ from lines.csv by a character). */
const anchorsFor = (sceneId: string, idx: number, text: string): Array<[number, number]> => {
  const sc = scenes.find((s) => s.id === sceneId);
  if (!sc) throw new Error(`voice: unknown scene ${sceneId}`);
  const line = words[sc.lines[idx]];
  if (!line) return [];
  const spokenText = line.anchors[line.anchors.length - 1][0];
  const k = spokenText > 0 ? text.length / spokenText : 1;
  return line.anchors.map(([off, t]) => [off * k, t] as [number, number]);
};

/**
 * MEASURED local time at which `phrase` starts (or ends) inside line `idx` of the scene, whose spoken text is `text`.
 * Interpolates between the word anchors, so a phrase lands on the word it starts with, not on a share of the characters.
 */
export const said = (sceneId: string, idx: number, text: string, phrase: string, edge: 'start' | 'end' = 'start'): number => {
  const i = text.indexOf(phrase);
  if (i < 0) throw new Error(`voice: "${phrase}" not found in "${text}"`);
  const win = lineWindow(sceneId, idx);
  const at = edge === 'start' ? i : i + phrase.length;
  const anchors = anchorsFor(sceneId, idx, text);
  if (anchors.length < 2) return win.start + (at / text.length) * win.dur;
  for (let k = 0; k < anchors.length - 1; k++) {
    const [o0, t0] = anchors[k];
    const [o1, t1] = anchors[k + 1];
    if (at >= o0 && at <= o1) {
      const f = o1 > o0 ? (at - o0) / (o1 - o0) : 0;
      return win.start + t0 + (t1 - t0) * f;
    }
  }
  return win.start + win.dur;
};

/** How much of a line's timing is measured rather than interpolated (0..1), for the audit and the beat lists. */
export const measuredShare = (sceneId: string, idx: number): number => {
  const sc = scenes.find((s) => s.id === sceneId);
  if (!sc) throw new Error(`voice: unknown scene ${sceneId}`);
  const line = words[sc.lines[idx]];
  return line ? line.matched / Math.max(1, line.words) : 0;
};
