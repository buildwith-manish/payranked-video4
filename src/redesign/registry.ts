// Redesigned scenes by scene id. A scene id that is not here keeps rendering as the kit placeholder.
import type {RedesignScene} from './scene';
import {Hook} from './scenes/Hook';
import {Takehome} from './scenes/Takehome';

export const OWNED: Readonly<Record<string, RedesignScene>> = {
  hook: Hook,
  takehome: Takehome,
};
