import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {CANVAS, toFrames} from '../canvas';
import {ColdOpen} from './ColdOpen';
import {Stakes} from './Stakes';

// Separate entry: Video5 is built scene by scene without touching the Video4 composition.
//   npx remotion still src/video5/index.tsx V5-ColdOpen out/cold-open.png --frame=690
registerRoot(() => (
  <>
    <Composition id="V5-ColdOpen" component={ColdOpen} durationInFrames={toFrames(12.5)} {...CANVAS} />
    <Composition id="V5-Stakes" component={Stakes} durationInFrames={toFrames(12.5)} {...CANVAS} />
  </>
));
