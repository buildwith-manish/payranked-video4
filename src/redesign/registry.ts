// Redesigned scenes by scene id. A scene id that is not here keeps rendering as the kit placeholder.
import type {RedesignScene} from './scene';
import {Budget} from './scenes/Budget';
import {CitiesDots} from './scenes/CitiesDots';
import {CountdownFlag, CountdownGuess, CountdownHalfway} from './scenes/CountdownBeats';
import {CountdownIntro} from './scenes/CountdownIntro';
import {CountdownTease} from './scenes/CountdownTease';
import {makeCity} from './scenes/CountdownCity';
import {Hook} from './scenes/Hook';
import {Method} from './scenes/Method';
import {HomeCare} from './scenes/HomeCare';
import {HomeCareDc} from './scenes/HomeCareDc';
import {HoustonRank} from './scenes/HoustonRank';
import {IncomeMeasure} from './scenes/IncomeMeasure';
import {RealityCheck} from './scenes/RealityCheck';
import {RealityWaterfall} from './scenes/RealityWaterfall';
import {Toddler} from './scenes/Toddler';
import {ToddlerSavings} from './scenes/ToddlerSavings';
import {Subsidy} from './scenes/Subsidy';
import {CopayCap} from './scenes/CopayCap';
import {FsaIntro} from './scenes/FsaIntro';
import {FsaVsCredit} from './scenes/FsaVsCredit';
import {DoThis} from './scenes/DoThis';
import {NotAdvice} from './scenes/NotAdvice';
import {Verdict} from './scenes/Verdict';
import {IncomeNeeded} from './scenes/IncomeNeeded';
import {Calculator} from './scenes/Calculator';
import {Next} from './scenes/Next';
import {Sources} from './scenes/Sources';
import {End} from './scenes/End';
import {Takehome} from './scenes/Takehome';
import {Twist} from './scenes/Twist';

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
  'countdown-5': makeCity(5),
  'countdown-4': makeCity(6),
  'countdown-halfway': CountdownHalfway,
  'countdown-3': makeCity(7),
  'countdown-2': makeCity(8),
  'countdown-flag': CountdownFlag,
  'countdown-guess': CountdownGuess,
  'countdown-1': makeCity(9),
  twist: Twist,
  'reality-waterfall': RealityWaterfall,
  'reality-check': RealityCheck,
  'income-measure': IncomeMeasure,
  'home-care': HomeCare,
  'home-care-dc': HomeCareDc,
  toddler: Toddler,
  'toddler-savings': ToddlerSavings,
  'houston-rank': HoustonRank,
  subsidy: Subsidy,
  'copay-cap': CopayCap,
  'fsa-intro': FsaIntro,
  'fsa-vs-credit': FsaVsCredit,
  'do-this': DoThis,
  'not-advice': NotAdvice,
  verdict: Verdict,
  'income-needed': IncomeNeeded,
  calculator: Calculator,
  next: Next,
  sources: Sources,
  end: End,
};
