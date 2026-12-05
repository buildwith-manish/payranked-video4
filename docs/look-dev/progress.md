# Look dev progress

## Session 1 done

### What changed
- Tag `legacy-v1` on main at ba3e476 (pushed) before any change.
- video.project.json: all 41 scenes are now `takeaway` placeholders (`eyebrow` = scene id, `title` = narration text).
  `id`, `duration` and `lines` are unchanged; total duration is still 527.3 s. Old props, binds and sources are dropped
  (they remain in `legacy-v1`; `data/` is untouched).
- docs/cleanup-log.md: nothing was deleted. There were no old-scene components, and `public/` and `docs/` held
  nothing that was safe and in scope to remove.
- Untouched: data/, voiceover/, scripts/, src/audio/, the kit pin, the workflows.

### Checks that passed
- QA gate (CI, run on 1ea80bc): `npm ci`, kit dependencies, Contrast, Safe area, Motion and Layout lint all passed.
  This means the composition loads and renders in a browser with the placeholders.

### Not verified
- `npm run typecheck` and `npm run kit:project-check` were NOT run. They need an install (not allowed in the sandbox:
  kit_project_check.mjs needs esbuild), and no existing workflow runs them (workflows were off limits). Needs a CI step.
- QA gate "Loudness gate (-14 LUFS)" FAILED on 03388ec and 1ea80bc. The job log could not be read from the sandbox, so
  the cause is unknown. The older QA runs on main (e.g. 67f4051) also failed, with all five steps failing then.
- `audio:check` was not run. No visual check of the placeholders (no stills or contact sheet).
- The placeholder background is the look's default (graphite), not a custom neutral colour; long narration lines may
  be tight on the `takeaway` layout.
- `kit:chapters-check`, `kit:pace-audit` and the `chapter` scene's role were not run; the old chapter scene is now a plain placeholder.

## Session 4 done

- LookDev-Hook exists (src/lookdev/Hook.tsx) and is refined; stills in docs/look-dev/stills/hook/ (8 frames + contact sheet).
- Kit safe-area and contrast checks pass on LookDev-Hook (run 47562512007); typecheck passes.
- Motion test: docs/look-dev/motion/hook_motion_test_720p60.mp4 (720p60, 0.58 MB, with narration); 1080p60 artifact upload not confirmed.
- Details, changes from B and C, and "Built and checked / Not verified": docs/look-dev/hook-notes.md.
- Workflow .github/workflows/lookdev-hook.yml now runs stills, checks and the motion test on push (default stage `all`) and installs kit deps.

