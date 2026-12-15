# BANGER FIT – VĚRA: 4.0.0-rc.1 verification and handover

Candidate source: e945db35315412703ec048bf27084b6156660d51.

## Automated acceptance (15 December 2026)

- Web quality run 49564695150: 129/129 regression, 37/37 browser checks.
- Android run 49564695386: 8/8 jobs successful; 12/12 Health Connect JVM tests, XML failures/errors/skips all zero.
- Upgrade run 49564695321: in-place 390 → 400, both instrumentation tests successful, synthetic profile, favourites and mirror retained.
- Real Android system document picker round-trip using synthetic data passed.
- Signing rehearsal run 49557816425: disposable test certificate verified and mismatched certificate rejected. No owner key generated.
- Debug archive 16892433117 SHA-256: 12c6f3f8f2890e761bcba5d43b98cbe4b6da4c06e22ccf156c83d102a15a51bd.
- Contained app-debug.apk SHA-256: a5b97a7d0f1623fd62e3a5ac02c4953f04a3d8453e89bd5f09cd28e11f66e7fc. Both ZIP CRC checks passed; 16 exercise and 5 coach images; correct candidate version shown.

## Physical-device acceptance (not yet verified)

1. Use the candidate on a compatible test phone, with synthetic profile data only. Do not remove an existing installation with personal data to resolve a signature conflict. A debug APK may not be updatable by an owner-signed APK.
2. Check launch, offline operation, navigation, voluntary pause and local profile persistence. Test encrypted backup export/import with synthetic data.
3. With the device owner's consent, check Health Connect availability and optionally Garmin Connect provenance in the native read-only preview. Verify cancellation and revocation. No need to share personal health values or screenshots containing them.
4. Keep Health Connect data out of the coach and out of exports.

## Signing and distribution

The separate unsigned-candidate workflow builds the exact tested source and publishes a checksum and commit identifier. Its artifact is not installable until signed. Follow android-release-signing.md for owner-controlled local signing. Use a securely backed-up stable key, not the debug or rehearsal key. No credentials in GitHub or chat. Final release requires repeat physical acceptance of the signed package. Keep application ID, storage schema/key and origin stable; increment versionCode for subsequent versions. Never overwrite or delete personal data to force an update.

Web production remains unchanged. This is not a final release approval.


## Unsigned candidate artifact — independently inspected

Workflow 49566717685 succeeded. Artifact 16894480375, ZIP SHA-256:
3f82e143dd267c66783f6bf793a74eb56e018e499a2e930b6d3a11c7be2aca87

APK SHA-256:
d75e34ca5cba14271cb928f9297b1180539c883e23e5d5198906467d3bd15c64

The archive and embedded APK passed ZIP CRC checks. APK checksum matches SHA256SUMS.txt. Source commit matches the tested candidate; versionCode 400, versionName 4.0.0-rc.1, applicationId cz.banger.fit.vera. All 16 exercise and five coach images are present. No v1 signature files or APK signing-block marker were found, consistent with the unsigned build and CI verification. Package metadata lists only READ_SLEEP, READ_EXERCISE and the app-specific dynamic receiver permission, without INTERNET. App label still includes "(vývoj)" and is intentionally not claimed as a final release label.

Rechecked the debug archive digest and both unit-test XML files: 12 tests, no failures, errors or skips. Final signature and physical-device acceptance are still open. No release or production change is authorized by these automated checks.


## Physical phone acceptance — owner report

The tester reported successful installation and launch, Health Connect availability, the native preview screen with consent, category selection and permission/read buttons, and screenshot blocking on that screen. These are user-reported checks, not independent instrumentation results. The actual APK build identity on the phone has not been independently confirmed; the profile previously appeared to show 3.5.0. No personal health values were requested or collected. Actual Garmin-origin records, revocation behavior on the physical phone and physical backup transfer are not confirmed. The permanent release certificate and signed release remain pending. The owner has access to a phone only, so follow android-mobile-only-release.md. Preserve any existing local data and do not uninstall to resolve certificate conflicts.


## Owner-signed installation — 15 December 2026

User created a dedicated RSA 3072-bit PKCS12 key on their phone, confirmed a byte-identical backup and verified the locally signed APK with apksigner (v3 signature, one signer, matching public certificate). User reported successful installation after the expected debug-certificate conflict and deliberate replacement of the development installation. Before uninstall, the app reached the decrypted backup replacement confirmation; user cancelled, confirmed an external backup copy and then installed the signed APK. User elected not to restore the development data because the app is not yet in use. These are owner-reported physical checks, not independent package inspection. No private key, password or health records were collected. Actual in-place upgrade with this permanent key, signed-release version display and Garmin-origin records remain unverified. Keep the signing key local and test the next higher version without uninstalling. Production web unchanged.


## RC2 owner-signed in-place update — 15 December 2026

RC2 runtime source: b44f0dab29bee49462cfac22e1b2ff97f58a4499; follow-up test-only commit f50834ae81f6ec3699a0458f16378bc33a18b33a. Package cz.banger.fit.vera, versionCode 401, versionName 4.0.0-rc.2. The initial upgrade fixture failed a combined retention assertion (run 49638615157). The stronger test required durable pre-update state across a cold launch, then independently asserted retained fields and mirror after adb install -r. Run 49641662378 passed all three stages; production runtime code was not changed by the follow-up. Android run 49641662356 passed 8/8 jobs and web quality run 49641662304 completed successfully. Unsigned RC2 build run 49638615036, artifact 16925932157.

On the phone, owner verified RC2 signature with apksigner (v3 true, one RSA 3072-bit signer, certificate matched RC1), then reported successful installation without uninstall and confirmed the requested post-update checks collectively, including app launch, version, label, retention if test data had been set and Health Connect screen. This is owner-reported acceptance, not independent instrumentation of the physical device. No actual Garmin-origin records or personal health data were verified. No private signing credentials collected. Future updates must retain package ID, owner key, storage origin and schema compatibility, increment versionCode, and pass automated and physical checks. No change to production web or main in this step.
