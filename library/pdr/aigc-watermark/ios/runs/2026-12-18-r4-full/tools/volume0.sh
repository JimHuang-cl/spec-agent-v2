#!/bin/bash
# volume0.sh — sets the iPhone's media volume to 0 before the first test action (run.md step 1, Volume):
# presses the hardware volume-down button N times (default 16) through WDA `mobile: pressButton` on the run's
# live Appium session (read from the run folder's .session). No taps, so nothing goes to taps.jsonl.
# Usage: APPIUM_URL=http://127.0.0.1:4724 tools/volume0.sh [N]   (serves the segment start of every R3 segment)
set -e
dir="$(cd "$(dirname "$0")/.." && pwd)"
sid="$(cat "$dir/.session")"; n="${1:-16}"
for i in $(seq 1 "$n"); do
  curl -s -X POST "$APPIUM_URL/session/$sid/execute/sync" -H 'Content-Type: application/json' \
    -d '{"script":"mobile: pressButton","args":[{"name":"volumeDown"}]}' > /dev/null
  sleep 0.3
done
echo "volume down pressed $n times"
