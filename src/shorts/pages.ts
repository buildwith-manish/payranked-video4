// The caption pages of a short, built once from the film's measured word timings (src/shorts/captions.ts).
import {buildPages, sceneWords, type CaptionPage} from './captions';
import type {ShortSpec} from './config';

const cache = new Map<string, CaptionPage[]>();
export const pagesOf = (spec: ShortSpec): CaptionPage[] => {
  let p = cache.get(spec.id);
  if (!p) cache.set(spec.id, (p = buildPages(sceneWords(spec.scenes))));
  return p;
};
