#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
app="${BENCHMARK_OUT:-$PWD/artifacts/ios}/Benchmark.app"
mkdir -p "$app"
cp apps/fixtures/hybrid.html apps/fixtures/baseline-v1.json apps/ios/Info.plist "$app/"
plutil -lint "$app/Info.plist"
xcrun --sdk iphonesimulator swiftc -target "$(uname -m)-apple-ios17.0-simulator" \
  -module-cache-path "$PWD/artifacts/ios/modules" -parse-as-library apps/ios/Benchmark.swift -o "$app/Benchmark"
codesign --force --sign - "$app"
shasum -a 256 "$app/baseline-v1.json" "$app/Benchmark"
