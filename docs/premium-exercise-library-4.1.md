# BANGER FIT 4.1 — premium exercise library

## Baseline (16 December 2026)
Android baseline: fe243acc8773b0750bf94041827eb3f5881ac67a, versionName 4.0.0, versionCode 402. Owner reported successful device update after restart; cause of initial failure unknown. Web main stays at 24b01ad754b90c178086b6843a336f3ec30ab1e5.

## 4.1A audit
- All 16 stable exercise identifiers have matching WebP paths in repository tree, legacy category, equipment, basic instruction and easier option. Existing favorites validation uses these identifiers. Existing plan/activity identifiers and data schema must stay unchanged.
- Library already has search, positional categories, favorites and expandable details. Missing purpose-based categories, explicit difficulty/equipment controls, common mistakes and exercise-specific safety guidance. Existing artwork technique is not professionally verified; image bytes/visual quality not independently audited here.
- Offline cache sw.js, Gradle syncWebAssets, tests/timer.cjs and other CI assertions depend on exactly 16 assets. Do not change the live count independently of real matching WebP files and all packaging/tests.

## First implementation
Additive metadata and ten purpose categories, equipment/difficulty filters, exercise-specific safety and mistakes, retaining legacy tags, IDs, instructions, storage schema, routines and artwork. No automatic progression or changes to coach prescriptions. Tests added for coverage and combinations; CI must run before approval. Not a release or APK.

## Remaining gates
- Expand to approximately 40 entries, each with a distinct, reviewed pose-specific WebP. Preserve existing IDs. Review the instructions and poses for accuracy and accessibility; do not use placeholder or duplicate artwork as completed images.
- Update precache list/cache revision, native asset count and all regression expectations together. Check offline and mobile layout and old backup compatibility.
- Coach may offer optional gentle alternatives without automatic increases; no new weight-loss or body-comparison features. Respect rest, comfort and choice.
- Only then bump Android version metadata (proposed 403 / 4.1.0; check actual next free code), run full regressions, upgrade from 402 and build unsigned APK. Owner signs locally with existing key and checks certificate, in-place update and data retention. No private signing credentials or real health records in CI.
- Garmin and ETA real data transfer remain unverified and out of scope for this increment.

Production web, main, Android application ID, storage origin, signing certificate and schema remain unchanged.
