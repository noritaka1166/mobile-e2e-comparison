#!/bin/bash
set -euo pipefail
exec bash "$(dirname "$0")/run-scenarios.sh" "${1:?Specify a tool}" S01
