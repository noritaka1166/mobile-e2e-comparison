# Airtest 1.4.3 · Login and failure control · 2026-12-30

[Per-case evidence](../results/airtest-2026-12-30.csv) · [Test code](../tests/airtest/login.py) · [Screen contract](baseline-v1.md) · [Specification review](visual-tools.md)

| Platform | S01 valid login | S01 invalid code | S16 deliberate wrong title |
| --- | --- | --- | --- |
| Pixel_7 API 36 emulator | Home | Invalid code, Home absent | Home verified, assertion failed, exit 1 |
| iPhone 16 Simulator, iOS 18.4 | Home | Invalid code, Home absent | Home verified, assertion failed, exit 1 |

Both S01 cases passed once per OS. Each S16 run reused the corresponding S01 templates on a fresh virtual device of the same profile. The Airtest assertion compared the observed Home title with Wrong home. Both logs contained the explicit precondition and the expected assertion error. A nonzero exit alone cannot establish a successful control.

## What was verified

- **ACT-01 and SEL-01.** Each OS had two unscored calibration launches. The script used the platform UI tree for control bounds, filled synthetic fixture values and verified each result before extracting five local PNG templates. Scored runs restarted the app and located both fields and the submit button using Airtest template matching only. Inputs used enter=False. The lookup budget was 7 s per target, with a 0.5 s poll interval. There was no automatic case retry.
- **Outcome checks.** The script waited for the expected template and checked both expected and opposite templates on one final frame. Android UI Automator XML and iOS WDA source supplied an additional ID and exact text check. S16 used this observed text with Airtest assert_equal. These are hybrid checks. They do not establish text extraction or semantic absence from image recognition alone.
- **REP-02.** cases.txt, local screenshots and Python tracebacks are retained under ignored artifacts. No Airtest HTML report was assessed. The CSV records the lowest of three action match scores and the two final-frame scores from Airtest logs, rounded to six decimals. A score measures image similarity, not test reliability. S01 shares one process exit across both cases.
- **Limits.** The matching strategy was tpl only with a fixed 0.95 threshold. Templates came from the same build and display profile. No cross-size, cross-OS, version-drift, physical-device, AI or performance claim follows. Calibration, explicit sleeps and tree inspection add overhead. These cases are excluded from the [timing tables](selection-guide.md).

## Reproduce on macOS arm64

Source revision 27cbf2b6dba837614955955415f42f09463e3f69 plus the new test in the working tree. The [original app binary hashes](s01-smoke.md) matched. Python 3.11.18, NumPy 1.26.4 and OpenCV contrib 4.6.0.66 were used. The normal Airtest installation failed on macOS because pywinauto pulled in pywin32. This isolated mobile environment omits pywinauto. The [dependency snapshot](../tests/airtest/requirements.txt) covers the other installed packages. Windows automation was not evaluated.

Run from the repository root with uv and Python 3.11 available.

```bash
mkdir -p artifacts/airtest
uv venv --python 3.11 artifacts/airtest/venv
export PY=artifacts/airtest/venv/bin/python
uv pip install --python "$PY" --no-deps airtest==1.4.3
uv pip install --python "$PY" -r tests/airtest/requirements.txt
```

Use a dedicated booted virtual device with the [benchmark app installed](../apps/README.md). Set PLATFORM and DEVICE_ID as in the [test setup](../tests/README.md). Run the commands once per platform. Only the launcher and UI-tree check use platform tools directly.

- Android used a fresh read-only Pixel_7 boot with two virtual CPUs, no snapshots and serial emulator-5580. Put the Android SDK platform-tools directory on PATH. Airtest used ADBCAP, ADBTOUCH and ADBIME.
- iOS used an iPhone 16 Simulator with WebDriverAgent 16.12.9 and facebook-wda 1.5.0. Start WDA on that simulator first. We used xcodebuild test-without-building with an existing WebDriverAgentRunner simulator xctestrun and destination id matching DEVICE_ID. Check that port 8100 belongs only to this dedicated Simulator. Airtest 1.4.3 routes literal localhost and 127.0.0.1 through USB discovery. The tested HTTP endpoint used the loopback spelling 127.0.0.1. with a trailing dot to select its [HTTP client](https://github.com/AirtestProject/Airtest/blob/v1.4.3/airtest/core/ios/ios.py). Keep loopback traffic out of proxies.

```bash
export NO_PROXY="${NO_PROXY:-},localhost,127.0.0.1,127.0.0.1."
export no_proxy="$NO_PROXY"
ref=$(mktemp -d "artifacts/airtest/$PLATFORM-s01.XXXXXX")
"$PY" tests/airtest/login.py "$ref" > "$ref/run.log" 2>&1
cat "$ref/cases.txt"
```

After both cases pass, retain the same shell and reference path. Provision a fresh device of the same profile, reinstall the app, update DEVICE_ID and restart WDA for iOS. The second directory argument selects the S16 control and freezes the S01 templates.

```bash
out=$(mktemp -d "artifacts/airtest/$PLATFORM-s16.XXXXXX")
status=0
"$PY" tests/airtest/login.py "$out" "$ref" > "$out/run.log" 2>&1 || status=$?
test "$status" -eq 1 &&
  grep -Fx 'S16 Home verified' "$out/cases.txt" &&
  grep -F 'AssertionError: Home and Wrong home are not equal, message: S16 deliberate mismatch' "$out/run.log"
```

Keep the local output private. It contains device screenshots and typed fixture data.
