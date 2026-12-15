#!/usr/bin/env bash
# Local signing only. Never pass passwords as command arguments or commit keys.
set -euo pipefail
umask 077
if [ "$#" -ne 5 ]; then
  echo 'Usage: sign-release.sh UNSIGNED_APK OUTPUT_APK KEYSTORE ALIAS EXPECTED_CERT_SHA256' >&2
  exit 2
fi
input="$1"
output="$2"
key="$3"
alias="$4"
expected="$(printf '%s' "$5" | tr -d ':' | tr '[:upper:]' '[:lower:]')"
sdk="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
tools="$sdk/build-tools/35.0.0"
[[ "$expected" =~ ^[0-9a-f]{64}$ ]] || { echo 'Invalid certificate SHA-256' >&2; exit 2; }
[ -f "$input" ] && [ -f "$key" ] && [ ! -e "$output" ] || { echo 'Missing input/key or output already exists' >&2; exit 2; }
[ -x "$tools/apksigner" ] && [ -x "$tools/zipalign" ] && [ -x "$tools/aapt" ] || { echo 'Android build-tools 35.0.0 required' >&2; exit 2; }
badging="$("$tools/aapt" dump badging "$input")"
grep -q "^package: name='cz.banger.fit.vera' " <<<"$badging" || { echo 'Unexpected app identity' >&2; exit 1; }
if grep -q '^application-debuggable' <<<"$badging"; then
  echo 'Refusing debuggable APK' >&2
  exit 1
fi
if "$tools/apksigner" verify "$input" >/dev/null 2>&1; then
  echo 'Expected unsigned release APK' >&2
  exit 1
fi
temp="$(mktemp -d)"
trap 'rm -rf -- "$temp"' EXIT
"$tools/zipalign" -P 16 -f 4 "$input" "$temp/aligned.apk"
args=()
if [ -n "${BANGER_STORE_PASSWORD:-}" ] || [ -n "${BANGER_KEY_PASSWORD:-}" ]; then
  [ -n "${BANGER_STORE_PASSWORD:-}" ] && [ -n "${BANGER_KEY_PASSWORD:-}" ] || { echo 'Both password variables required' >&2; exit 2; }
  args=(--ks-pass env:BANGER_STORE_PASSWORD --key-pass env:BANGER_KEY_PASSWORD)
fi
"$tools/apksigner" sign --ks "$key" --ks-key-alias "$alias" "${args[@]}" --out "$temp/signed.apk" "$temp/aligned.apk"
report="$("$tools/apksigner" verify --verbose --print-certs "$temp/signed.apk")"
actual="$(awk '/^Signer #[0-9]+ certificate SHA-256 digest:/ {print tolower($NF)}' <<<"$report")"
[ "$actual" = "$expected" ] || { echo 'Certificate mismatch; nothing published' >&2; exit 1; }
"$tools/zipalign" -c -P 16 4 "$temp/signed.apk"
# Never overwrite an existing artifact.
(set -o noclobber; cat "$temp/signed.apk" > "$output")
echo 'APK signature and alignment verified.'
printf 'Signing certificate SHA-256: %s\n' "$actual"
sha256sum "$output"
