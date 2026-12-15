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
# Control: no Banger APK installation, no instrumentation and no WebView.
if [ "${1:-}" = "systemControl" ]; then
  adb logcat -v threadtime > "$out/logcat-live.txt" 2>&1 &
  logpid=$!
  trap 'kill "$logpid" 2>/dev/null || true; collect' EXIT
  for i in $(seq 1 24); do
    date -u
    timeout 10s adb get-state | grep -Fx device
    timeout 10s adb shell getprop sys.boot_completed | tr -d '\r' | grep -Fx 1
    sleep 5
  done | tee "$out/system-control.txt"
  echo 'SYSTEM CONTROL PASS: 120 seconds without app or WebView'
  exit 0
fi
# Bypass the Gradle UTP device layer: the two APKs are already compiled.
# Capture logcat while the device is alive, not only after a disconnect.
adb logcat -v threadtime > "$out/logcat-live.txt" 2>&1 &
logpid=$!
trap 'kill "$logpid" 2>/dev/null || true; collect' EXIT
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
if [ "${1:-}" = "plainLaunch" ]; then
  adb shell am start -W -n cz.banger.fit.vera/.MainActivity | tee "$out/plain-launch.txt"
  grep -Fq 'Status: ok' "$out/plain-launch.txt"
  for i in $(seq 1 16); do
    timeout 10s adb get-state | grep -Fx device
    timeout 10s adb shell pidof cz.banger.fit.vera | grep -Eq '[0-9]+'
    sleep 5
  done | tee "$out/plain-launch-control.txt"
  adb shell dumpsys activity activities > "$out/activities.txt"
  echo 'PLAIN LAUNCH PASS: application process survived 80 seconds'
  exit 0
fi
adb install -r -t android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb shell pm list instrumentation | tee "$out/instrumentation.txt"
grep -Fq 'cz.banger.fit.vera.test/androidx.test.runner.AndroidJUnitRunner' "$out/instrumentation.txt"
# Strictly require all selected tests, no failures or truncated output.
test_class=cz.banger.fit.vera.AndroidSmokeTest
expected=4
if [ "$#" -gt 0 ]; then
  case "$1" in
    offlineShellAndProfile|encryptedFormatRoundTripAndWrongPassword|localStorageSurvivesActivityRecreation|malformedNativeRequestRejected|healthAvailabilityPermissionBoundary|encryptedSystemDocumentRoundTrip) ;;
    runnerWithoutWebView|minimalWebView) test_class=cz.banger.fit.vera.AndroidDiagnosticTest ;;
    *) echo "Unknown test case"; exit 2 ;;
  esac
  test_class="$test_class#$1"
  expected=1
fi
printf 'Running %s; expected %s test(s)\n' "$test_class" "$expected"
timeout 180s adb shell am instrument -w -r -e class "$test_class" cz.banger.fit.vera.test/androidx.test.runner.AndroidJUnitRunner | tee "$out/instrumentation-result.txt"
grep -Eq "^OK \\($expected tests?\\)[[:space:]]*\$" "$out/instrumentation-result.txt"
grep -Eq '^INSTRUMENTATION_CODE: -1[[:space:]]*$' "$out/instrumentation-result.txt"
if grep -Eq 'INSTRUMENTATION_STATUS_CODE: -[1234]|INSTRUMENTATION_FAILED|FAILURES!!!|Process crashed' "$out/instrumentation-result.txt"; then
  exit 1
fi
adb get-state | grep -Fx device
