// Pure (no React) per-city map beats, for the SFX pass. Mirrors the timing rules in MapCallouts.tsx buildSpecs (card `at` / `rollAt` /
// `rollDuration`) and MapPins.tsx (pin landing), so sound is derived from the same cue seconds the picture uses.
// If you retime a card in MapCallouts.tsx, change it here too.
import type {MapCity} from './cities';

export interface CardBeat {id: string; at: number; rollAt: number; rollDuration: number}

/** When a city's pin lands (MapPins `landAt`). */
export const pinLandAt = (c: MapCity): number => c.cue.name - 0.05;

/** Every callout card that shows for a city (delta arcs are off, so no delta card). */
export const cardBeats = (c: MapCity): CardBeat[] => {
  const out: CardBeat[] = [];
  const isLA = c.id === 'los-angeles';
  const rows: [string, number][] = c.id === 'philadelphia'
    ? [['daycare', c.cue.driver]]
    : [['rent', isLA ? c.cue.daycare : c.cue.rent], ['daycare', c.cue.daycare]];
  for (const [id, at] of rows) out.push({id: `band-${id}`, at, rollAt: at, rollDuration: 0.7});
  if (isLA || c.id === 'houston' || c.id === 'chicago') out.push({id: 'band-takehome', at: c.cue.driver, rollAt: c.cue.driver, rollDuration: 0.8});
  out.push({id: 'money', at: c.cue.amount - 0.1, rollAt: c.cue.amount - 0.2, rollDuration: 0.85});
  if (c.id === 'houston' || c.id === 'chicago' || c.id === 'washington') {
    const at = c.cue.needed - 0.15;
    out.push({id: 'needed', at, rollAt: at, rollDuration: 0.75});
  }
  return out;
};
