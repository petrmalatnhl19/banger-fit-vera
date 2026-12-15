# Android 4.0.0 — release acceptance

Candidate versionCode 402. Predecessor 4.0.0-rc.2 (401), runtime source b44f0dab29bee49462cfac22e1b2ff97f58a4499. RC2 owner-signed in-place update reported successful; automated follow-up f50834ae81f6ec3699a0458f16378bc33a18b33a passed. See android-rc1-handover.md.

This promotion changes native version metadata and the associated CI checks, not the web application, native bridge, permissions, storage origin, schema or application ID. Main and web production remain separate. No distribution or final release approval yet.

Acceptance gates:
- Web and Android tests successful on candidate source.
- RC2 to 402 upgrade passes cold-launch precheck, installation without uninstall, field-level retention and version checks.
- Unsigned artifact metadata, source commit, checksums and signature absence verified.
- Owner signs locally using the same backed-up key; verify certificate match and APK integrity.
- Owner confirms in-place install and launch, 4.0.0 version, retention of synthetic data, backup access and Health Connect screen. Never uninstall to force an update.
- Garmin record provenance and ETA compatibility remain separate optional integration tasks. No real health records or private signing credentials in CI, repository or chat.
- Preserve the existing RC2 installation and backup until acceptance. Do not claim final physical acceptance based on CI alone.


## Acceptance recorded — 15 December 2026

Candidate source 800eb240bc7abc67efaddc24ad510aa73e61fade.
- Android CI 49645710472: all 8 jobs successful.
- Web CI 49645710394: successful.
- Upgrade CI 49645710295: all three stages passed (seed, cold-launch persistence, update and retention).
- Unsigned build 49645710290: successful; artifact 16930011839.
- Owner downloaded and extracted artifact directly from GitHub after initial download difficulties. Local apksigner output confirmed v3 signature and same RSA 3072-bit public certificate as RC2.
- Initial installation returned a generic Android installation failure. After a phone restart the owner reported installation proceeded, then confirmed the requested launch, version, settings/navigation and Health Connect screen checks collectively. No uninstall was requested or reported. Exact cause of the initial failure is unknown.
- Physical acceptance is owner-reported; no independent instrumentation or personal health records collected. Actual Garmin data transfer, ETA compatibility and physical backup restoration are not established by this check.
- Stable Android 4.0.0 accepted for continued local development on owner's phone. No public distribution, production web deployment or main merge performed in this step.
