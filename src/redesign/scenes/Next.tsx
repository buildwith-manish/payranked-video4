// next (13.1 s): the series. This video's two slabs (rent, daycare) are joined by state tax and "everything this video left out", and fold into ONE combined ranking bar.
// Slab widths are illustrative (no figure is claimed). Phrase times are ESTIMATED.
import React from 'react';
import {Backdrop, FamilyMark} from '../pieces';
import {Chrome, LitBar, Say, driftStyle} from '../rows';
import {makeWorld, mixHex, rgba as rgba_, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L = 'This is part of the PayRanked series. Next: what your salary really buys in every metro — rent, daycare, state tax, everything this video left out — one combined ranking. Subscribe so you catch it.';

export const Next: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tSeries = said('next', 0, L, 'This is part');
  const tRent = said('next', 0, L, 'rent,');
  const tDay = said('next', 0, L, 'daycare,');
  const tTax = said('next', 0, L, 'state tax');
  const tOut = said('next', 0, L, 'everything this video');
  const tOne = said('next', 0, L, 'one combined');
  const tSub = said('next', 0, L, 'Subscribe');
  const items = [
    {id: 'rent', name: 'Rent', col: p.rent, tx: p.rentText, at: tRent, w: 0.22},
    {id: 'daycare', name: 'Daycare', col: p.daycare, tx: p.daycareText, at: tDay, w: 0.3},
    {id: 'tax', name: 'State tax', col: p.tax, tx: p.taxText, at: tTax, w: 0.16},
    {id: 'rest', name: 'Everything else', col: p.neutral, tx: p.ink, at: tOut, w: 0.2},
  ];
  const merge = spring(local, tOne, 0.9);
  const total = items.reduce((s, i) => s + i.w, 0);
  const rowW = W * 0.72;
  const gap = W * 0.02 * (1 - merge);
  const barH = H * 0.16;
  const y = H * 0.46;
  let x = W / 2 - (rowW + gap * (items.length - 1)) / 2;
  // while the voice says what comes next, the frame the four slabs will fill draws itself: a rule and four slot ticks
  const frame = spring(local, tSeries + 1.7, 0.9);
  const slots = items.map((it, i) => spring(local, tOut + i * 0.0, 0.5));
  void slots;
  return (
    <Backdrop w={w}>
      <Chrome w={w} local={local} title="Next in the PayRanked series" mark brand at={tSeries} />
      <div style={driftStyle(w, local)}>
        {/* the four parts of the combined bar are outlined before they arrive, one at a time, so the plate is never still */}
        {items.map((it, j) => {
          const a2 = spring(local, tSeries + 2.0 + j * 0.7, 0.6);
          
          const wj = (it.w / total) * rowW;
          const xj = W / 2 - rowW / 2 + items.slice(0, j).reduce((acc, o) => acc + (o.w / total) * rowW, 0);
          return <div key={`slot-${it.id}`} data-safe={`slot-${it.id}`} style={{position: 'absolute', left: xj - (1 - spring(local, tSeries + 2.0 + j * 0.7, 0.55)) * W * 0.09, top: y - (1 - spring(local, tSeries + 2.0 + j * 0.7, 0.55)) * H * 0.028, width: wj, height: barH,
            boxSizing: 'border-box', border: `${w.px(3)}px dashed ${mixHex(p.ink2, p.deep, 0.3)}`, borderRadius: w.px(10),
            background: `linear-gradient(${w.lit}deg, ${rgba_(it.col, 0.22)}, ${rgba_(it.col, 0.12)})`, opacity: a2}} />;
        })}
        {items.map((it, i) => {
          const cue = spring(local, it.at - 0.1, 0.7);
          const a = Math.max(0.28 * spring(local, tSeries + 0.4 + i * 0.12, 0.6), cue);
          const width = (it.w / total) * rowW;
          const x1 = x;
          x += width + gap;
          const yy = y - (1 - a) * H * 0.06;
          return (
            <React.Fragment key={it.id}>
              <LitBar w={w} x={x1} y={yy} width={width * a + (1 - a) * 0} height={barH} color={it.col} opacity={a} />
              <div data-safe={`name-${it.id}`} style={{position: 'absolute', left: x1 + width / 2, top: y + barH + H * 0.045 + (i % 2) * H * 0.07, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, color: it.tx, opacity: a * (1 - merge)}}>{it.name}</div>
            </React.Fragment>
          );
        })}
        <div data-safe="combined" style={{position: 'absolute', left: W / 2, top: y + barH + H * 0.125, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...w.ts.headline, lineHeight: 1.1, color: p.ink, opacity: merge}}>One combined ranking</div>
      </div>
      <Say w={w} top={H * 0.9} a={spring(local, tSub, 0.6)} color={p.ink}>Subscribe so you catch it.</Say>
    </Backdrop>
  );
};
