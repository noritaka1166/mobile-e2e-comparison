#!/bin/bash
# Exercise an already provisioned profile. This script never changes display settings.
set -euo pipefail
cd "$(dirname "$0")"
tool=${1:?Specify appium, maestro, mobilewright or e2e}
profile=${2:?Specify small, large or tablet}
case "$tool" in appium|maestro|mobilewright|e2e) ;; *) exit 2 ;; esac
case "$profile" in small|large|tablet) ;; *) exit 2 ;; esac
export PLATFORM=${PLATFORM:-android}
export DEVICE_ID=${DEVICE_ID:?Set the serial or UDID of the dedicated test device}
mkdir -p ../artifacts/s10
out=$(mktemp -d "$PWD/../artifacts/s10/$PLATFORM-$profile-$tool.XXXXXX")
out=$(cd "$out" && pwd)
echo "$out"
case "$PLATFORM" in
  android)
    adb="${ANDROID_HOME:-$HOME/Library/Android/sdk}/platform-tools/adb"
    "$adb" -s "$DEVICE_ID" shell 'getprop ro.build.version.sdk; wm size; wm density' > "$out/display.txt"
    ;;
  ios)
    xcrun simctl list devices booted -j | node --input-type=module -e '
      import { readFileSync } from "node:fs"
      const { devices } = JSON.parse(readFileSync(0, "utf8"))
      for (const [runtime, list] of Object.entries(devices)) {
        const item = list.find(d => d.udid === process.env.DEVICE_ID)
        if (item) {
          console.log(runtime, item.deviceTypeIdentifier)
          process.exit(0)
        }
      }
      throw new Error("Simulator is not booted")
    ' > "$out/display.txt"
    ;;
  *) exit 2 ;;
esac
failed=0
for scenario in S01 S05; do
  status=0
  bash run-scenarios.sh "$tool" "$scenario" > "$out/$scenario.log" 2>&1 || status=$?
  cat "$out/$scenario.log"
  echo "$scenario $status" >> "$out/status.txt"
  if (( status )); then failed=1; fi
done
exit "$failed"
