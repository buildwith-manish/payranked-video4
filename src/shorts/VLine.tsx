// One centred (or left-anchored) line for the native 9:16 layouts, sized in design px of the 1080-wide frame (the shared Label/Detail sizes are
// landscape sizes and fall under the 40 px minimum here). Same motion as Label: a short rise and fade on a spring.
import React from 'react';
import {spring, type World} from '../redesign/tokens';

export const VLine: React.FC<{w: World; local: number; at: number; x: number; y: number; size: number; color?: string; left?: boolean; figure?: boolean; safe?: string; children: React.ReactNode}> = ({w, local, at, x, y, size, color, left, figure, safe, children}) => {
  const vs = w.W / 1080;
  const a = spring(local, at, 0.55);
  return (
    <div data-safe={safe} style={{position: 'absolute', left: x * vs, top: y * vs, transform: `translate(${left ? '0' : '-50%'}, -50%) translateY(${(1 - a) * 20 * vs}px)`, whiteSpace: 'nowrap', textAlign: left ? 'left' : 'center', ...(figure ? w.ts.figure : w.ts.label), fontSize: size * vs, lineHeight: 1.1, color: color ?? w.p.ink, opacity: a}}>
      {children}
    </div>
  );
};
