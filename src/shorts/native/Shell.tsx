/**
 * The frame every native Short shares: the film's navy backdrop, the Short's own scenes, word-synced captions, the source line, a closing
 * line after the voice (the open loop), the end card (one per platform) and the sound. A Short is a ShortDef (see shorts.ts).
 */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {createTheme} from 'ios-motion-kit';
import {Backdrop} from '../../redesign/pieces';
import {makeWorld, rgba, type World} from '../../redesign/tokens';
import {ShortEndCard, SHORT_CTA_SECONDS, type CtaVariant} from '../endcard/EndCard';
import {loadShortsFonts} from '../endcard/fonts';
import {FPS, type CapToken, type Cut} from './cut';
import {Music, Sfx, Voice, voiceEnv, type SfxCue} from './audio';
import {Ambient, H, W, X0, CW, abs, clamp01, face, k} from './ui';

loadShortsFonts();

export const SHORT_CANVAS = {width: W, height: H, fps: FPS} as const;
/** the end card crossfades in over this long, on top of the last held frame */
export const END_LEAD = 0.5;

export interface ShortDef {
  /** composition id stem, e.g. PayRanked-Short1-316 */
  comp: string;
  cut: Cut;
  tokens: CapToken[];
  /** seconds held after the last word (closing line on screen) before the end card starts to come in */
  hold: number;
  closing: readonly string[];
  source: string;
  sfx: readonly SfxCue[];
  Scenes: React.FC<{t: number; w: World}>;
}

export const bodySeconds = (d: ShortDef): number => d.cut.total + d.hold;
export const shortFrames = (d: ShortDef): number => Math.round((bodySeconds(d) - END_LEAD + SHORT_CTA_SECONDS) * FPS);

let worldCache: World | null = null;
export const shortWorld = (): World => (worldCache ??= makeWorld(createTheme({canvas: SHORT_CANVAS}), 'vertical'));

// ------------------------------------------------------------------------------------------------------------------------------
// captions: chunks of up to 4 words, large, bottom third above the platform UI; the spoken word lights up in the money-left green
// ------------------------------------------------------------------------------------------------------------------------------
export const CAPTION_BOX = {left: X0, top: 1290, width: CW, height: 150} as const;
interface Chunk {tokens: CapToken[]; from: number; to: number}
const chunk = (tokens: readonly CapToken[], maxWords = 4, maxChars = 24, hold = 0.8): Chunk[] => {
  const groups: CapToken[][] = [];
  let cur: CapToken[] = [];
  const chars = () => cur.reduce((n, x) => n + x.text.length + 1, 0);
  tokens.forEach((x, i) => {
    cur.push(x);
    const next = tokens[i + 1];
    const phraseEnd = /[.,?!:]$/.test(x.text) && cur.length >= 2;
    if (x.brk || phraseEnd || cur.length >= maxWords || (next && chars() + next.text.length > maxChars)) {
      groups.push(cur);
      cur = [];
    }
  });
  if (cur.length) groups.push(cur);
  return groups.map((g, i) => ({tokens: g, from: g[0].at - 0.04, to: Math.min(groups[i + 1] ? groups[i + 1][0].at - 0.04 : Infinity, g[g.length - 1].at + hold)}));
};

const Captions: React.FC<{w: World; t: number; tokens: readonly CapToken[]; until: number}> = ({w, t, tokens, until}) => {
  const chunks = React.useMemo(() => chunk(tokens), [tokens]);
  if (t >= until) return null;
  const ch = chunks.find((c) => t >= c.from && t < c.to);
  if (!ch) return null;
  const a = clamp01((t - ch.from) / 0.08);
  return (
    <div style={abs({...CAPTION_BOX, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', opacity: a, transform: `scale(${0.96 + 0.04 * a})`})}>
      <div style={{fontFamily: face(w).display, fontWeight: 700, fontSize: 68, lineHeight: 1.12, color: w.p.ink, textShadow: `0 4px 18px ${rgba(w.p.deep, 0.9)}, 0 0 3px ${rgba(w.p.deep, 0.9)}`}}>
        {ch.tokens.map((x, i) => {
          const said = t >= x.at;
          const on = said && (i === ch.tokens.length - 1 || t < ch.tokens[i + 1].at);
          return (
            <span key={i} style={{color: on ? w.p.left : w.p.ink, opacity: said ? 1 : 0.42}}>
              {x.text}
              {i < ch.tokens.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** The open loop: after the voice, a big closing line in the caption zone until the end card comes in. */
const Closing: React.FC<{w: World; t: number; from: number; lines: readonly string[]}> = ({w, t, from, lines}) => {
  if (t < from) return null;
  const a = k(t, from, 0.4);
  return (
    <div style={abs({left: X0, width: CW, top: 1270, height: 190, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', opacity: a, transform: `translateY(${(1 - a) * 20}px)`})}>
      {lines.map((l, i) => (
        <div key={i} style={{fontFamily: face(w).display, fontWeight: 700, fontSize: 70, lineHeight: 1.1, color: i === lines.length - 1 ? w.p.leftText : w.p.ink, whiteSpace: 'nowrap', textShadow: `0 4px 18px ${rgba(w.p.deep, 0.9)}`}}>{l}</div>
      ))}
    </div>
  );
};

const Source: React.FC<{w: World; text: string}> = ({w, text}) => (
  <div style={abs({left: X0, width: CW, top: 1456, textAlign: 'center', fontFamily: face(w).text, fontWeight: 500, fontSize: 26, lineHeight: 1.2, color: w.p.ink3, letterSpacing: '0.02em'})}>{text}</div>
);

const CrossfadeIn: React.FC<{lead: number; children: React.ReactNode}> = ({lead, children}) => {
  const f = useCurrentFrame();
  const x = clamp01(f / lead);
  return <div style={{position: 'absolute', inset: 0, opacity: x * x * (3 - 2 * x)}}>{children}</div>;
};

export const ShortShell: React.FC<{def: ShortDef; variant: CtaVariant}> = ({def, variant}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const w = shortWorld();
  const body = bodySeconds(def);
  const env = React.useMemo(() => voiceEnv(def.cut.placed), [def]);
  const endFrom = Math.round((body - END_LEAD) * FPS);
  const S = def.Scenes;
  return (
    <AbsoluteFill style={{background: w.p.deep}}>
      {frame < endFrom + Math.round(END_LEAD * FPS) ? (
        <Backdrop w={w}>
          <Ambient w={w} t={t} />
          <S t={t} w={w} />
          <Captions w={w} t={t} tokens={def.tokens} until={def.cut.total + 0.2} />
          <Closing w={w} t={t} from={def.cut.total + 0.25} lines={def.closing} />
          <Source w={w} text={def.source} />
        </Backdrop>
      ) : null}
      <Sequence from={endFrom} durationInFrames={Math.round(SHORT_CTA_SECONDS * FPS)} layout="none" name={`end card (${variant})`}>
        <CrossfadeIn lead={Math.round(END_LEAD * FPS)}>
          <ShortEndCard variant={variant} />
        </CrossfadeIn>
      </Sequence>
      <Voice placed={def.cut.placed} />
      <Music env={env} until={body} />
      <Sfx cues={def.sfx} env={env} />
    </AbsoluteFill>
  );
};
