// The stacked 9:16 frame of a short: brand + headline above, the whole landscape film in a scaled band at the vertical middle, captions
// below, all on the film's own backdrop. Pure functions of film seconds. Positions come from STACK (src/shorts/config.ts); text stays in
// SHORT_SAFE (top 150, bottom 200). Colours are the film's palette tokens; the fonts are the kit's Clash Display (headlines) and Satoshi (captions).
import React from 'react';
import {Backdrop} from '../redesign/pieces';
import {makeWorld, rgba, spring, type World} from '../redesign/tokens';
import {F} from './endcard/theme';
import {activeWord, type CaptionPage} from './captions';
import {FILM_CANVAS, STACK, type Closing, type Headline, type ZoneGeo} from './config';

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));
/** Seconds the old headline takes to leave / the new one to arrive. */
const HEADLINE_OUT = 0.14;
const HEADLINE_IN = 0.28;

/** Average advance of the display face as a share of its font size (bold, mixed case, figures): used to size one line to a width. */
const DISPLAY_EM = 0.6;

/** Font size that fits the longest line into `maxWidth`, capped at `maxSize`. */
export const fitSize = (lines: readonly string[], maxWidth: number, maxSize: number, minSize = 40): number => {
  const longest = Math.max(...lines.map((l) => l.length));
  return Math.round(Math.max(minSize, Math.min(maxSize, maxWidth / (longest * DISPLAY_EM))));
};

/** The film's navy backdrop (key light top-left) behind everything. */
export const StackBackdrop: React.FC<{w: World; children?: React.ReactNode}> = ({w, children}) => <Backdrop w={w}>{children}</Backdrop>;

/** PayRanked mark at the top: the one brand label of the short (the in-scene labels are hidden inside the band). */
export const BrandMark: React.FC<{w: World}> = ({w}) => (
  <div data-safe="brand" style={{position: 'absolute', left: 0, width: w.W, top: STACK.brand.y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, height: 56}}>
    <span style={{width: 18, height: 18, borderRadius: 9, background: w.p.left, boxShadow: `0 0 18px ${rgba(w.p.left, 0.7)}`}} />
    <span style={{fontFamily: F.display, fontWeight: 700, fontSize: 46, letterSpacing: '0.03em', lineHeight: 1, color: w.p.ink}}>PayRanked</span>
  </div>
);

const HeadlineBlock: React.FC<{w: World; h: Headline; k: number; geo: ZoneGeo}> = ({w, h, k, geo}) => {
  const size = fitSize(h.lines, geo.headline.maxWidth, 96, 60);
  return (
    <div data-safe="headline" style={{position: 'absolute', left: 0, width: w.W, top: geo.headline.top, height: geo.headline.bottom - geo.headline.top, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', opacity: k, transform: `translateY(${(1 - k) * 14}px)`}}>
      {h.lines.map((line, i) => (
        <div key={i} style={{fontFamily: F.display, fontWeight: 700, fontSize: size, lineHeight: 1.1, letterSpacing: '-0.005em', wordSpacing: '0.12em', textAlign: 'center', whiteSpace: 'nowrap', color: i === h.lines.length - 1 && h.lines.length > 1 ? w.p.leftText : w.p.ink}}>{line}</div>
      ))}
    </div>
  );
};

/**
 * The headline of the moment (one per film-time key). A change is a quick fade out and then a fade in after it, never both at once, so two
 * headlines are never on screen on top of each other.
 */
export const HeadlineZone: React.FC<{w: World; headlines: readonly Headline[]; t: number; geo?: ZoneGeo}> = ({w, headlines, t, geo = STACK}) => {
  let i = 0;
  headlines.forEach((h, n) => { if (t >= h.at) i = n; });
  const cur = headlines[i];
  const e = t - cur.at;
  const first = i === 0;
  const outK = first ? 0 : clamp01(e / HEADLINE_OUT);
  const inK = first ? 1 : clamp01((e - HEADLINE_OUT) / HEADLINE_IN);
  const prev = !first && outK < 1 ? headlines[i - 1] : undefined;
  return prev ? <HeadlineBlock w={w} h={prev} k={1 - outK} geo={geo} /> : <HeadlineBlock key={i} w={w} h={cur} k={inK * inK * (3 - 2 * inK)} geo={geo} />;
};

/** Inside the band the film's own brand label and the tiny source line are not wanted: one brand mark above, captions below. */
const HIDE_IN_SCENE = '.short-film [data-safe="brand"], .short-film [data-qa-safe="brand"], .short-film [data-safe="source"] {display: none !important;}';

/** The film band: the landscape film (FILM_CANVAS) scaled uniformly into the band, rounded corners, a soft shadow and a hairline edge. Never crops. */
export const FilmBand: React.FC<{w: World; children: React.ReactNode}> = ({w, children}) => {
  const b = STACK.band;
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: b.radius, background: w.p.deep, boxShadow: `0 28px 70px ${rgba(w.p.deep, 0.75)}, 0 0 0 1px ${rgba(w.p.ink, 0.1)}`}}>
      <div className="short-film" style={{position: 'absolute', inset: 0, borderRadius: b.radius, overflow: 'hidden'}}>
        <style>{HIDE_IN_SCENE}</style>
        <div style={{position: 'absolute', left: 0, top: 0, width: FILM_CANVAS.width, height: FILM_CANVAS.height, transformOrigin: '0 0', transform: `scale(${STACK.scale})`}}>{children}</div>
      </div>
      <div style={{position: 'absolute', inset: 0, borderRadius: b.radius, boxShadow: `inset 0 0 0 1.5px ${rgba(w.p.ink, 0.14)}`, pointerEvents: 'none'}} />
    </div>
  );
};

const zoneStyle = (w: World, geo: ZoneGeo): React.CSSProperties => ({position: 'absolute', left: 0, width: w.W, top: geo.caption.top, height: geo.caption.bottom - geo.caption.top, display: 'flex', justifyContent: 'center', alignItems: 'center'});

/** One page of word-by-word captions: white text, the word being spoken in the accent colour, on a soft dark pill. Two lines at most. */
export const CaptionZone: React.FC<{w: World; pages: readonly CaptionPage[]; t: number; geo?: ZoneGeo}> = ({w, pages, t, geo = STACK}) => {
  const page = pages.find((p) => t >= p.from && t < p.to);
  if (!page) return null;
  const k = clamp01((t - page.from) / 0.1);
  const active = activeWord(page, t);
  return (
    <div data-safe="caption" style={zoneStyle(w, geo)}>
      <div style={{maxWidth: geo.caption.maxWidth, boxSizing: 'border-box', padding: '20px 32px 24px', borderRadius: 40, background: rgba(w.p.deep, 0.74), boxShadow: `0 10px 30px ${rgba(w.p.deep, 0.5)}`, opacity: k, transform: `translateY(${(1 - k) * 8}px)`, textAlign: 'center', fontFamily: F.body, fontWeight: 800, fontSize: geo.caption.fontSize, lineHeight: 1.2, letterSpacing: '0.005em', color: w.p.ink, textWrap: 'balance', textShadow: `0 2px 10px ${rgba(w.p.deep, 0.8)}`}}>
        {page.words.map((word, i) => (
          <React.Fragment key={i}>
            {i > 0 ? ' ' : null}
            <span style={{display: 'inline-block', whiteSpace: 'nowrap', color: i === active ? w.p.leftText : w.p.ink}}>{word.text}</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

/** The closing line (question / next up): big, in the caption zone, from the end of the voice until the end card takes over. */
export const ClosingLine: React.FC<{w: World; closing: Closing; t: number; from: number; geo?: ZoneGeo}> = ({w, closing, t, from, geo = STACK}) => {
  const k = spring(t, from, 0.45);
  if (k <= 0.001) return null;
  const size = fitSize(closing.lines, geo.caption.maxWidth - 64, 84, 56);
  return (
    <div data-safe="closing" style={zoneStyle(w, geo)}>
      <div style={{maxWidth: geo.caption.maxWidth, boxSizing: 'border-box', padding: '26px 36px 30px', borderRadius: 44, background: rgba(w.p.deep, 0.74), boxShadow: `0 10px 30px ${rgba(w.p.deep, 0.5)}`, opacity: k, transform: `translateY(${(1 - k) * 14}px)`, textAlign: 'center'}}>
        {closing.lines.map((line, i) => (
          <div key={i} style={{fontFamily: F.display, fontWeight: 700, fontSize: size, lineHeight: 1.12, wordSpacing: '0.12em', whiteSpace: 'nowrap', color: i === closing.lines.length - 1 ? w.p.leftText : w.p.ink}}>{line}</div>
        ))}
      </div>
    </div>
  );
};

export const makeStackWorld = (theme: Parameters<typeof makeWorld>[0]): World => makeWorld(theme, 'vertical');
