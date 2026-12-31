#!/bin/bash
# Only the benchmark app on a disposable virtual device.
set -euo pipefail
app=org.mobilee2e.benchmark
case "$1" in
  allow|deny) action=reset ;;
  recover) action=grant ;;
  *) exit 2 ;;
esac
if [[ $PLATFORM == android ]]; then
  [[ $DEVICE_ID =~ ^emulator-[0-9]+$ ]] || exit 2
  perm=android.permission.ACCESS_COARSE_LOCATION
  adb -s "$DEVICE_ID" shell am force-stop "$app"
  if [[ $action == reset ]]; then
    adb -s "$DEVICE_ID" shell pm revoke "$app" "$perm"
    adb -s "$DEVICE_ID" shell pm clear-permission-flags "$app" "$perm" user-set user-fixed
  else
    adb -s "$DEVICE_ID" shell pm grant "$app" "$perm"
  fi
elif [[ $PLATFORM == ios ]]; then
  [[ $DEVICE_ID =~ ^[a-fA-F0-9-]{36}$ ]] || exit 2
  xcrun simctl terminate "$DEVICE_ID" "$app" 2>/dev/null || true
  xcrun simctl privacy "$DEVICE_ID" "$action" location "$app"
else
  exit 2
fi
