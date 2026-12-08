// calculator (12.4 s, typographic): a free calculator, shown as four typed fields and a result plate. Numbers: data/calculator_example.json (checked: take-home - rent - daycare = money left).
// Phrase times are measured (src/redesign/voice.ts), including each typed field (income, rent, daycare as the voice says them). One accent: the green rule on the beat being said.
// Text: shared system (src/redesign/typo.tsx): one static title, one Hero + Detail per spoken beat in a bottom band, shared scene exit.
// Each beat is on screen once: the result is the Hero while spoken, then moves into its plate. The last beat stays in the band.
import React from 'react';
import ex from '../../../data/calculator_example.json';
import {Backdrop} from '../pieces';
import {Chrome, LitBar, driftStyle, usd} from '../rows';
import {smoothSpring} from '../countdown/choreo';
import {makeWorld, rgba, spring} from '../tokens';
import {Detail, Hero, Label, roleSizes, sceneExit, stepBack} from '../typo';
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
  const tPick = said('calculator', 0, L, 'Pick your city');
  const tIncome = said('calculator', 0, L, 'income');
  const tRent = said('calculator', 0, L, 'rent, and');
  const tDay = said('calculator', 0, L, 'daycare, and');
  const tLeft = said('calculator', 0, L, "and see what's");
  const tLink = said('calculator', 0, L, "Link's in");
  // the result is the Hero for its beat; it moves into the result plate when the link beat starts
  const fields = [
    {id: 'city', label: 'City', text: ex.city, at: tPick + 0.1, end: tIncome},
    {id: 'income', label: 'Income', text: usd(ex.income), at: tIncome, end: tRent},
    {id: 'rent', label: 'Rent', text: `${usd(ex.rent)} a month`, at: tRent, end: tDay},
    {id: 'daycare', label: 'Daycare', text: `${usd(ex.daycare)} a month`, at: tDay, end: tLeft},
  ];
  const sizes = roleSizes(w);
  const plateH = H * 0.092;
  const rowH = H * 0.115;
  const top = H * 0.19;
  const x = w.safe.left;
  const pw = w.safe.width;
  const textL = x + w.px(72);
  const textR = x + pw - w.px(72);
  // the band sits on the bottom safe edge: Detail's last line stays inside it
  const detailY = Math.min(H * 0.948, w.safe.top + w.safe.height - sizes.detail * 0.6);
  const heroY = detailY - H * 0.086;
  const exit = sceneExit(local, 12.4);
  const plate = (id: string, i: number, arrive: number, dim: number, on: number) => {
    const y = top + i * rowH;
    const slide = (1 - arrive) * -W * 0.07;
    return (
      <React.Fragment key={id}>
        <div
          data-safe={`plate-${id}`}
          style={{
            position: 'absolute', left: x + slide, top: y, width: pw, height: plateH,
            borderRadius: w.px(18), boxSizing: 'border-box',
            background: `linear-gradient(${w.lit}deg, ${rgba(p.lift, 0.5)}, ${rgba(p.base, 0.32)})`,
            border: `${w.px(1.5)}px solid ${rgba(p.ink, 0.14)}`,
            boxShadow: `0 ${w.px(18)}px ${w.px(40)}px ${rgba(p.deep, 0.45)}`,
            opacity: arrive * dim,
          }}
        />
        <LitBar w={w} x={x + w.px(30) + slide} y={y + plateH * 0.2} width={w.px(12)} height={plateH * 0.6} color={p.left} glow={on * 0.8} opacity={arrive * dim} />
      </React.Fragment>
    );
  };
  const resultAt = tLink; // the result leaves the band and lands in its plate when the link beat starts
  const resultOut = smoothSpring(local, tLink - 0.05, 0.18);
  const fieldRows = fields.map((f, i) => {
    const next = i < fields.length - 1 ? fields[i + 1].at : tLeft;
    const arrive = spring(local, f.at - 0.3, 0.7); // the plate itself slides in before its words
    const talked = spring(local, f.at - 0.1, 0.5) * (1 - spring(local, next - 0.05, 0.5));
    const dim = stepBack(talked);
    const y = top + i * rowH;
    const n = Math.round(f.text.length * spring(local, f.at, 0.9));
    return (
      <React.Fragment key={f.id}>
        {plate(f.id, i, arrive, dim, talked)}
        <Label w={w} local={local} at={f.at} dim={dim} left={textL} top={y + plateH * 0.5} anchor="left" safe={`name-${f.id}`}>{f.label}</Label>
        <div data-safe={`value-${f.id}`} style={{position: 'absolute', left: textR, top: y + plateH * 0.5, transform: 'translate(-100%, -50%)', whiteSpace: 'nowrap', ...w.ts.label, fontSize: sizes.label, lineHeight: 1.1, color: p.ink, opacity: spring(local, f.at, 0.3) * dim}}>
          {f.text.slice(0, n)}
        </div>
      </React.Fragment>
    );
  });
  const resArrive = spring(local, resultAt - 0.3, 0.7);
  const resDim = stepBack(spring(local, resultAt - 0.1, 0.5));
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', inset: 0, opacity: exit}}>
      <div style={driftStyle(w, local)}>
        {fieldRows}
        {local >= resultAt - 0.4 ? (
          <>
            {plate('result', fields.length, resArrive, 1, spring(local, resultAt - 0.1, 0.5))}
            <Label w={w} local={local} at={resultAt} left={textL} top={top + fields.length * rowH + plateH * 0.5} anchor="left" safe="name-result">Left a month</Label>
            <Label w={w} local={local} at={resultAt} color={p.leftText} left={textR} top={top + fields.length * rowH + plateH * 0.5} anchor="right" safe="amount-result">{usd(ex.moneyLeft)}</Label>
          </>
        ) : null}
      </div>
      <Chrome w={w} local={local} title="PayRanked calculator" />
      {/* beat 1: the comments ask */}
      <Hero w={w} local={local} at={tDrop} out={smoothSpring(local, tPanel - 0.05, 0.18)} text="Drop your city" left={W / 2} top={heroY} maxWidth={w.safe.width} lines={['Drop your city']} safe="hero-drop" />
      <Detail w={w} local={local} at={tDrop + 0.25} out={smoothSpring(local, tPanel - 0.05, 0.18)} left={W / 2} top={detailY} safe="detail-drop">in the comments</Detail>
      {/* beat 2: what the calculator is */}
      {local >= tPanel - 0.1 && local < tPick ? (
        <>
          <Hero w={w} local={local} at={tPanel} out={smoothSpring(local, tPick - 0.05, 0.18)} text="Free calculator" left={W / 2} top={heroY} maxWidth={w.safe.width} lines={['Free calculator']} safe="hero-free" />
          <Detail w={w} local={local} at={tPanel + 0.25} out={smoothSpring(local, tPick - 0.05, 0.18)} left={W / 2} top={detailY} safe="detail-free">built from this video</Detail>
        </>
      ) : null}
      {/* beat 3: pick or type */}
      {local >= tPick - 0.1 && local < tLeft ? (
        <>
          <Hero w={w} local={local} at={tPick} out={smoothSpring(local, tLeft - 0.05, 0.18)} text="Pick your city" left={W / 2} top={heroY} maxWidth={w.safe.width} lines={['Pick your city']} safe="hero-pick" />
          <Detail w={w} local={local} at={tPick + 0.25} out={smoothSpring(local, tLeft - 0.05, 0.18)} left={W / 2} top={detailY} safe="detail-pick">or type your own</Detail>
        </>
      ) : null}
      {/* beat 4: what is left; the number counts up as the Hero, then lands in its plate */}
      {local >= tLeft - 0.1 && resultOut < 0.999 ? (
        <>
          <Hero w={w} local={local} at={tLeft} out={resultOut} value={ex.moneyLeft} prefix="$" step={1} dur={0.9} left={W / 2} top={heroY} color={p.leftText} safe="hero-left" />
          <Detail w={w} local={local} at={tLeft + 0.25} out={resultOut} left={W / 2} top={detailY} safe="detail-left">left a month</Detail>
        </>
      ) : null}
      {/* beat 5: the link; stays until the scene exit */}
      <Hero w={w} local={local} at={tLink} text="The link" left={W / 2} top={heroY} maxWidth={w.safe.width} lines={['The link']} safe="hero-link" />
      <Detail w={w} local={local} at={tLink + 0.3} left={W / 2} top={detailY} safe="detail-link">in the description and pinned</Detail>
      </div>
    </Backdrop>
  );
};
