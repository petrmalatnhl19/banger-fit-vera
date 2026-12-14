#!/usr/bin/env bash
set -euo pipefail
out=android/build/emulator-diagnostics
mkdir -p "$out"
collect() {
  set +e
  adb devices -l > "$out/adb-final.txt" 2>&1
  timeout 15s adb logcat -d -t 2000 > "$out/logcat.txt" 2>&1
  free -m > "$out/memory-final.txt"
  sudo dmesg -T | tail -n 150 > "$out/kernel-final.txt" 2>&1
}
trap collect EXIT
adb devices -l | tee "$out/adb-start.txt"
adb shell getprop sys.boot_completed | tee "$out/boot.txt"
adb shell dumpsys webviewupdate > "$out/webview.txt"
free -m > "$out/memory-start.txt"
adb shell svc wifi disable
adb shell svc data disable
adb shell settings get global airplane_mode_on > "$out/airplane-mode.txt"
adb shell am start -W -a android.intent.action.MAIN -c android.intent.category.HOME
# Bypass the Gradle UTP device layer: the two APKs are already compiled.
# Capture logcat while the device is alive, not only after a disconnect.
adb logcat -v threadtime > "$out/logcat-live.txt" 2>&1 &
logpid=$!
trap 'kill "$logpid" 2>/dev/null || true; collect' EXIT
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb install -r -t android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb shell pm list instrumentation | tee "$out/instrumentation.txt"
grep -Fq 'cz.banger.fit.vera.test/androidx.test.runner.AndroidJUnitRunner' "$out/instrumentation.txt"
# Strictly require all four tests, no failures or truncated instrumentation output.
timeout 240s adb shell am instrument -w -r -e class cz.banger.fit.vera.AndroidSmokeTest cz.banger.fit.vera.test/androidx.test.runner.AndroidJUnitRunner | tee "$out/instrumentation-result.txt"
grep -Eq '^OK \(4 tests\)[[:space:]]*$' "$out/instrumentation-result.txt"
grep -Eq '^INSTRUMENTATION_CODE: -1[[:space:]]*$' "$out/instrumentation-result.txt"
if grep -Eq 'INSTRUMENTATION_STATUS_CODE: -[1234]|INSTRUMENTATION_FAILED|FAILURES!!!|Process crashed' "$out/instrumentation-result.txt"; then
  exit 1
fi
adb get-state | grep -Fx device
