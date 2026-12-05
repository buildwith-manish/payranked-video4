import {iosSpring} from 'ios-motion-kit';

export const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));
/** Spring progress 0..1 that starts at `at` seconds (critically damped, no overshoot). */
export const from = (t: number, at: number, response = 0.6): number => clamp01(iosSpring(t - at, response));
/** Spring that is ~90% landed at `hit` seconds: it starts `lead` seconds earlier so the arrival matches the spoken word. */
export const land = (t: number, hit: number, response = 0.7, lead = 0.45): number => clamp01(iosSpring(t - (hit - lead), response));
