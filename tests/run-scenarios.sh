#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export ANDROID_HOME=${ANDROID_HOME:-$HOME/Library/Android/sdk}
export PATH="$PWD/node_modules/.bin:$ANDROID_HOME/platform-tools:$PATH"
export DEVICE_ID=${DEVICE_ID:?Set a dedicated device serial or UDID}
export APP_ID=org.mobilee2e.benchmark PLATFORM=${PLATFORM:-android}
export MAESTRO_CLI_NO_ANALYTICS=1 E2E_TELEMETRY_DISABLED=1
tool=${1:?Specify appium, maestro, mobilewright or e2e}
shift
case "$tool" in appium|maestro|mobilewright|e2e) ;; *) exit 2;; esac
case "$PLATFORM" in android|ios) ;; *) exit 2;; esac
if (( !$# )); then set -- S02 S03 S04 S05; fi
fixture=../apps/fixtures/baseline-v1.json
export DEADLINE TARGET CASE SEED SCENARIO RUN_OUT
DEADLINE=$(node -p "require('$fixture').deadlineMs")
TARGET=$(node -p "String(require('$fixture').list.target).padStart(3,'0')")
SEED=${SEED:-3}
[[ "$SEED" =~ ^[0-4]$ ]] || exit 2
directory=scenarios
if [[ "$*" == S01-valid ]]; then
  directory=s01
  set -- code
elif [[ "$*" == S01 ]]; then
  directory=s01
  set -- code invalidCode
fi
mkdir -p "../artifacts/$directory"
out=$(mktemp -d "$PWD/../artifacts/$directory/$PLATFORM-$tool.XXXXXX")
out=$(cd "$out" && pwd)
RUN_OUT="$out"
echo "$out"
{
  git rev-parse HEAD
  node --version
  shasum -a 256 "$fixture"
  echo "platform=$PLATFORM tool=$tool seed=$SEED"
} > "$out/run.txt"
cases=()
for id in "$@"; do
  case "$id" in
    S12) cases+=(S12-allow S12-deny S12-recover) ;;
    S06) cases+=(S06-missing S06-disabled) ;;
    S07) cases+=(S07-base S07-color S07-shift) ;;
    *) cases+=("$id") ;;
  esac
done
export VARIANT SAMPLE HEX LOGIN_USER LOGIN_CODE
SAMPLE=$(node -p "require('$fixture').input")
HEX=$(node -p "Buffer.from(require('$fixture').input).toString('hex')")
failed=0
for CASE in "${cases[@]}"; do
  VARIANT=base
  case "$CASE" in
    code|invalidCode)
      [[ "$directory" == s01 ]] || exit 2
      unset SCENARIO
      export LOGIN_USER LOGIN_CODE
      LOGIN_USER=$(node -p "require('$fixture').login.user")
      LOGIN_CODE=$(node -p "require('$fixture').login.$CASE")
      file=s01
      flow=s01
      ;;
    S02|S03|S04|S05|S06-missing|S06-disabled|S07-base|S07-color|S07-shift|S08|S11|S12-allow|S12-deny|S12-recover|S16)
      SCENARIO=${CASE%%-*}
      if [[ "$CASE" == *-* ]]; then VARIANT=${CASE#*-}; fi
      if [[ "$CASE" == S16 ]]; then
        LOGIN_USER=$(node -p "require('$fixture').login.user")
        LOGIN_CODE=$(node -p "require('$fixture').login.code")
      fi
      file=scenarios
      flow=$SCENARIO
      ;;
    *) echo "Unknown scenario $CASE" >&2; exit 2 ;;
  esac
  if [[ "$PLATFORM" == android ]]; then
    adb -s "$DEVICE_ID" shell am force-stop "$APP_ID"
  else
    if xcrun simctl spawn "$DEVICE_ID" launchctl list | grep -F "UIKitApplication:$APP_ID" >/dev/null; then
      xcrun simctl terminate "$DEVICE_ID" "$APP_ID"
    fi
  fi
  status=0
  (
    if [[ ${SCENARIO:-} == S12 ]]; then
      bash prepare-permission.sh "$VARIANT" || exit 2
      export EXPECTED=Granted CHOICE='^(While using the app|Allow While Using App|アプリの使用中は許可)$'
      if [[ $VARIANT == deny ]]; then
        export EXPECTED=Denied CHOICE='^(Don.t [Aa]llow|許可しない)$'
      fi
      if [[ $tool == maestro ]]; then
        if [[ $PLATFORM == android ]]; then
          adb -s "$DEVICE_ID" shell am start -W -n "$APP_ID/.MainActivity" --es scenario S12 || exit 2
        else
          xcrun simctl launch "$DEVICE_ID" "$APP_ID" -scenario S12 || exit 2
        fi
      fi
    fi
    cd "$tool" || exit 2
    case "$tool" in
      appium) node "$file.mjs" ;;
      maestro)
        env_args=(-e "SEED=$SEED" -e "TARGET=$TARGET")
        case "${SCENARIO:-}" in
          S06|S07) env_args=(-e "VARIANT=$VARIANT") ;;
          S12) env_args=(-e "VARIANT=$VARIANT" -e "CHOICE=$CHOICE" -e "EXPECTED=$EXPECTED") ;;
          S08) env_args=(-e "SAMPLE=$SAMPLE" -e "HEX=$HEX") ;;
        esac
        if [[ "$file" == s01 || "$CASE" == S16 ]]; then
          env_args=(-e "LOGIN_USER=$LOGIN_USER" -e "LOGIN_CODE=$LOGIN_CODE" -e "CASE=$CASE")
        fi
        "${MAESTRO_BIN:-maestro}" --device "$DEVICE_ID" test --test-output-dir "$out/$CASE" --debug-output "$out/$CASE-debug" "${env_args[@]}" "$flow.yaml"
        ;;
      mobilewright) mobilewright test "$file.test.ts" --workers 1 --retries 0 ;;
      e2e) e2e run "$file.e2e.ts" --device "$DEVICE_ID" --workers 1 --retries 0 --output "artifacts/${out##*/}/$CASE" ;;
    esac
  ) >"$out/$CASE.log" 2>&1 || status=$?
  echo "$CASE $status" | tee -a "$out/status.txt"
  if (( status )); then failed=1; fi
done
exit "$failed"
