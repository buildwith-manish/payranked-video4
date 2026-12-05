// Redesigned scenes by scene id. A scene id that is not here keeps rendering as the kit placeholder.
import type {RedesignScene} from './scene';
import {Takehome} from './scenes/Takehome';

export const OWNED: Readonly<Record<string, RedesignScene>> = {
  takehome: Takehome,
};
