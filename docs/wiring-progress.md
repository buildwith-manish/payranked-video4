# Wiring progress

**BLOCKED: kit tag app-screen-v1 does not exist yet** (checked 2026-12-05)

## Checklist
- [ ] Step 1: bump the kit to app-screen-v1 (blocked: no tag)
- [ ] Step 2: secret check (KIT_TOKEN missing, see below)
- [ ] Step 3: data
- [ ] Step 4: wire the scenes
- [ ] Step 5: push and CI

## Blockers
1. `gh api repos/buildwith-manish/ios-motion-kit/git/matching-refs/tags/app-screen-v1` returns `[]`.
2. KIT_TOKEN missing: human must add it. The secret list could not be read from the session
   (HTTP 403), but QA run 47348378200 reports "Secret KIT_TOKEN is required, but not provided".

## State at the time of the check
- Kit pointer unchanged: abd5035.
- Kit main is at 093488f ("device: fix scene comment, part 4/4 fix 2/3 [qa]"); its four CI
  workflows passed. The words budgetBar, dotGrid, appScreen, impactAt, pitch, dimOthers,
  numberToBar and stack all appear in sceneTypes.ts / scenes/types.ts there. This is a word
  search only, not a check of the features.
- Validators on the current pin: kit:project-check OK (18 scenes, 4 datasets, format long);
  kit:config-check OK; kit:style-check is not in package.json, so it was skipped.

## To resume
1. In ios-motion-kit, tag the intended commit app-screen-v1 and push the tag.
2. In this repo, add the Actions secret KIT_TOKEN (a token that can read ios-motion-kit).
3. Restart from step 1.

## KIT GAPS

## MISSING NUMBERS
