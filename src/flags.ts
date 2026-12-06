// Feature flags. Ship dark: the map countdown renders ONLY when explicitly enabled.
// Priority:
//   1. Remotion input prop `mapCountdown` (`--props '{"mapCountdown":true}'`) — the kit's QA scripts bundle without
//      reading remotion.config.ts, so CI passes the flag to contrast / safe-area / layout-lint / motion via --props.
//   2. Environment variable `MAP_COUNTDOWN=1` (inlined by remotion.config.ts and the map CI bundle scripts).
//   3. DEFAULT_MAP_COUNTDOWN (false in this session; flip this single constant to ship).
import {getInputProps} from 'remotion';

// No @types/node in this repo: declare only the shape we read so `tsc --noEmit` stays clean.
declare const process: {env: Record<string, string | undefined>} | undefined;

const DEFAULT_MAP_COUNTDOWN = false;

const parseFlag = (raw: unknown): boolean | undefined => {
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (raw === true || raw === 1 || raw === '1' || raw === 'true') return true;
  if (raw === false || raw === 0 || raw === '0' || raw === 'false') return false;
  return undefined;
};

const fromInputProps = (): boolean | undefined => {
  try {
    return parseFlag((getInputProps() as {mapCountdown?: unknown}).mapCountdown);
  } catch {
    return undefined;
  }
};

const fromEnv = (): boolean | undefined => {
  if (typeof process === 'undefined' || !process || !process.env) return undefined;
  return parseFlag(process.env.MAP_COUNTDOWN);
};

export const MAP_COUNTDOWN: boolean = fromInputProps() ?? fromEnv() ?? DEFAULT_MAP_COUNTDOWN;
