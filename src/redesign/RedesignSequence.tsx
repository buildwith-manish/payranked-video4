// Drop-in for the kit's SceneSequence. Same layout (so voiceover timing is untouched); scenes in OWNED are drawn by the redesign,
// every other scene by the kit. The kit sequence is only rendered while a non-owned scene is on screen.
import React from 'react';
import {Finish, SceneSequence, ThemeProvider, iosSpring, layoutSceneSequence, type SceneSequenceProps} from 'ios-motion-kit';
import {ClockProvider} from './clock';
import {makeWorld} from './tokens';
import {resolveScene} from './registry';
import type {Layout} from './scene';

type Props = SceneSequenceProps & {layout?: Layout};

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

export const RedesignSequence: React.FC<Props> = ({layout = 'landscape', ...props}) => {
  const {frame, theme, scenes, transitionDuration, transitionKind, motionTier} = props;
  const {placements} = layoutSceneSequence(scenes, {transitionDuration, transitionKind, motionTier});
  const t = frame / theme.canvas.fps;
  const active = placements.filter((p) => t >= p.start && t < p.end);
  const last = placements[placements.length - 1];
  const live = active.length ? active : [t < placements[0].start ? placements[0] : last];
  const needKit = live.some((p) => !resolveScene(p.scene.id));
  const bg = makeWorld(theme, layout).p.deep;
  // 'off' means off: no grade, no grain, no dither. Only an absent value falls back to 'light'.
  const grade = props.finish ?? 'light';
  const owned = live.map((pl) => {
    const Scene = resolveScene(pl.scene.id);
    if (!Scene) return null;
    const i = placements.indexOf(pl);
    const prev = placements[i - 1];
    const next = placements[i + 1];
    const inTr = prev?.transition;
    const outTr = pl.transition;
    // a dissolve in over the previous scene; a dissolve out only when the next scene is not ours (an owned neighbour covers us)
    const kin = inTr ? clamp01(iosSpring(t - pl.start, inTr.duration * 0.6)) : 1;
    const kout = outTr && next && !resolveScene(next.scene.id) ? 1 - clamp01(iosSpring(t - outTr.start, outTr.duration * 0.6)) : 1;
    return (
      <div key={pl.scene.id} style={{position: 'absolute', left: 0, top: 0, width: theme.canvas.width, height: theme.canvas.height, overflow: 'hidden', opacity: kin * kout}}>
        <ClockProvider t={t} t0={pl.start} fps={theme.canvas.fps}>
          <Scene id={pl.scene.id} t={t} start={pl.start} end={pl.end} duration={pl.scene.duration} layout={layout} theme={theme} />
        </ClockProvider>
      </div>
    );
  });
  return (
    <>
      {needKit ? <SceneSequence {...props} /> : <div style={{position: 'absolute', inset: 0, background: bg}} />}
      {live.length ? (
        // The theme is always provided: the kit text components read it for type, colour and motion. Only the finish is optional.
        <ThemeProvider theme={theme}>
          {grade === 'off' ? (
            <div style={{position: 'absolute', inset: 0}}>{owned}</div>
          ) : (
            <Finish level={grade} dither="banding-safe" frame={frame} style={{position: 'absolute', inset: 0}}>{owned}</Finish>
          )}
        </ThemeProvider>
      ) : null}
    </>
  );
};
