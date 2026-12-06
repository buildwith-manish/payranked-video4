// Redesigned scenes by scene id. A scene id that is not here keeps rendering as the kit placeholder.
import type {RedesignScene} from './scene';
import {Budget} from './scenes/Budget';
import {CitiesDots} from './scenes/CitiesDots';
import {Hook} from './scenes/Hook';
import {Method} from './scenes/Method';
import {Takehome} from './scenes/Takehome';

export const OWNED: Readonly<Record<string, RedesignScene>> = {
  hook: Hook,
  takehome: Takehome,
  budget: Budget,
  'cities-dots': CitiesDots,
  method: Method,
};
