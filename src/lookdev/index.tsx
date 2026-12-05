import React from 'react';
import {Composition} from 'remotion';
import {DirA} from './DirA';
import {DirB} from './DirB';
import {DirC} from './DirC';
import {Hook} from './Hook';
import {CANVAS_4K} from './shared';
import {DURATION_FRAMES} from './timing';

/** Look-dev only: three art directions for the hook scene. Registered on branch look-dev, not on main. */
export const LookDevCompositions: React.FC = () => (
  <>
    {([['LookDev-A', DirA], ['LookDev-B', DirB], ['LookDev-C', DirC]] as const).map(([id, component]) => (
      <Composition key={id} id={id} component={component} durationInFrames={DURATION_FRAMES} fps={CANVAS_4K.fps} width={CANVAS_4K.width} height={CANVAS_4K.height} />
    ))}
    <Composition id="LookDev-Hook" component={Hook} durationInFrames={DURATION_FRAMES} fps={CANVAS_4K.fps} width={CANVAS_4K.width} height={CANVAS_4K.height} />
  </>
);
