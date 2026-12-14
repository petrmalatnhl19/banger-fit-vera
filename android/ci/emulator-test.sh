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
gradle -p android :app:connectedDebugAndroidTest --no-daemon --max-workers=2 -Dorg.gradle.jvmargs=-Xmx1024m
