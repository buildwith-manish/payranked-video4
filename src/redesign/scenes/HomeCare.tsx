// home-care (18.6 s): ten cities as pairs of bars: a center (coral) and home care (lighter coral). Cheaper everywhere but Los Angeles, which is lit
// last and shows "+" and an up arrow. Act 5 opens with the family mark. Numbers: data/care_costs.json, data/home_saving_monthly.json.
// Phrase times are ESTIMATED (src/redesign/voice.ts).
import React from 'react';
import care from '../../../data/care_costs.json';
import saving from '../../../data/home_saving_monthly.json';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, Say, driftStyle, highlights, usd} from '../rows';
import {makeWorld, mixHex, spring} from '../tokens';
import {said} from '../voice';
import type {RedesignScene} from '../scene';

const L0 = 'Switching to home care instead of a center saves real money almost everywhere — Phoenix $651 a month, Washington $579, New York $552.';
const L1 = 'Twist inside the twist: in Los Angeles, home care costs $122 MORE than a center.';

const rows = saving.rows.map((r) => {
  const c = care.chart.items.find((x) => x.label === r.label);
  if (!c) throw new Error(`home-care: no care cost for ${r.label}`);
  if (c.to - c.from !== r.value) throw new Error(`home-care: ${r.label} saving does not match the two prices`);
  return {id: r.id, label: r.label, center: c.to, home: c.from, saving: r.value};
});
if (rows.filter((r) => r.saving < 0).length !== 1 || rows[rows.length - 1].label !== 'Los Angeles') throw new Error('home-care: data no longer says Los Angeles is the only city where home care costs more');
const MAX = Math.max(...rows.flatMap((r) => [r.center, r.home]));

export const HomeCare: RedesignScene = ({t, start, theme, layout}) => {
  const w = makeWorld(theme, layout);
  const {p, W, H} = w;
  const local = t - start;
  const tAll = said('home-care', 0, L0, 'saves real money');
  const tPhx = said('home-care', 0, L0, 'Phoenix $651');
  const tWash = said('home-care', 0, L0, 'Washington $579');
  const tNy = said('home-care', 0, L0, 'New York $552');
  const tLa = said('home-care', 1, L1, 'in Los Angeles');
  const {hi, focus} = highlights(local, [
    {id: 'phoenix', a: tPhx, b: tWash - 0.2}, {id: 'washington', a: tWash, b: tNy - 0.2}, {id: 'new-york', a: tNy, b: tLa - 0.3}, {id: 'los-angeles', a: tLa},
  ]);
  const pt = H * 0.062;
  const y0 = H * 0.23;
  const barX = W * 0.27;
  const barMax = W * 0.42;
  const bh = pt * 0.3;
  const home = mixHex(p.daycare, p.ink, 0.45);
  const la = rows.find((r) => r.label === 'Los Angeles');
  const callK = spring(local, tLa + 0.2, 0.6);
  const up0 = (v: number): boolean => v < 0;
  // leave before the next scene dissolves in (18.6 s scene, 0.5 s transition)
  const exit = Math.min(1, Math.max(0, (18.1 - local) / 0.15));
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        {rows.map((r, i) => {
          const a = spring(local, tAll - 0.3 + i * 0.16, 0.6);
          const h = hi(r.id);
          const op = a * (1 - 0.6 * focus * (1 - h));
          const opT = a * (1 - 0.22 * focus * (1 - h));
          const cy = y0 + i * pt + pt / 2;
          const reveal = up0(r.saving) ? spring(local, tLa, 0.4) : 1; // the Los Angeles twist is not given away early
          const up = r.saving < 0;
          const txt: React.CSSProperties = {position: 'absolute', top: cy, transform: 'translateY(-50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, opacity: opT};
          return (
            <React.Fragment key={r.id}>
              <div data-safe={`city-${r.id}`} style={{...txt, left: w.safe.left, color: mixHex(p.ink2, p.ink, h), fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.2}}>{r.label}</div>
              <LitBar w={w} x={barX} y={cy - bh - w.px(3)} width={Math.max(w.px(10), (r.center / MAX) * barMax * Math.min(1, a))} height={bh} color={p.daycare} opacity={op} glow={h} />
              <LitBar w={w} x={barX} y={cy + w.px(3)} width={Math.max(w.px(10), (r.home / MAX) * barMax * Math.min(1, a))} height={bh} color={home} opacity={op} glow={h} />
              <div data-safe={`save-${r.id}`} style={{...txt, left: W * 0.73, color: up ? p.daycareText : p.leftText, opacity: opT * reveal, fontSize: (w.ts.label as {fontSize: number}).fontSize * 1.3}}>{up ? `${usd(-r.saving)} more` : `Saves ${usd(r.saving)}`}</div>
            </React.Fragment>
          );
        })}
      </div>
      <Chrome w={w} local={local} title="Home care vs a center, a month" mark brand />
      <div data-safe="legend" style={{position: 'absolute', right: w.safe.right, top: H * 0.185, display: 'flex', gap: W * 0.018, ...w.ts.label, lineHeight: 1}}>
        <span style={{color: p.daycareText}}>■ Center</span><span style={{color: mixHex(home, p.ink, 0.3)}}>■ Home care</span>
      </div>
      {la ? <Say w={w} top={H * 0.915} at={tLa + 0.2} color={p.ink}>{`Los Angeles: home care costs ${usd(-la.saving)} more`}</Say> : null}
      </div>
    </Backdrop>
  );
};
