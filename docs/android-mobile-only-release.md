# Mobile-only Android release procedure

No Windows PC or Android Studio is required for the owner. GitHub builds the APK; signing can be performed locally on an Android phone using the maintained Termux packages (OpenJDK and apksigner). This avoids transferring the permanent signing key to chat or CI. The approach has not yet been executed on the owner's phone.

## First: device acceptance
Use the verified debug candidate only on a test device with synthetic data. If Android reports a signature conflict, stop rather than uninstalling any existing app or deleting its data. Review android-rc1-handover.md. Check normal launch and optional Health Connect preview only with the data owner's consent. No personal health values need to be shared.

## Owner-controlled release signing
- Official Termux installation instructions: https://github.com/termux/termux-app#installation. Use a supported trusted distribution, do not disable device protection, and do not mix distribution sources.
- Official packages: openjdk-21 and apksigner. They are installed in the Termux environment, not into the project.
- Create a dedicated password-protected PKCS12 keystore in the app-private Termux home with keytool; choose a strong unique password interactively. Do not copy passwords or keys into chat, repository, or logs.
- Keep a secure encrypted backup of the keystore and recovery credentials independently of the phone. Record its public certificate SHA-256 fingerprint. Never reuse the debug key.
- Download the verified unsigned candidate and compare its checksum with the published SHA256SUMS.txt. Ensure it is zipaligned using a trusted Android build-tools check before signing. Sign with apksigner using the dedicated keystore and verify the resulting certificate fingerprint. Never overwrite the original APK.
- Future versions: GitHub builds new APKs, the owner signs with the same key, and Android can update the app when package identity, version code and signing certificate are compatible.

A cloud-signing workflow is another option only after the owner explicitly chooses to trust a protected CI environment with the key. It is not enabled and no secret is required now. The existing disposable signing rehearsal is not a permanent key.

References: https://developer.android.com/studio/publish/app-signing ; https://github.com/termux/termux-packages/tree/master/packages/apksigner
