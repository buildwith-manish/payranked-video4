# Why the QA loudness step never finishes

Run 47646956267 (`QA gate`, sha `6cbb5b7`) was cancelled after the job's full 60 minutes; the same step failed on `2e3d79c`.
It is not a level problem, it is a runtime problem.

## What the step does

`qa.yml` calls the reusable `reusable-qa.yml@reuse-v1` from the kit with `loudness_comp: 'PayRanked-Video4'`, which runs

```
node kit/scripts/kit_loudness.mjs --comp PayRanked-Video4 --entry src/index.ts
```

With `--comp`, that script does not just analyse audio: it **bundles the project, opens Chromium, and renders the whole
composition to a WAV** (`renderMedia({codec: 'wav'})`), then runs `ffmpeg loudnorm` on the result. Our composition is
**507.3 s at 1920x1080 30 fps = 15 219 frames**, every one of which the browser has to lay out. The 60-minute job timeout is
reached long before the last frame, which is why it "ran for the full hour" rather than failing with a message.

The contrast, safe-area, motion and layout-lint steps in the same job are light (a handful of sampled frames); only this one
step renders the full length.

## What is not the problem

- The mix is not silent or missing: it is one `<Sequence><Audio/></Sequence>` per script line (`src/audio/VoiceOver.tsx`),
  placed by `planVoiceover`. There is no music and no limiter, so the integrated level is whatever the voice clips are.
- It is not the grade/grain added in `6cbb5b7`: the step failed the same way on `2e3d79c`, before the finish pass. Filters do
  make each frame more expensive, so it makes a slow step slower, but it did not start the problem.

## The fix

`scripts/mix_wav.mjs` builds the same signal with ffmpeg, from the same `planVoiceover` output the composition uses, on the
same clock: one clip per line at its planned start, `audio.voiceover.volume`, silence between and after, padded to the
composition's exact length (it fails if the length drifts more than 50 ms). Then `kit_loudness.mjs <file>` measures that WAV
with no browser at all.

`.github/workflows/audio-gate.yml` runs both steps in about a minute and publishes `loudness.json` to the branch `audio-out`.
It is a separate workflow because `qa.yml` is not this session's to edit (it is the kit's reusable gate by design), and the
kit's `loudness_comp` input cannot be pointed at a file.

## What still blocks a green gate

1. **The gate in `qa.yml` is still the slow one.** Someone with write access to the kit (or to `qa.yml`) needs to either drop
   `loudness_comp` there and keep the fast workflow as the loudness gate, or add a `loudness_file` input to
   `reusable-qa.yml` that forwards to `kit_loudness.mjs <file>`. Until then both run: ours reports the numbers, the kit's
   still burns an hour and fails.
2. **There is no music, no ducking and no limiter**, so the programme is voiceover-only. If its integrated level is not
   -14 LUFS, the honest fix is the sound pass (`docs/redesign/sound-plan.md`), not a gain tweak on the voice.
