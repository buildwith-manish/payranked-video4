import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoAlbersUsa, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import atlas from './us-states.json';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-800.css';

const C = {ink: '#F5F7FF', mute: '#9AA6C2', blue: '#0A84FF', gold: '#FFC65C', red: '#FF453A'};
const TILT = 0.86;

// Lit west to east. This order is deliberately not the ranking, so nothing is given away.
// [name, lon, lat, label dx, label dy]
const CITIES: [string, number, number, number, number][] = [
  ['Los Angeles', -118.24, 34.05, -30, -92],
  ['Phoenix', -112.07, 33.45, 34, -70],
  ['Dallas', -96.8, 32.78, -96, -86],
  ['Houston', -95.37, 29.76, 92, 26],
  ['Chicago', -87.63, 41.88, -44, -82],
  ['Atlanta', -84.39, 33.75, -10, -78],
  ['Miami', -80.19, 25.76, -92, 30],
  ['Washington', -77.04, 38.9, 66, 46],
  ['Philadelphia', -75.17, 39.95, 92, -18],
  ['New York', -74.0, 40.71, -4, -104],
];
const lightAt = (i: number) => 1.1 + i * 0.36;

const ramp = (t: number, from: number, to: number, ease = Easing.bezier(0.22, 1, 0.36, 1)) =>
  interpolate(t, [from, to], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
/** iOS spring: quick rise, one small overshoot. */
const spring = (t: number, from: number) => {
  const x = Math.max(0, t - from);
  return x === 0 ? 0 : 1 - Math.exp(-9 * x) * Math.cos(11 * x);
};

const glass: React.CSSProperties = {
  background: 'linear-gradient(160deg, rgba(255,255,255,0.14), rgba(255,255,255,0.05))',
  border: '1px solid rgba(255,255,255,0.18)',
  boxShadow: '0 30px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.22)',
  backdropFilter: 'blur(30px) saturate(180%)',
};

const Person: React.FC<{h: number}> = ({h}) => (
  <svg width={h * 0.55} height={h} viewBox="0 0 22 40" fill={C.ink}>
    <circle cx="11" cy="8" r="7" />
    <path d="M1 27c0-7 4-10 10-10s10 3 10 10v13H1z" />
  </svg>
);

export const Stakes: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame / fps;
  const [font] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px Inter`))).then(() => continueRender(font));
  }, [font]);

  const map = useMemo(() => {
    const projection = geoAlbersUsa().scale(1560).translate([735, 540]);
    const path = geoPath(projection);
    const states = (feature(atlas as never, (atlas as never as {objects: {states: never}}).objects.states) as unknown as {features: {id: string; geometry: never; type: 'Feature'; properties: object}[]}).features
      .filter((f) => !['02', '15', '72', '60', '66', '69', '78'].includes(f.id));
    return {
      shapes: states.map((f) => path(f as never) ?? ''),
      points: CITIES.map(([, lon, lat]) => projection([lon, lat]) as [number, number]),
    };
  }, []);

  const intro = ramp(t, 0.1, 1.3);
  const push = 1 + 0.045 * ramp(t, 0, 13, Easing.linear);
  const pt = (i: number): [number, number] => [map.points[i][0], 620 + (map.points[i][1] - 540) * TILT];
  const lit = CITIES.filter((_, i) => t >= lightAt(i)).length;
  const board = spring(t, 7.6);
  const guess = ramp(t, 9.2, 9.8);
  const pulse = 0.5 + 0.5 * Math.sin((t - 9.2) * 5);
  const head = (from: number, to: number): React.CSSProperties => ({
    position: 'absolute', left: 88, top: 70, fontSize: 70, lineHeight: 1.12, fontWeight: 800, letterSpacing: -2.4,
    opacity: ramp(t, from, from + 0.5) * (1 - ramp(t, to - 0.3, to)),
    transform: `translateY(${(1 - ramp(t, from, from + 0.5)) * 28}px)`,
  });

  return (
    <AbsoluteFill style={{background: 'radial-gradient(100% 90% at 40% 65%, #13254D 0%, #080F24 55%, #02040B 100%)'}}>
      <div style={{position: 'absolute', width: 1920, height: 1080, transform: `scale(${width / 1920})`, transformOrigin: '0 0',
        fontFamily: 'Inter, sans-serif', color: C.ink, fontVariantNumeric: 'tabular-nums'}}>
        {/* camera: a slow push over a tilted, extruded country */}
        <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '720px 620px', opacity: intro}}>
          <svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible'}}>
            <g transform={`translate(0 ${620 - 540 * TILT}) scale(1 ${TILT})`}>
              {[30, 24, 18, 12, 6].map((d) => (
                <g key={d} transform={`translate(0 ${d})`}>{map.shapes.map((s, i) => <path key={i} d={s} fill={d === 30 ? '#02050F' : '#0E1B3B'} />)}</g>
              ))}
              {map.shapes.map((s, i) => <path key={i} d={s} fill="#1B2D58" stroke="rgba(150,180,255,0.38)" strokeWidth={1.2} />)}
            </g>
            {/* the family's route: each hop draws as the next city lights */}
            {CITIES.slice(1).map(([name], j) => {
              const i = j + 1;
              const d = ramp(t, lightAt(i) - 0.34, lightAt(i), Easing.inOut(Easing.cubic));
              if (!d) return null;
              const [x1, y1] = pt(i - 1);
              const [x2, y2] = pt(i);
              const lift = Math.min(150, Math.hypot(x2 - x1, y2 - y1) * 0.42);
              const path = `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - lift} ${x2} ${y2}`;
              const fade = 1 - 0.65 * ramp(t, lightAt(i), lightAt(i) + 1.2);
              return (
                <g key={`hop-${name}`} fill="none" strokeLinecap="round" pathLength={1}>
                  <path d={path} pathLength={1} stroke={C.blue} strokeWidth={14} opacity={0.22 * fade} strokeDasharray="1 1" strokeDashoffset={1 - d} />
                  <path d={path} pathLength={1} stroke="#8CC8FF" strokeWidth={3.5} opacity={fade} strokeDasharray="1 1" strokeDashoffset={1 - d} />
                </g>
              );
            })}
            {CITIES.map(([name], i) => {
              const on = spring(t, lightAt(i));
              if (!on) return null;
              const [x, y] = pt(i);
              const ring = ramp(t, lightAt(i), lightAt(i) + 1, Easing.out(Easing.cubic));
              const [, , , dx, dy] = CITIES[i];
              return (
                <g key={name}>
                  <ellipse cx={x} cy={y} rx={70 * ring} ry={70 * ring * TILT * 0.7} fill="none" stroke={C.blue} strokeWidth={3} opacity={1 - ring} />
                  <line x1={x} y1={y} x2={x + dx * on} y2={y + dy * on} stroke="rgba(245,247,255,0.55)" strokeWidth={2} />
                  <circle cx={x} cy={y} r={22 * on} fill={C.blue} opacity={0.28} />
                  <circle cx={x} cy={y} r={9 * on} fill={C.blue} stroke="#fff" strokeWidth={3.5} />
                </g>
              );
            })}
          </svg>
          {CITIES.map(([name, , , dx, dy], i) => {
            const on = spring(t, lightAt(i));
            if (!on) return null;
            const [x, y] = pt(i);
            return (
              <div key={name} style={{...glass, position: 'absolute', left: x + dx, top: y + dy, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * on})`,
                opacity: Math.min(1, on), padding: '10px 20px', borderRadius: 999, fontSize: 26, fontWeight: 700, whiteSpace: 'nowrap', background: 'rgba(22,34,68,0.82)'}}>{name}</div>
            );
          })}
        </div>

        <div style={head(0.3, 3.2)}>The only real difference<br />is the city.</div>
        <div style={head(3.3, 7.6)}>One family. Ten big cities.<br /><span style={{color: C.mute}}>One bill at a time.</span></div>
        <div style={head(7.8, 99)}>Which city finishes last?<br /><span style={{color: C.gold}}>Pick one now.</span></div>

        {/* the same household, carried from city to city */}
        <div style={{...glass, position: 'absolute', left: 88, bottom: 62, borderRadius: 34, padding: '22px 30px', display: 'flex', alignItems: 'center', gap: 26,
          opacity: ramp(t, 0.8, 1.3), transform: `translateY(${(1 - spring(t, 0.8)) * 60}px)`}}>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 7}}><Person h={70} /><Person h={70} /><Person h={48} /><Person h={34} /></div>
          <div>
            <div style={{fontSize: 30, fontWeight: 700}}>The same family</div>
            <div style={{fontSize: 24, fontWeight: 500, color: C.mute}}>2 parents, 2 young kids</div>
          </div>
          <div style={{marginLeft: 26, fontSize: 56, fontWeight: 800, letterSpacing: -2, color: C.blue}}>{lit}<span style={{fontSize: 28, color: C.mute, letterSpacing: 0}}> of 10</span></div>
        </div>

        {/* leaderboard: ten empty slots, filled later from first place down */}
        <div style={{...glass, position: 'absolute', right: 56, top: 60, width: 392, height: 960, borderRadius: 48, padding: '34px 26px', boxSizing: 'border-box',
          opacity: Math.min(1, board), transform: `translateX(${(1 - board) * 480}px)`}}>
          <div style={{fontSize: 36, fontWeight: 800, letterSpacing: -1, padding: '0 8px 20px'}}>Leaderboard</div>
          {Array.from({length: 10}, (_, i) => {
            const on = spring(t, 7.9 + i * 0.09);
            const last = i === 9;
            const hot = last ? guess : 0;
            return (
              <div key={i} style={{height: 74, marginBottom: 10, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 18, padding: '0 16px',
                opacity: Math.min(1, on), transform: `translateX(${(1 - on) * 80}px)`,
                background: hot ? `rgba(255,69,58,${(0.18 + 0.14 * pulse) * hot})` : 'rgba(255,255,255,0.07)',
                border: `2px solid ${hot ? `rgba(255,69,58,${hot})` : 'transparent'}`}}>
                <div style={{width: 46, height: 46, borderRadius: 14, display: 'grid', placeItems: 'center', fontSize: 24, fontWeight: 800,
                  background: hot ? C.red : 'rgba(255,255,255,0.12)'}}>{i + 1}</div>
                {hot > 0.5 ? <div style={{fontSize: 28, fontWeight: 700}}>Your guess?</div> : <div style={{height: 14, width: 170 - ((i * 31) % 60), borderRadius: 7, background: 'rgba(255,255,255,0.12)'}} />}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
