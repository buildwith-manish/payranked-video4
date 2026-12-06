// Redesigned scenes by scene id. A scene id that is not here keeps rendering as the kit placeholder.
import type {RedesignScene} from './scene';
import {Budget} from './scenes/Budget';
import {CitiesDots} from './scenes/CitiesDots';
import {CountdownIntro} from './scenes/CountdownIntro';
import {CountdownTease} from './scenes/CountdownTease';
import {makeCity} from './scenes/CountdownCity';
import {Hook} from './scenes/Hook';
import {Method} from './scenes/Method';
import {Takehome} from './scenes/Takehome';

export const OWNED: Readonly<Record<string, RedesignScene>> = {
  hook: Hook,
  takehome: Takehome,
  budget: Budget,
  'cities-dots': CitiesDots,
  method: Method,
  'countdown-intro': CountdownIntro,
  'countdown-10': makeCity(0),
  'countdown-9': makeCity(1),
  'countdown-8': makeCity(2),
  'countdown-7': makeCity(3),
  'countdown-6': makeCity(4),
  'countdown-tease': CountdownTease,
};
