// calculator (12.4 s): a bespoke instrument panel (a lit slab with four fields and a result well, no OS chrome). Inputs are typed in as the line says
// "type your own income, rent, and daycare"; the result rolls to what is left. Numbers: data/calculator_example.json (checked: take-home - rent - daycare = money left).
import React from 'react';
import ex from '../../../data/calculator_example.json';
import {Backdrop, HeroNumber, fitFontSize, rollingText} from '../pieces';
import {Chrome, Say, driftStyle, usd} from '../rows';
import {makeWorld, mixHex, rgba, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = "Drop your city in the comments, and tell me what the calculator gave you. I put the numbers from this video into a free calculator. Pick your city or type your own income, rent, and daycare, and see what's actually left. Link's in the description and pinned.";
if (ex.takeHomeMonthly - ex.rent - ex.daycare !== ex.moneyLeft) throw new Error('calculator: the example no longer adds up');

export const Calculator: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tDrop = said('calculator', 0, L, 'Drop your city');
  const tPanel = said('calculator', 0, L, 'I put the numbers');
  const tType = said('calculator', 0, L, 'type your own');
  const tLeft = said('calculator', 0, L, "see what's actually left");
  const tLink = said('calculator', 0, L, "Link's in");
  const fields = [
    {id: 'city', label: 'City', text: ex.city, at: tPanel + 0.2},
    {id: 'income', label: 'Income', text: usd(ex.income), at: tType},
    {id: 'rent', label: 'Rent', text: `${usd(ex.rent)} a month`, at: tType + 0.7},
    {id: 'daycare', label: 'Daycare', text: `${usd(ex.daycare)} a month`, at: tType + 1.4},
  ];
  const panelIn = spring(local, tPanel - 0.3, 0.8);
  const pw = W * 0.5;
  const px0 = W / 2 - pw / 2;
  const py0 = H * 0.2;
  const rowH = H * 0.095;
  const res = rollingText(local, {from: 0, to: ex.moneyLeft, start: tLeft, duration: 0.9, prefix: '$'});
  const fs = fitFontSize(w, '$316', 0.14);
  return (
    <Backdrop w={w}>
      <Chrome w={w} local={local} title="Drop your city in the comments" at={tDrop} />
      <div style={driftStyle(w, local)}>
        <div style={{position: 'absolute', left: px0, top: py0, width: pw, height: rowH * 4 + H * 0.2, borderRadius: w.px(36), opacity: panelIn, transform: `translateY(${(1 - panelIn) * w.px(40)}px)`, background: `linear-gradient(${w.lit}deg, ${mixHex(p.lift, p.ink, 0.12)} 0%, ${p.lift} 40%, ${mixHex(p.base, p.deep, 0.5)} 100%)`, boxShadow: `inset 0 ${w.px(2)}px 0 ${rgba('#ffffff', 0.22)}, ${w.cast.x * w.px(24)}px ${w.cast.y * w.px(24) + w.px(10)}px ${w.px(50)}px ${rgba(p.deep, 0.65)}`}}>
          {fields.map((f, i) => {
            const n = Math.round(f.text.length * spring(local, f.at, 0.9));
            const seen = spring(local, f.at - 0.2, 0.5);
            return (
              <div key={f.id} data-safe={`field-${f.id}`} style={{position: 'absolute', left: w.px(50), right: w.px(50), top: w.px(28) + i * rowH, height: rowH - w.px(14), borderRadius: w.px(20), background: rgba(p.deep, 0.45), display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${w.px(34)}px`, opacity: panelIn}}>
                <div style={{...w.ts.label, lineHeight: 1.1, color: p.ink2}}>{f.label}</div>
                <div style={{...w.ts.headline, lineHeight: 1.1, whiteSpace: 'nowrap', color: p.ink, opacity: 0.4 + 0.6 * seen}}>{f.text.slice(0, n)}<span style={{opacity: n < f.text.length && seen > 0.2 ? 1 : 0, color: p.ink2}}>|</span></div>
              </div>
            );
          })}
          <div data-safe="result" style={{position: 'absolute', left: w.px(50), right: w.px(50), top: w.px(28) + rowH * 4, height: H * 0.17, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: w.px(40)}}>
            <div style={{opacity: spring(local, tLeft - 0.2, 0.5), transform: `scale(${0.92 + 0.08 * Math.min(1.04, res.k)})`}}>
              <HeroNumber w={w} text={res.text} reserve="$316" fontSize={fs} tint="left" sweep={res.sweep} />
            </div>
            <div style={{...w.ts.label, lineHeight: 1.1, color: p.ink2, whiteSpace: 'nowrap', opacity: spring(local, tLeft, 0.5)}}>left a month</div>
          </div>
        </div>
      </div>
      <Say w={w} top={H * 0.9} a={spring(local, tLink, 0.6)} color={p.ink}>Link in the description and pinned.</Say>
    </Backdrop>
  );
};
