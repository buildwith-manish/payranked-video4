// Drop-in for the kit's SceneSequence. Same layout (so voiceover timing is untouched); scenes in OWNED are drawn by the redesign,
// every other scene by the kit. The kit sequence is only rendered while a non-owned scene is on screen.
import React from 'react';
import {Finish, SceneSequence, ThemeProvider, iosSpring, layoutSceneSequence, type SceneSequenceProps} from 'ios-motion-kit';
import {COUNTDOWN_WORLD} from '../flags';
import {ClockProvider} from './clock';
import {CountdownWorld} from './countdown/CountdownWorld';
import {isWorldScene, resolveScene} from './registry';
import {makeWorld} from './tokens';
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
  const world = makeWorld(theme, layout);
  const bg = world.p.deep;
  // 'off' means off: no grade, no grain, no dither. Only an absent value falls back to 'light'.
  const grade = props.finish ?? 'light';

  // Phase B: while ANY countdown placement is live with COUNTDOWN_WORLD on, mount ONE absolute-time CountdownWorld at the
  // first live world slot (so it dissolves in over `method` and sits under `twist`'s dissolve in). Internal 0.5 s overlaps
  // never mount two worlds: no doubled backdrop-filter, no opacity < 1 ancestor rooting glass, no cut cross-scene handoff.
  const worldLive = COUNTDOWN_WORLD && live.some((p) => isWorldScene(p.scene.id));
  const firstWorldIdx = worldLive ? placements.findIndex((p) => isWorldScene(p.scene.id)) : -1;
  const firstWorld = firstWorldIdx >= 0 ? placements[firstWorldIdx] : undefined;
  const worldInTr = firstWorldIdx > 0 ? placements[firstWorldIdx - 1]?.transition : undefined;
  const worldKin = firstWorld && worldInTr && t < firstWorld.start + 0.9
    ? clamp01(iosSpring(Math.max(0, t - firstWorld.start), worldInTr.duration * 0.6))
    : 1;
  const worldNode = worldLive && firstWorld ? (
    <div
      key="countdown-world"
      data-countdown-world=""
      style={{position: 'absolute', left: 0, top: 0, width: theme.canvas.width, height: theme.canvas.height, overflow: 'hidden', opacity: worldKin}}
    >
      <ClockProvider t={t} t0={firstWorld.start} fps={theme.canvas.fps}>
        <CountdownWorld w={world} t={t} />
      </ClockProvider>
    </div>
  ) : null;

  const layers: React.ReactNode[] = [];
  let worldPlaced = false;
  for (const pl of live) {
    if (worldLive && isWorldScene(pl.scene.id)) {
      if (!worldPlaced && worldNode) {
        layers.push(worldNode);
        worldPlaced = true;
      }
      continue;
    }
    const Scene = resolveScene(pl.scene.id);
    if (!Scene) continue;
    const i = placements.indexOf(pl);
    const prev = placements[i - 1];
    const next = placements[i + 1];
    const inTr = prev?.transition;
    const outTr = pl.transition;
    // a dissolve in over the previous scene; a dissolve out only when the next scene is not ours (an owned neighbour covers us)
    const kin = inTr ? clamp01(iosSpring(t - pl.start, inTr.duration * 0.6)) : 1;
    const kout = outTr && next && !resolveScene(next.scene.id) ? 1 - clamp01(iosSpring(t - outTr.start, outTr.duration * 0.6)) : 1;
    layers.push(
      <div key={pl.scene.id} style={{position: 'absolute', left: 0, top: 0, width: theme.canvas.width, height: theme.canvas.height, overflow: 'hidden', opacity: kin * kout}}>
        <ClockProvider t={t} t0={pl.start} fps={theme.canvas.fps}>
          <Scene id={pl.scene.id} t={t} start={pl.start} end={pl.end} duration={pl.scene.duration} layout={layout} theme={theme} />
        </ClockProvider>
      </div>,
    );
  }

  return (
    <>
      {needKit ? <SceneSequence {...props} /> : <div style={{position: 'absolute', inset: 0, background: bg}} />}
      {live.length ? (
        // The theme is always provided: the kit text components read it for type, colour and motion. Only the finish is optional.
        <ThemeProvider theme={theme}>
          {grade === 'off' ? (
            <div style={{position: 'absolute', inset: 0}}>{layers}</div>
          ) : (
            <Finish level={grade} dither="banding-safe" frame={frame} style={{position: 'absolute', inset: 0}}>{layers}</Finish>
          )}
        </ThemeProvider>
      ) : null}
    </>
  );
};
