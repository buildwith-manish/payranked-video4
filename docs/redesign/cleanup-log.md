# Redesign cleanup log

Part 1 (this session): nothing deleted.
- Tag `legacy-v1` already exists on origin (ba3e476); not re-created.
- `video.project.json`: 41 of 41 scenes are `takeaway` placeholders; ids, durations (total 527.3 s), lines and binds are unchanged. No old kit-template scene is left to replace.
- No old scene components exist in src/ (src/ holds Root.tsx, audio/, lookdev/, index.ts). Earlier cleanup: docs/cleanup-log.md.
