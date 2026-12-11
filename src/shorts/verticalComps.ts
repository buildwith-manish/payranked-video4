// Native vertical (1080x1920, layout="vertical") shorts. Registered next to the stacked ones; the stacked compositions are unchanged.
// Part 1: the $316 short on the YouTube end card only.
import {SHORTS, type ShortSpec} from './config';
import type {CtaVariant} from './endcard/EndCard';

const spec316 = SHORTS.find((s) => s.id === 'left-316') as ShortSpec;

export const SHORT_V_COMPS: readonly {spec: ShortSpec; variant: CtaVariant; comp: string}[] = [
  {spec: spec316, variant: 'youtube', comp: 'PayRanked-Short-316-v-youtube'},
];
