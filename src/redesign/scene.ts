// Contract for a redesigned scene. A scene is a pure function of ABSOLUTE time `t` (seconds on the composition timeline).
// `start` is where the kit's sequence layout places the scene (scenes overlap their neighbours by the transition), so a scene
// reads its local time as t - start, and a camera path that spans several scenes can be a function of `t` alone.
import type React from 'react';
import type {Theme} from 'ios-motion-kit';

export type Layout = 'landscape' | 'vertical';

export interface RedesignSceneProps {
  id: string;
  /** Absolute seconds on the composition timeline. */
  t: number;
  /** Absolute seconds where this scene starts and ends (end = start + duration, overlapping the next scene by the transition). */
  start: number;
  end: number;
  duration: number;
  layout: Layout;
  theme: Theme;
}

export type RedesignScene = React.FC<RedesignSceneProps>;
