// Absolute start (seconds) of every scene on the composition timeline: the kit's layout (sum of earlier durations minus 0.5 s per earlier scene).
import project from '../../video.project.json';

const TR = 0.5;
const list = project.scenes as unknown as Array<{id: string; duration: number}>;
export const SCENE_START: Readonly<Record<string, number>> = Object.fromEntries(list.map((s, i) => [s.id, list.slice(0, i).reduce((a, x) => a + x.duration, 0) - TR * i]));
export const SCENE_DURATION: Readonly<Record<string, number>> = Object.fromEntries(list.map((s) => [s.id, s.duration]));
export const SCENE_ORDER: readonly string[] = list.map((s) => s.id);
