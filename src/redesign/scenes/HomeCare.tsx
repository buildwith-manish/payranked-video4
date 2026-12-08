// home-care (18.6 s): ten cities as pairs of bars: a center (coral) and home care (lighter coral). Cheaper everywhere but Los Angeles, which is lit
// last and shows "+" and an up arrow. Act 5 opens with the family mark. Numbers: data/care_costs.json, data/home_saving_monthly.json.
// Text: shared system (src/redesign/typo.tsx): one Hero per spoken beat in the bottom band, rows recede (stepBack) while one city is spoken about.
import React from 'react';
import care from '../../../data/care_costs.json';
import saving from '../../../data/home_saving_monthly.json';
import {Backdrop} from '../pieces';
import {smoothSpring} from '../countdown/choreo';
import {Chrome, LitBar, driftStyle, highlights, usd} from '../rows';
import {makeWorld, mixHex, spring} from '../tokens';
import {Detail, Hero, roleSizes, sceneExit, stepBack} from '../typo';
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
  // rows are a little tighter so the bottom band can carry one Hero per beat
  const pt = H * 0.054;
  const y0 = H * 0.234;
  const barX = W * 0.27;
  const barMax = W * 0.42;
  const bh = pt * 0.3;
  const home = mixHex(p.daycare, p.ink, 0.45);
  const la = rows.find((r) => r.label === 'Los Angeles');
  const phx = rows.find((r) => r.id === 'phoenix');
  const wash = rows.find((r) => r.id === 'washington');
  const ny = rows.find((r) => r.id === 'new-york');
  if (!la || !phx || !wash || !ny) throw new Error('home-care: missing a spoken city');
  const cheaper = rows.filter((r) => r.saving > 0).length;
  const sizes = roleSizes(w);
  // the band sits on the bottom safe edge: Detail's last line stays inside it
  const detailY = Math.min(H * 0.948, w.safe.top + w.safe.height - sizes.detail * 0.6);
  const heroY = detailY - H * 0.086;
  const px = w.px;
  // one Hero + one Detail per spoken beat; the previous beat leaves before the next lands
  type Beat = {at: number; hero: {text: string} | {value: number; prefix: string; color: string}; detail: string};
  const beats: Beat[] = [
    {at: tAll, hero: {text: 'Cheaper at home'}, detail: `almost everywhere · ${cheaper} of ${rows.length} cities`},
    {at: tPhx, hero: {value: phx.saving, prefix: '$', color: p.leftText}, detail: 'Phoenix · saved a month with home care'},
    {at: tWash, hero: {value: wash.saving, prefix: '$', color: p.leftText}, detail: 'Washington · saved a month with home care'},
    {at: tNy, hero: {value: ny.saving, prefix: '$', color: p.leftText}, detail: 'New York · saved a month with home care'},
    {at: tLa, hero: {value: -la.saving, prefix: '+$', color: p.daycareText}, detail: 'Los Angeles · home care costs more than a center'},
  ];
  const exit = sceneExit(local, 18.6);
  const labelFs = (w.ts.label as {fontSize: number}).fontSize;
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        {rows.map((r, i) => {
          const a = spring(local, tAll - 0.3 + i * 0.16, 0.6);
          const h = hi(r.id);
          const op = a * (1 - 0.6 * focus * (1 - h));
          // rows not being talked about recede to ~58 % but stay readable
          const opT = a * stepBack(1 - focus * (1 - h));
          const cy = y0 + i * pt + pt / 2;
          const reveal = r.saving < 0 ? spring(local, tLa, 0.4) : 1; // the Los Angeles twist is not given away early
          const up = r.saving < 0;
          const txt: React.CSSProperties = {position: 'absolute', top: cy, transform: 'translateY(-50%)', whiteSpace: 'nowrap', ...w.ts.label, lineHeight: 1.1, opacity: opT};
          return (
            <React.Fragment key={r.id}>
              <div data-safe={`city-${r.id}`} style={{...txt, left: w.safe.left, color: mixHex(p.ink2, p.ink, h), fontSize: labelFs * 1.2}}>{r.label}</div>
              <LitBar w={w} x={barX} y={cy - bh - px(3)} width={Math.max(px(10), (r.center / MAX) * barMax * Math.min(1, a))} height={bh} color={p.daycare} opacity={op} glow={h} />
              <LitBar w={w} x={barX} y={cy + px(3)} width={Math.max(px(10), (r.home / MAX) * barMax * Math.min(1, a))} height={bh} color={home} opacity={op} glow={h} />
              <div data-safe={`save-${r.id}`} style={{...txt, left: W * 0.73, color: up ? p.daycareText : p.leftText, opacity: opT * reveal, fontSize: labelFs * 1.3}}>{up ? `${usd(-r.saving)} more` : `Saves ${usd(r.saving)}`}</div>
            </React.Fragment>
          );
        })}
      </div>
      <Chrome w={w} local={local} title="Home care vs a center, a month" mark brand />
      <div data-safe="legend" style={{position: 'absolute', right: w.safe.right, top: H * 0.185, display: 'flex', gap: W * 0.018, ...w.ts.label, fontSize: sizes.label, lineHeight: 1}}>
        <span style={{color: p.daycareText}}>■ Center</span><span style={{color: mixHex(home, p.ink, 0.3)}}>■ Home care</span>
      </div>
      {beats.map((b, i) => {
        const next = beats[i + 1];
        const out = next ? smoothSpring(local, next.at - 0.05, 0.18) : 0;
        if (local < b.at - 0.1 || out >= 0.999) return null;
        return (
          <React.Fragment key={b.at}>
            {'text' in b.hero
              ? <Hero w={w} local={local} at={b.at} out={out} text={b.hero.text} left={W / 2} top={heroY} color={p.ink} maxWidth={w.safe.width} lines={[b.hero.text]} safe={`hero-${i}`} />
              : <Hero w={w} local={local} at={b.at} out={out} value={b.hero.value} prefix={b.hero.prefix} step={10} left={W / 2} top={heroY} color={b.hero.color} safe={`hero-${i}`} />}
            <Detail w={w} local={local} at={b.at + 0.25} out={out} left={W / 2} top={detailY} safe={`detail-${i}`}>{b.detail}</Detail>
          </React.Fragment>
        );
      })}
      </div>
    </Backdrop>
  );
};
