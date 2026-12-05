# Cleanup log

## Session 1

- Tag `legacy-v1` created on main at ba3e476 (before any change) and pushed. The old scenes can be restored from it:
  `git show legacy-v1:video.project.json`.
- video.project.json: all 41 scenes replaced by `takeaway` placeholders (`eyebrow` = scene id, `title` = narration text
  from scripts/lines.csv with the `[tag]` prefixes removed). Kept for every scene: `id`, `duration`, `lines`. Dropped:
  old `type`, `props`, `bind`, `sources`. The `endCard` and `sources` scenes had no `lines`; their title reads
  "(no narration)". Total duration is unchanged (527.3 s). Top-level keys (audio, datasets, look, ...) are untouched.

## Deleted

Nothing. Checked and found nothing safe to delete:

- `src/` holds only `index.ts`, `Root.tsx` and `src/audio/`. There are no old-scene components, and all scenes
  were kit scene types declared in JSON, so there was nothing to remove.
- `public/` holds only `public/voiceover/clips_wav/` (off limits) and `public/kit/fonts/` (kit fonts, in use).
- `docs/` holds scripts and notes (script-v3.md, voiceover-v2-parts.md, video4-data-source-notes.md, SETUP-NOTES.md,
  wiring-progress.md). They are not assets, so they were left in place.
- `video.project.styled.json` is a documented sample (referenced by CLAUDE.md), so it was left in place.
- `data/` stays for later, as asked.
