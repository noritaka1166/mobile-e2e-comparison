#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
sdk=${ANDROID_HOME:-$HOME/Library/Android/sdk}
bt="$sdk/build-tools/36.0.0"
android="$sdk/platforms/android-35/android.jar"
kt="${KOTLIN_HOME:-/Applications/Android Studio.app/Contents/plugins/Kotlin/kotlinc}"
out="${BENCHMARK_OUT:-$PWD/artifacts/android}"
mkdir -p "$out"
tmp=$(mktemp -d "$out/build.XXXXXX")
mkdir -p "$tmp/res/values" "$tmp/assets" "$tmp/classes"
cp apps/fixtures/hybrid.html apps/fixtures/baseline-v1.json "$tmp/assets/"
python3 - "$tmp" <<'PY'
import json, pathlib, sys
root = pathlib.Path(sys.argv[1])
items = json.loads((root/'assets/baseline-v1.json').read_text())['list']
ids = """permission_status permission_request hybrid_open hybrid_web hybrid_result config_error login_user login_code login_submit login_error home_title
choice_a choice_b choice_c group_b choice_result delay_ready delayed_button delay_result
fetch_button loading fetch_count fetch_result detail_id detail_title blocked_button
blocked_count visual_panel unicode_input unicode_save unicode_value unicode_bytes""".split()
ids += [f"row_{i:03}" for i in range(items['first'], items['first']+items['count'])]
(root/'res/values/ids.xml').write_text('<resources>' + ''.join(
    f'<item type="id" name="{name}"/>' for name in ids) + '</resources>')
PY
"$bt/aapt2" compile --dir "$tmp/res" -o "$tmp/res.zip"
"$bt/aapt2" link -I "$android" --manifest apps/android/AndroidManifest.xml -A "$tmp/assets" --java "$tmp" -o "$tmp/app.apk" "$tmp/res.zip"
javac --release 8 -d "$tmp/classes" "$tmp/org/mobilee2e/benchmark/R.java"
bash "$kt/bin/kotlinc" apps/android/MainActivity.kt -classpath "$android:$tmp/classes" -d "$tmp/app.jar"
java -cp "${R8_JAR:-/Applications/Android Studio.app/Contents/plugins/android/lib/r8.jar}" com.android.tools.r8.D8 --min-api 26 --lib "$android" --output "$tmp" "$tmp/app.jar" "$kt/lib/kotlin-stdlib.jar" "$tmp/classes/org/mobilee2e/benchmark/"*.class
(cd "$tmp" && zip -q app.apk classes*.dex)
"$bt/zipalign" -f 4 "$tmp/app.apk" "$tmp/aligned.apk"
if [[ ! -f "$out/debug.jks" ]]; then
  keytool -genkeypair -alias debug -keyalg RSA -validity 3650 -keystore "$out/debug.jks" -storepass android -keypass android -dname CN=LocalDebug
fi
"$bt/apksigner" sign --ks "$out/debug.jks" --ks-pass pass:android --out "$out/Benchmark.apk" "$tmp/aligned.apk"
"$bt/apksigner" verify "$out/Benchmark.apk"
shasum -a 256 "$tmp/assets/baseline-v1.json" "$out/Benchmark.apk"
