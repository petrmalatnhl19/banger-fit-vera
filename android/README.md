# Android – 3.6.0 DEV (not a release)
This isolated development branch starts from the verified PWA 3.5.0. Native shell uses AndroidX WebViewAssetLoader, bundled assets and an HTTPS local origin. No INTERNET or health permissions, cloud, JavaScript bridge or external navigation. The browser app is unchanged.

Build with JDK 17, Android SDK 35 and Gradle 8.13: from repository root run `gradle -p android :app:assembleDebug`. Output android/app/build/outputs/apk/debug/app-debug.apk. CI uses the same pinned toolchain. Debug builds are only for synthetic testing; do not install for personal data until import/export, persistence, lifecycle, insets, accessibility and update tests pass. No reusable release signing key is committed. A build artifact does not prove installation or runtime compatibility.

Remaining: native Storage Access Framework import/export (including encrypted backups and cancellation), Android device/emulator testing, then Health Connect availability and individual consent. Health data must stay local, read-only, with data deletion and no body weight/body composition integration. Do not copy PWA data automatically; the origin is separate. Garmin Connect and ETA compatibility require independent verification. No real device connection is claimed.

References: https://developer.android.com/develop/ui/views/layout/webapps/load-local-content
https://developer.android.com/build/releases/agp-8-12-0-release-notes
https://developer.android.com/health-and-fitness/health-connect/get-started
