// Feature flags. Both countdown replacements ship dark: nothing changes on `main` unless a flag is explicitly enabled.
// Priority for each flag:
//   1. Remotion input prop (`--props '{"mapCountdown":true}'` / `'{"countdownWorld":true,"countdownCore":"opaque"}'`) — the
//      kit's QA scripts bundle without reading remotion.config.ts, so CI passes flags via --props.
//   2. Environment variable (`MAP_COUNTDOWN=1`, `COUNTDOWN_WORLD=1`, `COUNTDOWN_CORE=opaque`, `COUNTDOWN_PERF=card`), inlined
//      by remotion.config.ts and the CI bundle scripts.
//   3. DEFAULT_* constants (all ship-safe: worlds false; core 'card' only used when COUNTDOWN_WORLD is on).
import {getInputProps} from 'remotion';

// No @types/node in this repo: declare only the shape we read so `tsc --noEmit` stays clean.
declare const process: {env: Record<string, string | undefined>} | undefined;

const DEFAULT_MAP_COUNTDOWN = false;
const DEFAULT_COUNTDOWN_WORLD = false;
/**
 * Remainder-core material when COUNTDOWN_WORLD is on: 'card' (key-lit mintWash over kit glassStyle('card') — keeps core
 * refraction + specular rim at the measured +368 ms net tier), 'liquid' (<=1 liquid core; over net 1.5x card in Phase A),
 * or 'opaque' (key-lit opaque mint, zero core backdrop-filter).
 */
export type CountdownCore = 'liquid' | 'card' | 'opaque';
/** 4K perf-harness override: which glass surfaces draw with backdrop-filter on the exact same frame. */
export type CountdownPerfTier = 'none' | 'card' | 'pill' | 'liquid';
const DEFAULT_COUNTDOWN_CORE: CountdownCore = 'card';

const parseFlag = (raw: unknown): boolean | undefined => {
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (raw === true || raw === 1 || raw === '1' || raw === 'true') return true;
  if (raw === false || raw === 0 || raw === '0' || raw === 'false') return false;
  return undefined;
};

const parseCore = (raw: unknown): CountdownCore | undefined =>
  raw === 'liquid' || raw === 'card' || raw === 'opaque' ? raw : undefined;

const parsePerf = (raw: unknown): CountdownPerfTier | undefined =>
  raw === 'none' || raw === 'card' || raw === 'pill' || raw === 'liquid' ? raw : undefined;

interface CountdownInputProps {
  mapCountdown?: unknown;
  countdownWorld?: unknown;
  countdownCore?: unknown;
  countdownPerf?: unknown;
}

const readInput = (): CountdownInputProps => {
  try {
    return getInputProps() as CountdownInputProps;
  } catch {
    return {};
  }
};

const readEnv = (key: string): string | undefined => {
  if (typeof process === 'undefined' || !process || !process.env) return undefined;
  return process.env[key];
};

const input = readInput();

export const MAP_COUNTDOWN: boolean = parseFlag(input.mapCountdown) ?? parseFlag(readEnv('MAP_COUNTDOWN')) ?? DEFAULT_MAP_COUNTDOWN;
export const COUNTDOWN_WORLD: boolean = parseFlag(input.countdownWorld) ?? parseFlag(readEnv('COUNTDOWN_WORLD')) ?? DEFAULT_COUNTDOWN_WORLD;
export const COUNTDOWN_CORE: CountdownCore = parseCore(input.countdownCore) ?? parseCore(readEnv('COUNTDOWN_CORE')) ?? DEFAULT_COUNTDOWN_CORE;
export const COUNTDOWN_PERF: CountdownPerfTier | undefined = parsePerf(input.countdownPerf) ?? parsePerf(readEnv('COUNTDOWN_PERF'));
