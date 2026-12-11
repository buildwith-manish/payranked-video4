// takehome at 1080x1920: one centred column inside y 220..1250 (the captions own 1250..1500). Same beats as the landscape scene.
import React from 'react';
import {Backdrop, FamilyMark, fitFontSize} from '../redesign/pieces';
import {KLine} from '../redesign/text';
import {spring, type World} from '../redesign/tokens';
import {sceneExit} from '../redesign/typo';
import {VLine} from './VLine';

export const TakehomeVertical: React.FC<{w: World; local: number; amountText: string}> = ({w, local, amountText}) => {
  const {p, W, H} = w;
  const vs = W / 1080;
  const amount = spring(local, 0.55, 0.4);
  return (
    <Backdrop w={w}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: sceneExit(local, 3.1)}}>
        <div style={{position: 'absolute', left: W / 2, top: 300 * vs, transform: 'translateX(-50%)'}}><FamilyMark w={w} t={local} at={0.1} size={110 * vs} /></div>
        <div data-safe="names" style={{position: 'absolute', inset: 0}}>
          <KLine w={w} left={W / 2} top={530 * vs} at={0.3} text="Jess and Dan" size={{fontSize: 104 * vs}} color={p.ink} anchor="center" lines={['Jess and Dan']} role="display" />
        </div>
        <VLine w={w} local={local} at={0.8} x={540} y={640} size={60} color={p.ink2} safe="place">Washington, DC</VLine>
        <div data-safe="take-home" style={{position: 'absolute', left: W / 2, top: 840 * vs, whiteSpace: 'nowrap', transform: `translate(-50%, -50%) scale(${0.94 + 0.06 * amount})`, opacity: amount}}>
          <div style={{...w.ts.hero(1), fontSize: fitFontSize(w, amountText, 0.8), lineHeight: 1, color: p.ink, fontVariantNumeric: 'tabular-nums'}}>{amountText}</div>
        </div>
        <VLine w={w} local={local} at={0.9} x={540} y={1030} size={52} safe="take-home-label">take-home a month, after tax</VLine>
        <VLine w={w} local={local} at={1.1} x={540} y={1135} size={44} color={p.ink2} safe="illustrative-note">An illustrative family built</VLine>
        <VLine w={w} local={local} at={1.1} x={540} y={1190} size={44} color={p.ink2} safe="illustrative-note-2">from the city’s medians</VLine>
      </div>
    </Backdrop>
  );
};
