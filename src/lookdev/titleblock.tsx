import React from 'react';
import {from} from './motion';
import {mixHex} from './palette';
import type {LookDevCtx} from './shared';
import {T} from './timing';

/** The on-screen title, set as a block: line 1 is static; each "After ..." line springs in as the narrator starts it. */
export const TitleBlock: React.FC<{c: LookDevCtx; left: number; top: number; width: number}> = ({c, left, top, width}) => {
  const {p, t, ts, lit} = c;
  const lines = [
    {word: 'rent', band: p.rent, text: p.rentText, at: T.rent.start},
    {word: 'daycare', band: p.daycare, text: p.daycareText, at: T.daycare.start},
    {word: 'tax', band: p.tax, text: p.taxText, at: T.tax.start},
  ];
  return (
    <div style={{position: 'absolute', left, top, width}}>
      <div data-safe="title-line1" style={{...ts.headline, lineHeight: 1.1}}>
        This family has<br />
        <span style={{color: p.leftText, fontVariantNumeric: 'tabular-nums'}}>$316</span> left a month.
      </div>
      <div style={{marginTop: 72, display: 'flex', flexDirection: 'column', gap: 22}}>
        {lines.map((l) => {
          const k = from(t, l.at, 0.5);
          return (
            <div key={l.word} data-safe={`after-${l.word}`} style={{...ts.after, display: 'flex', alignItems: 'center', gap: '0.42em', lineHeight: 1.1, opacity: k, transform: `translateY(${(1 - k) * 48}px)`}}>
              <span style={{width: '0.5em', height: '0.5em', borderRadius: '0.15em', flex: 'none', background: `linear-gradient(${lit}deg, ${mixHex(l.band, p.ink, 0.35)}, ${l.band} 45%, ${mixHex(l.band, p.deep, 0.4)})`}} />
              <span>
                After <span style={{color: l.text}}>{l.word}</span>.
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
