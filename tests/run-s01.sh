#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export ANDROID_HOME=${ANDROID_HOME:-$HOME/Library/Android/sdk}
export PATH="$PWD/node_modules/.bin:$ANDROID_HOME/platform-tools:$PATH"
export DEVICE_ID=${DEVICE_ID:?Set DEVICE_ID to a dedicated emulator serial or Simulator UDID}
export APP_ID=org.mobilee2e.benchmark
export PLATFORM=${PLATFORM:-android}
export MAESTRO_CLI_NO_ANALYTICS=1 E2E_TELEMETRY_DISABLED=1
tool=${1:?Specify appium, maestro, mobilewright or e2e}
case "$tool" in appium|maestro|mobilewright|e2e) ;; *) exit 2;; esac
case "$PLATFORM" in android|ios) ;; *) exit 2;; esac
mkdir -p ../artifacts/s01
out=$(mktemp -d "../artifacts/s01/${PLATFORM}-$tool.XXXXXX")
out=$(cd "$out" && pwd)
echo "$out"
export S01_OUT="$out"
fixture=../apps/fixtures/baseline-v1.json
export LOGIN_USER LOGIN_CODE DEADLINE
LOGIN_USER=$(node -p "require('$fixture').login.user")
DEADLINE=$(node -p "require('$fixture').deadlineMs")
{
  echo "S01 $PLATFORM $tool"
  git rev-parse HEAD
  node --version
  shasum -a 256 "$fixture"
} > "$out/run.txt"
failed=0
for key in code invalidCode; do
  LOGIN_CODE=$(node -p "require('$fixture').login.$key")
  export CASE="$key"
  if [[ "$PLATFORM" == android ]]; then
    adb -s "$DEVICE_ID" shell am force-stop "$APP_ID"
  else
    if xcrun simctl spawn "$DEVICE_ID" launchctl list | grep -F "UIKitApplication:$APP_ID" >/dev/null; then
      xcrun simctl terminate "$DEVICE_ID" "$APP_ID"
    fi
  fi
  status=0
  (
    cd "$tool" || exit 2
    case "$tool" in
      appium) node s01.mjs ;;
      maestro) "${MAESTRO_BIN:-maestro}" --device "$DEVICE_ID" test --debug-output "$out/$key" -e LOGIN_USER="$LOGIN_USER" -e LOGIN_CODE="$LOGIN_CODE" -e CASE="$key" s01.yaml ;;
      mobilewright) mobilewright test --workers 1 --retries 0 ;;
      e2e) e2e run --device "$DEVICE_ID" --workers 1 --retries 0 --output "artifacts/${out##*/}/$key" ;;
    esac
  ) >"$out/$key.log" 2>&1 || status=$?
  echo "$key $status" | tee -a "$out/status.txt"
  if (( status )); then failed=1; tail -15 "$out/$key.log"; fi
done
exit "$failed"
