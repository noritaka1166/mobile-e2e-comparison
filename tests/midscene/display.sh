#!/bin/bash
# Run once in a fresh artifact directory per provisioned display profile.
set -eu
dir=$(cd "$(dirname "$0")" && pwd)
mkdir S10
cd S10
failed=0
for name in S01-valid S01-invalid S05; do
  runner=login
  if [[ $name == S05 ]]; then runner=scenarios; fi
  status=0
  node "$dir/$runner.mjs" "$name" >"$name.log" 2>&1 || status=$?
  echo "$name $status" | tee -a status.txt
  if [[ $status != 0 ]]; then failed=1; fi
done
exit "$failed"
