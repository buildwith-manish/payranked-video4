# 3840x2160 @ 60 fps: the switch, the hazards, the constant scan

Decision taken: **master 3840x2160 60 fps; previews 1080p60 (`--scale=0.5`); no 30 fps anywhere.**
This file is the scan and the plan. **The canvas has not been switched yet** — see "Why not this pass".

## The blocker nobody can design around

`kit/src/kit/project/presets.ts`:

```ts
export const EPISODE_CANVAS = {
  shorts: {fps: 30, width: 1080, height: 1920},
  long:   {fps: 30, width: 1920, height: 1080},
  square: {fps: 30, width: 1080, height: 1080},
};
```

There is **no 4K or 60 fps entry**, the kit pin is fixed, and the project's `format: "long"` resolves to 1080p30. So the canvas
cannot be set "in the project format" as the brief asks — the only routes are:

1. override the `<Composition>` in `src/Root.tsx` (width/height/fps) while the episode canvas still drives timing, or
2. raise the canvas in the kit (blocked: pin fixed, `kit/` untouchable).

Route 1 is the hazard: `episode.canvas.fps` feeds **`sceneSequenceFrames`** (composition length in frames),
**`planVoiceover`** (every clip's `from` frame) and **`layoutSceneSequence`** (transition lengths). A composition that renders
at 60 fps while the plan is built at 30 fps plays the entire film at half speed with the voice at the wrong place. The
override must therefore be *one* value used by all five consumers, not a prop on the composition alone:

```ts
const FPS = 60, W = 3840, H = 2160;
const canvas = {fps: FPS, width: W, height: H};
// sceneSequenceFrames(episode.scenes, FPS, ...), planVoiceover(..., FPS, ...), <Composition fps={FPS} .../>
```

and `scene.duration` stays in **seconds** (it already does), so no scene code changes.

## Constant scan (every hit, and the verdict)

Searched `src/`, `scripts/`, `.github/workflows/`, `video.project.json` for `1920`, `1080`, `30`, `fps`, frame numbers.

| hit | kind | verdict |
|---|---|---|
| `video.config.json` `"fps": 30` | project config (chapters/cues) | **must become 60** |
| `scripts/redesign_check.mjs` `const FPS = 30` | guardrail arithmetic (1-frame tolerance) | **must read the real fps**; tolerance halves to 16.7 ms |
| `.github/workflows/preview-90.yml` `FPS=30` | frame range for the 90 s cut | **must become 60**: 90 s = **5 400 frames**, not 2 700 |
| `.github/workflows/clip.yml` `FPS=30` (reality-waterfall 7662-7872) | frame range for the clip | **must become 60**: 15 324-15 744 |
| `src/Root.tsx` lines 27/28/45 | all three read `episode.canvas` | correct once the override is a single constant |
| `src/audio/voiceover.ts` | `fps` is a parameter throughout | fine; rounding limit becomes **8.3 ms** (was 16.7) |
| `scripts/redesign_stills.mjs` | reads `composition.fps` | fine, but stills cost 4× pixels |
| `scripts/mix_wav.mjs` | reads `compiled.canvas.fps` | fine — but it must be built from the **same** override or the mix drifts |
| `src/redesign/tokens.ts` `w.fps` | from `theme.canvas.fps` | fine |
| `src/redesign/act3.tsx:158`, `rows.tsx:102`, `scenes/{Budget,CitiesDots,Hook}.tsx` `2.4 * H / 1080`, `4 * (w.H/1080)` | **normalisation constants** ("2.4 px at 1080p") | **keep**: they scale with the canvas by design and stay correct at 4K |
| `src/redesign/scenes/*` comments "36 px at 1080p" | documentation of the type floor | keep, still true |
| `src/lookdev/*`, `scripts/lookdev_*`, `.github/workflows/lookdev-hook.yml` | look-dev only, not the film | out of scope, untouched |

## What 60 fps changes in the numbers

| quantity | 30 fps | 60 fps |
|---|---|---|
| composition frames | 15 219 | **30 438** |
| 90 s preview frames | 2 700 | **5 400** |
| audio:check max start rounding limit | 16.7 ms | **8.3 ms** (measured 16.7 ms today — it will *fail* until clips are re-planned) |
| stills render cost | 1× | ×4 pixels per still |
| motion audit samples at `--fps 5` | 2 537 | **5 075** (double the run time) |

That last row matters: the motion audit already takes ~7 min; at 60 fps it is ~15 min per mode, and I run two modes.

## Why the switch is not in this pass

Doing it now would leave the film in a state I cannot verify: my remaining Actions budget this session is spent, every claim
about it (voice alignment at 8.3 ms, the audits, a preview with audio) requires a CI run that I would not be able to read
before reporting. Per your own rule — nothing is called good without a rendered still or a measured number from CI — the
switch has to be made and verified in the same pass, not announced.

**Order for the next pass (yours, kept):** motion regression → sound → fit table + hero migration → continuity → master last.
The canvas switch belongs *before* the master render and *after* the motion regression, because switching fps doubles every
audit run and would make the regression work twice as slow.
