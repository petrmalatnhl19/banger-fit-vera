#!/usr/bin/env bash
set -euo pipefail
out=android/build/upgrade-diagnostics
mkdir -p "$out"
trap 'adb devices -l > "$out/adb-final.txt" 2>&1 || true; timeout 15s adb logcat -d -t 2000 > "$out/logcat.txt" 2>&1 || true' EXIT
pkg=cz.banger.fit.vera
runner="$pkg.test/androidx.test.runner.AndroidJUnitRunner"
adb shell svc wifi disable
adb shell svc data disable
adb install previous/android/app/build/outputs/apk/debug/app-debug.apk
adb shell dumpsys package "$pkg" > "$out/before.txt"
grep -Eq 'versionCode=400([[:space:]]|$)' "$out/before.txt"
adb install -t android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
run_case() {
  local name="$1"
  timeout 180s adb shell am instrument -w -r -e class "cz.banger.fit.vera.AndroidSmokeTest#$name" "$runner" | tee "$out/$name.txt"
  grep -Eq '^OK \(1 test\)[[:space:]]*$' "$out/$name.txt"
  grep -Eq '^INSTRUMENTATION_CODE: -1[[:space:]]*$' "$out/$name.txt"
  if grep -Eq 'INSTRUMENTATION_STATUS_CODE: -[1234]|INSTRUMENTATION_FAILED|FAILURES!!!|Process crashed' "$out/$name.txt"; then
    exit 1
  fi
}
run_case seedUpgradeFixture
adb shell am force-stop "$pkg"
# Require persistence across a cold launch before changing the APK.
run_case verifyBeforeUpgradeFixture
adb shell am force-stop "$pkg"
# No uninstall, no clear-data, no downgrade or signature override.
adb install -r android/app/build/outputs/apk/debug/app-debug.apk | tee "$out/update-install.txt"
grep -Fxq 'Success' "$out/update-install.txt"
adb shell dumpsys package "$pkg" > "$out/after.txt"
grep -Eq 'versionCode=401([[:space:]]|$)' "$out/after.txt"
run_case verifyUpgradeFixture
adb get-state | grep -Fx device
echo 'UPGRADE PASS: real previous APK updated in place; synthetic profile and mirror retained.'
