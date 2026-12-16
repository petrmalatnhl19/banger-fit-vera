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

## Artwork review — 16 December 2026
Inspected original chair.webp, wall.webp and bridge.webp using GitHub binary-content reads. Their actual style is an adult model in lavender short-sleeve crew-neck top, dark plum loose-fitting trousers, lavender shoes, dark hair in a low bun; matte purple studio, soft illumination, no neon graphics. The first generated series used a noticeably different top, dark leggings, and a light wave and is not accepted. A second 2×2 source was closer to the originals; four crops were resized and encoded locally as 720×480 WebP, each around 12 KB. All are review-only. Neck-turn and thoracic-turn are visual candidates; toe-spread needs a more legible demonstration and weight-shift needs both feet grounded. A separate incorrect generated poster was rejected in full.

The review archive has not been uploaded to GitHub: the local image output is not directly accessible to the GitHub binary-write connector. No new runtime artwork is claimed. The archive validator at tools/check-exercise-artwork.py accepts a review ZIP and verifies candidate IDs, sizes, headers, dimensions, hashes and identical-file duplicates without modifying assets. Use --require-all to require all 24. Header validation is not full image decoding, near-duplicate detection, visual or professional movement review. Do not enable new exercises until all required checks pass.

The prior catalog-only CI 49750388018 completed successfully. New tooling changes need separate verification. Main and the stable Android branch remain untouched.

## Second artwork batch and automated review gate
A second 2×2 source was cropped and encoded locally into four additional candidate WebP files (720×480, 6,940–10,290 bytes). The local review-only archive now has eight unique files, 85,226 bytes in total. Pillow decoded each new file successfully. Seated-weight-shift and seated-heel-toe are candidates for further visual review; wall-posture lacks a clearly visible wall, and supported-stagger depicts too wide a stance. They must be revised. A subsequent unrelated exercise poster was rejected; it is not part of the archive or catalog.

Added tests/artwork_gate.py (13 header/metadata and archive-boundary regressions) and wired it into tests/static.cjs, including checks that the 24 draft entries remain outside runtime assets. Tests use synthetic RIFF headers, not valid decoded exercise images. No approval or release is implied. Local ZIP is not yet in the repository. No production or native version changes.

## Third artwork batch
Four new local review images (elbow-bend, scapula-release, arm-reach-forward, seated-knee-extension) were extracted at 720×480, encoded as WebP, decoded with Pillow, and checked for unique SHA-256 values across all 12 candidates. The review ZIP v3 is 133,598 bytes; ZIP integrity passed. The review ledger (docs/artwork-review-ledger.json) records individual hashes, dimensions, and provisional review decisions. Seven of the twelve are candidates for further review, five need revisions; none are approved or included in runtime. Other generation outputs depicted unrelated exercises and were rejected. Twelve IDs still lack matching candidates.

CI 49754183124: verified actual job logs, 13/13 artwork gate tests, 133/133 regression tests and 37/37 browser tests passed. This run predates the new ledger. The local image bytes cannot currently be sent to the GitHub binary write connector directly, so the ledger is not proof of uploaded images. No runtime, Android build, production web or signing changes in this batch.
