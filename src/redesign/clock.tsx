// The scene clock, for kit text components. They are pure functions of a frame number plus start times in seconds, while the
// redesign talks in scene-local seconds, so the sequence provides each scene's absolute time and its start once and the text
// adapters read them from here. No component has to know where it sits on the timeline.
import React from 'react';

export interface Clock {
  /** Absolute seconds on the composition timeline (frame / fps). */
  t: number;
  /** The first second of the scene that owns this clock. */
  t0: number;
  fps: number;
}

const DEFAULT: Clock = {t: 0, t0: 0, fps: 60};

const ClockContext = React.createContext<Clock>(DEFAULT);

export const ClockProvider: React.FC<Clock & {children?: React.ReactNode}> = ({t, t0, fps, children}) => (
  <ClockContext.Provider value={{t, t0, fps}}>{children}</ClockContext.Provider>
);

export const useClock = (): Clock => React.useContext(ClockContext);

/** The current absolute frame, which is what the kit's text components animate from. */
export const nowFrame = (clock: Clock): number => Math.round(clock.t * clock.fps);
