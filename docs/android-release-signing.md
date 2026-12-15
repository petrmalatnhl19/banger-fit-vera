# Android release signing (owner-controlled)

This repository can build an unsigned release APK. The production signing key must be created and backed up by the app owner outside this repository. Do not send private keys, passwords, or keystore files through chat, commits, issues, or artifacts. A lost key may prevent future in-place updates.

## Before first release
- Complete Android upgrade, web regression, backup transfer and device acceptance checks.
- Create a dedicated app signing key using Android Studio's signed APK wizard or the supported Android signing tools, and keep encrypted offline backups of the keystore and recovery credentials.
- Record the public certificate SHA-256 fingerprint independently. It is not a secret.
- Build the unsigned release with Gradle :app:assembleRelease. Run android/ci/sign-release.sh locally, supplying the unsigned APK, a new output file, external keystore path, alias and expected public certificate SHA-256. Let the signing tool prompt for credentials; never put passwords in shell arguments.
- The script refuses debuggable APKs, wrong package identities, already-signed inputs and mismatched certificates. It checks APK alignment and signature before publishing a local output file.

## Future upgrades
Keep applicationId cz.banger.fit.vera, WebView origin and storage key unchanged. Increment versionCode for each release; migrate storage only with tested compatibility and recovery. Keep the same signing certificate. A debug APK signed with an unrelated CI key cannot be updated in place by the final release key; transfer a verified encrypted backup rather than deleting existing data. The test signing key is disposable and must never be used for distribution.

## Current limitations
The final owner certificate has not been generated or supplied. Nothing here publishes a signed production APK. Physical device verification and real Garmin interoperability remain open. No health data or credentials are required for signing tests.

Official reference: https://developer.android.com/studio/publish/app-signing
