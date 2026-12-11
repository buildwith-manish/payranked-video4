/**
 * The native vertical Shorts and their compositions: every Short x every platform end card (YouTube "Related video", Facebook pinned
 * link, Instagram bio link). Ids: <comp>-youtube | -facebook | -instagram. See docs/shorts/native.md.
 */
import React from 'react';
import {Composition} from 'remotion';
import type {CtaVariant} from '../endcard/EndCard';
import {SHORT_CANVAS, ShortShell, shortFrames, type ShortDef} from './Shell';
import {SHORT1} from './s1';
import {SHORT2} from './s2';
import {SHORT3} from './s3';
import {SHORT4} from './s4';
import {SHORT5} from './s5';

export const NATIVE_SHORTS: readonly ShortDef[] = [SHORT1, SHORT2, SHORT3, SHORT4, SHORT5];
export const PLATFORMS: ReadonlyArray<{key: string; variant: CtaVariant}> = [
  {key: 'youtube', variant: 'youtube'},
  {key: 'facebook', variant: 'social'},
  {key: 'instagram', variant: 'instagram'},
];
const COMPS = NATIVE_SHORTS.flatMap((def) => PLATFORMS.map((p) => ({id: `${def.comp}-${p.key}`, def, variant: p.variant, C: (() => <ShortShell def={def} variant={p.variant} />) as React.FC})));

export const NativeShortCompositions: React.FC = () => (
  <>
    {COMPS.map(({id, def, C}) => (
      <Composition key={id} id={id} component={C} durationInFrames={shortFrames(def)} width={SHORT_CANVAS.width} height={SHORT_CANVAS.height} fps={SHORT_CANVAS.fps} />
    ))}
  </>
);
